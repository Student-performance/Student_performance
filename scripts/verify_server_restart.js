const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'student-restart-'));
const root = path.resolve(__dirname, '..');
let child, base, cookie = '';
async function start() {
  child = spawn(process.execPath, ['server.js'], { cwd: root, env: { ...process.env,
    PORT: '0', DATABASE_PATH: path.join(directory, 'app.sqlite'), SESSION_SECRET: 'restart-demo-secret-at-least-32-characters' }, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Startup timeout')), 10000);
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('exit', code => { clearTimeout(timer); reject(new Error('Startup exit: ' + code)); });
    child.stdout.on('data', data => { const match = data.toString().match(/Listening on (\d+)/); if (match) { clearTimeout(timer); base = `http://127.0.0.1:${match[1]}`; resolve(); } });
    child.stderr.on('data', data => process.stderr.write(data));
  });
}
async function stop() {
  if (!child || child.exitCode !== null) return;
  const stopped = new Promise(resolve => child.once('exit', resolve)); child.kill('SIGTERM'); await stopped;
}
async function request(url, options = {}) {
  const response = await fetch(base + url, { ...options, redirect: 'manual', headers: { ...options.headers, cookie } });
  const set = response.headers.get('set-cookie'); if (set) cookie = set.split(';')[0];
  const text = await response.text();
  return { status: response.status, location: response.headers.get('location'), token: text.match(/name="_csrf" value="([^"]+)"/)?.[1], text };
}
(async () => {
  try {
    await start();
    let page = await request('/register');
    assert.equal((await request('/register', { method: 'POST', body: new URLSearchParams({ _csrf: page.token, username: 'restart', email: 'restart@test.edu', password: 'password123', confirmPassword: 'password123' }) })).status, 302);
    page = await request('/login');
    assert.equal((await request('/login', { method: 'POST', body: new URLSearchParams({ _csrf: page.token, username: 'restart', password: 'password123' }) })).status, 302);
    const row = require('../ml/examples/valid_two_rows.json')[0]; const headers = Object.keys(row);
    page = await request('/datasets/upload'); const form = new FormData(); form.append('_csrf', page.token);
    form.append('dataset', new Blob([headers.join(';') + '\n' + headers.map(key => row[key]).join(';')]), 'restart.csv');
    const uploaded = await request('/datasets/upload', { method: 'POST', body: form }); assert.equal(uploaded.status, 302);
    page = await request(uploaded.location);
    const run = await request(uploaded.location + '/predict', { method: 'POST', body: new URLSearchParams({ _csrf: page.token }) }); assert.equal(run.status, 302, run.text);
    await stop(); await start();
    assert.equal((await request(uploaded.location)).status, 200);
    assert.equal((await request(run.location)).status, 200);
    console.log('Real server restart preserved account, session, dataset and prediction run.');
  } finally { await stop(); fs.rmSync(directory, { recursive: true, force: true }); }
})().catch(error => { console.error(error); process.exitCode = 1; });

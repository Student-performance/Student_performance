const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'consistency-'));
process.env.DATABASE_PATH = path.join(dir, 'fresh.sqlite');
const db = require('../src/db/connection');
const { seed } = require('../src/db/seed');
const { importCsvDataset } = require('../src/services/dataset');
const { saveCompletedRun, getOwnedRun, listOwnedRuns } = require('../src/services/predictionRuns');

const TABLES = ['accounts', 'datasets', 'student_rows', 'runs', 'prediction_results'];
const counts = () => Object.fromEntries(TABLES.map(t => [t, db.get(`SELECT COUNT(*) AS n FROM ${t}`).n]));
const log = [];
async function replay(name, action) {
  const before = counts();
  let saved = true, outcome = 'saved';
  try { await action(); } catch (error) { saved = false; outcome = 'rejected: ' + error.message.split('\n').slice(0, 2).join(' '); }
  const after = counts();
  const changes = TABLES.filter(t => before[t] !== after[t]).map(t => `${t} ${before[t]}->${after[t]}`).join(', ') || 'no row changes';
  log.push({ name, saved, changes });
  console.log(`${name}\n  result: ${outcome}\n  rows:   ${changes}`);
  return { saved, before, after };
}

(async () => {
  seed();
  const admin = db.get('SELECT id FROM accounts WHERE username = ?', 'admin').id;
  db.run('INSERT INTO accounts(id,email,username,password_hash) VALUES(?,?,?,?)', 'other', 'other@test.edu', 'other', 'synthetic-hash');
  console.log('Fresh database seeded:', JSON.stringify(counts()), '\n');

  const lines = fs.readFileSync(path.join(__dirname, '..', 'data', 'examples', 'student_two_rows.csv'), 'utf8').trim().split(/\r?\n/);
  const valid = Buffer.from(lines.join('\n'));
  const invalid = Buffer.from([lines[0], lines[1], lines[2].replace(/,7$/, ',99')].join('\n'));
  assert.notEqual(invalid.toString(), valid.toString());

  let dataset;
  await replay('1. valid two-row import', async () => { dataset = await importCsvDataset({ buffer: valid, filename: 'ok.csv', accountId: admin }); });
  assert.ok(dataset, 'valid import must save');
  await replay('2. import that fails on row two (G1 = 99)', () => importCsvDataset({ buffer: invalid, filename: 'bad.csv', accountId: admin }));
  await replay('3. import with a non-.csv filename', () => importCsvDataset({ buffer: valid, filename: 'data.txt', accountId: admin }));

  const results = [{ row_identifier: 'ROW-001', risk_score: 0.8 }, { row_identifier: 'ROW-002', risk_score: 0.2 }];
  const save = (over = {}) => saveCompletedRun({ accountId: admin, datasetId: dataset.id, modelVersion: 'm1', schemaVersion: 's1', threshold: 0.5, results, ...over });
  let run;
  await replay('4. successful run save', async () => { run = save(); });
  await replay('5. run save with an unknown record', () => save({ results: [results[0], { row_identifier: 'ROW-999', risk_score: 0.1 }] }));
  db.exec("CREATE TRIGGER fail_second BEFORE INSERT ON prediction_results WHEN NEW.risk_score = 0.2 BEGIN SELECT RAISE(ABORT,'injected failure'); END");
  await replay('6. forced write failure on the second result', () => save());
  db.exec('DROP TRIGGER fail_second');

  assert.deepEqual(log.map(l => l.saved), [true, false, false, true, false, false]);
  assert.deepEqual(log.filter(l => !l.saved).map(l => l.changes), ['no row changes', 'no row changes', 'no row changes', 'no row changes']);

  // Consistency checks: every count must be 0.
  const zero = (label, sql) => { const n = db.get(sql).n; console.log(`${n === 0 ? 'OK ' : 'BAD'} ${label}: ${n}`); assert.equal(n, 0, label); };
  console.log('\nConsistency checks');
  zero('runs whose total_records differs from their saved results', 'SELECT COUNT(*) AS n FROM runs r WHERE r.total_records <> (SELECT COUNT(*) FROM prediction_results p WHERE p.run_id = r.id)');
  zero('datasets whose row_count differs from their stored rows', 'SELECT COUNT(*) AS n FROM datasets d WHERE d.row_count <> (SELECT COUNT(*) FROM student_rows s WHERE s.dataset_id = d.id)');
  zero('results whose record belongs to another dataset than their run', 'SELECT COUNT(*) AS n FROM prediction_results p JOIN runs r ON r.id = p.run_id JOIN student_rows s ON s.id = p.student_row_id WHERE s.dataset_id <> r.dataset_id');
  zero('runs owned by someone other than their dataset owner', 'SELECT COUNT(*) AS n FROM runs r JOIN datasets d ON d.id = r.dataset_id WHERE d.account_id <> r.account_id');
  zero('duplicate (dataset, row identifier)', 'SELECT COUNT(*) AS n FROM (SELECT 1 FROM student_rows GROUP BY dataset_id, row_identifier HAVING COUNT(*) > 1)');
  zero('duplicate (run, record)', 'SELECT COUNT(*) AS n FROM (SELECT 1 FROM prediction_results GROUP BY run_id, student_row_id HAVING COUNT(*) > 1)');
  assert.equal(db.pragma('foreign_key_check').length, 0);
  console.log('OK  foreign key violations: 0');

  // Owner isolation.
  assert.equal(getOwnedRun({ accountId: 'other', runId: run.id }), null);
  assert.equal(listOwnedRuns({ accountId: 'other' }).length, 0);
  assert.equal(db.get('SELECT COUNT(*) AS n FROM datasets WHERE account_id = ?', 'other').n, 0);
  assert.throws(() => save({ accountId: 'other' }), /Dataset not found/);
  console.log('OK  owner isolation: the other account sees no dataset, run or result');

  // Retention: only approved features are stored, no raw file content.
  for (const r of db.all('SELECT features_json FROM student_rows')) {
    const features = JSON.parse(r.features_json);
    assert.equal(Object.keys(features).length, 31);
    assert.ok(!('G2' in features) && !('G3' in features));
  }
  const columns = db.all('PRAGMA table_info(datasets)').map(c => c.name);
  assert.ok(!columns.some(name => /raw|content|blob|buffer/i.test(name)), 'datasets must not store file content');
  console.log('OK  retention: 31 features per row, no G2/G3, datasets columns =', columns.join(', '));

  db.close();
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('\nData consistency verified on a fresh synthetic database');
})().catch(error => { console.error(error); process.exitCode = 1; });

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
process.env.DATABASE_PATH = ':memory:';
const db = require('../src/db/connection');
require('../src/db/migrate').runMigrations();
const { importCsvDataset } = require('../src/services/dataset');
const { FEATURES } = require('../src/validators/featureNames');
const express = require('express');
const samples = require('../src/routes/samples');

(async () => {
  const buffer = fs.readFileSync(path.join(__dirname, '..', 'public', 'samples', 'student_sample.csv'));
  // The header is exactly the 31 canonical features, semicolon separated.
  assert.deepEqual(buffer.toString('utf8').split(/\r?\n/)[0].split(';'), FEATURES);
  // The real importer accepts the whole file.
  db.run('INSERT INTO accounts(id,email,username,password_hash) VALUES(?,?,?,?)', 'a1', 'a@test.edu', 'alice', 'hash');
  const dataset = await importCsvDataset({ buffer, filename: 'student_sample.csv', accountId: 'a1' });
  assert.equal(dataset.row_count, 5);
  for (const row of db.all('SELECT features_json FROM student_rows')) assert.equal(Object.keys(JSON.parse(row.features_json)).length, 31);
  // The route downloads the same file under a name that says it is synthetic.
  const app = express();
  app.use('/', samples);
  const server = app.listen(0);
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/samples/student_sample.csv`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-disposition'), /synthetic_student_sample\.csv/);
    assert.equal(await response.text(), buffer.toString('utf8'));
  } finally { server.close(); }
  console.log('Synthetic sample CSV imports (5 rows, 31 features) and downloads as synthetic_student_sample.csv');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => db.close());

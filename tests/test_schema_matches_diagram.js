const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const root = path.join(__dirname, '..');
const db = new Database(':memory:');
db.pragma('foreign_keys = ON');
const migrationDir = path.join(root, 'migrations');
for (const file of fs.readdirSync(migrationDir).filter(f => f.endsWith('.sql')).sort()) db.exec(fs.readFileSync(path.join(migrationDir, file), 'utf8'));

// Read the Mermaid diagram from docs/database-schema.md.
const doc = fs.readFileSync(path.join(root, 'docs', 'database-schema.md'), 'utf8');
const block = doc.match(/```mermaid\s+erDiagram([\s\S]*?)```/);
assert.ok(block, 'docs/database-schema.md has no mermaid erDiagram block');
const diagram = {};
const relationships = [];
let current = null;
for (const raw of block[1].split('\n')) {
  const line = raw.trim();
  let m;
  if (!line) continue;
  if ((m = line.match(/^(\w+)\s*\{$/))) { current = diagram[m[1]] = {}; continue; }
  if (line === '}') { current = null; continue; }
  if (current && (m = line.match(/^(\w+)\s+(\w+)((?:\s+(?:PK|FK|UK))*)/))) { current[m[2]] = { type: m[1], keys: m[3].trim().split(/\s+/).filter(Boolean) }; continue; }
  if (!current && (m = line.match(/^(\w+)\s+\|\|--o\{\s+(\w+)\s*:/))) relationships.push(m[1] + ' -> ' + m[2]);
}

const TYPES = { TEXT: 'text', INTEGER: 'int', REAL: 'real', DATETIME: 'datetime' };
const sameSet = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name).filter(n => n !== '_migrations');
assert.ok(sameSet(tables, Object.keys(diagram)), `tables differ. migrations: ${tables.sort()} | diagram: ${Object.keys(diagram).sort()}`);

const actualRelationships = [];
for (const table of tables) {
  const columns = db.pragma(`table_info(${table})`);
  const fields = diagram[table];
  assert.ok(sameSet(columns.map(c => c.name), Object.keys(fields)), `${table}: columns differ. migrations: ${columns.map(c => c.name)} | diagram: ${Object.keys(fields)}`);
  for (const c of columns) {
    assert.equal(fields[c.name].type, TYPES[c.type], `${table}.${c.name}: type`);
    assert.equal(fields[c.name].keys.includes('PK'), c.pk > 0, `${table}.${c.name}: primary key mark`);
  }
  const foreignKeys = db.pragma(`foreign_key_list(${table})`);
  for (const fk of foreignKeys) {
    assert.equal(fk.on_delete, 'CASCADE', `${table}.${fk.from}: expected ON DELETE CASCADE`);
    actualRelationships.push(fk.table + ' -> ' + table);
  }
  assert.ok(sameSet(foreignKeys.map(fk => fk.from), Object.keys(fields).filter(f => fields[f].keys.includes('FK'))), `${table}: FK marks differ`);
  const unique = db.pragma(`index_list(${table})`).filter(i => i.unique && i.origin === 'u')
    .map(i => db.pragma(`index_info(${i.name})`)).filter(cols => cols.length === 1).map(cols => cols[0].name);
  assert.ok(sameSet(unique, Object.keys(fields).filter(f => fields[f].keys.includes('UK'))), `${table}: single-column UNIQUE marks differ`);
}
assert.ok(sameSet([...new Set(actualRelationships)], relationships), `relationships differ. migrations: ${[...new Set(actualRelationships)].sort()} | diagram: ${relationships.sort()}`);
console.log(`Diagram matches migrations: ${tables.length} tables, ${relationships.length} relationships, column types, PK/FK/UK marks and ON DELETE CASCADE`);
db.close();

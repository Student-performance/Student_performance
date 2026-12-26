const db = require('../src/db/connection');
const tables = db.all("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_migrations'");
const tableNames = tables.map(t => t.name).sort();
console.log('Operational tables verified:', tableNames);
require("node:assert/strict").deepEqual(tableNames, ["accounts","datasets","prediction_results","runs","sessions","student_rows"]);

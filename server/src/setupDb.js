const fs = require('fs');
const path = require('path');
const db = require('./db');

async function setup() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
  await db.query(sql);
  console.log('Tables are ready.');
  await db.end();
}

setup().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

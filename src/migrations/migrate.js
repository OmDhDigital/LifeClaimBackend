require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function runMigrations() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });

  console.log('Connected to MySQL');

  const sqlFile = path.join(__dirname, '001_init_schema.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');

  // Strip comments and split into individual statements
  const statements = sql
    .replace(/--[^\n]*/g, '')        // remove line comments
    .replace(/\/\*[\s\S]*?\*\//g, '') // remove block comments
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  let executed = 0;
  let skipped = 0;

  for (const stmt of statements) {
    try {
      await connection.query(stmt);
      executed++;
    } catch (err) {
      if (err.code === 'ER_TABLE_EXISTS_ERROR') {
        skipped++;
      } else {
        console.error(`\nFailed statement:\n${stmt}\n`);
        console.error(`Error: ${err.message}`);
        await connection.end();
        process.exit(1);
      }
    }
  }

  await connection.end();
  console.log(`Migration complete — ${executed} statements executed, ${skipped} skipped (already exist).`);
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});

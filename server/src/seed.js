// Creates a demo user with sample readings. Safe to run more than once.
const bcrypt = require('bcrypt');
const db = require('./db');

const SLOTS = ['fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
const BASE = [95, 140, 150, 135];

async function seed() {
  const hash = await bcrypt.hash('demo123', 10);
  const { rows } = await db.query(
    `INSERT INTO users (name, email, password_hash) VALUES ('Demo User', 'demo@example.com', $1)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
     RETURNING id`,
    [hash]
  );
  const userId = rows[0].id;
  await db.query('DELETE FROM readings WHERE user_id = $1', [userId]);

  // From the 1st of last month up to today
  const now = new Date();
  const day = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  while (day <= now) {
    const date = day.toLocaleDateString('en-CA');
    for (let i = 0; i < SLOTS.length; i++) {
      const value = BASE[i] + ((day.getDate() * 7 + i * 3) % 30);
      await db.query(
        'INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)',
        [userId, date, SLOTS[i], value]
      );
    }
    day.setDate(day.getDate() + 1);
  }
  console.log('Demo user ready: demo@example.com / demo123');
  await db.end();
}

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

const express = require('express');
const db = require('./db');
const { requireLogin } = require('./auth');

const router = express.Router();
router.use(requireLogin); // every route below needs a logged-in user

const SLOTS = {
  fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};
// to_char keeps the date as plain text, so time zones cannot shift it
const COLUMNS = "id, to_char(reading_date, 'YYYY-MM-DD') AS date, slot, value";

function today() {
  const d = new Date();
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const d = new Date(text);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(text);
}

// Returns an error message, or null when everything is fine
function validate({ date, slot, value }) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return 'Please enter a glucose value.';
  }
  const number = Number(value);
  if (!Number.isInteger(number) || number < 40 || number > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }
  if (!isRealDate(String(date))) return 'Please choose a valid date.';
  if (date > today()) return 'Date cannot be in the future.';
  if (!Object.hasOwn(SLOTS, slot)) return 'Please choose a time slot.';
  return null;
}

// Adds (no id) or edits (with id) a reading
async function save(req, res, id) {
  const body = req.body || {};
  const error = validate(body);
  if (error) return res.status(400).json({ error });
  const { date, slot, value } = body;

  const others = await db.query(
    'SELECT slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3',
    [req.userId, date, id || 0]
  );
  if (others.rows.length >= 4) {
    return res.status(409).json({ error: 'You can add only 4 readings per day.' });
  }
  const duplicate = `You already have an ${SLOTS[slot]} reading for this date.`
    .replace('an Morning', 'a Morning');
  if (others.rows.some((r) => r.slot === slot)) {
    return res.status(409).json({ error: duplicate });
  }

  const values = [req.userId, date, slot, Number(value)];
  const sql = id
    ? `UPDATE readings SET reading_date = $2, slot = $3, value = $4
       WHERE user_id = $1 AND id = $5 RETURNING ${COLUMNS}`
    : `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`;
  try {
    const result = await db.query(sql, id ? [...values, id] : values);
    if (!result.rows[0]) return res.status(404).json({ error: 'Reading not found.' });
    res.status(id ? 200 : 201).json(result.rows[0]);
  } catch (err) {
    // the database also blocks duplicates, if two requests arrive together
    if (err.code === '23505') return res.status(409).json({ error: duplicate });
    throw err;
  }
}

// GET /readings?page=1&limit=20
router.get('/', async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 20);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ error: 'Page must be 1 or more, and limit 1 to 100.' });
  }
  const count = await db.query('SELECT COUNT(*)::int AS total FROM readings WHERE user_id = $1', [req.userId]);
  const result = await db.query(
    `SELECT ${COLUMNS} FROM readings WHERE user_id = $1
     ORDER BY reading_date DESC, id LIMIT $2 OFFSET $3`,
    [req.userId, limit, (page - 1) * limit]
  );
  res.json({ page, limit, total: count.rows[0].total, readings: result.rows });
});

router.post('/', (req, res) => save(req, res));

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(404).json({ error: 'Reading not found.' });
  return save(req, res, id);
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(404).json({ error: 'Reading not found.' });
  const result = await db.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [id, req.userId]);
  if (result.rowCount === 0) return res.status(404).json({ error: 'Reading not found.' });
  res.status(204).end();
});

module.exports = router;
module.exports.isRealDate = isRealDate;
module.exports.today = today;
module.exports.validate = validate;

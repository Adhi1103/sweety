const express = require('express');
const db = require('./db');
const { requireLogin } = require('./auth');
const { isRealDate, today } = require('./readings');
const { getRanges } = require('./ranges');

const router = express.Router();
router.use(requireLogin);

async function summary(userId, { from, to }) {
  const result = await db.query(
    `SELECT COUNT(*)::int AS count,
            MAX(value) AS highest,
            MIN(value) AS lowest,
            ROUND(AVG(value), 1)::float AS average
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to]
  );
  return { from, to, ...result.rows[0] };
}

// GET /reports?date=2026-10-15
router.get('/', async (req, res) => {
  const date = String(req.query.date || today());
  if (!isRealDate(date)) return res.status(400).json({ error: 'Please choose a valid date.' });
  if (date > today()) return res.status(400).json({ error: 'Date cannot be in the future.' });

  const ranges = getRanges(date);
  const daily = await summary(req.userId, ranges.daily);
  const list = await db.query(
    `SELECT id, slot, value FROM readings
     WHERE user_id = $1 AND reading_date = $2
     ORDER BY array_position(
       ARRAY['fasting','after_breakfast','after_lunch','after_dinner'], slot)`,
    [req.userId, date]
  );

  res.json({
    daily: { ...daily, readings: list.rows },
    monthToDate: await summary(req.userId, ranges.monthToDate),
    monthly: await summary(req.userId, ranges.monthly),
  });
});

module.exports = router;

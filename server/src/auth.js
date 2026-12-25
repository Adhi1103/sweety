const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./db');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ error: 'Please enter name, email and password.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  // Store only the hash, never the real password
  const hash = await bcrypt.hash(password, 10);
  try {
    await db.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)',
      [name.trim(), email.trim().toLowerCase(), hash]
    );
  } catch (err) {
    // 23505 = PostgreSQL "duplicate value"
    if (err.code === '23505') {
      return res.status(409).json({ error: 'This email is already registered.' });
    }
    throw err;
  }
  res.status(201).json({ message: 'Account created.' });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const result = await db.query('SELECT * FROM users WHERE email = $1', [
    String(email || '').trim().toLowerCase(),
  ]);
  const user = result.rows[0];
  const ok = user && (await bcrypt.compare(String(password || ''), user.password_hash));
  if (!ok) {
    return res.status(401).json({ error: 'Wrong email or password.' });
  }
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, name: user.name });
});

// Used later to protect the readings routes
function requireLogin(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in.' });
  }
}

module.exports = { router, requireLogin };

const express = require('express');
const cors = require('cors');
const { router: authRoutes } = require('./auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);

// Any unexpected error ends up here
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

module.exports = app;

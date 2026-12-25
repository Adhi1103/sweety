const express = require('express');
const cors = require('cors');
const { router: authRoutes } = require('./auth');
const readingRoutes = require('./readings');
const reportRoutes = require('./reports');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);
app.use('/readings', readingRoutes);
app.use('/reports', reportRoutes);

// Any unexpected error ends up here
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

module.exports = app;

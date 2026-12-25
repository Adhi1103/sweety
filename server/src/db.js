require('dotenv').config();
const { Pool } = require('pg');

// A pool keeps database connections ready to reuse
module.exports = new Pool({ connectionString: process.env.DATABASE_URL });

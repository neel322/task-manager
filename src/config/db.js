const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
  connectionString,
  ssl: connectionString && connectionString.includes('localhost') ? false : { rejectUnauthorized: false }
});

const initDB = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      priority VARCHAR(20) DEFAULT 'medium' CHECK (LOWER(TRIM(priority)) IN ('low', 'medium', 'high')),
      status VARCHAR(20) DEFAULT 'pending' CHECK (LOWER(TRIM(status)) IN ('pending', 'completed')),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      completed_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
      due_date TIMESTAMP WITH TIME ZONE DEFAULT NULL
    );

    DO $$ 
    BEGIN 
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='tasks' AND column_name='due_date'
      ) THEN
        ALTER TABLE tasks ADD COLUMN due_date TIMESTAMP WITH TIME ZONE DEFAULT NULL;
      END IF;
    END $$;
  `;
  try {
    await pool.query(query);
    console.log('Database connected & schema verified with due_date support.');
  } catch (err) {
    console.error('Database connection error:', err);
  }
};

initDB();

module.exports = pool;
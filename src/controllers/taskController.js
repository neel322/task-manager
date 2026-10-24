const db = require('../config/db');

exports.getTasks = async (req, res) => {
  try {
    const query = `
      SELECT * FROM tasks 
      ORDER BY created_at DESC;
    `;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createTask = async (req, res) => {
  const { title, description, priority, due_date } = req.body;
  console.log('Incoming task creation payload:', { title, due_date });

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title cannot be blank or contain only spaces.' });
  }

  // Ensure an empty string gets turned to null so Postgres doesn't choke
  const formattedDueDate = due_date && due_date.trim() !== '' ? new Date(due_date).toISOString() : null;

  try {
    const query = `
      INSERT INTO tasks (title, description, priority, due_date, status, completed_at)
      VALUES ($1, $2, LOWER(TRIM($3)), $4, 'pending', NULL)
      RETURNING *;
    `;
    const result = await db.query(query, [
      title.trim(),
      description ? description.trim() : '',
      priority || 'medium',
      formattedDueDate
    ]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('SQL Insert Error:', err);
    res.status(400).json({ error: err.message });
  }
};

exports.updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, priority, due_date, status } = req.body;
  console.log('Incoming task update payload:', { id, title, due_date });

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title cannot be blank or contain only spaces.' });
  }

  try {
    const existingTask = await db.query('SELECT status FROM tasks WHERE id = $1', [id]);
    if (existingTask.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    if (existingTask.rows[0].status === 'completed') {
      return res.status(403).json({ error: 'Completed tasks cannot be edited.' });
    }

    const formattedDueDate = due_date && due_date.trim() !== '' ? new Date(due_date).toISOString() : null;

    const query = `
      UPDATE tasks
      SET title = $1, 
          description = $2, 
          priority = LOWER(TRIM($3)), 
          due_date = $4,
          status = LOWER(TRIM($5)),
          completed_at = CASE 
            WHEN LOWER(TRIM($5)) = 'completed' THEN CURRENT_TIMESTAMP
            ELSE NULL
          END
      WHERE id = $6
      RETURNING *;
    `;
    const result = await db.query(query, [
      title.trim(),
      description ? description.trim() : '',
      priority,
      formattedDueDate,
      status,
      id
    ]);

    res.json(result.rows[0]);
  } catch (err) {
    console.error('SQL Update Error:', err);
    res.status(400).json({ error: err.message });
  }
};

exports.toggleTaskStatus = async (req, res) => {
  const { id } = req.params;
  try {
    const query = `
      UPDATE tasks
      SET status = CASE WHEN status = 'completed' THEN 'pending' ELSE 'completed' END,
          completed_at = CASE WHEN status = 'completed' THEN NULL ELSE CURRENT_TIMESTAMP END
      WHERE id = $1
      RETURNING *;
    `;
    const result = await db.query(query, [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found.' });
    res.json({ message: 'Task deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcryptjs');

const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

// 🔹 GET all users  (ADMIN only)
router.get('/', authenticate, authorize('Admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// 🔹 CREATE user (ADMIN only)
router.post('/', authenticate, authorize('Admin'), async (req, res) => {
  const { name, email, password, role_id } = req.body;

  try {
    const [existing] = await pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    if (existing.length) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hash = await bcrypt.hash(password, 10);

    await pool.query(
      'INSERT INTO users (name, email, password_hash, role_id) VALUES (?, ?, ?, ?)',
      [name, email, hash, role_id]
    );

    res.status(201).json({ message: 'User created successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// 🔹 UPDATE user (ADMIN only)
router.put('/:id', authenticate, authorize('Admin'), async (req, res) => {
  const { name, role_id } = req.body;

  try {
    await pool.query(
      'UPDATE users SET name = ?, role_id = ? WHERE id = ?',
      [name, role_id, req.params.id]
    );
    res.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// 🔹 DELETE user (ADMIN only)
router.delete('/:id', authenticate, authorize('Admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;

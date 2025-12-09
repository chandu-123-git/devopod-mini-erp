const express = require('express');
const router = express.Router();
const pool = require('../db');

const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize'); // ✔ corrected import

// -------------------
// Chart of Accounts (Admin only)
// -------------------
router.get('/accounts', authenticate, authorize('Admin'), async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM accounts ORDER BY code ASC');
  res.json(rows);
});

router.post('/accounts', authenticate, authorize('Admin'), async (req, res) => {
  const { code, name, type, parent_id } = req.body;
  await pool.query(
    'INSERT INTO accounts (code, name, type, parent_id) VALUES (?,?,?,?)',
    [code, name, type, parent_id || null]
  );
  res.json({ message: 'Account added successfully' });
});

// -------------------
// Invoices (AR / AP)
// -------------------
router.get('/invoices', authenticate, authorize('Admin'), async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM invoices ORDER BY issue_date DESC');
  res.json(rows);
});

router.post('/invoices', authenticate, authorize('Admin'), async (req, res) => {
  const {
    project_id,
    customer_id,
    vendor_id,
    type,
    currency,
    amount,
    rate
  } = req.body;

  const amount_base = rate ? amount * rate : amount;

  await pool.query(
    `INSERT INTO invoices
     (project_id, customer_id, vendor_id, type, currency, amount, amount_base, issue_date, due_date, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'PENDING')`,
    [project_id || null, customer_id || null, vendor_id || null, type, currency, amount, amount_base]
  );

  res.json({ message: 'Invoice created successfully' });
});

// -------------------
// Payments
// -------------------
router.post('/payments', authenticate, authorize('Admin'), async (req, res) => {
  const { invoice_id, amount } = req.body;

  await pool.query(
    'INSERT INTO payments (invoice_id, payment_date, amount) VALUES (?, CURDATE(), ?)',
    [invoice_id, amount]
  );

  const [[{ paid }]] = await pool.query(
    'SELECT SUM(amount) AS paid FROM payments WHERE invoice_id = ?',
    [invoice_id]
  );

  const [[{ amount_base }]] = await pool.query(
    'SELECT amount_base FROM invoices WHERE id = ?',
    [invoice_id]
  );

  const status = paid >= amount_base ? 'PAID' : 'PENDING';

  await pool.query('UPDATE invoices SET status = ? WHERE id = ?', [status, invoice_id]);

  res.json({ message: 'Payment recorded successfully', status });
});

// -------------------
// Vendors (Admin only)
// -------------------
router.get('/vendors', authenticate, authorize('Admin'), async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM vendors ORDER BY name ASC');
  res.json(rows);
});

router.post('/vendors', authenticate, authorize('Admin'), async (req, res) => {
  const { name, email, phone } = req.body;
  await pool.query(
    'INSERT INTO vendors (name, email, phone) VALUES (?,?,?)',
    [name, email, phone]
  );
  res.json({ message: 'Vendor added successfully' });
});

// -------------------
// Customers (Admin only)
// -------------------
router.get('/customers', authenticate, authorize('Admin'), async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM customers ORDER BY name ASC');
  res.json(rows);
});

router.post('/customers', authenticate, authorize('Admin'), async (req, res) => {
  const { name, email, phone } = req.body;
  await pool.query(
    'INSERT INTO customers (name, email, phone) VALUES (?,?,?)',
    [name, email, phone]
  );
  res.json({ message: 'Customer added successfully' });
});

module.exports = router;

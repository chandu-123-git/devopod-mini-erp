const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticate = require('../middleware/authenticate');

// Test access (Admin + Employee allowed)
router.get("/", authenticate, (req, res) => {
  res.json({
    message: "Dashboard accessible",
    user: req.user
  });
});

// Dashboard KPI numbers
router.get('/kpis', authenticate, async (req, res) => {
  try {
    const [[{ total_projects }]] = await pool.query('SELECT COUNT(*) AS total_projects FROM projects');
    const [[{ total_invoices }]] = await pool.query('SELECT COUNT(*) AS total_invoices FROM invoices');
    const [[{ total_expenses }]] = await pool.query(
      "SELECT IFNULL(SUM(amount_base),0) AS total_expenses FROM invoices WHERE type='AP'"
    );
    const [[{ total_income }]] = await pool.query(
      "SELECT IFNULL(SUM(amount_base),0) AS total_income FROM invoices WHERE type='AR'"
    );

    res.json({
      projects: total_projects,
      invoices: total_invoices,
      expenses: total_expenses,
      income: total_income
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Alerts — Overdue invoices
router.get('/alerts', authenticate, async (req, res) => {
  try {
    const [alerts] = await pool.query(
      "SELECT id, due_date, amount_base FROM invoices WHERE status='OVERDUE' ORDER BY due_date ASC LIMIT 10"
    );
    res.json(alerts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;

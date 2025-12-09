const express = require("express");
const router = express.Router();
const pool = require("../db");
const authenticate = require("../middleware/authenticate");

// 1️⃣ Predictive Risk Score
router.get("/risk/:id", authenticate, async (req, res) => {
  const { id } = req.params;

  try {
    const [[project]] = await pool.query(
      `SELECT planned_progress, actual_progress, budget, cost_spent
       FROM projects WHERE id = ?`,
      [id]
    );

    if (!project) return res.status(404).json({ message: "Project not found" });

    const delay = Math.max(project.planned_progress - project.actual_progress, 0);
    const budget_overrun = project.cost_spent / project.budget;

    const risk_score = (delay * 0.6 + budget_overrun * 40).toFixed(2);
    const risk_level =
      risk_score >= 70 ? "High" :
      risk_score >= 40 ? "Medium" : "Low";

    res.json({ project_id: id, risk_score, risk_level });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// 2️⃣ Cashflow Forecast
router.get("/cashflow", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT MONTH(issue_date) AS month, SUM(amount_base) AS total
       FROM invoices GROUP BY MONTH(issue_date)`
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

// 3️⃣ Project Health
router.get("/health/:id", authenticate, async (req, res) => {
  const { id } = req.params;

  try {
    const [[project]] = await pool.query(
      `SELECT planned_progress, actual_progress
       FROM projects WHERE id = ?`,
      [id]
    );

    if (!project) return res.status(404).json({ message: "Project not found" });

    const performance = (
      (project.actual_progress / project.planned_progress) * 100
    ).toFixed(2);

    const status =
      performance >= 90 ? "Excellent" :
      performance >= 70 ? "Good" :
      performance >= 40 ? "Warning" : "Critical";

    res.json({ project_id: id, performance, status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = router;

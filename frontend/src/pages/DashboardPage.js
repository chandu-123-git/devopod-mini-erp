import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../api/client";
import Layout from "../components/Layout";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const { data: kpis } = useQuery(["kpis"], async () => {
    const res = await api.get("/dashboard/kpis");
    return res.data;
  });

  const { data: alerts } = useQuery(["alerts"], async () => {
    const res = await api.get("/dashboard/alerts");
    return res.data;
  });

  const { data: risk } = useQuery(["risk"], async () => {
    const res = await api.get("/ai/risk/1");
    return res.data;
  });

  const { data: cashflow } = useQuery(["cashflow"], async () => {
    const res = await api.get("/ai/cashflow");
    // recharts expects array like [{month: 'Jan', total: 1000}, ...]
    return res.data.map((row) => ({
      month: `M${row.month}`,
      total: row.total,
    }));
  });

  return (
    <Layout>
      <h2>Dashboard</h2>

      {!kpis ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <h4>Projects</h4>
              <p>{kpis.projects}</p>
            </div>
            <div className="kpi-card">
              <h4>Invoices</h4>
              <p>{kpis.invoices}</p>
            </div>
            <div className="kpi-card">
              <h4>Expenses</h4>
              <p>{kpis.expenses}</p>
            </div>
            <div className="kpi-card">
              <h4>Income</h4>
              <p>{kpis.income}</p>
            </div>
          </div>

          <div className="grid-2">
            <div className="panel">
              <h3>Cash Flow Trend</h3>
              {cashflow && cashflow.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={cashflow}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="total" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p>No cashflow data</p>
              )}
            </div>

            <div className="panel">
              <h3>Project Risk (Project #1)</h3>
              {risk ? (
                <>
                  <p>Risk Score: {risk.risk_score}</p>
                  <p>Risk Level: {risk.risk_level}</p>
                </>
              ) : (
                <p>No risk data</p>
              )}
            </div>
          </div>

          <div className="panel">
            <h3>Alerts (Overdue Invoices)</h3>
            {!alerts || alerts.length === 0 ? (
              <p>No alerts</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Due Date</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((a) => (
                    <tr key={a.id}>
                      <td>{a.id}</td>
                      <td>{a.due_date}</td>
                      <td>{a.amount_base}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}

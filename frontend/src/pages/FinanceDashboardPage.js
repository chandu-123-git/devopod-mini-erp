// src/pages/FinanceDashboardPage.js
import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../api/client";
import Layout from "../components/Layout";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function FinanceDashboardPage() {
  const { data: summary } = useQuery(["finance-summary"], async () => {
    const res = await api.get("/finance/summary");
    return res.data;
  });

  const { data: cashflow } = useQuery(["cashflow"], async () => {
    const res = await api.get("/ai/cashflow");
    return res.data.map((row) => ({
      month: `M${row.month}`,
      total: row.total,
    }));
  });

  const budgetVsActualData = summary
    ? [
        { label: "Income", value: summary.income },
        { label: "Expenses", value: summary.expenses },
      ]
    : [];

  return (
    <Layout>
      <h2>Financial Dashboard</h2>

      {!summary ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <h4>Total Income</h4>
              <p>{summary.income}</p>
            </div>
            <div className="kpi-card">
              <h4>Total Expenses</h4>
              <p>{summary.expenses}</p>
            </div>
            <div className="kpi-card">
              <h4>Pending Payments</h4>
              <p>{summary.pending_payments}</p>
            </div>
          </div>

          <div className="grid-2">
            <div className="panel">
              <h3>Cash Flow (Last Months)</h3>
              {cashflow && cashflow.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={cashflow}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="total" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p>No cashflow data.</p>
              )}
            </div>

            <div className="panel">
              <h3>Budget vs Actual (Income vs Expenses)</h3>
              {budgetVsActualData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={budgetVsActualData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p>No budget data.</p>
              )}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}

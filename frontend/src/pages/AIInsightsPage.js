// src/pages/AIInsightsPage.js
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../api/client";
import Layout from "../components/Layout";

export default function AIInsightsPage() {
  const [projectId, setProjectId] = useState("1");

  const { data: risk } = useQuery(
    ["ai-risk", projectId],
    async () => {
      const res = await api.get(`/ai/risk/${projectId}`);
      return res.data;
    },
    { enabled: !!projectId }
  );

  const { data: health } = useQuery(
    ["ai-health", projectId],
    async () => {
      const res = await api.get(`/ai/health/${projectId}`);
      return res.data;
    },
    { enabled: !!projectId }
  );

  const { data: cashflow } = useQuery(["ai-cf"], async () => {
    const res = await api.get("/ai/cashflow");
    return res.data;
  });

  return (
    <Layout>
      <h2>AI Insights</h2>

      <div className="panel">
        <h3>Project Insights</h3>
        <label>
          Project ID:
          <input
            style={{ marginLeft: 8 }}
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          />
        </label>

        <div className="grid-2" style={{ marginTop: 20 }}>
          <div>
            <h4>Risk Score</h4>
            {risk ? (
              <>
                <p>Score: {risk.risk_score}</p>
                <p>Level: {risk.risk_level}</p>
              </>
            ) : (
              <p>No risk data.</p>
            )}
          </div>
          <div>
            <h4>Project Health</h4>
            {health && !health.message ? (
              <>
                <p>Performance: {health.performance}%</p>
                <p>Status: {health.status}</p>
              </>
            ) : (
              <p>{health?.message || "No health data."}</p>
            )}
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>Cash Flow Forecast (Raw Data)</h3>
        {!cashflow || cashflow.length === 0 ? (
          <p>No payment data.</p>
        ) : (
          <ul>
            {cashflow.map((row, idx) => (
              <li key={idx}>
                Month {row.month}: {row.total}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Layout>
  );
}

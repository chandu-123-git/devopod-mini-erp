// src/pages/GeneralLedgerPage.js
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../api/client";
import Layout from "../components/Layout";

export default function GeneralLedgerPage() {
  const qc = useQueryClient();

  const { data: accounts } = useQuery(["accounts"], async () => {
    const res = await api.get("/finance/accounts");
    return res.data;
  });

  const [form, setForm] = useState({
    code: "",
    name: "",
    type: "ASSET",
    parent_id: "",
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      parent_id: form.parent_id || null,
    };
    await api.post("/finance/accounts", payload);
    setForm({ code: "", name: "", type: "ASSET", parent_id: "" });
    qc.invalidateQueries(["accounts"]);
  };

  return (
    <Layout>
      <h2>General Ledger – Chart of Accounts</h2>
      <div className="grid-2">
        <div className="panel">
          <h3>Add Account</h3>
          <form onSubmit={handleCreate} className="form">
            <label>
              Code
              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Type
              <select name="type" value={form.type} onChange={handleChange}>
                <option value="ASSET">Asset</option>
                <option value="LIABILITY">Liability</option>
                <option value="INCOME">Income</option>
                <option value="EXPENSE">Expense</option>
              </select>
            </label>
            <label>
              Parent ID (optional)
              <input
                name="parent_id"
                value={form.parent_id}
                onChange={handleChange}
              />
            </label>
            <button className="btn-primary" type="submit">
              Add Account
            </button>
          </form>
        </div>

        <div className="panel">
          <h3>Accounts List</h3>
          {!accounts ? (
            <p>Loading...</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Parent</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc.id}>
                    <td>{acc.id}</td>
                    <td>{acc.code}</td>
                    <td>{acc.name}</td>
                    <td>{acc.type}</td>
                    <td>{acc.parent_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="panel">
        <h3>Journal Entries & Financial Statements</h3>
        <p>
          UI placeholder – you can extend backend with journal_entries and
          statements APIs and bind them here.
        </p>
      </div>
    </Layout>
  );
}

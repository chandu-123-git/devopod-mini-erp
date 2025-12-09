// src/pages/SystemAdminPage.js
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../api/client";
import Layout from "../components/Layout";

export default function SystemAdminPage() {
  const qc = useQueryClient();
  const { data: users } = useQuery(["users"], async () => {
    const res = await api.get("/users");
    return res.data;
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role_id: 2, // default Employee
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post("/users", form);
    setForm({ name: "", email: "", password: "", role_id: 2 });
    qc.invalidateQueries(["users"]);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    await api.delete(`/users/${id}`);
    qc.invalidateQueries(["users"]);
  };

  return (
    <Layout>
      <h2>System Administration – Users</h2>

      <div className="grid-2">
        <div className="panel">
          <h3>Create User</h3>
          <form onSubmit={handleCreate} className="form">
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
              Email
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Role
              <select
                name="role_id"
                value={form.role_id}
                onChange={handleChange}
              >
                <option value={1}>Admin</option>
                <option value={2}>Employee</option>
              </select>
            </label>
            <button className="btn-primary" type="submit">
              Create
            </button>
          </form>
        </div>

        <div className="panel">
          <h3>Users</h3>
          {!users ? (
            <p>Loading...</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>
                      <button
                        className="btn-small danger"
                        onClick={() => handleDelete(u.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="panel">
        <h3>Audit Logs</h3>
        <p>(Placeholder: You can extend backend later to return audit logs.)</p>
      </div>
    </Layout>
  );
}

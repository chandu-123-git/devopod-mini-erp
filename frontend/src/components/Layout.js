import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "../styles.css";

export default function Layout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const isActive = (path) =>
    location.pathname === path ? "sidebar-link active" : "sidebar-link";

  const isAdmin = user?.role === "Admin";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-header">Devopod ERP</div>
        <nav>
          <Link to="/" className={isActive("/")}>
            Dashboard
          </Link>
          {isAdmin && (
            <>
              <Link to="/system-admin" className={isActive("/system-admin")}>
                System Administration
              </Link>
              <Link to="/finance-dashboard" className={isActive("/finance-dashboard")}>
                Finance Dashboard
              </Link>
              <Link to="/general-ledger" className={isActive("/general-ledger")}>
                General Ledger
              </Link>
              <Link
                to="/accounts-receivable"
                className={isActive("/accounts-receivable")}
              >
                AR / AP
              </Link>
            </>
          )}
          <Link to="/ai-insights" className={isActive("/ai-insights")}>
            AI Insights
          </Link>
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <div />
          <div className="topbar-right">
            {user && <span>Hi, {user.name} ({user.role})</span>}
            <button className="btn-small" onClick={logout}>
              Logout
            </button>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}

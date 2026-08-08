import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { API_BASE_URL } from "../api/axios";

const AdminLayout = () => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes("/admin/dashboard")) return "Admin Dashboard";
    if (path.includes("/admin/books/add")) return "Add New Book";
    if (path.includes("/admin/books/edit")) return "Edit Book";
    if (path.includes("/admin/books")) return "Manage Books";
    if (path.includes("/admin/students/")) return "Student Detail";
    if (path.includes("/admin/students")) return "Manage Students";
    if (path.includes("/admin/issue")) return "Issue Book";
    if (path.includes("/admin/issued")) return "Issued Books History";
    if (path.includes("/admin/fines")) return "Manage Fines";
    return "Admin Panel";
  };

  return (
    <div
      className="app-shell"
      style={{
        display: "flex",
        width: "100%",
        minHeight: "100vh",
        flexDirection: "column",
      }}
    >
      <Sidebar role="admin" />
      <main className="main-content">
        <Navbar title={getPageTitle()} />
        <div className="page-container">
          <Outlet />
        </div>
        <footer className="footer-status-bar">
          <div
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            CONNECTED TO API: {API_BASE_URL}
          </div>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              minWidth: 0,
            }}
          >
            <span style={{ whiteSpace: "nowrap" }}>v1.2.0-stable</span>
            <span style={{ color: "#2980b9", whiteSpace: "nowrap" }}>
              System Status: Optimal
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default AdminLayout;

import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { API_BASE_URL } from "../api/axios";

const StudentLayout = () => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes("/student/dashboard")) return "Student Dashboard";
    if (path.includes("/student/books")) return "Browse Library";
    if (path.includes("/student/my-books")) return "My Issued Books";
    if (path.includes("/student/fines")) return "My Fines";
    if (path.includes("/student/profile")) return "My Profile";
    return "Student Portal";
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
      <Sidebar role="student" />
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

export default StudentLayout;

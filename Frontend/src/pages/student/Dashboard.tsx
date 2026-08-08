import React, { useState, useEffect } from "react";
import { getStudentStatsApi } from "../../api/auth";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";
import TableWrapper from "../../components/TableWrapper";
import { AlertCircle, BookOpen, Search } from "lucide-react";
import { Link } from "react-router-dom";

const StudentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await getStudentStatsApi();
        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      {stats?.overdueItems?.length > 0 && (
        <div className="alert-banner">
          <AlertCircle size={24} />
          <div>
            <strong>Action Required:</strong> You have{" "}
            {stats.overdueItems.length} overdue book(s). Please return them to
            avoid further fines.
            <div style={{ fontSize: "13px", marginTop: "4px" }}>
              Overdue: {stats.overdueItems.map((i) => i.book_title).join(", ")}
            </div>
          </div>
        </div>
      )}

      <div className="grid-metrics">
        <div className="metric-card">
          <div className="metric-label">Books I Have</div>
          <div className="metric-value">{stats?.myBooksCount || 0}</div>
          <div className="metric-trend" style={{ color: "#2980b9" }}>
            Current circulation
          </div>
        </div>
        <div className="metric-card" style={{ borderLeftColor: "#e67e22" }}>
          <div className="metric-label">Total Fine Due</div>
          <div className="metric-value">Rs. {stats?.totalFineDue || 0}</div>
          <div className="metric-trend" style={{ color: "#e67e22" }}>
            Unpaid amount
          </div>
        </div>
        <div className="metric-card" style={{ borderLeftColor: "#2ecc71" }}>
          <div className="metric-label">Due This Week</div>
          <div className="metric-value">{stats?.dueThisWeek || 0}</div>
          <div className="metric-trend" style={{ color: "#27ae60" }}>
            Upcoming deadlines
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem" }}>
        <Link
          to="/student/my-books"
          className="btn btn-primary"
          style={{ flexGrow: 1, padding: "1.5rem" }}
        >
          <BookOpen size={20} /> My Books
        </Link>
        <Link
          to="/student/books"
          className="btn btn-default"
          style={{ flexGrow: 1, padding: "1.5rem" }}
        >
          <Search size={20} /> Browse Library
        </Link>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: "1rem" }}>Recently Issued</h3>
        <TableWrapper>
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentItems?.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      {item.book_image_url ? (
                        <img
                          src={item.book_image_url}
                          alt={item.book_title}
                          style={{
                            width: "30px",
                            height: "40px",
                            objectFit: "cover",
                            borderRadius: "3px",
                            border: "1px solid #eee",
                            flexShrink: 0,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "30px",
                            height: "40px",
                            backgroundColor: "#eef2f7",
                            borderRadius: "3px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.5rem",
                            color: "#7f8c8d",
                            fontWeight: "bold",
                            border: "1px solid #e2e8f0",
                            textTransform: "uppercase",
                            flexShrink: 0,
                          }}
                        >
                          No Cover
                        </div>
                      )}
                      <span>{item.book_title}</span>
                    </div>
                  </td>
                  <td>
                    {new Date(item.issue_date).toLocaleDateString("en-GB")}
                  </td>
                  <td>{new Date(item.due_date).toLocaleDateString("en-GB")}</td>
                  <td>
                    <Badge
                      text={item.status}
                      type={item.status === "issued" ? "info" : "success"}
                    />
                  </td>
                </tr>
              ))}
              {(!stats?.recentItems || stats.recentItems.length === 0) && (
                <tr>
                  <td colSpan={4} className="empty-state">
                    No recent activity
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </TableWrapper>
      </div>
    </div>
  );
};

export default StudentDashboard;

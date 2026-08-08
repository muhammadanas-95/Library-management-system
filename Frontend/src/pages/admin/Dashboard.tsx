import React, { useState, useEffect } from "react";
import { getAdminStatsApi } from "../../api/auth";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";
import TableWrapper from "../../components/TableWrapper";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await getAdminStatsApi();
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
      <div className="grid-metrics">
        <div className="metric-card">
          <div className="metric-label">Total Books</div>
          <div className="metric-value">{stats?.totalBooks || 0}</div>
          <div className="metric-trend" style={{ color: "#27ae60" }}>
            +24 new this month
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Total Students</div>
          <div className="metric-value">{stats?.totalStudents || 0}</div>
          <div className="metric-trend" style={{ color: "#2980b9" }}>
            98% active status
          </div>
        </div>
        <div className="metric-card" style={{ borderLeftColor: "#e67e22" }}>
          <div className="metric-label">Currently Issued</div>
          <div className="metric-value">{stats?.issuedBooks || 0}</div>
          <div className="metric-trend" style={{ color: "#e67e22" }}>
            {stats?.overdueBooks?.length || 0} overdue returns
          </div>
        </div>
        <div className="metric-card" style={{ borderLeftColor: "#c0392b" }}>
          <div className="metric-label">Unpaid Fines</div>
          <div className="metric-value">Rs. {stats?.totalFines || 0}</div>
          <div className="metric-trend" style={{ color: "#c0392b" }}>
            Students flagged
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: "1rem", fontSize: "1.25rem" }}>
          Recent Issued Books
        </h2>
        <TableWrapper>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Book</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentIssued?.map((item) => (
                <tr key={item.id}>
                  <td>{item.student_name}</td>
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
              {(!stats?.recentIssued || stats.recentIssued.length === 0) && (
                <tr>
                  <td colSpan={5} className="empty-state">
                    No recent activity found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </TableWrapper>
      </div>

      <div className="card">
        <h2
          style={{
            marginBottom: "1rem",
            fontSize: "1.25rem",
            color: "#c0392b",
          }}
        >
          Overdue Books
        </h2>
        <TableWrapper>
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Book Title</th>
                <th>Days Overdue</th>
              </tr>
            </thead>
            <tbody>
              {stats?.overdueBooks?.map((item) => (
                <tr key={item.id}>
                  <td>{item.student_name}</td>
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
                  <td style={{ color: "#c0392b", fontWeight: "bold" }}>
                    {item.days_overdue} days
                  </td>
                </tr>
              ))}
              {(!stats?.overdueBooks || stats.overdueBooks.length === 0) && (
                <tr>
                  <td colSpan={3} className="empty-state">
                    No overdue books at the moment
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

export default Dashboard;

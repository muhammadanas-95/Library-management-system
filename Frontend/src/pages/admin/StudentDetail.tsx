import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getStudent } from "../../api/students";
import { useToast } from "../../context/ToastContext";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";
import TableWrapper from "../../components/TableWrapper";

const StudentDetail = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await getStudent(id);
        setData(response.data);
      } catch (error) {
        showToast("Failed to fetch student details", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id, showToast]);

  if (loading) return <Spinner />;
  if (!data) return <div className="empty-state">Student not found</div>;

  return (
    <div>
      <div
        className="card"
        style={{
          display: "grid",
          gridTemplateColumns: "min-content 1fr",
          gap: "2rem",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "80px",
            height: "80px",
            background: "#eaf2fb",
            borderRadius: "50%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: "2rem",
            color: "#2980b9",
            fontWeight: "bold",
          }}
        >
          {data.name?.charAt(0)}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "1rem",
            flexGrow: 1,
          }}
        >
          <div>
            <div className="metric-label">Full Name</div>
            <div style={{ fontWeight: 600 }}>{data.name}</div>
          </div>
          <div>
            <div className="metric-label">Roll Number</div>
            <div style={{ fontWeight: 600 }}>{data.roll_no}</div>
          </div>
          <div>
            <div className="metric-label">Status</div>
            <Badge
              text={data.status}
              type={data.status === "active" ? "success" : "danger"}
            />
          </div>
          <div>
            <div className="metric-label">Email</div>
            <div style={{ fontSize: "14px" }}>{data.email}</div>
          </div>
          <div>
            <div className="metric-label">Phone</div>
            <div style={{ fontSize: "14px" }}>{data.phone}</div>
          </div>
          <div>
            <div className="metric-label">Department</div>
            <div style={{ fontSize: "14px" }}>{data.department}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: "1rem" }}>Issued Books</h3>
        <TableWrapper>
          <table>
            <thead>
              <tr>
                <th>Book Title</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.issued_books?.map((issued) => (
                <tr key={issued.id}>
                  <td>{issued.book_title}</td>
                  <td>
                    {new Date(issued.issue_date).toLocaleDateString("en-GB")}
                  </td>
                  <td>
                    {new Date(issued.due_date).toLocaleDateString("en-GB")}
                  </td>
                  <td>
                    <Badge
                      text={issued.status}
                      type={issued.status === "issued" ? "info" : "success"}
                    />
                  </td>
                </tr>
              ))}
              {(!data.issued_books || data.issued_books.length === 0) && (
                <tr>
                  <td colSpan={4} className="empty-state">
                    No books issued yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </TableWrapper>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: "1rem" }}>Fines History</h3>
        <TableWrapper>
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Amount</th>
                <th>Created At</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.fines?.map((fine) => (
                <tr key={fine.id}>
                  <td>{fine.book_title}</td>
                  <td>Rs. {fine.amount}</td>
                  <td>
                    {new Date(fine.created_at).toLocaleDateString("en-GB")}
                  </td>
                  <td>
                    <Badge
                      text={fine.status}
                      type={fine.status === "paid" ? "success" : "danger"}
                    />
                  </td>
                </tr>
              ))}
              {(!data.fines || data.fines.length === 0) && (
                <tr>
                  <td colSpan={4} className="empty-state">
                    No fines found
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

export default StudentDetail;

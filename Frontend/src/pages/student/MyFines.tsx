import React, { useState, useEffect } from "react";
import { getMyFines } from "../../api/fines";
import { useToast } from "../../context/ToastContext";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";
import TableWrapper from "../../components/TableWrapper";

const MyFines = () => {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchFines = async () => {
      try {
        const response = await getMyFines();
        setFines(response.data);
      } catch (err) {
        showToast("Failed to fetch fines", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchFines();
  }, [showToast]);

  const unpaidTotal = fines
    .filter((f) => f.status === "unpaid")
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="card">
      {loading ? (
        <Spinner />
      ) : (
        <>
          <TableWrapper>
            <table>
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Days Overdue</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {fines.map((fine) => (
                  <tr key={fine.id}>
                    <td>{fine.book_title}</td>
                    <td>{fine.days_overdue}</td>
                    <td style={{ fontWeight: 600 }}>Rs. {fine.amount}</td>
                    <td>
                      <Badge
                        text={fine.status}
                        type={fine.status === "unpaid" ? "danger" : "success"}
                      />
                    </td>
                  </tr>
                ))}
                {fines.length === 0 && (
                  <tr>
                    <td colSpan={4} className="empty-state">
                      Great! You have no fines
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </TableWrapper>

          {fines.length > 0 && (
            <div
              style={{
                marginTop: "1.5rem",
                textAlign: "right",
                fontSize: "1.125rem",
              }}
            >
              <strong>Total Unpaid:</strong>{" "}
              <span style={{ color: "#c0392b" }}>Rs. {unpaidTotal}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyFines;

import React, { useState, useEffect } from "react";
import { getFines, markFinePaid } from "../../api/fines";
import { useToast } from "../../context/ToastContext";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";
import Modal from "../../components/Modal";
import TableWrapper from "../../components/TableWrapper";

const Fines = () => {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payTarget, setPayTarget] = useState(null);
  const { showToast } = useToast();

  const fetchFines = async () => {
    setLoading(true);
    try {
      const response = await getFines();
      setFines(response.data);
    } catch (err) {
      showToast("Failed to fetch fines", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFines();
  }, []);

  const handlePay = async () => {
    try {
      await markFinePaid(payTarget.id);
      showToast("Fine marked as paid", "success");
      fetchFines();
    } catch (err) {
      showToast("Failed to update status", "error");
    } finally {
      setPayTarget(null);
    }
  };

  const totalUnpaid = fines
    .filter((f) => f.status === "unpaid")
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div>
      <div className="grid-metrics">
        <div className="metric-card" style={{ borderLeftColor: "#e67e22" }}>
          <div className="metric-label">Total Unpaid Amount</div>
          <div className="metric-value">Rs. {totalUnpaid}</div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <Spinner />
        ) : (
          <TableWrapper>
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Book</th>
                  <th>Days Overdue</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {fines.map((fine) => (
                  <tr key={fine.id}>
                    <td>{fine.student_name}</td>
                    <td>{fine.book_title}</td>
                    <td>{fine.days_overdue}</td>
                    <td style={{ fontWeight: 600 }}>Rs. {fine.amount}</td>
                    <td>
                      <Badge
                        text={fine.status}
                        type={fine.status === "unpaid" ? "danger" : "success"}
                      />
                    </td>
                    <td>
                      {fine.status === "unpaid" && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => setPayTarget(fine)}
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {fines.length === 0 && (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      No fines found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </TableWrapper>
        )}
      </div>

      {payTarget && (
        <Modal
          title="Mark as Paid"
          message={`Confirm payment of Rs. ${payTarget.amount} for ${payTarget.student_name}?`}
          onConfirm={handlePay}
          onCancel={() => setPayTarget(null)}
          confirmText="Confirm Payment"
          confirmType="primary"
        />
      )}
    </div>
  );
};

export default Fines;

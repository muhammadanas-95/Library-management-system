import React, { useState, useEffect } from "react";
import { getIssuedBooks, returnBook } from "../../api/issued";
import { useToast } from "../../context/ToastContext";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";
import Modal from "../../components/Modal";
import TableWrapper from "../../components/TableWrapper";

interface IssuedBook {
  id: number;
  student_name: string;
  book_title: string;
  issue_date: string;
  due_date: string;
  status: string;
  fine_amount: number;
}

const IssuedBooks = () => {
  const [issued, setIssued] = useState<IssuedBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [returnTarget, setReturnTarget] = useState<IssuedBook | null>(null);
  const { showToast } = useToast() as {
    showToast: (message: string, type: string) => void;
  };

  const fetchIssued = async () => {
    setLoading(true);
    try {
      const response = await getIssuedBooks({ status: filter });
      setIssued(response.data);
    } catch (err) {
      showToast("Failed to fetch issued books", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssued();
  }, [filter]);

  const handleReturn = async () => {
    if (!returnTarget) return;
    try {
      await returnBook(returnTarget.id);
      showToast("Book returned successfully", "success");
      fetchIssued();
    } catch (err) {
      showToast("Return failed", "error");
    } finally {
      setReturnTarget(null);
    }
  };

  return (
    <div>
      <div className="card">
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <button
            className={`btn ${filter === "all" ? "btn-primary" : "btn-default"}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={`btn ${filter === "overdue" ? "btn-primary" : "btn-default"}`}
            onClick={() => setFilter("overdue")}
          >
            Overdue
          </button>
          <button
            className={`btn ${filter === "returned" ? "btn-primary" : "btn-default"}`}
            onClick={() => setFilter("returned")}
          >
            Returned
          </button>
        </div>

        {loading ? (
          <Spinner />
        ) : (
          <TableWrapper>
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Book</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Fine</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {issued.map((item) => (
                  <tr key={item.id}>
                    <td>{item.student_name}</td>
                    <td>{item.book_title}</td>
                    <td>
                      {new Date(item.issue_date).toLocaleDateString("en-GB")}
                    </td>
                    <td>
                      {new Date(item.due_date).toLocaleDateString("en-GB")}
                    </td>
                    <td>
                      <Badge
                        text={item.status}
                        type={item.status === "issued" ? "info" : "success"}
                      />
                    </td>
                    <td>
                      {item.fine_amount > 0 ? (
                        <span style={{ color: "#c0392b", fontWeight: "bold" }}>
                          Rs. {item.fine_amount}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>
                      {item.status === "issued" && (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => setReturnTarget(item)}
                        >
                          Return
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {issued.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      No records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </TableWrapper>
        )}
      </div>

      {returnTarget && (
        <Modal
          title="Return Book"
          message={`Confirm return of "${returnTarget?.book_title}" from ${returnTarget?.student_name}?`}
          onConfirm={handleReturn}
          onCancel={() => setReturnTarget(null)}
          confirmText="Confirm Return"
          confirmType="success"
        />
      )}
    </div>
  );
};

export default IssuedBooks;

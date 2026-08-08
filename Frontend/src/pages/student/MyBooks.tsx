import React, { useState, useEffect } from "react";
import { getMyBooks } from "../../api/issued";
import { useToast } from "../../context/ToastContext";
import Spinner from "../../components/Spinner";
import TableWrapper from "../../components/TableWrapper";

const MyBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchMyBooks = async () => {
      try {
        const response = await getMyBooks();
        setBooks(response.data);
      } catch (err) {
        showToast("Failed to fetch your books", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchMyBooks();
  }, [showToast]);

  const getDaysDiffStatus = (dueDate) => {
    const diff = Math.ceil(
      (new Date(dueDate).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24),
    );
    if (diff < 0)
      return { text: `${Math.abs(diff)} days overdue`, color: "#c0392b" };
    if (diff <= 3) return { text: `${diff} days left`, color: "#e67e22" };
    return { text: `${diff} days left`, color: "#27ae60" };
  };

  return (
    <div className="card">
      {loading ? (
        <Spinner />
      ) : (
        <TableWrapper>
          <table>
            <thead>
              <tr>
                <th>Book Title</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Remaining Time</th>
                <th>Fine</th>
              </tr>
            </thead>
            <tbody>
              {books.map((item) => {
                const status = getDaysDiffStatus(item.due_date);
                return (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                        }}
                      >
                        {item.book_image_url ? (
                          <img
                            src={item.book_image_url}
                            alt={item.book_title}
                            style={{
                              width: "35px",
                              height: "48px",
                              objectFit: "cover",
                              borderRadius: "4px",
                              border: "1px solid #eee",
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "35px",
                              height: "48px",
                              backgroundColor: "#eef2f7",
                              borderRadius: "4px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.55rem",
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
                        <div>{item.book_title}</div>
                      </div>
                    </td>
                    <td>
                      {new Date(item.issue_date).toLocaleDateString("en-GB")}
                    </td>
                    <td>
                      {new Date(item.due_date).toLocaleDateString("en-GB")}
                    </td>
                    <td style={{ color: status.color, fontWeight: "bold" }}>
                      {status.text}
                    </td>
                    <td>
                      {item.fine_amount > 0 ? (
                        <span style={{ color: "#c0392b", fontWeight: "bold" }}>
                          Rs. {item.fine_amount}
                        </span>
                      ) : (
                        "Rs. 0"
                      )}
                    </td>
                  </tr>
                );
              })}
              {books.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty-state">
                    You don't have any books issued at the moment
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </TableWrapper>
      )}
    </div>
  );
};

export default MyBooks;

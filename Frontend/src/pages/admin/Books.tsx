import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getBooks, deleteBook } from "../../api/books";
import { useToast } from "../../context/ToastContext";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";
import Modal from "../../components/Modal";
import TableWrapper from "../../components/TableWrapper";
import { Edit, Trash2, Plus } from "lucide-react";

const Books = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await getBooks({ search: searchTerm, category });
      setBooks(response.data);
    } catch (error) {
      showToast("Failed to fetch books", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchBooks();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, category]);

  const handleDelete = async () => {
    try {
      await deleteBook(deleteId);
      showToast("Book deleted successfully", "success");
      fetchBooks();
    } catch (error) {
      showToast("Failed to delete book", "error");
    } finally {
      setDeleteId(null);
    }
  };

  const categories = [
    "Urdu",
    "History",
    "Science",
    "Fiction",
    "Islamic",
    "Technology",
  ];

  return (
    <div>
      <div className="page-title">
        Manage Books
        <button
          className="btn btn-primary"
          onClick={() => navigate("/admin/books/add")}
        >
          <Plus size={18} /> Add New Book
        </button>
      </div>

      <div className="card">
        <div className="search-bar">
          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder="Search by title or author..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div style={{ width: "200px" }}>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <Spinner />
        ) : (
          <TableWrapper>
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Available</th>
                  <th>Total</th>
                  <th>Shelf</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.id}>
                    <td style={{ fontWeight: 500 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                        }}
                      >
                        {book.image_url ? (
                          <img
                            src={book.image_url}
                            alt={book.title}
                            style={{
                              width: "40px",
                              height: "55px",
                              objectFit: "cover",
                              borderRadius: "4px",
                              border: "1px solid #eee",
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "40px",
                              height: "55px",
                              backgroundColor: "#eef2f7",
                              borderRadius: "4px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.625rem",
                              color: "#7f8c8d",
                              fontWeight: "bold",
                              border: "1px solid #e2e8f0",
                              textTransform: "uppercase",
                              flexShrink: 0,
                            }}
                          >
                            No Img
                          </div>
                        )}
                        <div>
                          <div>{book.title}</div>
                          <div
                            style={{
                              fontSize: "0.75rem",
                              color: "#95a5a6",
                              fontWeight: "normal",
                            }}
                          >
                            ISBN: {book.isbn}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{book.author}</td>
                    <td>{book.category}</td>
                    <td>{book.available_copies}</td>
                    <td>{book.total_copies}</td>
                    <td>{book.shelf_location}</td>
                    <td className="actions-cell">
                      <button
                        className="btn btn-default"
                        onClick={() => navigate(`/admin/books/edit/${book.id}`)}
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => setDeleteId(book.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {books.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      No books found matching your criteria
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </TableWrapper>
        )}
      </div>

      {deleteId && (
        <Modal
          title="Confirm Deletion"
          message="Are you sure you want to delete this book? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          confirmText="Delete"
          confirmType="danger"
        />
      )}
    </div>
  );
};

export default Books;

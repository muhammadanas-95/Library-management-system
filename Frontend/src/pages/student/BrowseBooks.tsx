import React, { useState, useEffect } from 'react';
import { getBooks } from '../../api/books';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/Badge';
import Spinner from '../../components/Spinner';

const BrowseBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const { showToast } = useToast();

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await getBooks({ search: searchTerm, category });
      setBooks(response.data);
    } catch (error) {
      showToast('Failed to fetch books', 'error');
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

  const categories = ['Urdu', 'History', 'Science', 'Fiction', 'Islamic', 'Technology'];

  return (
    <div>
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
          <div style={{ width: '200px' }}>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <Spinner />
        ) : (
          <div className="books-grid">
            {books.map((book) => (
              <div key={book.id} className="card book-card" style={{ display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', height: '100%' }}>
                {book.available_copies === 0 && (
                  <div className="not-available-overlay" style={{ zIndex: 2 }}>
                    <Badge text="Not Available" type="danger" />
                  </div>
                )}
                
                <div style={{ 
                  height: '180px', 
                  backgroundColor: '#f8fafc', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  borderBottom: '1px solid #e2e8f0', 
                  marginBottom: '1rem',
                  overflow: 'hidden'
                }}>
                  {book.image_url ? (
                    <img 
                      src={book.image_url} 
                      alt={book.title} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  ) : (
                    <div style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      gap: '0.25rem', 
                      color: '#94a3b8' 
                    }}>
                      <div style={{ fontSize: '2.5rem', fontWeight: 'bold', opacity: 0.3 }}>LMS</div>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>No Cover</span>
                    </div>
                  )}
                </div>

                <div style={{ padding: '0 0.5rem 0.5rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <div className="book-title" style={{ fontSize: '1.05rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>{book.title}</div>
                  <div className="book-author" style={{ color: '#64748b', marginBottom: '0.75rem' }}>by {book.author}</div>
                  <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Badge text={book.category} type="info" />
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>ISBN: {book.isbn}</span>
                  </div>
                  <div className="book-info" style={{ marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px dashed #e2e8f0' }}>
                    <span>Shelf: <strong>{book.shelf_location}</strong></span>
                    <span>{book.available_copies} / {book.total_copies} left</span>
                  </div>
                </div>
              </div>
            ))}
            {books.length === 0 && (
              <div className="empty-state" style={{ gridColumn: '1/-1' }}>
                No books found. Try a different search term or category.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowseBooks;

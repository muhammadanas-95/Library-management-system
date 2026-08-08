import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getBook, updateBook } from '../../api/books';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import { BOOK_COVER_ACCEPT, BOOK_COVER_HELP_TEXT } from '../../constants/images';

const EditBook = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    category: '',
    total_copies: 1,
    shelf_location: '',
    image_url: ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await getBook(id);
        const book = response.data;
        setFormData({
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          category: book.category,
          total_copies: book.total_copies,
          shelf_location: book.shelf_location,
          image_url: book.image_url || ''
        });
      } catch (error) {
        showToast('Failed to fetch book details', 'error');
        navigate('/admin/books');
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id, navigate, showToast]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title) newErrors.title = 'Title is required';
    if (!formData.author) newErrors.author = 'Author is required';
    if (!formData.isbn) newErrors.isbn = 'ISBN is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.total_copies || formData.total_copies < 1) newErrors.total_copies = 'At least 1 copy required';
    if (!formData.shelf_location) newErrors.shelf_location = 'Shelf location is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setErrors({});
    try {
      if (imageFile) {
        const data = new FormData();
        data.append('_method', 'PUT'); // Spoof PUT since we are sending file upload over FormData
        data.append('title', formData.title);
        data.append('author', formData.author);
        data.append('isbn', formData.isbn);
        data.append('category', formData.category);
        data.append('total_copies', String(formData.total_copies));
        data.append('shelf_location', formData.shelf_location);
        if (formData.image_url) {
          data.append('image_url', formData.image_url);
        }
        data.append('image', imageFile);
        await updateBook(id, data);
      } else {
        await updateBook(id, {
          ...formData,
          total_copies: Number(formData.total_copies),
          image_url: formData.image_url || null,
        });
      }
      showToast('Book updated successfully', 'success');
      navigate('/admin/books');
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
      const firstError = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(' ')
        : null;
      showToast(firstError || error.response?.data?.message || 'Failed to update book', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = ['Urdu', 'History', 'Science', 'Fiction', 'Islamic', 'Technology'];

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Book Title</label>
            <input name="title" value={formData.title} onChange={handleChange} />
            {errors.title && <div className="form-error">{errors.title}</div>}
          </div>

          <div className="form-group">
            <label>Author</label>
            <input name="author" value={formData.author} onChange={handleChange} />
            {errors.author && <div className="form-error">{errors.author}</div>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>ISBN</label>
              <input name="isbn" value={formData.isbn} onChange={handleChange} />
              {errors.isbn && <div className="form-error">{errors.isbn}</div>}
            </div>
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && <div className="form-error">{errors.category}</div>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Total Copies</label>
              <input name="total_copies" type="number" min="1" value={formData.total_copies} onChange={handleChange} />
              {errors.total_copies && <div className="form-error">{errors.total_copies}</div>}
            </div>
            <div className="form-group">
              <label>Shelf Location</label>
              <input name="shelf_location" value={formData.shelf_location} onChange={handleChange} />
              {errors.shelf_location && <div className="form-error">{errors.shelf_location}</div>}
            </div>
          </div>

          {formData.image_url && (
            <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <img 
                src={formData.image_url} 
                alt="Current Cover" 
                style={{ width: '80px', height: '110px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ddd' }} 
              />
              <div>
                <span style={{ fontSize: '0.875rem', color: '#666' }}>Current Cover Preview</span>
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Book Cover Image URL (Optional)</label>
              <input 
                name="image_url" 
                value={formData.image_url} 
                onChange={handleChange} 
                placeholder="e.g. https://example.com/cover.jpg" 
              />
              {errors.image_url && <div className="form-error">{errors.image_url}</div>}
            </div>
            <div className="form-group">
              <label>Or Upload Cover Image (Optional)</label>
              <input 
                type="file" 
                accept={BOOK_COVER_ACCEPT} 
                style={{ padding: '0.35rem 0' }}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setImageFile(e.target.files[0]);
                  }
                }} 
              />
              <small>{imageFile ? imageFile.name : BOOK_COVER_HELP_TEXT}</small>
              {errors.image && <div className="form-error">{errors.image}</div>}
            </div>
          </div>

          <div className="actions-cell" style={{ marginTop: '1.5rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-default" onClick={() => navigate('/admin/books')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Updating...' : 'Update Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBook;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addBook } from '../../api/books';
import { useToast } from '../../context/ToastContext';
import { BOOK_COVER_ACCEPT, BOOK_COVER_HELP_TEXT } from '../../constants/images';

const AddBook = () => {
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
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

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
    setApiError('');
    try {
      if (imageFile) {
        const data = new FormData();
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
        await addBook(data);
      } else {
        await addBook({
          ...formData,
          total_copies: Number(formData.total_copies),
          image_url: formData.image_url || null,
        });
      }
      showToast('Book added successfully', 'success');
      navigate('/admin/books');
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
      const firstError = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(' ')
        : null;
      const message = firstError || error.response?.data?.message || 'Failed to add book';
      setApiError(message);
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = ['Urdu', 'History', 'Science', 'Fiction', 'Islamic', 'Technology'];

  return (
    <div>
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        {apiError && <div className="form-error-block">{apiError}</div>}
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
              <input name="shelf_location" value={formData.shelf_location} onChange={handleChange} placeholder="e.g. A1-04" />
              {errors.shelf_location && <div className="form-error">{errors.shelf_location}</div>}
            </div>
          </div>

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
              {isSubmitting ? 'Adding...' : 'Add Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBook;

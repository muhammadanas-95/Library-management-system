import React, { useState, useEffect } from 'react';
import { getBooks } from '../../api/books';
import { getStudents } from '../../api/students';
import { issueBook } from '../../api/issued';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';

const IssueBook = () => {
  const [rollNo, setRollNo] = useState('');
  const [student, setStudent] = useState(null);
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const today = new Date().toISOString().split('T')[0];
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 14);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await getBooks({ available: true });
        setBooks(response.data);
      } catch (err) {
        showToast('Failed to fetch available books', 'error');
      }
    };
    fetchBooks();
  }, [showToast]);

  const handleRollLookup = async () => {
    if (!rollNo) return;
    setIsLookingUp(true);
    setStudent(null);
    setError('');
    
    try {
      const response = await getStudents(); 
      // In a real API we would have a specific search by roll_no endpoint
      const found = response.data.find(s => s.roll_no === rollNo);
      if (found) {
        setStudent(found);
      } else {
        setError('Student with this roll number not found');
      }
    } catch (err) {
      showToast('Lookup failed', 'error');
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!student) return setError('Please select a valid student');
    if (!selectedBook) return setError('Please select a book');
    if (!dueDate) return setError('Please select a due date');

    setIsSubmitting(true);
    setError('');
    try {
      await issueBook({
        student_id: student.id,
        book_id: selectedBook,
        due_date: dueDate
      });
      showToast('Book issued successfully', 'success');
      setRollNo('');
      setStudent(null);
      setSelectedBook('');
      setDueDate('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to issue book');
      showToast(err.response?.data?.message || 'Failed to issue book', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '500px', margin: '0 auto' }}>
      {error && <div className="form-error-block">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Student Roll Number</label>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '4px' }}>
            <input 
              type="text" 
              value={rollNo} 
              onChange={(e) => setRollNo(e.target.value)} 
              onBlur={handleRollLookup}
              placeholder="e.g. 2023-CS-01"
              style={{ flexGrow: 1, marginTop: 0 }}
            />
            {isLookingUp && <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>}
          </div>
          {student && (
            <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#f0f7ff', borderRadius: '4px', fontSize: '14px' }}>
              <strong>Student:</strong> {student.name} ({student.department})
              {student.status !== 'active' && <span style={{ color: '#c0392b', marginLeft: '0.5rem' }}>Account Suspended</span>}
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Select Book</label>
          <select value={selectedBook} onChange={(e) => setSelectedBook(e.target.value)}>
            <option value="">Choose a book...</option>
            {books.map(book => (
              <option key={book.id} value={book.id}>
                {book.title} ({book.available_copies} available)
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Due Date</label>
          <input 
            type="date" 
            min={today} 
            max={maxDateStr} 
            value={dueDate} 
            onChange={(e) => setDueDate(e.target.value)} 
          />
          <small style={{ color: '#777', fontSize: '11px' }}>Maximum 14 days from today</small>
        </div>

        <button 
          type="submit" 
          className="btn btn-primary" 
          style={{ width: '100%', marginTop: '1rem' }}
          disabled={isSubmitting || !student || student.status !== 'active'}
        >
          {isSubmitting ? 'Processing...' : 'Issue Book'}
        </button>
      </form>
    </div>
  );
};

export default IssueBook;

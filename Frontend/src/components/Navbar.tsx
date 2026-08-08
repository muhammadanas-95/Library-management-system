import React from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ title }) => {
  const { currentUser } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-title">{title}</div>
      <div className="navbar-user">
        <div className="user-info">
          <div className="user-name">{currentUser?.name}</div>
          <div className="user-role-badge">
            {currentUser?.role === 'admin' ? 'Chief Librarian' : 'Student Member'}
          </div>
        </div>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e2e8f0', border: '1px solid #cbd5e1', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', color: '#64748b' }}>
          {currentUser?.name?.charAt(0)}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

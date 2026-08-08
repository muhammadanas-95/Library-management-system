import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  LogOut, 
  ArrowUpRight, 
  History, 
  Banknote,
  Search,
  BookMarked,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ role }) => {
  const { logout, currentUser } = useAuth();

  const adminLinks = [
    { type: 'label', label: 'Main Menu' },
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/books', icon: BookOpen, label: 'Manage Books' },
    { to: '/admin/students', icon: Users, label: 'Manage Students' },
    { type: 'label', label: 'Circulation' },
    { to: '/admin/issue', icon: ArrowUpRight, label: 'Issue Book' },
    { to: '/admin/issued', icon: History, label: 'Issued List' },
    { to: '/admin/fines', icon: Banknote, label: 'Fines & Fees' },
  ];

  const studentLinks = [
    { type: 'label', label: 'Library' },
    { to: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/student/books', icon: Search, label: 'Browse Books' },
    { to: '/student/my-books', icon: BookMarked, label: 'My Books' },
    { type: 'label', label: 'Account' },
    { to: '/student/fines', icon: Banknote, label: 'My Fines' },
    { to: '/student/profile', icon: User, label: 'My Profile' },
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">L</div>
        <span className="text-lg font-semibold tracking-wide">Library System</span>
      </div>
      <nav className="sidebar-nav">
        {links.map((link, idx) => (
          link.type === 'label' ? (
            <div key={`label-${idx}`} className="nav-group-label">{link.label}</div>
          ) : (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <link.icon size={18} />
              {link.label}
            </NavLink>
          )
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="logout-btn" onClick={logout}>
          Logout {currentUser?.role === 'admin' ? 'Admin' : 'Student'}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

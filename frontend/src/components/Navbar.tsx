import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand">📧 Interest Updates</div>
        <div className="navbar-nav">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/interests">My Interests</Link>
          <span>Hello, {user?.firstName || user?.email}!</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
};

import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import './Header.css';

export default function Header() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="header-logo">
          Issue Tracker
        </Link>
        <nav className="header-nav">
          {user && (
            <>
              <span className="header-user">{user.name}</span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
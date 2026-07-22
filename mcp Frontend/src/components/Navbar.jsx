import { Link, useNavigate } from 'react-router-dom';
import { isAuthenticated, logout, getUser } from '../utils/auth';
import './Navbar.css';

function Navbar() {
  const navigate = useNavigate();

  const authed = isAuthenticated();
  const user = getUser();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">

        {authed && user && (
          <div className="navbar__user">
            <span className="navbar__avatar">
              {user.name?.charAt(0).toUpperCase()}
            </span>

            <span className="navbar__username">
              Welcome, {user.name}
            </span>
          </div>
        )}

        {authed ? (
          <div className="navbar__actions">
            <Link to="/chat" className="navbar__cta">
              Open Assistant
            </Link>

            <button className="navbar__cta" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        ) : (
          <Link to="/login" className="navbar__cta">
            Sign In
          </Link>
        )}

      </div>
    </header>
  );
}

export default Navbar;
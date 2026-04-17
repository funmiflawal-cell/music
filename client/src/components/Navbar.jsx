import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, logout, isArtist } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container container">
        <Link to="/" className="navbar-logo">
          🎵 MusicPlatform
        </Link>

        <div className="navbar-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/songs" className="nav-link">Songs</Link>
          <Link to="/artists" className="nav-link">Artists</Link>
          
          {isAuthenticated ? (
            <>
              {isArtist && (
                <Link to="/upload" className="nav-link nav-btn primary">
                  Upload Music
                </Link>
              )}
              <Link to="/profile" className="nav-link">
                {user?.username || 'Profile'}
              </Link>
              <button onClick={handleLogout} className="nav-link nav-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link nav-btn">
                Login
              </Link>
              <Link to="/register" className="nav-link nav-btn primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

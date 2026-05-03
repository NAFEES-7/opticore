import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/helpers';
import toast from 'react-hot-toast';
import styles from './Navbar.module.css';

export default function Navbar({ transparent = false }) {
  const { isAuthenticated, role, currentEntity, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getDashboardLink = () => {
    if (role === 'student') return '/student/dashboard';
    if (role === 'college') return '/college/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/';
  };

  return (
    <nav className={`${styles.nav} ${transparent ? styles.transparent : ''}`}>
      <div className={styles.inner}>
        {/* Brand */}
        <Link to="/" className={styles.brand}>
          Opti<span>Core</span>
        </Link>

        {/* Desktop Links */}
        <div className={styles.links}>
          <Link to="/events" className={`${styles.link} ${location.pathname === '/events' ? styles.active : ''}`}>
            Events
          </Link>
          <Link to="/#about" className={styles.link}>About</Link>
          <Link to="/#contact" className={styles.link}>Contact</Link>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          {isAuthenticated ? (
            <div className={styles.userMenu}>
              <Link to={getDashboardLink()} className={styles.dashLink}>
                <div className={styles.avatar}>
                  {getInitials(currentEntity?.name)}
                </div>
                <span className={styles.userName}>{currentEntity?.name}</span>
              </Link>
              <button className={styles.logoutBtn} onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link to="/student/login" className={styles.btnOutline}>
                Student Login
              </Link>
              <Link to="/college/login" className={styles.btnAccent}>
                College Login
              </Link>
            </>
          )}

          {/* Hamburger */}
          <button className={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className={styles.mobileMenu}>
          <Link to="/events" onClick={() => setMenuOpen(false)}>Events</Link>
          {!isAuthenticated ? (
            <>
              <Link to="/student/login" onClick={() => setMenuOpen(false)}>Student Login</Link>
              <Link to="/college/login" onClick={() => setMenuOpen(false)}>College Login</Link>
              <Link to="/college/register" onClick={() => setMenuOpen(false)}>Register College</Link>
            </>
          ) : (
            <>
              <Link to={getDashboardLink()} onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <button onClick={() => { handleLogout(); setMenuOpen(false); }}>Logout</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

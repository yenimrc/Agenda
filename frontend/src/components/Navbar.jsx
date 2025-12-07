import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaTasks, FaCalendarAlt, FaBell, FaStickyNote, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { authService } from '../services/auth';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <FaTasks className="navbar-icon" />
          <span>Agenda Inteligente</span>
        </Link>

        {user ? (
          <>
            <div className="navbar-links">
              <Link to="/tasks" className="nav-link">
                <FaTasks /> Tareas
              </Link>
              <Link to="/calendar" className="nav-link">
                <FaCalendarAlt /> Calendario
              </Link>
              <Link to="/reminders" className="nav-link">
                <FaBell /> Recordatorios
              </Link>
            </div>

            <div className="navbar-user">
              <span className="user-name">
                <FaUser /> {user.name}
              </span>
              <button onClick={handleLogout} className="logout-btn">
                <FaSignOutAlt /> Salir
              </button>
            </div>
          </>
        ) : (
          <div className="navbar-auth">
            <Link to="/login" className="nav-link">Ingresar</Link>
            <Link to="/register" className="nav-link register">Registrarse</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

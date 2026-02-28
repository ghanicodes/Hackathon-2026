import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Header.css';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setShowMenu(false);
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'ADMIN':
        return '#e74c3c';
      case 'DOCTOR':
        return '#2ecc71';
      case 'RECEPTIONIST':
        return '#9b59b6';
      case 'PATIENT':
        return '#3498db';
      default:
        return '#95a5a6';
    }
  };

  const getRoleName = (role) => {
    const roles = {
      ADMIN: 'Administrator',
      DOCTOR: 'Doctor',
      RECEPTIONIST: 'Receptionist',
      PATIENT: 'Patient',
    };
    return roles[role] || role;
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <div className="logo">
            <h2>AI Clinic</h2>
          </div>
        </div>

        <div className="header-right">
          <div className="user-info">
            <div
              className="role-badge"
              style={{ backgroundColor: getRoleColor(user?.role) }}
            >
              {getRoleName(user?.role)?.charAt(0)}
            </div>
            <div className="user-details">
              <p className="user-name">{user?.userName || 'User'}</p>
              <p className="user-role">{getRoleName(user?.role)}</p>
            </div>
          </div>

          <div className="menu-wrapper">
            <button
              className="menu-button"
              onClick={() => setShowMenu(!showMenu)}
            >
              ⋮
            </button>

            {showMenu && (
              <div className="dropdown-menu">
                <button
                  className="menu-item"
                  onClick={() => {
                    // Navigate to profile or settings
                    setShowMenu(false);
                  }}
                >
                  Profile Settings
                </button>
                <button className="menu-item" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const SideBar = ({ user }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user_data');
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    
    <div className="account-sidebar">
      <div className="sidebar-header">
        <div className="user-avatar">
          <i className="fas fa-user-circle"></i>
        </div>
        <div className="user-info">
          <h4>{user?.firstName} {user?.lastName}</h4>
          <p>{user?.email}</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        <ul>
          <li className={isActive('/account-area') ? 'active' : ''}>
            <Link to="/account-area">
              <i className="fas fa-tachometer-alt"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          <li className={isActive('/account-area/orders') ? 'active' : ''}>
            <Link to="/account-area/orders">
              <i className="fas fa-shopping-bag"></i>
              <span>My Orders</span>
            </Link>
          </li>
          <li className={isActive('/account-area/profile') ? 'active' : ''}>
            <Link to="/account-area/profile">
              <i className="fas fa-user-edit"></i>
              <span>Edit Profile</span>
            </Link>
          </li>
          <li className={isActive('/account-area/addresses') ? 'active' : ''}>
            <Link to="/account-area/addresses">
              <i className="fas fa-map-marker-alt"></i>
              <span>Addresses</span>
            </Link>
          </li>
          <li className={isActive('/account-area/wishlist') ? 'active' : ''}>
            <Link to="/account-area/wishlist">
              <i className="fas fa-heart"></i>
              <span>Wishlist</span>
            </Link>
          </li>
          <li className={isActive('/account-area/reviews') ? 'active' : ''}>
            <Link to="/account-area/reviews">
              <i className="fas fa-star"></i>
              <span>My Reviews</span>
            </Link>
          </li>
          <li className={isActive('/account-area/reset-password') ? 'active' : ''}>
            <Link to="/account-area/reset-password">
              <i className="fas fa-cog"></i>
              <span>Settings</span>
            </Link>
          </li>
          <li>
            <button onClick={handleLogout} className="logout-btn">
              <i className="fas fa-sign-out-alt"></i>
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default SideBar;

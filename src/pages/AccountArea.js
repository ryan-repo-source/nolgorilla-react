import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../helpers/api';

const AccountArea = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      navigate('/account');
      return;
    }
    fetchUserProfile();
  }, [navigate]);

  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/user/profile');
      setUser(response.data.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user_data');
        navigate('/account');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const fetchOrderCount = async () => {
    try {
      if (!user?.id) return;

      const response = await api.post('orders/listing-order', { user_id: user.id });
      const orders = response?.data?.data?.order || [];
      setOrderCount(orders.length);
    } catch (error) {
      console.error('Failed to fetch order count:', error);
    }
  };

  fetchOrderCount();
}, [user]);


  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user_data');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="account-loading">
        <div className="loading-spinner"></div>
        <p>Loading your account...</p>
      </div>
    );
  }

  return (
    <>
      <section>
        <div className="inner-banner-sec">
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-12 col-12">
                <div className="inner-banner-heading wow fadeInLeft" data-wow-duration="2s">
                  <h2>My Account</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="account-area-section">
        <div className="container">
          <div className="row">
            {/* Sidebar */}
            <div className="col-lg-3 col-md-4 col-12">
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
                    <li className="active">
                      <Link to="/account-area">
                        <i className="fas fa-tachometer-alt"></i>
                        <span>Dashboard</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/account-area/orders">
                        <i className="fas fa-shopping-bag"></i>
                        <span>My Orders</span>
                      </Link>
                    </li>
                      <li className="/account-area/user-reviews"><Link to="/account-area/user-reviews"><i className="fas fa-star"></i> My Reviews</Link></li>
                    <li>
                      <Link to="/account-area/profile">
                        <i className="fas fa-user-edit"></i>
                        <span>Edit Profile</span>
                      </Link>
                    </li>
                     {/*   <li>
                      <Link to="/account-area/addresses">
                        <i className="fas fa-map-marker-alt"></i>
                        <span>Addresses</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/account-area/wishlist">
                        <i className="fas fa-heart"></i>
                        <span>Wishlist</span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/account-area/reviews">
                        <i className="fas fa-star"></i>
                        <span>My Reviews</span>
                      </Link>
                    </li> */}
                    <li>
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
            </div>

            {/* Main Content */}
            <div className="col-lg-9 col-md-8 col-12">
              <div className="account-main-content">
                {/* Welcome Section */}
                <div className="welcome-section">
                  <div className="welcome-header">
                    <h2>Welcome back, {user?.firstName}!</h2>
                    <p>Manage your account and track your orders from your personal dashboard.</p>
                  </div>
                  
                  <div className="row">
                    <div className="col-lg-4 col-md-6 col-12">
                        <div className="dashboard-card">
                          <div className="card-icon">
                            <i className="fas fa-shopping-bag"></i>
                          </div>
                          <div className="card-content">
                            <h3>{orderCount}</h3>
                            <p>Total Orders</p>
                          </div>
                          <Link to="/account-area/orders" className="card-link">
                            View Orders <i className="fas fa-arrow-right"></i>
                          </Link>
                        </div>
                      </div>

                      {/*
                      <div className="col-lg-4 col-md-6 col-12">
                        <div className="dashboard-card">
                          <div className="card-icon">
                            <i className="fas fa-heart"></i>
                          </div>
                          <div className="card-content">
                            <h3>0</h3>
                            <p>Wishlist Items</p>
                          </div>
                          <Link to="/account-area/wishlist" className="card-link">
                            View Wishlist <i className="fas fa-arrow-right"></i>
                          </Link>
                        </div>
                      </div>
                      */}
                    
                    <div className="col-lg-4 col-md-6 col-12">
                      <div className="dashboard-card">
                        <div className="card-icon">
                          <i className="fas fa-star"></i>
                        </div>
                        <div className="card-content">
                          <h3>0</h3>
                          <p>Reviews Written</p>
                        </div>
                        <Link to="/account-area/reviews" className="card-link">
                          View Reviews <i className="fas fa-arrow-right"></i>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Account Info */}
                <div className="account-info-section">
                  <h3>Account Information</h3>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Full Name</label>
                      <span>{user?.firstName} {user?.lastName}</span>
                    </div>
                    <div className="info-item">
                      <label>Email Address</label>
                      <span>{user?.email}</span>
                    </div>
                    <div className="info-item">
                      <label>Member Since</label>
                      <span>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
                    </div>
                    <div className="info-item">
                      <label>Account Status</label>
                      <span className="status-active">Active</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AccountArea;
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../helpers/api';

const Profile = () => {
  const [user, setUser] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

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
      const data = response.data.data;
      setUser({
        first_name: data.firstName || '',
        last_name: data.lastName || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
      });
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user_data');
        navigate('/account');
      } else {
        setError('Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccessMsg('');

    if (!user.first_name || !user.last_name || !user.email) {
      setError('First name, last name, and email are required.');
      setSaving(false);
      return;
    }

    try {
      await api.put('/user/profile', {
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phone: user.phone,
        address: user.address,
      });
      setSuccessMsg('Profile updated successfully!');
    } catch (err) {
      setError('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user_data');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="account-loading">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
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
                <div
                  className="inner-banner-heading wow fadeInLeft"
                  data-wow-duration="2s"
                >
                  <h2>User Profile</h2>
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
                    <h4>{user.first_name} {user.last_name}</h4>
                    <p>{user.email}</p>
                  </div>
                </div>

                <nav className="sidebar-nav">
                  <ul>
                    <li>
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

                    <li className="/account-area/user-reviews">
                      <Link to="/account-area/reviews">
                      <i className="fas fa-star"></i> My Reviews
                      </Link>
                    </li>

                    <li className="active">
                      <Link to="/account-area/profile">
                        <i className="fas fa-user-edit"></i>
                        <span>Edit Profile</span>
                      </Link>
                    </li>
                    
                    {/* Uncomment if needed
                    <li>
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
                <h3>Edit Profile</h3>

                {error && <p style={{ color: 'red' }}>{error}</p>}
                {successMsg && <p style={{ color: 'green' }}>{successMsg}</p>}

                <form onSubmit={handleSubmit} style={{ maxWidth: 600 }}>
                  <div className="form-group">
                    <label>First Name</label>
                    <input
                      type="text"
                      name="first_name"
                      value={user.first_name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={user.last_name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      name="email"
                      value={user.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="text"
                      name="phone"
                      value={user.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={user.address}
                      onChange={handleChange}
                      rows={3}
                    />
                  </div>

                  <button type="submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Profile;

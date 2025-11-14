import React, { useState, useEffect } from 'react';
import { useNavigate ,Link } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { omit } from 'lodash';
import api from '../helpers/api';
import axios from 'axios';

const Reset_password = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [data, setData] = useState({
    id: JSON.parse(localStorage.getItem('login_data'))?.id || '',
    old_password: '',
    password: '',
    confirm_password: ''
  });

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [visibility, setVisibility] = useState({
    old_password: false,
    password: false,
    confirm_password: false
  });

  const [errors, setErrors] = useState({});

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

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user_data');
    navigate('/');
  };

  const toggleVisibility = (field) => {
    setVisibility(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const setVal = (e) => {
    const { name, value } = e.target;
    setData(prev => ({ ...prev, [name]: value }));
    validate(name, value);
  };

  const validate = (name, value) => {
    switch (name) {
      case 'password':
        if (!/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9]).{8,}$/.test(value)) {
          setErrors(prev => ({
            ...prev,
            password: 'Password must contain at least 8 characters including uppercase, lowercase, and a number.'
          }));
        } else {
          setErrors(prev => omit(prev, 'password'));
        }
        break;
      case 'confirm_password':
        if (value !== data.password) {
          setErrors(prev => ({ ...prev, confirm_password: 'Passwords do not match.' }));
        } else {
          setErrors(prev => omit(prev, 'confirm_password'));
        }
        break;
      default:
        break;
    }
  };

const ResetPass = async (e) => {
  e.preventDefault();
  setMessage('');
  setMessageType('');

  try {
    const token = localStorage.getItem('accessToken');

const resp = await api.post('user/profile/change-password', {
  currentPassword: data.old_password,
  newPassword: data.password,
});

    if (resp.data.status === '200') {
      setMessage('Password changed successfully.');
      setMessageType('success');
      setData({ ...data, old_password: '', password: '', confirm_password: '' });
    } else {
      setMessage(resp.data.message || 'Error updating password.');
      setMessageType('error');
    }
  } catch (error) {
    setMessage(error.response?.data?.message || 'Server error. Please try again.');
    setMessageType('error');
  }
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
                  <h2>Reset Password</h2>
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
                    <li><Link to="/account-area"><i className="fas fa-tachometer-alt"></i> Dashboard</Link></li>
                    <li><Link to="/account-area/orders"><i className="fas fa-shopping-bag"></i> My Orders</Link></li>
                      <li className="/account-area/user-reviews"><Link to="/account-area/user-reviews"><i className="fas fa-star"></i> My Reviews</Link></li>
                    <li><Link to="/account-area/profile"><i className="fas fa-user-edit"></i> Edit Profile</Link></li>
          
                    <li className="active"><Link to="/account-area/reset-password"><i className="fas fa-cog"></i> Settings</Link></li>
                    <li><button onClick={handleLogout} className="logout-btn"><i className="fas fa-sign-out-alt"></i> Logout</button></li>
                  </ul>
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="col-lg-9 col-md-8 col-12">
              <div className="account-main-content">
                <h3 className="mb-4">Update Your Password</h3>
                <form onSubmit={ResetPass}>
                  <div className="form-grp mb-4">
                    <label>Old Password</label>
                    <div className="password-field">
                      <input type={visibility.old_password ? 'text' : 'password'} name="old_password" value={data.old_password} onChange={setVal} required />
                      <span onClick={() => toggleVisibility('old_password')}>
                        {visibility.old_password ? <FaEyeSlash /> : <FaEye />}
                      </span>
                    </div>
                  </div>
                  <div className="form-grp mb-4">
                    <label>New Password</label>
                    <div className="password-field">
                      <input type={visibility.password ? 'text' : 'password'} name="password" value={data.password} onChange={setVal} required />
                      <span onClick={() => toggleVisibility('password')}>
                        {visibility.password ? <FaEyeSlash /> : <FaEye />}
                      </span>
                    </div>
                    {errors.password && <div className="errorr">{errors.password}</div>}
                  </div>
                  <div className="form-grp mb-4">
                    <label>Confirm Password</label>
                    <div className="password-field">
                      <input type={visibility.confirm_password ? 'text' : 'password'} name="confirm_password" value={data.confirm_password} onChange={setVal} required />
                      <span onClick={() => toggleVisibility('confirm_password')}>
                        {visibility.confirm_password ? <FaEyeSlash /> : <FaEye />}
                      </span>
                    </div>
                    {errors.confirm_password && <div className="errorr">{errors.confirm_password}</div>}
                  </div>

                  <button type="submit" className="btn btn-primary">Update Password</button>

                  {message && (
                    <p className={`message mt-3 ${messageType === "success" ? 'success-message' : 'error-message'}`}>
                      {message}
                    </p>
                  )}
                </form>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
};

export default Reset_password;

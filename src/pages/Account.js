import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../helpers/api'; // Your custom axios instance

const Account = () => {
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // Separate error/success states
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      navigate('/account-area');
    }
  }, [navigate]);

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData({ ...loginData, [name]: value });
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData({ ...registerData, [name]: value });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginSuccess('');
    setRegisterError('');
    setRegisterSuccess('');

    if (!loginData.email || !loginData.password) {
      setLoginError('Email and password are required');
      return;
    }

    try {
      const response = await api.post('/user/auth/login', loginData);
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('user_data', JSON.stringify(response.data.data));
      setLoginSuccess('Login successful!');
      setTimeout(() => navigate('/account-area'), 1000);
    } catch (err) {
      if (err.response && err.response.data) {
        setLoginError(err.response.data.message || 'Invalid email or password');
      } else {
        setLoginError('Something went wrong, please try again.');
      }
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegisterError('');
    setRegisterSuccess('');
    setLoginError('');
    setLoginSuccess('');

    if (!registerData.firstName || !registerData.lastName || !registerData.email || !registerData.password) {
      setRegisterError('All fields are required');
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      setRegisterError('Passwords do not match');
      return;
    }

    if (registerData.password.length < 6) {
      setRegisterError('Password must be at least 6 characters long');
      return;
    }

    try {
      const response = await api.post('/user/register', {
        firstName: registerData.firstName,
        lastName: registerData.lastName,
        email: registerData.email,
        password: registerData.password,
      });

      setRegisterSuccess('Registration successful! You can now log in.');
      setRegisterData({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
    } catch (err) {
      if (err.response && err.response.data) {
        setRegisterError(err.response.data.message || 'Error registering user');
      } else {
        setRegisterError('Something went wrong, please try again.');
      }
    }
  };

  return (
    <>
      <section>
        <div className="inner-banner-sec">
          <div className="container">
            <div className="row">
              <div className="col-lg-12 col-md-12 col-12">
                <div className="inner-banner-heading wow fadeInLeft" data-wow-duration="2s">
                  <h2>Login - Signup</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="login-sec">
          <div className="container">
            <div className="row">
              {/* Login Form */}
              <div className="col-lg-6 col-md-6 col-12">
                <div className="login-box wow fadeInLeft" data-wow-duration="2s">
                  <form onSubmit={handleLoginSubmit}>
                    <h2>Log in Your Account</h2>
                    <input
                      type="email"
                      name="email"
                      placeholder="Email Address"
                      value={loginData.email}
                      onChange={handleLoginChange}
                    />
                    <input
                      type="password"
                      name="password"
                      placeholder="Password"
                      value={loginData.password}
                      onChange={handleLoginChange}
                    />
                    <button type="submit">Login</button>

                    {/* Messages */}
                    {loginError && <div className="error" style={{ color: 'red', marginTop: '10px' }}>{loginError}</div>}
                    {loginSuccess && <div className="success" style={{ color: 'green', marginTop: '10px' }}>{loginSuccess}</div>}

                    <ul>
                      <li><label><input type="checkbox" name="remember" /> Remind Me</label></li>
                   <li><Link to="/forgot-password">Forgot Password?</Link></li>
                    </ul>
                  </form>
                </div>
              </div>

              {/* Register Form */}
              <div className="col-lg-6 col-md-6 col-12">
                <div className="login-box signup wow fadeInRight" data-wow-duration="2s">
                  <form onSubmit={handleRegisterSubmit}>
                    <h2>Register Your Account</h2>
                    <div className="row">
                      <div className="col-lg-6 col-md-6 col-12">
                        <input
                          type="text"
                          name="firstName"
                          placeholder="First Name"
                          value={registerData.firstName}
                          onChange={handleRegisterChange}
                        />
                      </div>
                      <div className="col-lg-6 col-md-6 col-12">
                        <input
                          type="text"
                          name="lastName"
                          placeholder="Last Name"
                          value={registerData.lastName}
                          onChange={handleRegisterChange}
                        />
                      </div>
                      <div className="col-lg-12 col-md-12 col-12">
                        <input
                          type="email"
                          name="email"
                          placeholder="Email Address"
                          value={registerData.email}
                          onChange={handleRegisterChange}
                        />
                      </div>
                      <div className="col-lg-12 col-md-12 col-12">
                        <input
                          type="password"
                          name="password"
                          placeholder="Enter Password"
                          value={registerData.password}
                          onChange={handleRegisterChange}
                        />
                      </div>
                      <div className="col-lg-12 col-md-12 col-12">
                        <input
                          type="password"
                          name="confirmPassword"
                          placeholder="Retype Password"
                          value={registerData.confirmPassword}
                          onChange={handleRegisterChange}
                        />
                      </div>
                      <div className="col-lg-12 col-md-12 col-12">
                        <div className="by-creating">
                          <p>By creating an account, you agree to our <Link to="#">Terms & Conditions</Link></p>
                        </div>
                      </div>
                    </div>
                    <button type="submit">Create Account</button>

                    {/* Messages */}
                    {registerError && <div className="error" style={{ color: 'red', marginTop: '10px' }}>{registerError}</div>}
                    {registerSuccess && <div className="success" style={{ color: 'green', marginTop: '10px' }}>{registerSuccess}</div>}
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Account;

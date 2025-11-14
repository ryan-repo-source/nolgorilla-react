import React, { useState } from 'react';
import api from '../helpers/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    if (!email) return setErr('Email is required');

    try {
      await api.post('/user/auth/forgot-password', { email });
      setMsg('If that email exists, a reset link has been sent.');
    } catch {
      // Keep message generic
      setMsg('If that email exists, a reset link has been sent.');
    }
  };

  return (
    <section className="login-sec">
      <div className="container">
        <div className="login-box">
          <form onSubmit={onSubmit}>
            <h2>Forgot Password</h2>
            <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} />
            <button type="submit">Send Reset Link</button>
            {err && <div style={{ color: 'red', marginTop: 10 }}>{err}</div>}
            {msg && <div style={{ color: 'green', marginTop: 10 }}>{msg}</div>}
          </form>
        </div>
      </div>
    </section>
  );
};

export default ForgotPassword;

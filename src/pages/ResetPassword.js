import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../helpers/api';

const ResetPassword = () => {
  const [sp] = useSearchParams();
  const navigate = useNavigate();

  const token = sp.get('token') || '';
  const email = sp.get('email') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    const verify = async () => {
      setVerifying(true);
      setErr(''); setMsg('');
      try {
        await api.get('/user/auth/forgot-password/verify', { params: { token, email } });
        setVerifying(false);
      } catch {
        setErr('Invalid or expired link.');
        setVerifying(false);
      }
    };
    if (token && email) verify();
    else { setErr('Invalid link'); setVerifying(false); }
  }, [token, email]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    if (!newPassword || !confirm) return setErr('All fields are required');
    if (newPassword.length < 6) return setErr('Password must be at least 6 characters');
    if (newPassword !== confirm) return setErr('Passwords do not match');

    try {
      await api.post('/user/auth/reset-password', { token, email, newPassword });
      setMsg('Password reset successful. You can now log in.');
      setTimeout(() => navigate('/account'), 1200);
    } catch (e) {
      setErr(e?.response?.data?.message || 'Unable to reset password');
    }
  };

  if (verifying) return <div style={{ padding: 40 }}>Verifying link…</div>;

  return (
    <section className="login-sec">
      <div className="container">
        <div className="login-box">
          <form onSubmit={onSubmit}>
            <h2>Set New Password</h2>
            <input type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
            <input type="password" placeholder="Confirm Password" value={confirm} onChange={e => setConfirm(e.target.value)} />
            <button type="submit">Reset Password</button>
            {err && <div style={{ color: 'red', marginTop: 10 }}>{err}</div>}
            {msg && <div style={{ color: 'green', marginTop: 10 }}>{msg}</div>}
          </form>
        </div>
      </div>
    </section>
  );
};

export default ResetPassword;

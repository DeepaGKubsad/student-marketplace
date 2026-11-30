
import { useState } from 'react';
import API from '../api';
import AdminForgotPassword from './AdminForgotPassword';

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post('/admin/login', {
        email,
        password
      });

      localStorage.setItem('adminToken', response.data.token);
      window.location.reload();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Admin login failed.'
      );
    }
  };

  return (
    <div className="login-container">
      {!showForgotPassword ? (
        <>
          <h2>Admin Login</h2>

          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            <button type="submit">Admin Login</button>
          </form>

          <button
            type="button"
            className="forgot-password-link"
            onClick={() => setShowForgotPassword(true)}
          >
            Forgot Password?
          </button>

          <p>{message}</p>
        </>
      ) : (
        <>
          <AdminForgotPassword />

          <button
            type="button"
            className="forgot-password-link"
            onClick={() => {
              setShowForgotPassword(false);
              setMessage('');
            }}
          >
            Back to Admin Login
          </button>
        </>
      )}
    </div>
  );
}

export default AdminLogin;

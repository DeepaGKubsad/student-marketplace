
import { useState } from 'react';
import API from '../api';

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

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
      <h2>Admin Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Admin email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Admin password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Admin Login</button>
      </form>

      <p>{message}</p>
    </div>
  );
}

export default AdminLogin;


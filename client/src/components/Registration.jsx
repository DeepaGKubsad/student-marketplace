
import { useState } from 'react';
import API from '../api';
import './Registration.css';

function Registration() {
  const [form, setForm] = useState({
    name: '',
    usn: '',
    email: '',
    password: ''
  });

  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post('/students/register', form);
      setMessage(response.data.message || 'OTP sent to your email!');
      setOtpSent(true);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Registration failed.');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post('/students/verify-otp', {
        email: form.email,
        otp
      });

      setMessage(response.data.message || 'Email verified successfully!');
    } catch (error) {
      setMessage(error.response?.data?.message || 'OTP verification failed.');
    }
  };

  const handleResend = async () => {
    try {
      const response = await API.post('/students/resend-otp', {
        email: form.email
      });

      setMessage(response.data.message || 'New OTP sent!');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to resend OTP.');
    }
  };

  return (
    <div className="registration-container">
      <h2>{otpSent ? 'Verify Your Email' : 'Student Registration'}</h2>

      {!otpSent ? (
        <form onSubmit={handleRegister}>
          <input name="name" placeholder="Enter your name"
            value={form.name} onChange={handleChange} required />

          <input name="usn" placeholder="Enter your USN"
            value={form.usn} onChange={handleChange} required />

          <input type="email" name="email" placeholder="Enter your email"
            value={form.email} onChange={handleChange} required />

          <div className="password-input-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Create password (minimum 8 characters)"
              value={form.password}
              onChange={handleChange}
              minLength={8}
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

          <button type="submit">Register</button>
        </form>
      ) : (
        <>
          <p>Enter the OTP sent to {form.email}</p>

          <form onSubmit={handleVerify}>
            <input
              type="text"
              placeholder="Enter email OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />

            <button type="submit">Verify OTP</button>
          </form>

          <button type="button" onClick={handleResend}>
            Resend OTP
          </button>
        </>
      )}

      <p>{message}</p>
    </div>
  );
}

export default Registration;

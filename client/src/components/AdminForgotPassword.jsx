
import { useState } from 'react';
import API from '../api';
import './Login.css';

function AdminForgotPassword() {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleSendOtp = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post('/admin/forgot-password', {
                email
            });

            setMessage(response.data.message);
            setStep(2);
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to send OTP'
            );
        }
    };

    const handleResendOtp = async () => {
        try {
            await API.post('/admin/forgot-password', {
                email
            });

            setOtp('');
            setMessage('A new OTP has been sent to your email.');
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to resend OTP.'
            );
        }
    };


    const handleVerifyOtp = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post('/admin/verify-reset-otp', {
                email,
                otp
            });

            setMessage(response.data.message);
            setStep(3);
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'OTP verification failed'
            );
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post('/admin/reset-password', {
                email,
                newPassword
            });

            setMessage(response.data.message);
            setStep(4);
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Password reset failed'
            );
        }
    };

    return (
        <div className="login-container">
            <h2>Admin Forgot Password</h2>

            {step === 1 && (
                <form onSubmit={handleSendOtp}>
                    <input
                        type="email"
                        placeholder="Enter admin email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <button type="submit">Send OTP</button>
                </form>
            )}

            {step === 2 && (
                <form onSubmit={handleVerifyOtp}>
                    <input
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) =>
                            setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                        }
                        maxLength={6}
                        inputMode="numeric"
                        required
                    />

                    <button type="submit">Verify OTP</button>
                    <button
                        type="button"
                        className="forgot-password-link"
                        onClick={handleResendOtp}
                    >
                        Resend OTP
                    </button>
                </form>
            )}

            {step === 3 && (
                <form onSubmit={handleResetPassword}>
                    <div className="password-input-wrapper">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter new password (minimum 8 characters)"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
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

                    <button type="submit">Reset Password</button>
                </form>
            )}

            {step === 4 && (
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                >
                    Back to Login
                </button>
            )}

            <p>{message}</p>
        </div>
    );
}

export default AdminForgotPassword;

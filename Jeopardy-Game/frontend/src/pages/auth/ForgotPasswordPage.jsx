import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AuthPages.css';

/**
 * Forgot Password Page
 */
function ForgotPasswordPage() {
    const { forgotPassword } = useAuth();

    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        const result = await forgotPassword(email);
        
        if (result.success) {
            setSuccess(true);
        } else {
            setError(result.error);
        }
        
        setIsSubmitting(false);
    };

    if (success) {
        return (
            <div className="auth-page">
                <div className="auth-container animate-fadeIn">
                    <div className="auth-header">
                        <h1 className="auth-title">Check Your Email</h1>
                        <p className="auth-subtitle">
                            If an account exists with that email, we've sent password reset instructions.
                        </p>
                    </div>

                    <Link to="/login" className="btn btn-gold w-full">
                        Back to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-page">
            <div className="auth-container animate-fadeIn">
                <div className="auth-header">
                    <h1 className="auth-title">Forgot Password</h1>
                    <p className="auth-subtitle">
                        Enter your email and we'll send you a reset link
                    </p>
                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="label" htmlFor="email">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            className="input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-gold w-full"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                    </button>
                </form>

                <p className="auth-footer-text">
                    Remember your password?{' '}
                    <Link to="/login" className="auth-link">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default ForgotPasswordPage;


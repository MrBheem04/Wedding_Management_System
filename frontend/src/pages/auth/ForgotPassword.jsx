import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { KeyRound, Mail } from 'lucide-react';

const ForgotPassword = () => {
  const { forgotPassword } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await forgotPassword(email);
      setMessage(res.message || 'Verification code sent to your email.');
      setTimeout(() => {
        navigate('/reset-password', { state: { email, message: res.message } });
      }, 1500);
    } catch (err) {
      setError(err || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '400px' }}>
      <div className="glass-panel text-center">
        <KeyRound size={40} className="text-brand" style={{ margin: '0 auto 1rem' }} />
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Forgot Password</h1>
        <p className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
          Enter your email address and we'll send you an OTP to reset your password.
        </p>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group text-left">
            <label className="flex align-center gap-1"><Mail size={14} /> Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="e.g. customer@example.com"
              className="form-control" 
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary mt-2" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Sending Request...' : 'Send Verification Code'}
          </button>
        </form>

        <p className="text-muted mt-3" style={{ fontSize: '0.9rem' }}>
          Remember your password? <Link to="/login" style={{ color: 'hsl(var(--brand-primary))', fontWeight: '600' }}>Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;

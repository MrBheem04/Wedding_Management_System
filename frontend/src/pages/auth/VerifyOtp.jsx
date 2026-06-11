import React, { useState, useContext, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ShieldCheck } from 'lucide-react';

const VerifyOtp = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOtp, resendOtp } = useContext(AuthContext);

  const tempUserId = location.state?.tempUserId;
  const email = location.state?.email || 'your email';

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(120); // 2 minutes

  useEffect(() => {
    if (!tempUserId) {
      navigate('/login');
      return;
    }

    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [tempUserId, navigate]);

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    if (timer === 0) {
      setError('OTP has expired. Please request a new one.');
      setLoading(false);
      return;
    }

    try {
      await verifyOtp(tempUserId, otp);
      navigate('/'); // Go home (will auto-route to correct dashboard if needed)
    } catch (err) {
      setError(err || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendClick = async () => {
    setError('');
    setMessage('');
    try {
      const res = await resendOtp(tempUserId);
      setMessage(res.message || 'A new code has been sent.');
      setTimer(120);
    } catch (err) {
      setError(err || 'Resend failed.');
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '400px' }}>
      <div className="glass-panel text-center">
        <ShieldCheck size={40} className="text-brand" style={{ margin: '0 auto 1rem' }} />
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Verify Account</h1>
        <p className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
          Enter the 6-digit verification code sent to <br />
          <strong>{email}</strong>
        </p>

        {message && <div className="alert alert-info">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleVerifySubmit}>
          <div className="form-group">
            <input 
              type="text" 
              value={otp} 
              onChange={(e) => setOtp(e.target.value)} 
              placeholder="123456" 
              maxLength="6"
              className="form-control text-center" 
              style={{ fontSize: '1.5rem', letterSpacing: '0.25em', fontWeight: 'bold' }}
              required 
            />
          </div>

          <p className="text-muted mt-2 mb-3" style={{ fontSize: '0.95rem' }}>
            {timer > 0 ? (
              <span>Code expires in: <strong className="text-brand">{formatTime(timer)}</strong></span>
            ) : (
              <span className="text-danger">Code expired!</span>
            )}
          </p>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading || timer === 0}>
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>

        <button 
          onClick={handleResendClick} 
          className="btn btn-secondary mt-3" 
          style={{ width: '100%' }}
          disabled={timer > 0}
        >
          Resend Code
        </button>
      </div>
    </div>
  );
};

export default VerifyOtp;

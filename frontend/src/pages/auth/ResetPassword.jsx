import React, { useState, useContext, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ShieldAlert, KeyRound } from 'lucide-react';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetPassword } = useContext(AuthContext);

  const email = location.state?.email || '';
  const initialMessage = location.state?.message || '';

  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [infoMessage, setInfoMessage] = useState(initialMessage);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!email) {
      navigate('/forgot-password');
    }
  }, [email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      await resetPassword(email, otp, password);
      setSuccess('Password updated successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '450px' }}>
      <div className="glass-panel">
        <h1 className="mb-1 text-center gradient-text" style={{ fontSize: '2.2rem' }}>Reset Password</h1>
        <p className="text-muted text-center mb-3">Complete verification to register your new password.</p>

        {infoMessage && <div className="alert alert-info">{infoMessage}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Verification Code (OTP)</label>
            <input 
              type="text" 
              value={otp} 
              onChange={(e) => setOtp(e.target.value)} 
              placeholder="e.g. 123456"
              className="form-control text-center"
              style={{ fontWeight: 'bold', fontSize: '1.2rem', letterSpacing: '0.1em' }}
              required 
            />
          </div>

          <div className="form-group">
            <label className="flex align-center gap-1"><KeyRound size={14} /> New Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••"
              className="form-control" 
              required 
            />
          </div>

          <div className="form-group">
            <label className="flex align-center gap-1"><ShieldAlert size={14} /> Confirm New Password</label>
            <input 
              type="password" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              placeholder="••••••••"
              className="form-control" 
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary mt-2" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Updating Password...' : 'Save New Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;

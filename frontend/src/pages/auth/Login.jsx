import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Lock, Mail } from 'lucide-react';

const Login = () => {
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect away
  useEffect(() => {
    if (user) {
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    }
  }, [user, navigate, location]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password);
      
      if (res.status === 'otp_required') {
        // Redirect to 2FA verification panel, passing tempUserId in history state
        navigate('/verify-otp', { state: { tempUserId: res.tempUserId, email, message: res.message } });
      } else {
        // Logged in directly (e.g. admin)
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err || 'Failed to authenticate.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5 mb-5 pb-5" style={{ maxWidth: '450px' }}>
      <div className="glass-panel text-center" style={{ padding: '2.5rem' }}>
        <div className="avatar-circle mx-auto mb-3" style={{ width: '60px', height: '60px', fontSize: '1.5rem', background: 'linear-gradient(135deg, var(--gold), #d6925b)', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 15px rgba(212, 175, 55, 0.25)' }}>
          <Lock size={24} />
        </div>
        <h1 className="mb-2 text-center gradient-text" style={{ fontSize: '2.2rem', fontFamily: 'var(--font-heading)' }}>Welcome Back</h1>
        <p className="text-muted text-center mb-4">Sign in to coordinate your events and bookings.</p>

        {error && <div className="alert alert-error mb-3">{error}</div>}

        <form onSubmit={handleLoginSubmit} className="text-start">
          <div className="form-group mb-3">
            <label className="flex align-center gap-1 text-muted fw-bold small mb-2" style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <Mail size={14} className="text-gold" /> Email Address
            </label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="e.g. kodidelabheemreddy@gmail.com"
              className="form-control" 
              style={{ borderRadius: '8px', padding: '12px 16px', width: '100%' }}
              required 
            />
          </div>

          <div className="form-group mb-3">
            <label className="flex align-center gap-1 text-muted fw-bold small mb-2" style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <Lock size={14} className="text-gold" /> Password
            </label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••"
              className="form-control" 
              style={{ borderRadius: '8px', padding: '12px 16px', width: '100%' }}
              required 
            />
          </div>

          <div className="mb-4 flex justify-between align-center">
            <div className="flex align-center gap-1">
              <input type="checkbox" id="remember" defaultChecked style={{ cursor: 'pointer' }} />
              <label htmlFor="remember" className="text-muted small" style={{ cursor: 'pointer', fontSize: '0.85rem' }}>Remember me</label>
            </div>
            <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: '#997400', fontWeight: '600', textDecoration: 'none' }}>Forgot Password?</Link>
          </div>

          <button type="submit" className="btn btn-primary btn-view-details mt-2" style={{ width: '100%', padding: '12px', borderRadius: '30px', background: 'linear-gradient(135deg, var(--gold), #d6925b)', border: 'none', color: '#fff', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)' }} disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <p className="text-muted text-center mt-4 pt-3" style={{ fontSize: '0.9rem', borderTop: '1px solid var(--glass-border)' }}>
          Don't have an account? <br /><br />
          <Link to="/register" className="btn-invoice justify-content-center" style={{ width: '100%', display: 'inline-flex', padding: '10px', textDecoration: 'none', color: 'var(--text-main)', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '30px', fontWeight: '600' }}>
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

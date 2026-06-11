import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { User, Mail, Lock, UserPlus } from 'lucide-react';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await register(name, email, password, role);
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '450px' }}>
      <div className="glass-panel">
        <h1 className="mb-1 text-center gradient-text" style={{ fontSize: '2.2rem' }}>Create Account</h1>
        <p className="text-muted text-center mb-3">Join our wedding planning network today.</p>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleRegisterSubmit}>
          <div className="form-group">
            <label className="flex align-center gap-1"><User size={14} /> Full Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="e.g. Priya Sharma"
              className="form-control" 
              required 
            />
          </div>

          <div className="form-group">
            <label className="flex align-center gap-1"><Mail size={14} /> Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="e.g. priya@example.com"
              className="form-control" 
              required 
            />
          </div>

          <div className="form-group">
            <label className="flex align-center gap-1"><Lock size={14} /> Password</label>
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
            <label className="flex align-center gap-1"><UserPlus size={14} /> Register As</label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="form-control">
              <option value="customer">Customer (Planning a wedding)</option>
              <option value="owner">Banquet Hall Owner</option>
              <option value="vendor">Service Vendor (DJ, Photographer, etc.)</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary mt-2" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="text-muted text-center mt-3" style={{ fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'hsl(var(--brand-primary))', fontWeight: '600' }}>Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

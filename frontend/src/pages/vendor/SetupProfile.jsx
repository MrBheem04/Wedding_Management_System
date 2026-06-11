import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { Settings, ArrowLeft, Image } from 'lucide-react';

const VendorSetupProfile = () => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Photography');
  const [price, setPrice] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [portfolio, setPortfolio] = useState('');

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('category', category);
      formData.append('price', price);
      formData.append('contactNumber', contactNumber);
      formData.append('email', email);
      formData.append('description', description);
      formData.append('portfolio', portfolio);
      if (file) {
        formData.append('image', file);
      }

      await api.post('/vendor/setup-profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      navigate('/vendor/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to setup vendor profile.');
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '650px' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm mb-3 flex align-center gap-1">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="glass-panel">
        <h1 className="mb-2 gradient-text flex align-center gap-2" style={{ fontSize: '2rem' }}>
          <Settings size={24} /> Setup Vendor Portfolio
        </h1>
        <p className="text-muted mb-3">Register your professional category, description, rates, and banners.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Vendor Business / Display Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lenscraft Wedding Photography" className="form-control" required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Service Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-control">
                <option value="Photography">Wedding Photography & Video</option>
                <option value="Makeup">Bridal Makeup Artist</option>
                <option value="Choreographer">Choreographer (Sangeet)</option>
                <option value="DJ/Music">DJ & Sangeet Music</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Base Price Rate (₹)</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 50000" className="form-control" required />
            </div>
          </div>

          <div className="form-group">
            <label>Description & Services Offered</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="3" placeholder="Provide details of your equipment, service timing, and deliverables..." className="form-control" required></textarea>
          </div>

          <div className="form-group">
            <label>Portfolio References (links, description)</label>
            <input type="text" value={portfolio} onChange={(e) => setPortfolio(e.target.value)} placeholder="e.g. https://instagram.com/my-work, or past experience logs..." className="form-control" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Contact Phone Number</label>
              <input type="text" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} className="form-control" required />
            </div>
            <div className="form-group">
              <label>Contact Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="form-control" required />
            </div>
          </div>

          <div className="form-group">
            <label className="flex align-center gap-1"><Image size={14} /> Upload Cover Banner</label>
            <input type="file" onChange={handleFileChange} className="form-control" accept="image/*" required />
          </div>

          <div className="flex gap-2 mt-3">
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
              {loading ? 'Submitting Specifications...' : 'Create Vendor Profile'}
            </button>
            <Link to="/vendor/dashboard" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VendorSetupProfile;

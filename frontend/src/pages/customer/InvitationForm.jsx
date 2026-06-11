import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { Sparkles, Calendar, MapPin, Heart } from 'lucide-react';

const CustomerInvitationForm = () => {
  const navigate = useNavigate();

  const [coupleName, setCoupleName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [venue, setVenue] = useState('');
  const [streamLink, setStreamLink] = useState('');
  const [templateName, setTemplateName] = useState('template1');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/customer/invitations', {
        coupleName,
        eventDate,
        venue,
        streamLink,
        templateName
      });
      navigate('/customer/invitations');
    } catch (err) {
      setError('Failed to create invitation e-invite.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '650px' }}>
      <div className="glass-panel">
        <h1 className="mb-2 gradient-text text-center" style={{ fontSize: '2.2rem' }}>Design e-Invitation</h1>
        <p className="text-muted text-center mb-3">Custom e-invites to share with friends and family.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="flex align-center gap-1"><Heart size={14} /> Couple / Host Names</label>
            <input 
              type="text" 
              value={coupleName} 
              onChange={(e) => setCoupleName(e.target.value)} 
              placeholder="e.g. Priya & Rahul"
              className="form-control" 
              required 
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="flex align-center gap-1"><Calendar size={14} /> Date & Time</label>
              <input 
                type="text" 
                value={eventDate} 
                onChange={(e) => setEventDate(e.target.value)} 
                placeholder="e.g. 25 Dec, 2026 at 10:00 AM"
                className="form-control" 
                required 
              />
            </div>
            
            <div className="form-group">
              <label className="flex align-center gap-1"><MapPin size={14} /> Venue & Location</label>
              <input 
                type="text" 
                value={venue} 
                onChange={(e) => setVenue(e.target.value)} 
                placeholder="e.g. Rudra Banquet Hall, Mumbai"
                className="form-control" 
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label>Live Stream Link (YouTube/Vimeo - optional)</label>
            <input 
              type="url" 
              value={streamLink} 
              onChange={(e) => setStreamLink(e.target.value)} 
              placeholder="https://youtube.com/live/..."
              className="form-control" 
            />
          </div>

          <div className="form-group">
            <label>Invitation Template Layout</label>
            <div className="grid grid-2 gap-2 mt-1">
              <div 
                onClick={() => setTemplateName('template1')}
                className="glass-card text-center" 
                style={{ 
                  cursor: 'pointer', 
                  border: templateName === 'template1' ? '2px solid hsl(var(--brand-primary))' : '1px solid var(--glass-border)' 
                }}
              >
                <h4>Classic Gold & Floral</h4>
                <p className="text-muted mt-1" style={{ fontSize: '0.8rem' }}>Traditional red and golden details</p>
              </div>

              <div 
                onClick={() => setTemplateName('template2')}
                className="glass-card text-center" 
                style={{ 
                  cursor: 'pointer', 
                  border: templateName === 'template2' ? '2px solid hsl(var(--brand-primary))' : '1px solid var(--glass-border)' 
                }}
              >
                <h4>Modern Indigo Sunset</h4>
                <p className="text-muted mt-1" style={{ fontSize: '0.8rem' }}>Sleek, minimalist details</p>
              </div>
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
              {loading ? 'Creating Invitation...' : 'Save e-Invitation'}
            </button>
            <Link to="/customer/invitations" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerInvitationForm;

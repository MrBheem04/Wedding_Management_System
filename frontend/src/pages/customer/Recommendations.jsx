import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { AuthContext } from '../../context/AuthContext';
import { Sparkles, MapPin, Users, Calendar, Landmark, Edit, PiggyBank, Eye } from 'lucide-react';

const VenueRecommendations = () => {
  const { user } = useContext(AuthContext);

  const getInitials = (name) => {
    if (!name) return '';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  const renderAvatar = () => {
    if (user?.profileImage && user.profileImage !== 'default.png') {
      return (
        <img 
          src={user.profileImage.startsWith('http') ? user.profileImage : `/public/uploads/users/${user.profileImage}`} 
          alt={user.name} 
          style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
        />
      );
    }
    return getInitials(user?.name);
  };
  const [budget, setBudget] = useState('');
  const [guests, setGuests] = useState('');
  const [location, setLocation] = useState('');
  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await api.post('/main/recommendations', {
        budget: budget ? parseFloat(budget) : null,
        guest_count: guests ? parseInt(guests, 10) : null,
        location
      });
      setHalls(data.halls || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isCustomer = user && user.role === 'customer';

  // Inner form and content elements to avoid duplication
  const renderContent = () => (
    <>
      <h1 className="mb-1" style={{ fontSize: '2rem' }}>AI Venue Recommendations</h1>
      <p className="text-muted mb-3">Our smart scoring algorithms matching capacities and budgets suggest the finest halls.</p>

      <form onSubmit={handleSearch} className="glass-panel mb-4 p-4 rounded-4 shadow-sm" style={{ border: '1px solid rgba(212, 175, 55, 0.25)' }}>
        <div className="grid grid-3 gap-2">
          <div className="form-group">
            <label className="fw-bold small text-muted d-block mb-1">Estimated Venue Budget (₹)</label>
            <input 
              type="number" 
              value={budget} 
              onChange={(e) => setBudget(e.target.value)} 
              placeholder="e.g. 150000" 
              className="form-control" 
            />
          </div>
          
          <div className="form-group">
            <label className="fw-bold small text-muted d-block mb-1">Target Guest Count</label>
            <input 
              type="number" 
              value={guests} 
              onChange={(e) => setGuests(e.target.value)} 
              placeholder="e.g. 800" 
              className="form-control" 
            />
          </div>

          <div className="form-group">
            <label className="fw-bold small text-muted d-block mb-1">Location Keyword</label>
            <input 
              type="text" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)} 
              placeholder="e.g. Mumbai" 
              className="form-control" 
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary mt-2 flex align-center justify-center gap-1" style={{ width: '100%', borderRadius: '50px', padding: '10px' }}>
          <Sparkles size={16} /> Generate Recommendations
        </button>
      </form>

      {loading ? (
        <p className="text-muted text-center py-5">Analyzing halls...</p>
      ) : searched && halls.length === 0 ? (
        <p className="text-muted text-center py-5">No banquet halls found matching these conditions.</p>
      ) : (
        <div className="grid grid-3 gap-3">
          {halls.map(hall => (
            <div key={hall._id} className="glass-card flex flex-col p-3 rounded-4 shadow-sm" style={{ border: '1px solid var(--glass-border)', transition: 'all 0.3s ease' }}>
              <div style={{ height: '180px', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--glass-border)' }}>
                {hall.image ? (
                  <img 
                    src={hall.image.startsWith('http') ? hall.image : `/public/uploads/halls/${hall.image}`} 
                    alt={hall.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                ) : (
                  <div className="flex align-center justify-center" style={{ height: '100%', color: 'var(--text-muted)' }}>No Image</div>
                )}
              </div>
              <h3 className="mt-3 font-heading" style={{ fontSize: '1.2rem', color: '#997400' }}>{hall.name}</h3>
              <p className="text-muted flex align-center gap-1 mt-1" style={{ fontSize: '0.85rem' }}>
                <MapPin size={12} className="text-gold" /> {hall.location}
              </p>
              <div className="flex justify-between align-center mt-3 pt-2" style={{ borderTop: '1px solid var(--glass-border)', marginTop: 'auto' }}>
                <div>
                  <span className="text-gold fw-bold" style={{ fontSize: '1.15rem' }}>₹{hall.price.toLocaleString()}</span>
                </div>
                <span className="text-muted flex align-center gap-1" style={{ fontSize: '0.8rem' }}>
                  <Users size={12} /> {hall.capacity} guests
                </span>
              </div>
              <Link to={`/hall/${hall._id}`} className="btn btn-primary btn-sm mt-3" style={{ borderRadius: '50px' }}>
                Check Venue
              </Link>
            </div>
          ))}
        </div>
      )}
    </>
  );

  if (isCustomer) {
    return (
      <div className="dashboard-layout">
        {/* Sidebar */}
        <div className="dashboard-sidebar">
          <div className="text-center mb-4 pb-3" style={{ borderBottom: '1px solid var(--glass-border)' }}>
            <div className="avatar-circle">
              {renderAvatar()}
            </div>
            <h5 className="fw-bold mb-1" style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>{user?.name}</h5>
            <p className="text-muted small mb-0" style={{ fontSize: '0.8rem' }}>{user?.email}</p>
          </div>

          <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Customer Portal</h3>
          <Link to="/customer/dashboard" className="sidebar-link">
            <Calendar size={18} /> Bookings
          </Link>
          <Link to="/customer/events" className="sidebar-link">
            <Landmark size={18} /> Timeline & Budget
          </Link>
          <Link to="/customer/invitations" className="sidebar-link">
            <Edit size={18} /> e-Invitations
          </Link>
          <Link to="/customer/recommendations" className="sidebar-link active">
            <PiggyBank size={18} /> AI Recommendations
          </Link>
          <Link to="/profile" className="sidebar-link mt-4">
            <Eye size={18} /> Profile Settings
          </Link>
        </div>

        <div className="dashboard-content">
          {renderContent()}
        </div>
      </div>
    );
  }

  // Guest or non-customer layout
  return (
    <div className="container mt-5 mb-5" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      {renderContent()}
    </div>
  );
};

export default VenueRecommendations;

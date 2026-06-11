import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { AuthContext } from '../../context/AuthContext';
import { Calendar, Plus, Edit3, Trash2, Tag, Users, Wallet, Landmark, Edit, PiggyBank, Eye } from 'lucide-react';

const CustomerEvents = () => {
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
  const [events, setEvents] = useState([]);
  const [totalGuests, setTotalGuests] = useState(0);
  const [totalBudget, setTotalBudget] = useState(0);
  const [loading, setLoading] = useState(true);

  // Form States for Add/Edit
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    eventType: 'Wedding',
    date: '',
    time: '',
    location: '',
    guestCount: '',
    budget: '',
    notes: ''
  });

  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data } = await api.get('/main/events');
      setEvents(data.events || []);
      setTotalGuests(data.totalGuests || 0);
      setTotalBudget(data.totalBudget || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleOpenAdd = () => {
    setEditId(null);
    setFormData({
      name: '',
      eventType: 'Wedding',
      date: '',
      time: '',
      location: '',
      guestCount: '',
      budget: '',
      notes: ''
    });
    setShowForm(true);
  };

  const handleOpenEdit = (evt) => {
    setEditId(evt._id);
    setFormData({
      name: evt.name,
      eventType: evt.eventType,
      date: evt.date,
      time: evt.time || '',
      location: evt.location || '',
      guestCount: evt.guestCount || '',
      budget: evt.budget || '',
      notes: evt.notes || ''
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editId) {
        await api.put(`/main/events/${editId}`, formData);
      } else {
        await api.post('/main/events/add', formData);
      }
      setShowForm(false);
      fetchEvents();
    } catch (err) {
      setError('Failed to save event.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event from timeline?')) return;
    try {
      await api.delete(`/main/events/${id}`);
      fetchEvents();
    } catch (err) {
      console.error(err);
    }
  };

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
        <Link to="/customer/events" className="sidebar-link active">
          <Landmark size={18} /> Timeline & Budget
        </Link>
        <Link to="/customer/invitations" className="sidebar-link">
          <Edit size={18} /> e-Invitations
        </Link>
        <Link to="/customer/recommendations" className="sidebar-link">
          <PiggyBank size={18} /> AI Recommendations
        </Link>
        <Link to="/profile" className="sidebar-link mt-4">
          <Eye size={18} /> Profile Settings
        </Link>
      </div>

      <div className="dashboard-content">
        <div className="flex justify-between align-center mb-3">
          <div>
            <h1 style={{ fontSize: '2rem' }}>Timeline & Budget Planner</h1>
            <p className="text-muted">Manage your sub-event timelines, guest counts, and expenses.</p>
          </div>
          {!showForm && (
            <button onClick={handleOpenAdd} className="btn btn-primary flex align-center gap-1">
              <Plus size={16} /> Add Event
            </button>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-3 gap-2 mb-4">
          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Calendar size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Sub-Events</span>
              <h3 style={{ fontSize: '1.5rem' }}>{events.length}</h3>
            </div>
          </div>

          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Users size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Total Invited Guests</span>
              <h3 style={{ fontSize: '1.5rem' }}>{totalGuests}</h3>
            </div>
          </div>

          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Wallet size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Budget Spent</span>
              <h3 style={{ fontSize: '1.4rem' }}>₹{totalBudget.toLocaleString()}</h3>
            </div>
          </div>
        </div>

        {/* Event Form Panel */}
        {showForm && (
          <div className="glass-panel mb-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
            <h3 className="mb-2" style={{ fontSize: '1.2rem' }}>{editId ? 'Edit Event Details' : 'Add New Wedding Event'}</h3>
            {error && <div className="alert alert-error">{error}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="grid grid-3 gap-2">
                <div className="form-group">
                  <label>Event Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="e.g. Priya's Haldi" className="form-control" required />
                </div>
                
                <div className="form-group">
                  <label>Event Category</label>
                  <select name="eventType" value={formData.eventType} onChange={handleInputChange} className="form-control">
                    <option value="Engagement">Engagement</option>
                    <option value="Mehendi">Mehendi</option>
                    <option value="Haldi">Haldi</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Reception">Reception</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Event Date</label>
                  <input type="date" name="date" value={formData.date} onChange={handleInputChange} className="form-control" required />
                </div>

                <div className="form-group">
                  <label>Event Time (Optional)</label>
                  <input type="text" name="time" value={formData.time} onChange={handleInputChange} placeholder="e.g. 10:00 AM" className="form-control" />
                </div>

                <div className="form-group">
                  <label>Venue Location</label>
                  <input type="text" name="location" value={formData.location} onChange={handleInputChange} placeholder="e.g. Crystal Hall" className="form-control" />
                </div>

                <div className="form-group">
                  <label>Expected Guests</label>
                  <input type="number" name="guestCount" value={formData.guestCount} onChange={handleInputChange} placeholder="e.g. 150" className="form-control" />
                </div>

                <div className="form-group">
                  <label>Budget Allocation (₹)</label>
                  <input type="number" name="budget" value={formData.budget} onChange={handleInputChange} placeholder="e.g. 50000" className="form-control" />
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Additional Notes</label>
                  <input type="text" name="notes" value={formData.notes} onChange={handleInputChange} placeholder="e.g. Bring traditional yellow themes..." className="form-control" />
                </div>
              </div>
              
              <div className="flex gap-2 mt-2">
                <button type="submit" className="btn btn-primary">Save Event</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Timelines List */}
        {loading ? (
          <p className="text-muted">Loading itinerary...</p>
        ) : events.length === 0 ? (
          <div className="glass-panel text-center">
            <p className="text-muted">No wedding timeline events scheduled yet. Add one to get started!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {events.map(evt => (
              <div key={evt._id} className="glass-card flex justify-between align-center">
                <div className="flex align-center gap-3">
                  <div className="gradient-bg flex flex-col align-center justify-center" style={{ borderRadius: '8px', padding: '0.5rem 1rem', minWidth: '70px', color: '#fff' }}>
                    <span style={{ fontSize: '0.85rem', textTransform: 'uppercase' }}>
                      {new Date(evt.date).toLocaleDateString('en-IN', { month: 'short' })}
                    </span>
                    <strong style={{ fontSize: '1.4rem' }}>
                      {new Date(evt.date).toLocaleDateString('en-IN', { day: '2-digit' })}
                    </strong>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem' }} className="flex align-center gap-2">
                      {evt.name} 
                      <span className="badge badge-role">{evt.eventType}</span>
                    </h3>
                    <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                      {evt.time && <span>Time: {evt.time} | </span>}
                      {evt.location && <span>Location: {evt.location}</span>}
                    </p>
                    {evt.notes && <p className="text-muted mt-1" style={{ fontSize: '0.85rem', fontStyle: 'italic' }}>Notes: {evt.notes}</p>}
                  </div>
                </div>

                <div className="flex align-center gap-4">
                  <div className="text-right">
                    <span className="text-muted flex align-center gap-1" style={{ fontSize: '0.8rem' }}><Users size={12} /> {evt.guestCount || 0} guests</span>
                    <span className="text-brand" style={{ fontWeight: 'bold' }}>₹{evt.budget.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex gap-1">
                    <button onClick={() => handleOpenEdit(evt)} className="btn btn-secondary btn-sm" style={{ padding: '0.4rem' }}>
                      <Edit3 size={14} />
                    </button>
                    <button onClick={() => handleDelete(evt._id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerEvents;

import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { AuthContext } from '../../context/AuthContext';
import { Calendar, Plus, Copy, Edit2, Trash2, Eye, Link2, ExternalLink, Landmark, PiggyBank, Edit } from 'lucide-react';

const CustomerInvitations = () => {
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
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  
  // Edit Modal State
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editStream, setEditStream] = useState('');

  useEffect(() => {
    fetchInvitations();
  }, []);

  const fetchInvitations = async () => {
    try {
      const { data } = await api.get('/customer/invitations');
      setInvitations(data.invitations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this digital invitation?')) return;
    try {
      await api.delete(`/customer/invitations/${id}`);
      setMessage('Invitation deleted successfully.');
      fetchInvitations();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenEdit = (inv) => {
    setEditId(inv._id);
    setEditName(inv.coupleName);
    setEditStream(inv.streamLink || '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/customer/invitations/${editId}`, {
        coupleName: editName,
        streamLink: editStream
      });
      setMessage('Invitation updated successfully.');
      setEditId(null);
      fetchInvitations();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyLink = (id) => {
    const link = `${window.location.origin}/invitation/${id}`;
    navigator.clipboard.writeText(link);
    setMessage('E-Invitation URL copied to clipboard!');
    setTimeout(() => setMessage(''), 3000);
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
        <Link to="/customer/events" className="sidebar-link">
          <Landmark size={18} /> Timeline & Budget
        </Link>
        <Link to="/customer/invitations" className="sidebar-link active">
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
            <h1 style={{ fontSize: '2rem' }}>e-Invitations Manager</h1>
            <p className="text-muted">Design e-invites, add stream links, and copy URLs to share with guests.</p>
          </div>
          <Link to="/customer/invitations/create" className="btn btn-primary flex align-center gap-1">
            <Plus size={16} /> Create e-Invite
          </Link>
        </div>

        {message && <div className="alert alert-success">{message}</div>}

        {/* Inline Edit form if active */}
        {editId && (
          <div className="glass-panel mb-4">
            <h3 className="mb-2" style={{ fontSize: '1.2rem' }}>Update Invitation Details</h3>
            <form onSubmit={handleSaveEdit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Couple / Event Names</label>
                  <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="form-control" required />
                </div>
                <div className="form-group">
                  <label>Live Stream Link (YouTube/Vimeo)</label>
                  <input type="url" value={editStream} onChange={(e) => setEditStream(e.target.value)} placeholder="https://youtube.com/live/..." className="form-control" />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" onClick={() => setEditId(null)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <p className="text-muted">Loading e-invitations...</p>
        ) : invitations.length === 0 ? (
          <div className="glass-panel text-center">
            <p className="text-muted">No e-invites created yet. Click above to design one!</p>
          </div>
        ) : (
          <div className="grid grid-2 gap-3">
            {invitations.map(inv => (
              <div key={inv._id} className="glass-card flex flex-col justify-between" style={{ minHeight: '180px' }}>
                <div>
                  <div className="flex justify-between align-center mb-1">
                    <h3 style={{ fontSize: '1.3rem' }} className="gradient-text">{inv.coupleName}</h3>
                    <span className="badge badge-role">{inv.templateName}</span>
                  </div>
                  <p className="text-muted" style={{ fontSize: '0.9rem' }}>Date: {inv.eventDate}</p>
                  <p className="text-muted" style={{ fontSize: '0.9rem' }}>Venue: {inv.venue}</p>
                  {inv.streamLink && <p className="text-gold mt-1" style={{ fontSize: '0.85rem' }}>Stream Connected</p>}
                </div>

                <div className="flex justify-between align-center mt-3 pt-3" style={{ borderTop: '1px solid var(--glass-border)' }}>
                  <button onClick={() => handleCopyLink(inv._id)} className="btn btn-secondary btn-sm flex align-center gap-1">
                    <Copy size={12} /> Link
                  </button>
                  <div className="flex gap-1">
                    <a href={`/invitation/${inv._id}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm flex align-center gap-1">
                      <ExternalLink size={12} /> View
                    </a>
                    <button onClick={() => handleOpenEdit(inv)} className="btn btn-secondary btn-sm">
                      <Edit2 size={12} />
                    </button>
                    <button onClick={() => handleDelete(inv._id)} className="btn btn-danger btn-sm">
                      <Trash2 size={12} />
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

export default CustomerInvitations;

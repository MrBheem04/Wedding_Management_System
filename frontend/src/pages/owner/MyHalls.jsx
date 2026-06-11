import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Home, Plus, Calendar, Settings, AlertTriangle } from 'lucide-react';

const OwnerMyHalls = () => {
  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyHalls();
  }, []);

  const fetchMyHalls = async () => {
    try {
      const { data } = await api.get('/owner/my-halls');
      setHalls(data.halls || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Owner Portal</h3>
        <Link to="/owner/dashboard" className="sidebar-link">
          <Calendar size={18} /> Bookings Logs
        </Link>
        <Link to="/owner/my-halls" className="sidebar-link active">
          <Home size={18} /> My Banquet Halls
        </Link>
        <Link to="/owner/add-hall" className="sidebar-link">
          <Plus size={18} /> Register Hall
        </Link>
        <Link to="/profile" className="sidebar-link mt-4">
          <Settings size={18} /> Profile Settings
        </Link>
      </div>

      <div className="dashboard-content">
        <div className="flex justify-between align-center mb-3">
          <div>
            <h1 style={{ fontSize: '2rem' }}>My Banquet Halls</h1>
            <p className="text-muted">Review verification logs and specification catalogs.</p>
          </div>
          <Link to="/owner/add-hall" className="btn btn-primary flex align-center gap-1">
            <Plus size={16} /> Register Hall
          </Link>
        </div>

        {loading ? (
          <p className="text-muted">Loading banquet halls...</p>
        ) : halls.length === 0 ? (
          <div className="glass-panel text-center">
            <p className="text-muted">No banquet halls registered yet.</p>
          </div>
        ) : (
          <div className="grid grid-3 gap-3">
            {halls.map(hall => (
              <div key={hall._id} className="glass-card flex flex-col justify-between">
                <div>
                  <div style={{ height: '180px', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--glass-border)', marginBottom: '1rem' }}>
                    {hall.image ? (
                      <img 
                        src={hall.image.startsWith('http') ? hall.image : `/public/uploads/halls/${hall.image}`} 
                        alt={hall.name} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    ) : (
                      <div className="flex align-center justify-center" style={{ height: '100%', color: 'hsl(var(--text-muted))' }}>No Image</div>
                    )}
                  </div>
                  <h3>{hall.name}</h3>
                  <p className="text-muted" style={{ fontSize: '0.85rem' }}>{hall.location}</p>
                </div>
                
                <div className="flex justify-between align-center mt-3 pt-3" style={{ borderTop: '1px solid var(--glass-border)' }}>
                  <div>
                    <span className="text-brand" style={{ fontWeight: 'bold' }}>₹{hall.price.toLocaleString()}</span>
                  </div>
                  <span className={`badge ${hall.approved ? 'badge-confirmed' : 'badge-pending'}`}>
                    {hall.approved ? 'Approved' : 'Pending'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerMyHalls;

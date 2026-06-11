import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Home, Calendar, Trash2, SwitchCamera, AlertTriangle } from 'lucide-react';

const AdminManageHalls = () => {
  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchHalls();
  }, []);

  const fetchHalls = async () => {
    try {
      const { data } = await api.get('/admin/halls');
      setHalls(data.halls || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const { data } = await api.post(`/admin/hall/${id}/status`);
      setMessage(data.message);
      fetchHalls();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteHall = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this banquet hall?')) return;
    try {
      const { data } = await api.delete(`/admin/hall/${id}`);
      setMessage(data.message);
      fetchHalls();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Admin Console</h3>
        <Link to="/admin/dashboard" className="sidebar-link">
          <Calendar size={18} /> Dashboard Stats
        </Link>
        <Link to="/admin/manage-halls" className="sidebar-link active">
          <Home size={18} /> Manage Halls
        </Link>
      </div>

      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Manage Banquet Halls</h1>
        <p className="text-muted mb-3">Revoke listings, edit verification flags, or delete hall records.</p>

        {message && <div className="alert alert-success">{message}</div>}

        <div className="glass-panel">
          {loading ? (
            <p className="text-muted">Loading halls...</p>
          ) : halls.length === 0 ? (
            <p className="text-muted">No halls registered.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Hall Name</th>
                    <th>Location</th>
                    <th>Price</th>
                    <th>Capacity</th>
                    <th>Owner</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {halls.map(hall => (
                    <tr key={hall._id}>
                      <td style={{ fontWeight: '600' }}>{hall.name}</td>
                      <td>{hall.location}</td>
                      <td>₹{hall.price.toLocaleString()}</td>
                      <td>{hall.capacity} guests</td>
                      <td>{hall.ownerId?.name || <span className="text-muted">Orphaned</span>}</td>
                      <td>
                        <span className={`badge ${hall.approved ? 'badge-confirmed' : 'badge-pending'}`}>
                          {hall.approved ? 'Approved' : 'Suspended'}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={() => handleToggleStatus(hall._id)} className="btn btn-secondary btn-sm flex align-center gap-1">
                            <SwitchCamera size={12} /> Toggle
                          </button>
                          <button onClick={() => handleDeleteHall(hall._id)} className="btn btn-danger btn-sm flex align-center gap-1">
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminManageHalls;

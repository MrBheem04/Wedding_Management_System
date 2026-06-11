import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Home, Plus, Calendar, Settings, FileText } from 'lucide-react';

const OwnerDashboard = () => {
  const [halls, setHalls] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOwnerData = async () => {
      try {
        const { data } = await api.get('/owner/dashboard');
        setHalls(data.halls || []);
        setBookings(data.bookings || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOwnerData();
  }, []);

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Owner Portal</h3>
        <Link to="/owner/dashboard" className="sidebar-link active">
          <Calendar size={18} /> Bookings Logs
        </Link>
        <Link to="/owner/my-halls" className="sidebar-link">
          <Home size={18} /> My Banquet Halls
        </Link>
        <Link to="/owner/add-hall" className="sidebar-link">
          <Plus size={18} /> Register Hall
        </Link>
        <Link to="/profile" className="sidebar-link mt-4">
          <Settings size={18} /> Profile Settings
        </Link>
      </div>

      {/* Content */}
      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Hall Owner Dashboard</h1>
        <p className="text-muted mb-3">Review customer booking logs and verify hall approval statuses.</p>

        {loading ? (
          <p className="text-muted">Loading metrics...</p>
        ) : (
          <div className="grid grid-3 gap-2 mb-4">
            <div className="glass-card flex align-center gap-2">
              <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
                <Home size={20} color="#fff" />
              </div>
              <div>
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>Total Halls Owned</span>
                <h3 style={{ fontSize: '1.5rem' }}>{halls.length}</h3>
              </div>
            </div>

            <div className="glass-card flex align-center gap-2">
              <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
                <Calendar size={20} color="#fff" />
              </div>
              <div>
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>Total Reservations</span>
                <h3 style={{ fontSize: '1.5rem' }}>{bookings.length}</h3>
              </div>
            </div>

            <div className="glass-card flex align-center gap-2">
              <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
                <FileText size={20} color="#fff" />
              </div>
              <div>
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>Awaiting Approval</span>
                <h3 style={{ fontSize: '1.5rem' }}>{halls.filter(h => !h.approved).length}</h3>
              </div>
            </div>
          </div>
        )}

        <div className="glass-panel">
          <h2 style={{ fontSize: '1.3rem' }} className="mb-2">Customer Reservations</h2>

          {loading ? (
            <p className="text-muted">Loading reservations...</p>
          ) : bookings.length === 0 ? (
            <p className="text-muted">No reservations booked for your venues yet.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Hall Name</th>
                    <th>Date</th>
                    <th>Function</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b._id}>
                      <td style={{ fontWeight: '600' }}>
                        {b.userId?.name} <br />
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>{b.userId?.email}</span>
                      </td>
                      <td>{b.hallId?.name}</td>
                      <td>{new Date(b.bookingDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td>{b.functionType} ({b.hostNames})</td>
                      <td>
                        <span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span>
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

export default OwnerDashboard;

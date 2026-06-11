import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Calendar, Users, Home, Award } from 'lucide-react';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, confirmed: 0, pending: 0, cancelled: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/admin/bookings');
      setBookings(data.bookings || []);
      setStats(data.stats || { total: 0, confirmed: 0, pending: 0, cancelled: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (b) => {
    if (!b.hallId) return 0;
    let total = b.hallId.price || 0;
    if (b.cateringId) {
      total += (b.cateringId.price || 0) * 200;
    }
    if (b.decorationId) {
      total += b.decorationId.price || 0;
    }
    return total;
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Admin Console</h3>
        <Link to="/admin/dashboard" className="sidebar-link">
          <Calendar size={18} /> Dashboard Stats
        </Link>
        <Link to="/admin/bookings" className="sidebar-link active">
          <Calendar size={18} /> All Bookings
        </Link>
      </div>

      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>All Customer Bookings</h1>
        <p className="text-muted mb-3">Review full reservation transactions and confirmation flags across the platform.</p>

        {/* Stats Grid */}
        <div className="grid grid-4 gap-2 mb-4">
          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Calendar size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Total Logs</span>
              <h3 style={{ fontSize: '1.5rem' }}>{stats.total}</h3>
            </div>
          </div>

          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Award size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Confirmed</span>
              <h3 style={{ fontSize: '1.5rem' }} className="text-brand">{stats.confirmed}</h3>
            </div>
          </div>

          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Users size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Pending Pay</span>
              <h3 style={{ fontSize: '1.5rem' }} className="text-gold">{stats.pending}</h3>
            </div>
          </div>

          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Home size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Cancelled</span>
              <h3 style={{ fontSize: '1.5rem' }}>{stats.cancelled}</h3>
            </div>
          </div>
        </div>

        <div className="glass-panel">
          {loading ? (
            <p className="text-muted">Loading reservation logs...</p>
          ) : bookings.length === 0 ? (
            <p className="text-muted">No reservations booked on the platform yet.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Hall name</th>
                    <th>Ceremony Date</th>
                    <th>Caterer</th>
                    <th>Decorator</th>
                    <th>Bill Sum</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b._id}>
                      <td>
                        <strong>{b.userId?.name}</strong> <br />
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>{b.userId?.email}</span>
                      </td>
                      <td style={{ fontWeight: '600' }}>{b.hallId?.name || 'Deleted Venue'}</td>
                      <td>{new Date(b.bookingDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td>{b.cateringId?.name || <span className="text-muted">None</span>}</td>
                      <td>{b.decorationId?.name || <span className="text-muted">None</span>}</td>
                      <td style={{ fontWeight: '600', color: 'hsl(var(--brand-primary))' }}>
                        ₹{calculateTotal(b).toLocaleString()}
                      </td>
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

export default AdminBookings;

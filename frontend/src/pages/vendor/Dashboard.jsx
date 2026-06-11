import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Settings, PlusCircle, CheckSquare, Calendar, Image } from 'lucide-react';

const VendorDashboard = () => {
  const [vendor, setVendor] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVendorDashboard();
  }, []);

  const fetchVendorDashboard = async () => {
    try {
      const { data } = await api.get('/vendor/dashboard');
      setVendor(data.vendor || null);
      setBookings(data.bookings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container mt-4"><p className="text-muted">Loading vendor statistics...</p></div>;
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Vendor Portal</h3>
        <Link to="/vendor/dashboard" className="sidebar-link active">
          <Calendar size={18} /> Bookings Logs
        </Link>
        {!vendor && (
          <Link to="/vendor/setup-profile" className="sidebar-link">
            <PlusCircle size={18} /> Setup Portfolio
          </Link>
        )}
        <Link to="/profile" className="sidebar-link mt-4">
          <Settings size={18} /> Profile Settings
        </Link>
      </div>

      {/* Content */}
      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Vendor Dashboard</h1>
        <p className="text-muted mb-3">Organize your portfolio details and verify hired timelines.</p>

        {!vendor ? (
          <div className="glass-panel text-center" style={{ padding: '3rem 2rem' }}>
            <h2 className="mb-1">Setup Your Vendor Profile</h2>
            <p className="text-muted mb-3">You need to register your service pricing and category before receiving bookings.</p>
            <Link to="/vendor/setup-profile" className="btn btn-primary">Create Profile Now</Link>
          </div>
        ) : (
          <>
            {/* Vendor Profile Summary */}
            <div className="glass-panel mb-4" style={{ padding: '1.5rem' }}>
              <div className="flex align-center gap-3">
                <div style={{ width: '100px', height: '100px', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--glass-border)' }}>
                  {vendor.image ? (
                    <img 
                      src={vendor.image.startsWith('http') ? vendor.image : `/public/uploads/vendors/${vendor.image}`} 
                      alt={vendor.name} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  ) : (
                    <div className="flex align-center justify-center" style={{ height: '100%' }}><Image size={24} /></div>
                  )}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.5rem' }}>{vendor.name}</h2>
                  <div className="flex gap-2 mt-1">
                    <span className="badge badge-role">{vendor.category}</span>
                    <span className={`badge ${vendor.approved ? 'badge-confirmed' : 'badge-pending'}`}>
                      {vendor.approved ? 'Approved' : 'Pending Review'}
                    </span>
                  </div>
                  <p className="text-muted mt-2" style={{ fontSize: '0.9rem' }}>Price: ₹{vendor.price.toLocaleString()} Base Rate</p>
                </div>
              </div>
            </div>

            {/* Bookings Table */}
            <div className="glass-panel">
              <h3 className="mb-2" style={{ fontSize: '1.25rem' }}>Hired Schedule Logs</h3>
              {bookings.length === 0 ? (
                <p className="text-muted">No reservations booked yet.</p>
              ) : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Target Event Date</th>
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
                          <td>{new Date(b.bookingDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                          <td>
                            <span className="badge badge-confirmed">{b.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VendorDashboard;

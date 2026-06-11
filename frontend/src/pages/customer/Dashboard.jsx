import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api';
import { AuthContext } from '../../context/AuthContext';
import { Calendar, Wallet, Landmark, PiggyBank, Eye, CreditCard, Edit, MapPin } from 'lucide-react';

const CustomerDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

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

  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ upcoming: 0, completed: 0, spent: 0, saved: 0 });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [activeSection, setActiveSection] = useState('upcoming');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/customer/bookings');
      setBookings(data.bookings || []);
      setStats(data.stats || { upcoming: 0, completed: 0, spent: 0, saved: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.post(`/main/booking/${id}/cancel`);
      setMessage('Booking cancelled successfully.');
      fetchBookings();
    } catch (err) {
      console.error(err);
      alert('Failed to cancel booking.');
    }
  };

  const calculateBookingTotal = (b) => {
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

  const todayStr = new Date().toISOString().split('T')[0];

  const upcomingBookings = bookings.filter(
    b => b.bookingDate >= todayStr && ['Pending', 'Confirmed'].includes(b.status)
  );
  
  const pastBookings = bookings.filter(
    b => b.bookingDate < todayStr && ['Pending', 'Confirmed'].includes(b.status)
  );

  const cancelledBookings = bookings.filter(
    b => b.status === 'Cancelled'
  );

  const renderBookingsList = (list, sectionName) => {
    if (list.length === 0) {
      return (
        <div className="text-center py-5 rounded-4 border-dashed" style={{ border: '2px dashed var(--glass-border)', padding: '3rem' }}>
          <i className="far fa-calendar-times fa-3x text-muted mb-3 opacity-25"></i>
          <p className="text-muted mb-0">No {sectionName} bookings found. <Link to="/halls" className="text-gold fw-bold">Book a hall now!</Link></p>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-4">
        {list.map(b => {
          const totalAmount = calculateBookingTotal(b);
          return (
            <div 
              key={b._id} 
              className="booking-card shadow-sm" 
              style={{
                opacity: sectionName === 'past' ? 0.85 : sectionName === 'cancelled' ? 0.6 : 1,
                borderLeft: sectionName === 'cancelled' ? '4px solid #dc3545' : 'none'
              }}
            >
              {/* Booking Image */}
              <img 
                src={b.hallId?.image ? (b.hallId.image.startsWith('http') ? b.hallId.image : `/public/uploads/halls/${b.hallId.image}`) : 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&q=80'} 
                alt={b.hallId?.name || 'Venue'} 
                className="booking-image"
              />

              {/* Booking Content */}
              <div className="booking-content flex-grow" style={{ padding: '20px', position: 'relative' }}>
                <span className={`booking-status-badge badge badge-${b.status.toLowerCase()}`}>
                  {b.status}
                </span>

                <h3 className="booking-title font-heading" style={{ fontSize: '1.25rem', color: '#997400', marginRight: '100px', marginBottom: '5px' }}>
                  {b.functionType ? `${b.functionType} ${b.hostNames ? `(${b.hostNames})` : ''}` : `${user?.name?.split(' ')[0]}'s Wedding`}
                </h3>
                <div className="booking-subtitle small text-muted mb-2">{b.hallId?.name || 'Deleted Hall'}</div>

                <div className="booking-meta small text-muted flex gap-3 mb-3">
                  <span className="flex align-center gap-1">
                    <Calendar size={14} className="text-gold" /> 
                    {new Date(b.bookingDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                  <span className="flex align-center gap-1">
                    <MapPin size={14} className="text-gold" /> 
                    {b.hallId?.location || 'Mumbai'}
                  </span>
                </div>

                <div className="badge-tags flex gap-2 mb-3">
                  <span className="badge-tag"><i className="fas fa-building text-gold me-1"></i> Venue</span>
                  {b.cateringId && (
                    <span className="badge-tag"><i className="fas fa-utensils text-gold me-1"></i> Catering</span>
                  )}
                  {b.decorationId && (
                    <span className="badge-tag"><i className="fas fa-magic text-gold me-1"></i> Decoration</span>
                  )}
                </div>

                <div className="flex justify-between align-end mt-3 pt-2" style={{ borderTop: '1px solid var(--glass-border)' }}>
                  <div>
                    <div className="total-amount-label small text-muted" style={{ fontSize: '0.8rem' }}>Total Amount</div>
                    <div className="total-amount-value fw-bold text-gold" style={{ fontSize: '1.3rem', color: '#806000' }}>₹{totalAmount.toLocaleString()}</div>
                  </div>
                  <div className="flex gap-2">
                    {sectionName === 'upcoming' && (
                      <>
                        {b.status === 'Pending' ? (
                          <Link to={`/customer/payment/${b._id}`} className="btn btn-primary btn-view-details" style={{ background: 'var(--gold)', border: 'none', color: '#fff' }}>
                            <CreditCard size={14} className="me-2" /> Pay Now
                          </Link>
                        ) : (
                          <Link to={`/customer/payment/${b._id}`} className="btn btn-invoice" style={{ textDecoration: 'none' }}>
                            <Eye size={14} className="me-2" /> Invoice
                          </Link>
                        )}
                        <Link to={`/customer/edit-booking/${b._id}`} className="btn btn-edit-booking">
                          <Edit size={14} className="me-1" /> Edit
                        </Link>
                        <Link to={`/customer/payment/${b._id}`} className="btn btn-view-details" style={{ textDecoration: 'none' }}>
                          View Details &rarr;
                        </Link>
                      </>
                    )}
                    {(sectionName === 'past' || sectionName === 'cancelled') && (
                      <Link to={`/customer/payment/${b._id}`} className="btn btn-invoice" style={{ textDecoration: 'none' }}>
                        View Details &rarr;
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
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
        <Link to="/customer/dashboard" className="sidebar-link active">
          <Calendar size={18} /> Bookings
        </Link>
        <Link to="/customer/events" className="sidebar-link">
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

      {/* Main Panel */}
      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Welcome, {user?.name}</h1>
        <p className="text-muted mb-3">View and manage your reservations, e-invites, and timelines.</p>

        {message && <div className="alert alert-success">{message}</div>}

        {/* Stats Grid */}
        <div className="grid grid-4 gap-2 mb-4">
          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Calendar size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Upcoming</span>
              <h3 style={{ fontSize: '1.5rem' }}>{stats.upcoming}</h3>
            </div>
          </div>

          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Landmark size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Booked Halls</span>
              <h3 style={{ fontSize: '1.5rem' }}>{stats.completed}</h3>
            </div>
          </div>

          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <Wallet size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Total Spent</span>
              <h3 style={{ fontSize: '1.4rem' }}>₹{stats.spent.toLocaleString()}</h3>
            </div>
          </div>

          <div className="glass-card flex align-center gap-2">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
              <PiggyBank size={20} color="#fff" />
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Estimated Savings</span>
              <h3 style={{ fontSize: '1.4rem' }} className="text-gold">₹{stats.saved.toLocaleString()}</h3>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        <div className="mt-5">
          <div className="flex justify-between align-center mb-4 pb-2" style={{ borderBottom: '2px solid var(--glass-border)' }}>
            <div>
              <h2 className="font-heading mb-0" style={{ fontSize: '1.6rem', color: '#997400', fontWeight: 'bold' }}>Reservation Logs</h2>
              <p className="text-muted small mb-0">Track your banquet hall bookings, approvals, and receipts</p>
            </div>
            <Link to="/halls" className="btn btn-primary btn-sm flex align-center gap-1" style={{ borderRadius: '30px', padding: '8px 22px', background: 'linear-gradient(135deg, var(--gold), #d6925b)', border: 'none', color: '#fff', fontSize: '0.85rem', fontWeight: '600', boxShadow: '0 4px 10px rgba(212,175,55,0.2)' }}>
              + Book A Hall
            </Link>
          </div>

          {/* Toggle Pills */}
          <div className="custom-pills mb-4">
            <button 
              type="button" 
              onClick={() => setActiveSection('upcoming')} 
              className={`custom-pill ${activeSection === 'upcoming' ? 'active' : ''}`}
            >
              Upcoming ({upcomingBookings.length})
            </button>
            <button 
              type="button" 
              onClick={() => setActiveSection('past')} 
              className={`custom-pill ${activeSection === 'past' ? 'active' : ''}`}
            >
              Past ({pastBookings.length})
            </button>
            <button 
              type="button" 
              onClick={() => setActiveSection('cancelled')} 
              className={`custom-pill text-danger ${activeSection === 'cancelled' ? 'active' : ''}`}
              style={{ marginLeft: '10px' }}
            >
              Cancelled ({cancelledBookings.length})
            </button>
          </div>

          {loading ? (
            <p className="text-muted text-center py-5">Loading bookings...</p>
          ) : (
            <div>
              {activeSection === 'upcoming' && renderBookingsList(upcomingBookings, 'upcoming')}
              {activeSection === 'past' && renderBookingsList(pastBookings, 'past')}
              {activeSection === 'cancelled' && renderBookingsList(cancelledBookings, 'cancelled')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;

import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api';
import { AuthContext } from '../../context/AuthContext';
import { Star, Calendar, Mail, Phone, ArrowLeft } from 'lucide-react';

const VendorDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [vendor, setVendor] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchVendor = async () => {
      try {
        const { data } = await api.get(`/main/vendor/${id}`);
        setVendor(data.vendor);
      } catch (err) {
        console.error(err);
        setError('Failed to load vendor details.');
      } finally {
        setLoading(false);
      }
    };
    fetchVendor();
  }, [id]);

  const handleBookVendor = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'customer') {
      setError('Only customers can book service vendors.');
      return;
    }

    if (!bookingDate) {
      setError('Please select a booking date.');
      return;
    }

    try {
      await api.post(`/customer/book-vendor/${id}`, { bookingDate });
      setSuccess('Vendor booked successfully! View status in your dashboard.');
      setBookingDate('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit booking.');
    }
  };

  if (loading) {
    return <div className="container mt-4"><p className="text-muted">Loading vendor details...</p></div>;
  }

  if (error || !vendor) {
    return <div className="container mt-4"><div className="alert alert-error">{error || 'Vendor not found.'}</div></div>;
  }

  return (
    <div className="container mt-4 mb-4">
      <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm mb-3 flex align-center gap-1">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="grid grid-3 gap-3">
        {/* Detail Panel */}
        <div style={{ gridColumn: 'span 2' }}>
          <div className="glass-panel">
            <div style={{ height: '300px', borderRadius: '12px', overflow: 'hidden', backgroundColor: 'var(--glass-border)', marginBottom: '1.5rem' }}>
              {vendor.image ? (
                <img 
                  src={vendor.image.startsWith('http') ? vendor.image : `/public/uploads/vendors/${vendor.image}`} 
                  alt={vendor.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              ) : (
                <div className="flex align-center justify-center" style={{ height: '100%', color: 'hsl(var(--text-muted))' }}>No Image</div>
              )}
            </div>

            <div className="flex justify-between align-center mb-1">
              <h1 style={{ fontSize: '2rem' }}>{vendor.name}</h1>
              <span className="text-gold flex align-center gap-1" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                <Star size={18} fill="hsl(var(--brand-gold))" /> {vendor.averageRating || '5.0'}
              </span>
            </div>

            <span className="badge badge-role mb-3">{vendor.category}</span>

            <h3 className="mb-1" style={{ fontSize: '1.2rem' }}>About Vendor</h3>
            <p className="text-muted mb-4">{vendor.description}</p>

            <h3 className="mb-2" style={{ fontSize: '1.2rem' }}>Portfolio Highlights</h3>
            <p className="text-muted mb-4">
              {vendor.portfolio || 'No portfolio link/description uploaded yet.'}
            </p>

            <h3 className="mb-2" style={{ fontSize: '1.2rem' }}>Contact Info</h3>
            <div className="flex flex-col gap-1">
              {vendor.contactNumber && <p className="text-muted flex align-center gap-1"><Phone size={14} /> {vendor.contactNumber}</p>}
              {vendor.email && <p className="text-muted flex align-center gap-1"><Mail size={14} /> {vendor.email}</p>}
            </div>
          </div>
        </div>

        {/* Booking Panel */}
        <div>
          <div className="glass-panel">
            <h3 className="mb-3 text-center" style={{ fontSize: '1.3rem' }}>Book Vendor</h3>

            {success && <div className="alert alert-success">{success}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleBookVendor}>
              <div className="form-group">
                <label>Target Date</label>
                <input 
                  type="date" 
                  value={bookingDate} 
                  onChange={(e) => setBookingDate(e.target.value)} 
                  className="form-control" 
                  required 
                />
              </div>

              <div className="mt-3 mb-3" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                <div className="flex justify-between" style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                  <span>Base Price:</span>
                  <span className="text-brand">₹{vendor.price.toLocaleString()}</span>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {user ? 'Confirm Booking' : 'Login to Book'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDetails;

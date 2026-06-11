import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { CreditCard, ShieldCheck, Printer, Edit, Trash2, ArrowLeft, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';

const BookingPayment = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Online/Card');
  
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchBookingDetails = async () => {
    try {
      const { data } = await api.get(`/main/booking/${bookingId}`);
      setBooking(data.booking);
      setTotalAmount(data.totalAmount);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch booking invoice.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingDetails();
  }, [bookingId]);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setPaying(true);
    setError('');

    try {
      await api.post(`/main/booking/${bookingId}/process-payment`, {
        amount: totalAmount,
        paymentMethod
      });
      setSuccess('Payment successful! Your wedding booking is confirmed.');
      setTimeout(() => {
        fetchBookingDetails();
      }, 2000);
    } catch (err) {
      setError('Payment gateway error. Please try again.');
      setPaying(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setLoading(true);
    try {
      await api.post(`/main/booking/${bookingId}/cancel`);
      setSuccess('Booking cancelled successfully.');
      await fetchBookingDetails();
    } catch (err) {
      console.error(err);
      setError('Failed to cancel booking.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <p className="text-muted text-center py-5">Loading billing details...</p>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="container mt-4">
        <div className="alert alert-error">{error || 'Invoice not found.'}</div>
        <div className="text-center mt-3">
          <Link to="/customer/dashboard" className="btn btn-secondary">
            <ArrowLeft size={16} className="me-2" /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = booking?.bookingDate ? new Date(booking.bookingDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }) : '';

  return (
    <div className="container mt-5 mb-5" style={{ maxWidth: '1000px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="font-heading mb-0">Booking Details #{booking._id.substring(booking._id.length - 6).toUpperCase()}</h2>
        <Link to="/customer/dashboard" className="btn btn-secondary btn-sm flex align-items-center gap-1" style={{ border: '1px solid var(--glass-border)', background: '#fff', color: '#333', borderRadius: '30px', padding: '6px 15px', textDecoration: 'none' }}>
          <ArrowLeft size={14} /> Back
        </Link>
      </div>

      {success && <div className="alert alert-success mb-4">{success}</div>}
      {error && <div className="alert alert-error mb-4">{error}</div>}

      <div className="row g-4">
        
        {/* Left Column: Invoice / Receipt */}
        <div className="col-lg-7">
          <div className="card shadow-sm border-0" style={{ background: '#fff', borderRadius: '16px', border: '1px solid var(--glass-border)', padding: '24px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-3" style={{ borderBottom: '1px solid var(--glass-border)' }}>
              <h5 className="mb-0 fw-bold" style={{ color: 'var(--text-main)' }}>Invoice / Receipt</h5>
              <span className={`booking-status-badge badge badge-${booking.status.toLowerCase()}`} style={{ position: 'static', padding: '6px 12px', fontSize: '0.85rem' }}>
                Status: {booking.status}
              </span>
            </div>

            <div style={{ padding: '10px 0' }}>
              <div className="row mb-3">
                <div className="col-4 fw-bold">Hall:</div>
                <div className="col-8">{booking.hallId?.name} (₹{booking.hallId?.price?.toLocaleString()})</div>
              </div>
              
              <div className="row mb-3">
                <div className="col-4 fw-bold">Booking Date:</div>
                <div className="col-8">{formattedDate}</div>
              </div>

              <hr style={{ borderColor: 'var(--glass-border)', margin: '1.5rem 0' }} />
              
              <h5 className="mb-3 fw-bold animate-fadeIn" style={{ fontSize: '1.05rem', color: '#997400' }}>Event Details</h5>
              <div className="row mb-2">
                <div className="col-4 fw-bold">Type of Function:</div>
                <div className="col-8">{booking.functionType || 'Not Specified'}</div>
              </div>
              <div className="row mb-3">
                <div className="col-4 fw-bold">Host Names:</div>
                <div className="col-8">{booking.hostNames || 'Not Specified'}</div>
              </div>

              <hr style={{ borderColor: 'var(--glass-border)', margin: '1.5rem 0' }} />

              <h5 className="mb-3 fw-bold animate-fadeIn" style={{ fontSize: '1.05rem', color: '#997400' }}>Add-ons</h5>
              <div className="row mb-2">
                <div className="col-4 fw-bold">Catering:</div>
                <div className="col-8">
                  {booking.cateringId ? (
                    <div>
                      <div>{booking.cateringId.name} (+₹{(booking.cateringId.price * 200).toLocaleString()} for est. 200 guests)</div>
                      {booking.cateringId.name.startsWith("Custom Package") && booking.cateringId.description && (
                        <div className="small text-muted mt-1" style={{ fontSize: '0.8rem', fontStyle: 'italic' }}>
                          <strong>Selected Items:</strong> {booking.cateringId.description.replace("Customized menu: ", "")}
                        </div>
                      )}
                    </div>
                  ) : 'None Selected'}
                </div>
              </div>
              
              <div className="row mb-3">
                <div className="col-4 fw-bold">Decoration:</div>
                <div className="col-8">
                  {booking.decorationId ? `${booking.decorationId.name} (+₹${booking.decorationId.price?.toLocaleString()})` : 'None Selected'}
                </div>
              </div>

              <hr style={{ borderColor: 'var(--glass-border)', margin: '1.5rem 0' }} />

              <div className="row align-items-center" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                <div className="col-4 fw-bold">Total Amount:</div>
                <div className="col-8" style={{ color: '#2e7d32' }}>
                  ₹{totalAmount.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="d-flex justify-content-center gap-2 mt-4 pt-3" style={{ borderTop: '1px solid var(--glass-border)', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary btn-sm flex align-items-center gap-1" onClick={() => window.print()} style={{ border: '1px solid var(--glass-border)', background: '#fff', color: '#333', borderRadius: '30px', padding: '6px 18px' }}>
                <Printer size={14} /> Print Invoice
              </button>
              
              <Link to="/customer/dashboard" className="btn btn-secondary btn-sm flex align-items-center" style={{ border: '1px solid var(--glass-border)', background: '#fff', color: '#333', borderRadius: '30px', padding: '6px 18px', textDecoration: 'none' }}>
                Back
              </Link>

              {booking.status !== 'Cancelled' && (
                <>
                  <Link 
                    to={`/customer/edit-booking/${booking._id}`} 
                    className="btn btn-secondary btn-sm flex align-items-center gap-1" 
                    style={{ border: '1px solid rgba(212,175,55,0.4)', background: '#fcfcf4', color: '#997400', borderRadius: '30px', padding: '6px 18px', textDecoration: 'none' }}
                  >
                    <Edit size={14} /> Edit Booking
                  </Link>
                  
                  <button 
                    onClick={handleCancelBooking} 
                    className="btn btn-danger btn-sm flex align-items-center gap-1"
                    style={{ borderRadius: '30px', padding: '6px 18px' }}
                  >
                    <Trash2 size={14} /> Cancel Booking
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Checkout Form or Paid Alert */}
        <div className="col-lg-5">
          {booking.status === 'Pending' && (
            <div className="glass-panel" style={{ padding: '24px', background: '#fff', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
              <h3 className="mb-2 text-brand text-center" style={{ fontSize: '1.4rem' }}>Secure Checkout</h3>
              <p className="text-muted text-center mb-4" style={{ fontSize: '0.85rem' }}>Choose a payment mode to confirm booking.</p>

              <form onSubmit={handlePaymentSubmit}>
                <div className="form-group mb-3">
                  <label className="fw-semibold mb-1" style={{ fontSize: '0.9rem' }}>Select Payment Mode</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="form-control" style={{ borderRadius: '8px' }}>
                    <option value="Online/Card">Credit / Debit Card</option>
                    <option value="UPI">UPI (Google Pay / PhonePe)</option>
                    <option value="Net Banking">Net Banking</option>
                  </select>
                </div>

                <div className="form-group mb-3">
                  <label className="fw-semibold mb-1" style={{ fontSize: '0.9rem' }}>Cardholder Name / UPI ID</label>
                  <input type="text" placeholder="e.g. Priya Sharma" className="form-control" style={{ borderRadius: '8px' }} required />
                </div>

                <div className="row g-2 mb-4">
                  <div className="col-8">
                    <label className="fw-semibold mb-1" style={{ fontSize: '0.9rem' }}>Number / Details</label>
                    <input type="text" placeholder="xxxx xxxx xxxx xxxx" className="form-control" style={{ borderRadius: '8px' }} required />
                  </div>
                  <div className="col-4">
                    <label className="fw-semibold mb-1" style={{ fontSize: '0.9rem' }}>Expiry / PIN</label>
                    <input type="text" placeholder="12/29" className="form-control" style={{ borderRadius: '8px' }} required />
                  </div>
                </div>

                <div className="d-flex align-items-center gap-1 text-muted justify-content-center mb-4" style={{ fontSize: '0.8rem' }}>
                  <ShieldCheck size={14} className="text-brand" /> SSL Encrypted Secure Connection
                </div>

                <button type="submit" className="btn btn-primary btn-view-details justify-content-center" style={{ width: '100%', borderRadius: '30px', background: 'var(--gold)', border: 'none', color: '#fff', padding: '10px' }} disabled={paying}>
                  {paying ? 'Authorizing Payment...' : `Pay ₹${totalAmount.toLocaleString()}`}
                </button>
              </form>
            </div>
          )}

          {booking.status === 'Confirmed' && (
            <div className="card shadow-sm border-0 text-center" style={{ background: '#fff', borderRadius: '16px', border: '1px solid var(--glass-border)', padding: '40px 24px' }}>
              <CheckCircle2 size={60} className="text-success mx-auto mb-3" style={{ color: '#2e7d32' }} />
              <h3 className="fw-bold mb-2" style={{ color: 'var(--text-main)' }}>Payment Complete</h3>
              <p className="text-muted mb-4" style={{ fontSize: '0.9rem' }}>Your banquet hall reservation is confirmed and fully paid.</p>
              
              <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '12px', textAlign: 'left', fontSize: '0.85rem' }}>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Transaction Status:</span>
                  <span className="fw-bold text-success">SUCCESS</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Total Paid:</span>
                  <span className="fw-bold">₹{totalAmount.toLocaleString()}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Confirmation Date:</span>
                  <span className="fw-bold">{new Date().toLocaleDateString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}

          {booking.status === 'Cancelled' && (
            <div className="card shadow-sm border-0 text-center" style={{ background: '#fff', borderRadius: '16px', border: '1px solid var(--glass-border)', padding: '40px 24px' }}>
              <AlertTriangle size={60} className="text-danger mx-auto mb-3" style={{ color: '#c62828' }} />
              <h3 className="fw-bold mb-2 text-danger">Booking Cancelled</h3>
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>This banquet hall booking has been cancelled.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default BookingPayment;

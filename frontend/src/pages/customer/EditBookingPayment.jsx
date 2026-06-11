import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../../api';
import { CreditCard, ShieldCheck } from 'lucide-react';

const EditBookingPayment = () => {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const additionalCharge = location.state?.additionalCharge;
  const proposedChanges = location.state?.proposedChanges;

  const [paymentMethod, setPaymentMethod] = useState('Online/Card');
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!additionalCharge || !proposedChanges) {
      navigate(`/customer/edit-booking/${bookingId}`);
    }
  }, [additionalCharge, proposedChanges, bookingId, navigate]);

  const handlePayment = async (e) => {
    e.preventDefault();
    setPaying(true);
    setError('');

    try {
      await api.post(`/main/booking/${bookingId}/process-edit-payment`, {
        proposedChanges,
        additionalCharge,
        paymentMethod
      });
      setSuccess('Payment successful! Your reservation has been updated.');
      setTimeout(() => {
        navigate('/customer/dashboard');
      }, 2000);
    } catch (err) {
      setError('Payment authorization failed.');
      setPaying(false);
    }
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '500px' }}>
      <div className="glass-panel text-center">
        <CreditCard size={40} className="text-brand" style={{ margin: '0 auto 1rem' }} />
        <h1 className="mb-2 gradient-text">Additional Charge</h1>
        <p className="text-muted mb-3">Your modifications require an additional invoice payment of</p>
        
        <h2 className="text-brand mb-4" style={{ fontSize: '2.5rem' }}>₹{additionalCharge?.toLocaleString()}</h2>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handlePayment} className="text-left">
          <div className="form-group">
            <label>Payment Method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="form-control">
              <option value="Online/Card">Credit / Debit Card</option>
              <option value="UPI">UPI</option>
              <option value="Net Banking">Net Banking</option>
            </select>
          </div>

          <div className="form-group">
            <label>Card / Details</label>
            <input type="text" placeholder="Card number or UPI ID" className="form-control" required />
          </div>

          <div className="flex align-center gap-1 text-muted justify-center mt-3 mb-3" style={{ fontSize: '0.85rem' }}>
            <ShieldCheck size={14} className="text-brand" /> SSL Encrypted Connection
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={paying || success}>
            {paying ? 'Authorizing...' : `Authorize ₹${additionalCharge?.toLocaleString()}`}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditBookingPayment;

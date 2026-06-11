import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api';
import { ArrowLeft, RefreshCw } from 'lucide-react';

const EditBooking = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [halls, setHalls] = useState([]);
  const [caterings, setCaterings] = useState([]);
  const [decorations, setDecorations] = useState([]);

  // Form States
  const [hallId, setHallId] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [cateringId, setCateringId] = useState('');
  const [decorationId, setDecorationId] = useState('');
  const [functionType, setFunctionType] = useState('Wedding');
  const [customFunctionType, setCustomFunctionType] = useState('');
  const [hostNames, setHostNames] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEditData = async () => {
      try {
        const { data: bRes } = await api.get(`/main/booking/${bookingId}`);
        setBooking(bRes.booking);
        
        setHallId(bRes.booking.hallId._id);
        setBookingDate(bRes.booking.bookingDate);
        setCateringId(bRes.booking.cateringId?._id || '');
        setDecorationId(bRes.booking.decorationId?._id || '');
        setHostNames(bRes.booking.hostNames);
        
        const knownTypes = ['Wedding', 'Reception', 'Engagement', 'Mehendi', 'Haldi'];
        if (knownTypes.includes(bRes.booking.functionType)) {
          setFunctionType(bRes.booking.functionType);
        } else {
          setFunctionType('Other');
          setCustomFunctionType(bRes.booking.functionType);
        }

        const { data: hRes } = await api.get('/main/halls/search');
        setHalls(hRes.halls);

        const { data: cRes } = await api.get('/main/catering');
        setCaterings(cRes.caterings);

        const { data: dRes } = await api.get('/main/decoration');
        setDecorations(dRes.decorations);
      } catch (err) {
        console.error(err);
        setError('Failed to load reservation details.');
      } finally {
        setLoading(false);
      }
    };
    fetchEditData();
  }, [bookingId]);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        hallId,
        bookingDate,
        cateringId: cateringId || null,
        decorationId: decorationId || null,
        functionType: functionType === 'Other' ? customFunctionType : functionType,
        hostNames
      };

      const { data } = await api.put(`/main/booking/${bookingId}/edit`, payload);

      if (data.status === 'payment_required') {
        // Redirect to additional charge payment screen
        navigate(`/customer/edit-booking-payment/${bookingId}`, {
          state: {
            additionalCharge: data.additionalCharge,
            proposedChanges: data.proposedChanges
          }
        });
      } else {
        alert(data.message || 'Booking updated successfully!');
        navigate('/customer/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update booking.');
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="container mt-4"><p className="text-muted">Loading booking details...</p></div>;
  }

  if (error || !booking) {
    return <div className="container mt-4"><div className="alert alert-error">{error || 'Booking not found.'}</div></div>;
  }

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '650px' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm mb-3 flex align-center gap-1">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="glass-panel">
        <h1 className="mb-2 gradient-text" style={{ fontSize: '2rem' }}>Modify Booking</h1>
        <p className="text-muted mb-3">Adjust banquet venue, caterings, decorations, or guest dates.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleEditSubmit}>
          <div className="form-group">
            <label>Banquet Hall</label>
            <select value={hallId} onChange={(e) => setHallId(e.target.value)} className="form-control" required>
              {halls.map(h => <option key={h._id} value={h._id}>{h.name} (₹{h.price.toLocaleString()}/day)</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Reservation Date</label>
            <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} className="form-control" required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Catering Menu</label>
              <select value={cateringId} onChange={(e) => setCateringId(e.target.value)} className="form-control">
                <option value="">None (No Food Selection)</option>
                {caterings.map(c => <option key={c._id} value={c._id}>{c.name} (₹{c.price}/plate)</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Decoration Theme</label>
              <select value={decorationId} onChange={(e) => setDecorationId(e.target.value)} className="form-control">
                <option value="">None (No Decor Selection)</option>
                {decorations.map(d => <option key={d._id} value={d._id}>{d.name} (₹{d.price.toLocaleString()})</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Function Type</label>
            <select value={functionType} onChange={(e) => setFunctionType(e.target.value)} className="form-control">
              <option value="Wedding">Wedding Ceremony</option>
              <option value="Reception">Wedding Reception</option>
              <option value="Engagement">Engagement Party</option>
              <option value="Mehendi">Mehendi Ceremony</option>
              <option value="Haldi">Haldi Ceremony</option>
              <option value="Other">Other (Specify below)</option>
            </select>
          </div>

          {functionType === 'Other' && (
            <div className="form-group">
              <label>Custom Function Name</label>
              <input type="text" value={customFunctionType} onChange={(e) => setCustomFunctionType(e.target.value)} className="form-control" required />
            </div>
          )}

          <div className="form-group">
            <label>Host Names</label>
            <input type="text" value={hostNames} onChange={(e) => setHostNames(e.target.value)} className="form-control" required />
          </div>

          <button type="submit" className="btn btn-primary mt-2" style={{ width: '100%' }} disabled={saving}>
            {saving ? 'Processing Edits...' : 'Save Reservation Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditBooking;

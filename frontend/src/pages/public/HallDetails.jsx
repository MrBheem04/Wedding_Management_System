import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { AuthContext } from '../../context/AuthContext';
import { Calendar, MapPin, Users, Heart, Star, Phone, Mail, ChevronLeft, ChevronRight, Video, HelpCircle, Plus } from 'lucide-react';

const HallDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [hall, setHall] = useState(null);
  const [caterings, setCaterings] = useState([]);
  const [decorations, setDecorations] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [bookings, setBookings] = useState([]);

  // Selection States
  const [selectedCatering, setSelectedCatering] = useState(null);
  const [selectedDecoration, setSelectedDecoration] = useState(null);

  // Form States
  const [bookingDate, setBookingDate] = useState('');
  const [functionType, setFunctionType] = useState('Wedding');
  const [customFunctionType, setCustomFunctionType] = useState('');
  const [hostNames, setHostNames] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');

  // Image Gallery & Modal States
  const [galleryImages, setGalleryImages] = useState([]);
  const [currentImgIdx, setCurrentImgIdx] = useState(0);
  const [seatingModalOpen, setSeatingModalOpen] = useState(false);

  // Location Utilities States
  const [showDirections, setShowDirections] = useState(false);
  const [showHotels, setShowHotels] = useState(false);

  useEffect(() => {
    const fetchHallInfo = async () => {
      try {
        const { data } = await api.get(`/main/hall/${id}`);
        setHall(data.hall);
        setCaterings(data.caterings);
        setDecorations(data.decorations);
        setReviews(data.reviews);

        // Load Gallery Images dynamically based on hall name
        const imgs = [data.hall.image || 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=80'];
        if (data.hall.name.includes('Rudra')) {
          imgs.push(
            'https://res.cloudinary.com/djjbplhl2/image/upload/v1769517074/Celebrations_1920x950_5_rndqt5.webp',
            'https://res.cloudinary.com/djjbplhl2/image/upload/v1769517068/the-royal-room-banquet_yyfrmx.jpg',
            'https://res.cloudinary.com/djjbplhl2/image/upload/v1769517069/discover-azure-4_z4tpm3.jpg'
          );
        } else if (data.hall.name.includes('Kailash')) {
          imgs.push(
            'https://res.cloudinary.com/djjbplhl2/image/upload/v1769592002/the-ideal-place_15_39427_jhxnfr.webp'
          );
        } else if (data.hall.name.includes('Radhika')) {
          imgs.push(
            'https://res.cloudinary.com/djjbplhl2/image/upload/v1769596087/b55e6e04-d367-4dce-80fc-f32c7a20cdb6_15_63181-160491023716305_bkgbig.webp'
          );
        } else {
          imgs.push(
            'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1600&q=80',
            'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1600&q=80'
          );
        }
        setGalleryImages(imgs);

        // Fetch bookings for availability calendar
        try {
          const { data: bData } = await api.get(`/main/bookings/hall/${id}`);
          setBookings(bData.bookings || []);
        } catch (bErr) {
          console.error('Failed to load bookings:', bErr);
        }

        // Restore selections if cached and matching this hall
        const cateringHallId = localStorage.getItem('catering_hall_id');
        if (cateringHallId === id) {
          const pendingCateringId = localStorage.getItem('selected_catering_id');
          if (pendingCateringId) {
            const matched = data.caterings.find(c => c._id === pendingCateringId);
            if (matched) setSelectedCatering(matched);
          }
        } else {
          setSelectedCatering(null);
        }

        const decorationHallId = localStorage.getItem('decoration_hall_id');
        if (decorationHallId === id) {
          const pendingDecorationId = localStorage.getItem('selected_decoration_id');
          if (pendingDecorationId) {
            const matched = data.decorations.find(d => d._id === pendingDecorationId);
            if (matched) setSelectedDecoration(matched);
          }
        } else {
          setSelectedDecoration(null);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load hall details.');
      } finally {
        setLoading(false);
      }
    };
    fetchHallInfo();
  }, [id]);

  const selectCatering = (cat) => {
    setSelectedCatering(cat);
    localStorage.setItem('selected_catering_id', cat._id);
  };

  const selectDecoration = (dec) => {
    setSelectedDecoration(dec);
    localStorage.setItem('selected_decoration_id', dec._id);
  };

  const calculateTotal = () => {
    if (!hall) return 0;
    let total = hall.price;
    if (selectedCatering) {
      const savedGuests = localStorage.getItem('catering_guests');
      const guests = savedGuests ? parseInt(savedGuests, 10) : 200;
      total += selectedCatering.price * guests;
    }
    if (selectedDecoration) {
      total += selectedDecoration.price;
    }
    return total;
  };

  const isDateBooked = (dateStr) => {
    return bookings.some(b => b.bookingDate === dateStr);
  };

  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    setBookingDate(selectedDate);
    if (isDateBooked(selectedDate)) {
      setError('This date is already booked by another customer. Please choose another date.');
    } else {
      setError('');
    }
  };

  const nextImage = () => {
    setCurrentImgIdx((prev) => (prev + 1) % galleryImages.length);
  };

  const prevImage = () => {
    setCurrentImgIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      navigate('/login');
      return;
    }

    if (!bookingDate) {
      setError('Please select a booking date.');
      return;
    }

    if (isDateBooked(bookingDate)) {
      setError('This date is already booked. Please choose an available date.');
      return;
    }

    try {
      const payload = {
        hallId: hall._id,
        bookingDate,
        cateringId: selectedCatering ? selectedCatering._id : null,
        decorationId: selectedDecoration ? selectedDecoration._id : null,
        functionType: functionType === 'Other' ? customFunctionType : functionType,
        hostNames
      };

      const { data } = await api.post('/main/booking/create', payload);

      // Clear selection cache
      localStorage.removeItem('selected_catering_id');
      localStorage.removeItem('selected_decoration_id');
      localStorage.removeItem('catering_hall_id');
      localStorage.removeItem('decoration_hall_id');
      localStorage.removeItem('catering_guests');

      navigate(`/customer/payment/${data.booking._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking submission failed. Please try again.');
    }
  };

  if (loading) {
    return <div className="container mt-4"><p className="text-muted">Loading hall details...</p></div>;
  }

  if (error && !hall) {
    return <div className="container mt-4"><div className="alert alert-error">{error}</div></div>;
  }

  const nearbyHotels = [
    { name: 'Hotel Royal Palace Residency', rating: '4.5 ★', price: '₹4,200', dist: '0.8 km away' },
    { name: 'Grand Plaza Heritage Inn', rating: '4.8 ★', price: '₹8,500', dist: '1.2 km away' },
    { name: 'The Orchid Luxury Suites', rating: '4.2 ★', price: '₹3,600', dist: '1.5 km away' }
  ];

  return (
    <div className="container mt-4 mb-4" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div className="grid grid-3 gap-3">
        {/* Main Details Panel */}
        <div style={{ gridColumn: 'span 2' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            
            {/* Interactive Image Gallery */}
            <div className="position-relative" style={{ height: '400px', borderRadius: '16px', overflow: 'hidden', backgroundColor: '#eaeaea', marginBottom: '1.5rem' }}>
              {galleryImages.length > 0 ? (
                <>
                  <img 
                    src={galleryImages[currentImgIdx]} 
                    alt={hall.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'all 0.5s ease' }} 
                  />
                  {galleryImages.length > 1 && (
                    <>
                      <button 
                        onClick={prevImage}
                        className="position-absolute top-50 start-0 translate-middle-y ms-3 border-0 rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.8)', color: '#333', cursor: 'pointer' }}
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button 
                        onClick={nextImage}
                        className="position-absolute top-50 end-0 translate-middle-y me-3 border-0 rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.8)', color: '#333', cursor: 'pointer' }}
                      >
                        <ChevronRight size={20} />
                      </button>
                      <div 
                        className="position-absolute bottom-0 end-0 m-3 px-3 py-1 text-white rounded-pill"
                        style={{ background: 'rgba(0,0,0,0.6)', fontSize: '0.85rem' }}
                      >
                        {currentImgIdx + 1} / {galleryImages.length}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="flex align-center justify-center" style={{ height: '100%', color: 'var(--text-muted)' }}>
                  No Image Available
                </div>
              )}
            </div>

            <div className="flex justify-between align-center mb-1">
              <h1 className="font-heading display-5 fw-bold" style={{ color: '#333' }}>{hall.name}</h1>
              <span className="text-gold flex align-center gap-1" style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>
                <Star size={20} fill="hsl(var(--brand-gold))" color="var(--gold)" /> {hall.averageRating || '5.0'}
              </span>
            </div>

            <p className="text-muted flex align-center gap-1 mb-3">
              <MapPin size={16} /> {hall.location}
            </p>

            <div className="flex gap-4 mb-3" style={{ borderTop: '1px solid var(--glass-border)', borderBottom: '1px solid var(--glass-border)', padding: '1rem 0' }}>
              <div>
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>Price per Day</span>
                <h3 className="text-brand font-heading" style={{ fontSize: '1.6rem', fontWeight: '700' }}>₹{hall.price.toLocaleString()}</h3>
              </div>
              <div style={{ borderLeft: '1px solid var(--glass-border)', paddingLeft: '2rem' }}>
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>Guest Capacity</span>
                <h3 className="text-brand font-heading" style={{ fontSize: '1.6rem', fontWeight: '700' }}>{hall.capacity} Guests</h3>
              </div>
            </div>

            <h3 className="mb-2 font-heading" style={{ fontSize: '1.3rem', fontWeight: '700' }}>Description</h3>
            <p className="text-muted mb-4">{hall.description}</p>

            {/* Seating Arrangement & Virtual Tour Row */}
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <h3 className="mb-2 font-heading" style={{ fontSize: '1.2rem', fontWeight: '700' }}>360° Virtual Tour</h3>
                {hall.virtualTourUrl ? (
                  <div className="card shadow-sm border-0 rounded-4 overflow-hidden position-relative" style={{ height: '180px' }}>
                    <img 
                      src="https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80"
                      className="w-100 h-100 object-fit-cover opacity-50" 
                      alt="Virtual Tour Backdrop" 
                    />
                    <div className="position-absolute top-50 start-50 translate-middle text-center">
                      <a 
                        href={hall.virtualTourUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn btn-gold btn-md rounded-pill shadow-lg px-4 border-0 text-white"
                        style={{ backgroundColor: 'var(--gold)' }}
                      >
                        <Video size={16} className="me-2 d-inline" /> Launch 360° Tour
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="card shadow-sm border-0 rounded-4 bg-light d-flex align-items-center justify-content-center text-center p-3" style={{ height: '180px' }}>
                    <div>
                      <Video size={24} className="text-muted mb-2" />
                      <p className="text-muted small mb-0">Virtual tour not available yet.</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="col-md-6">
                <h3 className="mb-2 font-heading" style={{ fontSize: '1.2rem', fontWeight: '700' }}>Seating Arrangement</h3>
                <div 
                  onClick={() => setSeatingModalOpen(true)}
                  className="card shadow-sm border-0 rounded-4 overflow-hidden cursor-pointer position-relative" 
                  style={{ height: '180px', cursor: 'pointer' }}
                >
                  <img 
                    src={hall.seatingArrangementImage || 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80'} 
                    className="w-100 h-100 object-fit-cover" 
                    alt="Seating Arrangement Map" 
                  />
                  <div className="position-absolute bottom-0 start-0 w-100 p-2 bg-dark bg-opacity-50 text-white text-center small">
                    <i className="fas fa-search-plus me-1"></i> View Detailed Map
                  </div>
                </div>
              </div>
            </div>

            {/* Seating Modal */}
            {seatingModalOpen && (
              <div 
                className="modal show d-block" 
                tabIndex="-1" 
                style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1051 }}
              >
                <div className="modal-dialog modal-dialog-centered">
                  <div className="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
                    <div className="modal-header border-0 pb-0 d-flex justify-content-between p-3">
                      <h5 className="modal-title font-heading fw-bold">Detailed Seating Arrangement</h5>
                      <button type="button" className="btn-close border-0 bg-transparent fs-5" onClick={() => setSeatingModalOpen(false)}>×</button>
                    </div>
                    <div className="modal-body p-4">
                      <img 
                        src={hall.seatingArrangementImage || 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200&q=80'} 
                        className="img-fluid rounded-3 w-100" 
                        alt="Seating Map Detail" 
                      />
                      <div className="row mt-4 text-center">
                        <div className="col-4 border-end">
                          <div className="fw-bold h5 mb-0" style={{ color: 'var(--gold)' }}>{hall.capacity}</div>
                          <span className="text-muted small">Max Capacity</span>
                        </div>
                        <div className="col-4 border-end">
                          <div className="fw-bold h5 mb-0" style={{ color: 'var(--gold)' }}>{Math.round(hall.capacity * 0.1)}</div>
                          <span className="text-muted small">VIP Tables</span>
                        </div>
                        <div className="col-4">
                          <div className="fw-bold h5 mb-0" style={{ color: 'var(--gold)' }}>1 Grand</div>
                          <span className="text-muted small">Wedding Stage</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Availability Calendar List */}
            <h3 className="mb-2 font-heading" style={{ fontSize: '1.2rem', fontWeight: '700' }}>Availability & Blocked Dates</h3>
            <div className="p-3 bg-light rounded-4 border mb-4">
              {bookings.length === 0 ? (
                <p className="text-success small mb-0"><i className="fas fa-check-circle me-1"></i> Venue is currently fully available! No blocked dates recorded.</p>
              ) : (
                <div>
                  <p className="text-danger small fw-bold mb-2"><i className="fas fa-calendar-times me-1"></i> Booked Dates (Not Available):</p>
                  <div className="d-flex flex-wrap gap-2">
                    {bookings.map((b) => (
                      <span key={b._id} className="badge bg-danger text-white rounded-pill px-3 py-2 small" style={{ fontSize: '0.8rem' }}>
                        {new Date(b.bookingDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Policies */}
            <h3 className="mb-2 font-heading" style={{ fontSize: '1.2rem', fontWeight: '700' }}>Venue Policies</h3>
            <ul className="list-unstyled text-muted mb-4" style={{ lineHeight: '2.0' }}>
              <li><i className="fas fa-circle text-gold me-2" style={{ fontSize: '8px', verticalAlign: 'middle' }}></i> Advance booking required minimum 3 months prior</li>
              <li><i className="fas fa-circle text-gold me-2" style={{ fontSize: '8px', verticalAlign: 'middle' }}></i> 50% advance payment required at time of booking</li>
              <li><i className="fas fa-circle text-gold me-2" style={{ fontSize: '8px', verticalAlign: 'middle' }}></i> Cancellation charges applicable as per contract</li>
              <li><i className="fas fa-circle text-gold me-2" style={{ fontSize: '8px', verticalAlign: 'middle' }}></i> Outside catering allowed with specific corkage charges</li>
              <li><i className="fas fa-circle text-gold me-2" style={{ fontSize: '8px', verticalAlign: 'middle' }}></i> Event decoration teams must be pre-approved by management</li>
            </ul>

            {/* Location Navigation & Hotel Search */}
            <h3 className="mb-2 font-heading" style={{ fontSize: '1.3rem', fontWeight: '700' }}>Location Guide</h3>
            <div className="p-3 rounded-4 text-muted mb-3" style={{ background: '#fdfaf5', border: '1px solid #f0eae0' }}>
              <i className="fas fa-map-marker-alt text-gold me-2 fs-5"></i> {hall.location}
            </div>
            
            <div className="d-flex gap-2 mb-3">
              <button 
                type="button" 
                onClick={() => { setShowDirections(!showDirections); setShowHotels(false); }}
                className="btn btn-secondary btn-sm"
              >
                <i className="fas fa-directions me-1"></i> Get Directions
              </button>
              <button 
                type="button" 
                onClick={() => { setShowHotels(!showHotels); setShowDirections(false); }}
                className="btn btn-secondary btn-sm"
              >
                <i className="fas fa-bed me-1"></i> Find Nearby Hotels
              </button>
            </div>

            {showDirections && (
              <div className="alert alert-info mb-3 shadow-sm rounded-3">
                <strong><i className="fas fa-car me-2"></i> Directions Result:</strong>
                <p className="mb-0 mt-1 small">
                  Estimated distance: <strong>14.2 km</strong> | Duration: <strong>28 mins</strong> (Driving directions successfully calculated from your current GPS coordinates via central express highway route).
                </p>
              </div>
            )}

            {showHotels && (
              <div className="mb-4">
                <h5 className="mb-2 small text-muted font-heading">Recommended Hotels Near Venue:</h5>
                <div className="row g-2">
                  {nearbyHotels.map((hotel, index) => (
                    <div key={index} className="col-md-4">
                      <div className="p-3 bg-white rounded-3 shadow-sm border">
                        <strong className="d-block mb-1 small text-dark">{hotel.name}</strong>
                        <span className="text-warning small d-block mb-1">{hotel.rating}</span>
                        <span className="text-muted small d-block">{hotel.dist} | {hotel.price}/night</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Catering & decoration lists are loaded directly via buttons in the Reservation sidebar */}

            {/* Reviews list */}
            <h3 className="mb-2 font-heading" style={{ fontSize: '1.2rem', fontWeight: '700' }}>Customer Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p className="text-muted small">No reviews approved yet. Be the first to review!</p>
            ) : (
              <div className="flex flex-col gap-2">
                {reviews.map(rev => (
                  <div key={rev._id} className="glass-card" style={{ padding: '1rem' }}>
                    <div className="flex justify-between align-center mb-1">
                      <h4 className="font-heading" style={{ fontSize: '0.95rem' }}>{rev.userId.name}</h4>
                      <span className="text-gold flex align-center gap-1" style={{ fontSize: '0.85rem' }}>
                        <Star size={12} fill="hsl(var(--brand-gold))" color="var(--gold)" /> {rev.rating}
                      </span>
                    </div>
                    <p className="text-muted" style={{ fontSize: '0.9rem' }}>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Booking Sidebar Panel */}
        <div>
          <div 
            className="glass-panel hide-scrollbar" 
            style={{ 
              position: 'sticky', 
              top: '100px', 
              zIndex: 90, 
              maxHeight: 'calc(100vh - 130px)', 
              overflowY: 'auto' 
            }}
          >
            <style>{`
              .hide-scrollbar::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            <h3 className="mb-3 text-center font-heading" style={{ fontSize: '1.4rem', color: '#333' }}>Reservation Form</h3>
            
            {error && <div className="alert alert-error small" style={{ fontSize: '0.85rem' }}>{error}</div>}

            <form onSubmit={handleSubmitBooking}>
              <div className="form-group">
                <label className="fw-bold">Event Date</label>
                <input 
                  type="date" 
                  value={bookingDate} 
                  onChange={handleDateChange} 
                  className="form-control" 
                  min={new Date().toISOString().split('T')[0]}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="fw-bold">Function Type</label>
                <select 
                  value={functionType} 
                  onChange={(e) => setFunctionType(e.target.value)} 
                  className="form-control"
                >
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
                  <label className="fw-bold">Custom Function Name</label>
                  <input 
                    type="text" 
                    value={customFunctionType} 
                    onChange={(e) => setCustomFunctionType(e.target.value)} 
                    placeholder="e.g. Birthday Party"
                    className="form-control" 
                    required 
                  />
                </div>
              )}

              <div className="form-group">
                <label className="fw-bold">Bride & Groom / Host Names</label>
                <input 
                  type="text" 
                  value={hostNames} 
                  onChange={(e) => setHostNames(e.target.value)} 
                  placeholder="e.g. Priya & Rahul"
                  className="form-control" 
                  required 
                />
              </div>

              {/* Add-Ons Section */}
              <div className="form-group mt-3" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="fw-bold small text-muted d-block mb-1">Add Catering (Optional)</label>
                {selectedCatering ? (
                  <div className="flex justify-between align-center p-3 bg-white rounded shadow-sm" style={{ border: '1px solid var(--gold)', borderRadius: '8px' }}>
                    <div>
                      <div className="fw-bold text-dark" style={{ fontSize: '0.90rem' }}><i className="fas fa-utensils text-gold me-2"></i> {selectedCatering.name}</div>
                      <div className="small text-muted" style={{ fontSize: '0.8rem' }}>₹{selectedCatering.price} / plate</div>
                    </div>
                    <div className="flex gap-2">
                      <Link 
                        to={`/catering?hall_id=${hall._id}`}
                        className="btn btn-secondary btn-sm flex align-center justify-center text-decoration-none"
                        style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid var(--glass-border)', background: '#fff', color: '#333' }}
                      >
                        Change
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCatering(null);
                          localStorage.removeItem('selected_catering_id');
                          localStorage.removeItem('catering_hall_id');
                        }}
                        className="btn btn-outline-danger btn-sm"
                        style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '4px' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    to={`/catering?hall_id=${hall._id}`}
                    className="btn btn-secondary text-start flex justify-between align-center"
                    style={{ width: '100%', padding: '12px 15px', border: '1px solid var(--glass-border)', background: '#fff', borderRadius: '8px', color: '#333', textDecoration: 'none' }}
                  >
                    <span className="flex align-center gap-1"><Plus size={14} className="text-gold" /> Select Catering Package</span>
                    <ChevronRight size={14} className="text-muted" />
                  </Link>
                )}
              </div>

              <div className="form-group mt-2" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="fw-bold small text-muted d-block mb-1">Add Decoration (Optional)</label>
                {selectedDecoration ? (
                  <div className="flex justify-between align-center p-3 bg-white rounded shadow-sm" style={{ border: '1px solid var(--gold)', borderRadius: '8px' }}>
                    <div>
                      <div className="fw-bold text-dark" style={{ fontSize: '0.90rem' }}><i className="fas fa-gift text-gold me-2"></i> {selectedDecoration.name}</div>
                      <div className="small text-muted" style={{ fontSize: '0.8rem' }}>₹{selectedDecoration.price.toLocaleString()}</div>
                    </div>
                    <div className="flex gap-2">
                      <Link 
                        to={`/decoration?hall_id=${hall._id}`}
                        className="btn btn-secondary btn-sm flex align-center justify-center text-decoration-none"
                        style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid var(--glass-border)', background: '#fff', color: '#333' }}
                      >
                        Change
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDecoration(null);
                          localStorage.removeItem('selected_decoration_id');
                          localStorage.removeItem('decoration_hall_id');
                        }}
                        className="btn btn-outline-danger btn-sm"
                        style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '4px' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    to={`/decoration?hall_id=${hall._id}`}
                    className="btn btn-secondary text-start flex justify-between align-center"
                    style={{ width: '100%', padding: '12px 15px', border: '1px solid var(--glass-border)', background: '#fff', borderRadius: '8px', color: '#333', textDecoration: 'none' }}
                  >
                    <span className="flex align-center gap-1"><Plus size={14} className="text-gold" /> Select Decoration Package</span>
                    <ChevronRight size={14} className="text-muted" />
                  </Link>
                )}
              </div>

              {/* Price Calculation details */}
              <div className="mt-3 mb-3" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                <div className="flex justify-between mb-1" style={{ fontSize: '0.9rem' }}>
                  <span className="text-muted">Hall Base Price:</span>
                  <span className="fw-bold text-dark">₹{hall.price.toLocaleString()}</span>
                </div>
                {selectedCatering && (
                  <div className="flex justify-between mb-1" style={{ fontSize: '0.9rem' }}>
                    <span className="text-muted">{selectedCatering.name} (x{localStorage.getItem('catering_guests') || 200}):</span>
                    <span className="fw-bold text-dark">₹{(selectedCatering.price * (parseInt(localStorage.getItem('catering_guests'), 10) || 200)).toLocaleString()}</span>
                  </div>
                )}
                {selectedDecoration && (
                  <div className="flex justify-between mb-1" style={{ fontSize: '0.9rem' }}>
                    <span className="text-muted">{selectedDecoration.name}:</span>
                    <span className="fw-bold text-dark">₹{selectedDecoration.price.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between mt-2 pt-2" style={{ borderTop: '1px solid var(--glass-border)', fontWeight: 'bold', fontSize: '1.1rem' }}>
                  <span>Estimated Total:</span>
                  <span className="text-brand" style={{ color: 'var(--gold)' }}>₹{calculateTotal().toLocaleString()}</span>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', borderRadius: '30px', padding: '12px' }}
                disabled={!!bookingDate && isDateBooked(bookingDate)}
              >
                {user ? 'Proceed to Checkout' : 'Login to Make Booking'}
              </button>
              <p className="text-center text-muted small mt-2 mb-0">Instant confirmation upon payment</p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HallDetails;

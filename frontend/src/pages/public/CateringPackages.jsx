import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { Star, CheckCircle, Plus, Minus, Leaf, Flame } from 'lucide-react';

const CateringPackages = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hallId = searchParams.get('hall_id');

  const [caterings, setCaterings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('veg'); // 'veg' or 'non-veg'
  const [selectedCatering, setSelectedCatering] = useState(null);
  const [guestCount, setGuestCount] = useState(200);

  useEffect(() => {
    const fetchCaterings = async () => {
      try {
        const { data } = await api.get('/main/catering');
        setCaterings(data.caterings || []);
        
        // Restore selection if saved
        const savedCatId = localStorage.getItem('selected_catering_id');
        if (savedCatId && data.caterings) {
          const matched = data.caterings.find(c => c._id === savedCatId);
          if (matched) setSelectedCatering(matched);
        }
        
        const savedGuests = localStorage.getItem('catering_guests');
        if (savedGuests) {
          setGuestCount(parseInt(savedGuests, 10));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCaterings();
  }, []);

  const updateGuests = (change) => {
    setGuestCount(prev => Math.max(50, prev + change));
  };

  const handleSelectCatering = (cat) => {
    setSelectedCatering(cat);
  };

  const handleConfirmSelection = () => {
    if (!selectedCatering) return;
    localStorage.setItem('selected_catering_id', selectedCatering._id);
    localStorage.setItem('catering_guests', guestCount.toString());
    if (hallId) {
      localStorage.setItem('catering_hall_id', hallId);
      navigate(`/hall/${hallId}`);
    } else {
      navigate('/');
    }
  };

  // Filter caterings based on active tab
  const filteredCaterings = caterings.filter(c => c.menuType === activeTab);

  return (
    <div className="container mt-4 mb-4" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      {/* Hero Header */}
      <div 
        className="position-relative text-center text-white mb-4" 
        style={{ 
          height: '250px', 
          borderRadius: '16px', 
          overflow: 'hidden', 
          background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url("https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=1600&q=80") center/cover no-repeat' 
        }}
      >
        <div className="position-absolute top-50 start-50 translate-middle w-100">
          <h1 className="display-4 font-heading fw-bold mb-2" style={{ textShadow: '2px 2px 10px rgba(0,0,0,0.8)' }}>Catering Services</h1>
          <p className="lead fw-light" style={{ textShadow: '1px 1px 5px rgba(0,0,0,0.8)' }}>Delicious cuisine tailored for your special day</p>
        </div>
      </div>

      <div className="grid grid-3 gap-3">
        {/* Left Column: Menu Packages */}
        <div style={{ gridColumn: 'span 2' }}>
          {/* Tab Toggles */}
          <div 
            className="flex mb-4 bg-white rounded-pill overflow-hidden shadow-sm" 
            style={{ border: '1px solid var(--glass-border)', padding: '4px' }}
          >
            <button
              onClick={() => setActiveTab('veg')}
              className="w-50 text-center py-2 border-0 rounded-pill font-heading fw-bold flex align-center justify-center gap-1"
              style={{
                cursor: 'pointer',
                backgroundColor: activeTab === 'veg' ? '#2c5e3b' : 'transparent',
                color: activeTab === 'veg' ? '#fff' : 'var(--text-muted)',
                transition: 'all 0.3s ease'
              }}
            >
              <Leaf size={16} /> Vegetarian
            </button>
            <button
              onClick={() => setActiveTab('non-veg')}
              className="w-50 text-center py-2 border-0 rounded-pill font-heading fw-bold flex align-center justify-center gap-1"
              style={{
                cursor: 'pointer',
                backgroundColor: activeTab === 'non-veg' ? '#d97736' : 'transparent',
                color: activeTab === 'non-veg' ? '#fff' : 'var(--text-muted)',
                transition: 'all 0.3s ease'
              }}
            >
              <Flame size={16} /> Non-Vegetarian
            </button>
          </div>

          {loading ? (
            <p className="text-muted">Loading catering packages...</p>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredCaterings.map(cat => (
                <div 
                  key={cat._id}
                  onClick={() => handleSelectCatering(cat)}
                  className="glass-card premium-catering-card flex"
                  style={{ 
                    border: selectedCatering?._id === cat._id ? '2px solid var(--gold)' : '1px solid var(--glass-border)',
                    backgroundColor: selectedCatering?._id === cat._id ? 'var(--gold-light)' : '#fff',
                  }}
                >
                  {/* Package Image */}
                  <div className="catering-card-image" style={{ width: '150px', height: '150px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0 }}>
                    <img 
                      src={cat.image || 'https://images.unsplash.com/photo-1555244162-803834f70033?w=400&q=80'} 
                      alt={cat.name} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  </div>

                  {/* Details */}
                  <div className="ms-3 flex-col flex-grow catering-card-details" style={{ display: 'flex' }}>
                    <div>
                      <h3 className="font-heading" style={{ fontSize: '1.4rem', color: '#997400' }}>{cat.name}</h3>
                      <p className="text-muted small mt-1">{cat.description}</p>
                    </div>
                    <div className="package-price-badge">
                      <h4 className="text-gold" style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>₹{cat.price}</h4>
                      <span className="text-muted small">per plate</span>
                    </div>

                    {/* Features checklist */}
                    <div className="grid grid-2 gap-1 mt-3 text-muted" style={{ fontSize: '0.85rem', borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}>
                      {cat.features && cat.features.split('\n').map((item, idx) => (
                        <div key={idx} className="flex align-center gap-1">
                          <CheckCircle size={14} className="text-brand" />
                          <span>{item.trim()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              {/* Custom Menu Card */}
              <div 
                className="glass-card flex flex-col align-center justify-center text-center"
                style={{ 
                  border: '2px dashed var(--gold)',
                  padding: '2rem',
                  cursor: 'pointer',
                  backgroundColor: 'rgba(253, 250, 243, 0.5)'
                }}
                onClick={() => navigate(`/customer/catering-customizer${hallId ? `?hall_id=${hallId}` : ''}`)}
              >
                <span className="badge mb-2 text-white" style={{ background: 'var(--gold)', fontSize: '0.75rem', padding: '6px 12px', borderRadius: '50px' }}>Customizer</span>
                <h3 className="font-heading" style={{ color: '#997400', fontSize: '1.4rem' }}>Custom Menu Package</h3>
                <p className="text-muted small mb-3" style={{ maxWidth: '450px' }}>Build your own customized menu. Select your favorite starters, main course options, and premium desserts.</p>
                <button className="btn btn-secondary btn-sm" style={{ width: '200px' }}>
                  Design Custom Menu
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Order Summary */}
        <div>
          <div className="premium-summary-card" style={{ position: 'sticky', top: '100px', zIndex: 90 }}>
            <h3 className="premium-summary-header">Order Summary</h3>
            
            {/* Guest count controls */}
            <div className="mb-4">
              <label className="fw-bold text-dark small mb-2 d-block" style={{ fontSize: '0.85rem', letterSpacing: '0.02em' }}>Number of Guests</label>
              <div className="guest-stepper-container">
                <button 
                  type="button" 
                  onClick={() => updateGuests(-50)}
                  className="stepper-btn"
                >
                  <Minus size={16} />
                </button>
                <div className="text-center flex flex-col align-center">
                  <span className="guest-count-value">{guestCount}</span>
                  <span className="guest-count-label">guests</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => updateGuests(50)}
                  className="stepper-btn"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Selection Breakdown */}
            {selectedCatering ? (
              <div>
                <div className="summary-breakdown-box">
                  <div className="summary-item-row">
                    <span className="summary-item-label">Package Option:</span>
                    <span className="summary-item-value">{selectedCatering.name}</span>
                  </div>
                  <div className="summary-item-row">
                    <span className="summary-item-label">Price per Plate:</span>
                    <span className="summary-item-value">₹{selectedCatering.price}</span>
                  </div>
                  <div className="summary-item-row">
                    <span className="summary-item-label">Total Guests:</span>
                    <span className="summary-item-value">{guestCount}</span>
                  </div>
                </div>

                <div className="total-price-box">
                  <span className="total-price-label">Estimated Total:</span>
                  <span className="total-price-value">₹{(selectedCatering.price * guestCount).toLocaleString()}</span>
                </div>
              </div>
            ) : (
              <div className="mb-4 text-center py-4 text-muted small rounded-4" style={{ backgroundColor: 'rgba(0,0,0,0.015)', border: '1px dashed var(--glass-border)' }}>
                No package selected yet. Please click on a package card on the left.
              </div>
            )}

            <button
              onClick={handleConfirmSelection}
              disabled={!selectedCatering}
              className="btn-confirm-selection"
            >
              {selectedCatering ? 'Select & Confirm Package' : 'Choose a Package'}
            </button>
            
            {hallId && (
              <Link 
                to={`/hall/${hallId}`}
                className="btn btn-secondary mt-3 text-center d-block" 
                style={{ width: '100%', borderRadius: '30px', padding: '10px', fontSize: '0.85rem' }}
              >
                Back to Hall Details
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CateringPackages;

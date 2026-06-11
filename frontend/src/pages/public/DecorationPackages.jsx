import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { Star, CheckCircle, Heart } from 'lucide-react';

const DecorationPackages = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hallId = searchParams.get('hall_id');

  const [decorations, setDecorations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDecoration, setSelectedDecoration] = useState(null);

  useEffect(() => {
    const fetchDecorations = async () => {
      try {
        const { data } = await api.get('/main/decoration');
        setDecorations(data.decorations || []);
        
        // Restore selection if saved
        const savedDecId = localStorage.getItem('selected_decoration_id');
        if (savedDecId && data.decorations) {
          const matched = data.decorations.find(d => d._id === savedDecId);
          if (matched) setSelectedDecoration(matched);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDecorations();
  }, []);

  const handleSelectDecoration = (dec) => {
    setSelectedDecoration(dec);
  };

  const handleConfirmSelection = () => {
    if (!selectedDecoration) return;
    localStorage.setItem('selected_decoration_id', selectedDecoration._id);
    if (hallId) {
      localStorage.setItem('decoration_hall_id', hallId);
      navigate(`/hall/${hallId}`);
    } else {
      navigate('/');
    }
  };

  const themeBadges = [
    { text: 'Traditional', bg: '#ffebd1', color: '#d97736' },
    { text: 'Royal Rajasthani', bg: '#fce4ec', color: '#d81b60' },
    { text: 'Pastel Dreams', bg: '#f3e5f5', color: '#8e24aa' },
    { text: 'White Elegance', bg: '#f8f9fa', color: '#495057', border: '1px solid #dee2e6' },
    { text: 'Garden Romance', bg: '#e8f5e9', color: '#2e7d32' },
    { text: 'Vintage Gold', bg: '#fff9c4', color: '#fbc02d' }
  ];

  return (
    <div className="container mt-4 mb-4" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      {/* Hero Section */}
      <div 
        className="position-relative text-center text-white mb-4" 
        style={{ 
          height: '250px', 
          borderRadius: '16px', 
          overflow: 'hidden', 
          background: 'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url("https://res.cloudinary.com/djjbplhl2/image/upload/v1767191275/hero-wedding_x5vitd.jpg") center/cover no-repeat' 
        }}
      >
        <div className="position-absolute top-50 start-50 translate-middle w-100">
          <h1 className="display-4 font-heading fw-bold mb-2" style={{ textShadow: '2px 2px 10px rgba(0,0,0,0.8)' }}>Decoration Services</h1>
          <p className="lead fw-light" style={{ textShadow: '1px 1px 5px rgba(0,0,0,0.8)' }}>Transform your venue into a magical wonderland</p>
        </div>
      </div>

      {/* Theme Selection Badges */}
      <div className="text-center mb-4">
        <h2 className="font-heading mb-3" style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>Choose Your Theme</h2>
        <div className="flex flex-wrap justify-center gap-2">
          {themeBadges.map((badge, idx) => (
            <span 
              key={idx} 
              className="badge" 
              style={{ 
                backgroundColor: badge.bg, 
                color: badge.color, 
                border: badge.border || 'none',
                padding: '10px 20px',
                fontSize: '0.9rem',
                fontWeight: '500',
                borderRadius: '50px',
                display: 'inline-block'
              }}
            >
              {badge.text}
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-muted">Loading decoration packages...</p>
      ) : (
        <div className="grid grid-3 gap-3 mb-5">
          {decorations.map((dec, idx) => (
            <div 
              key={dec._id}
              onClick={() => handleSelectDecoration(dec)}
              className="glass-card flex flex-col position-relative"
              style={{
                cursor: 'pointer',
                border: selectedDecoration?._id === dec._id ? '2px solid var(--gold)' : '1px solid var(--glass-border)',
                transform: selectedDecoration?._id === dec._id ? 'translateY(-5px)' : 'none',
                boxShadow: selectedDecoration?._id === dec._id ? 'var(--shadow-lg)' : 'var(--shadow-md)',
                backgroundColor: '#fff',
                transition: 'all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)'
              }}
            >
              {/* Popularity Badge */}
              {dec.isPopular && (
                <div className="position-absolute top-0 end-0 mt-3 me-3" style={{ zIndex: 10 }}>
                  <span className="badge text-white" style={{ backgroundColor: '#d4af37', padding: '6px 12px', borderRadius: '50px', fontWeight: '500' }}>
                    Most Popular
                  </span>
                </div>
              )}

              {/* Image */}
              <div style={{ height: '220px', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--glass-border)', position: 'relative' }}>
                <img 
                  src={dec.image || 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80'} 
                  alt={dec.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              </div>

              {/* Title & Price */}
              <h3 className="mt-3 font-heading" style={{ fontSize: '1.3rem', color: '#997400' }}>{dec.name}</h3>
              <p className="text-muted small mt-1">{dec.subtitle}</p>

              {/* Features List */}
              <div className="mt-3 mb-3" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem', flex: 1 }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '600' }} className="mb-2 text-dark">Package Features:</h4>
                <div className="flex flex-col gap-1 text-muted" style={{ fontSize: '0.85rem' }}>
                  {dec.features && dec.features.split('\n').map((item, index) => (
                    <p key={index} className="flex align-center gap-1">
                      <Heart size={12} className="text-brand" style={{ fill: 'var(--gold)' }} /> {item.trim()}
                    </p>
                  ))}
                </div>
              </div>

              {/* Card Footer */}
              <div className="flex justify-between align-center mt-auto pt-2" style={{ borderTop: '1px solid var(--glass-border)' }}>
                <span className="text-brand" style={{ fontWeight: 'bold', fontSize: '1.4rem' }}>₹{dec.price.toLocaleString()}</span>
                <span className="text-gold flex align-center gap-1" style={{ fontSize: '0.85rem' }}>
                  <Star size={14} fill="hsl(var(--brand-gold))" color="var(--gold)" /> {dec.averageRating || '5.0'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Centralized Action Button */}
      <div className="text-center mt-4 pb-4">
        <button
          onClick={handleConfirmSelection}
          disabled={!selectedDecoration}
          className="btn btn-primary"
          style={{
            width: '300px',
            padding: '14px 28px',
            fontSize: '1.1rem',
            fontWeight: 'bold',
            borderRadius: '12px',
            backgroundColor: selectedDecoration ? 'var(--gold)' : 'hsl(var(--text-muted))',
            borderColor: selectedDecoration ? 'var(--gold)' : 'hsl(var(--text-muted))',
            color: '#fff',
            cursor: selectedDecoration ? 'pointer' : 'not-allowed'
          }}
        >
          {selectedDecoration ? 'Add to Package' : 'Select a Decoration Package'}
        </button>
        {hallId && (
          <Link 
            to={`/hall/${hallId}`}
            className="text-muted d-block mt-3 text-decoration-none small"
          >
            ← Back to Hall Details
          </Link>
        )}
      </div>
    </div>
  );
};

export default DecorationPackages;

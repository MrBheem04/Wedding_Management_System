import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Star, Eye, Sparkles } from 'lucide-react';

const VendorsList = () => {
  const [vendors, setVendors] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVendors();
  }, [category]);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const url = category ? `/main/vendors?category=${category}` : '/main/vendors';
      const { data } = await api.get(url);
      setVendors(data.vendors || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 mb-5" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      {/* Hero Banner Section */}
      <div 
        className="position-relative text-center text-white mb-5" 
        style={{ 
          height: '250px', 
          borderRadius: '16px', 
          overflow: 'hidden', 
          background: 'linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url("https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1600&q=80") center/cover no-repeat' 
        }}
      >
        <div className="position-absolute top-50 start-50 translate-middle w-100">
          <h1 className="display-4 font-heading fw-bold mb-2" style={{ textShadow: '2px 2px 10px rgba(0,0,0,0.8)' }}>
            Professional Wedding Vendors
          </h1>
          <p className="lead fw-light" style={{ textShadow: '1px 1px 5px rgba(0,0,0,0.8)' }}>
            Book the best photographers, DJs, makeup artists, and choreographers for your special day
          </p>
        </div>
      </div>

      {/* Category Navigation Pills */}
      <div className="flex flex-wrap justify-center gap-2 mb-5">
        {[
          { value: '', label: 'All Vendors' },
          { value: 'Photography', label: 'Photography' },
          { value: 'Makeup', label: 'Makeup Artists' },
          { value: 'Choreographer', label: 'Choreographers' },
          { value: 'DJ/Music', label: 'DJs & Music' }
        ].map(tab => (
          <button
            key={tab.value}
            onClick={() => setCategory(tab.value)}
            className="btn rounded-pill px-4 font-heading fw-bold"
            style={{
              cursor: 'pointer',
              backgroundColor: category === tab.value ? 'var(--gold)' : '#fff',
              color: category === tab.value ? '#fff' : 'var(--text-main)',
              border: category === tab.value ? '1px solid var(--gold)' : '1px solid var(--glass-border)',
              transition: 'all 0.3s ease',
              boxShadow: category === tab.value ? '0 4px 12px rgba(212, 175, 55, 0.25)' : 'none'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Marketplace Grid */}
      {loading ? (
        <p className="text-muted text-center py-5">Loading vendors...</p>
      ) : vendors.length === 0 ? (
        <div className="glass-panel text-center py-5 rounded-4" style={{ border: '1px dashed var(--glass-border)' }}>
          <p className="text-muted mb-0">No vendors found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-3 gap-4">
          {vendors.map(vendor => (
            <div 
              key={vendor._id} 
              className="glass-card flex flex-col p-3 rounded-4 shadow-sm"
              style={{
                border: '1px solid var(--glass-border)',
                transition: 'all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)',
                cursor: 'pointer',
                backgroundColor: '#fff'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                e.currentTarget.style.borderColor = 'var(--gold)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                e.currentTarget.style.borderColor = 'var(--glass-border)';
              }}
            >
              {/* Profile Image */}
              <div style={{ height: '200px', borderRadius: '12px', overflow: 'hidden', backgroundColor: 'var(--glass-border)' }}>
                {vendor.image ? (
                  <img 
                    src={vendor.image.startsWith('http') ? vendor.image : `/public/uploads/vendors/${vendor.image}`} 
                    alt={vendor.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                ) : (
                  <div className="flex align-center justify-center" style={{ height: '100%', color: 'var(--text-muted)' }}>No Image</div>
                )}
              </div>

              {/* Title & Info */}
              <h3 className="mt-3 font-heading" style={{ fontSize: '1.25rem', color: '#997400' }}>{vendor.name}</h3>
              <span 
                className="badge mt-2 text-white" 
                style={{ 
                  background: 'var(--gold)', 
                  fontSize: '0.75rem', 
                  padding: '5px 12px', 
                  borderRadius: '50px', 
                  alignSelf: 'flex-start',
                  fontWeight: '600'
                }}
              >
                {vendor.category}
              </span>
              <p className="text-muted mt-2 small" style={{ flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {vendor.description}
              </p>
              
              {/* Cost & Rating */}
              <div className="flex justify-between align-center mt-3 pt-2" style={{ borderTop: '1px solid var(--glass-border)' }}>
                <div>
                  <span className="text-gold fw-bold" style={{ fontSize: '1.15rem' }}>₹{vendor.price.toLocaleString()}</span>
                  <span className="text-muted small"> Base</span>
                </div>
                <span className="text-gold flex align-center gap-1" style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>
                  <Star size={14} fill="#d4af37" color="#d4af37" /> {vendor.averageRating || '5.0'}
                </span>
              </div>

              {/* Link */}
              <Link 
                to={`/vendor/${vendor._id}`} 
                className="btn btn-primary btn-sm mt-3 flex align-center justify-center gap-1" 
                style={{ 
                  width: '100%', 
                  borderRadius: '30px', 
                  padding: '10px 16px',
                  fontSize: '0.85rem' 
                }}
              >
                <Eye size={14} /> View Portfolio
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VendorsList;

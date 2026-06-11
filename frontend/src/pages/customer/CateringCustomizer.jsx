import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../api';
import { ChefHat, ArrowLeft, Check } from 'lucide-react';

const dishesList = {
  starters: [
    { id: 's1', name: 'Paneer Tikka', price: 60, type: 'veg' },
    { id: 's2', name: 'Veg Spring Roll', price: 40, type: 'veg' },
    { id: 's3', name: 'Chicken Manchurian', price: 80, type: 'non-veg' },
    { id: 's4', name: 'Fish Amritsari', price: 90, type: 'non-veg' },
    { id: 's5', name: 'Hara Bhara Kabab', price: 45, type: 'veg' }
  ],
  mains: [
    { id: 'm1', name: 'Butter Paneer Masala', price: 100, type: 'veg' },
    { id: 'm2', name: 'Dal Makhani', price: 80, type: 'veg' },
    { id: 'm3', name: 'Chicken Biryani', price: 140, type: 'non-veg' },
    { id: 'm4', name: 'Mutton Rogan Josh', price: 180, type: 'non-veg' },
    { id: 'm5', name: 'Assorted Breads (Naan/Roti)', price: 40, type: 'veg' },
    { id: 'm6', name: 'Jeera Rice', price: 50, type: 'veg' }
  ],
  desserts: [
    { id: 'd1', name: 'Gulab Jamun (x2)', price: 30, type: 'veg' },
    { id: 'd2', name: 'Rasmalai (x2)', price: 45, type: 'veg' },
    { id: 'd3', name: 'Ice Cream with Hot Fudge', price: 40, type: 'veg' },
    { id: 'd4', name: 'Moong Dal Halwa', price: 50, type: 'veg' }
  ]
};

const CateringCustomizer = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hallId = searchParams.get('hall_id') || '';

  const [selectedDishes, setSelectedDishes] = useState([]);
  const [basePrice, setBasePrice] = useState(150); // Base charge for service, tables, catering staff
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDishToggle = (dish) => {
    setSelectedDishes(prev => {
      const isSelected = prev.some(d => d.id === dish.id);
      if (isSelected) {
        return prev.filter(d => d.id !== dish.id);
      } else {
        return [...prev, dish];
      }
    });
  };

  const calculatePlatePrice = () => {
    const dishesTotal = selectedDishes.reduce((sum, d) => sum + d.price, 0);
    return basePrice + dishesTotal;
  };

  const handleSaveSelection = async () => {
    if (selectedDishes.length === 0) {
      setError('Please select at least one starter, main, or dessert.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const platePrice = calculatePlatePrice();
      const itemsString = selectedDishes.map(d => `${d.name} (₹${d.price})`).join(', ');

      const { data } = await api.post('/main/catering/custom', {
        custom_price: platePrice,
        custom_items: itemsString
      });

      // Save custom package ID in cache
      localStorage.setItem('selected_catering_id', data.cateringId);

      if (hallId) {
        localStorage.setItem('catering_hall_id', hallId);
        navigate(`/hall/${hallId}`);
      } else {
        navigate('/catering');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to save custom menu package.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 mb-4">
      <div className="flex align-center justify-between mb-3">
        <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm flex align-center gap-1">
          <ArrowLeft size={14} /> Back
        </button>
        <h1 className="gradient-text flex align-center gap-2" style={{ fontSize: '2rem' }}>
          <ChefHat size={28} /> Custom Catering Menu Designer
        </h1>
        <div style={{ width: '80px' }}></div> {/* spacer */}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid grid-3 gap-3">
        {/* Menu selections */}
        <div style={{ gridColumn: 'span 2' }}>
          {/* Starters Card */}
          <div className="glass-panel mb-3" style={{ padding: '1.5rem' }}>
            <h3 className="mb-2 text-brand" style={{ fontSize: '1.2rem' }}>Starters</h3>
            <div className="flex flex-col gap-2">
              {dishesList.starters.map(dish => (
                <div 
                  key={dish.id} 
                  onClick={() => handleDishToggle(dish)}
                  className="glass-card flex justify-between align-center" 
                  style={{ padding: '1rem', cursor: 'pointer', borderColor: selectedDishes.some(d => d.id === dish.id) ? 'hsl(var(--brand-primary))' : 'var(--glass-border)' }}
                >
                  <div className="flex align-center gap-2">
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      border: '1px solid var(--glass-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: selectedDishes.some(d => d.id === dish.id) ? 'hsl(var(--brand-primary))' : 'transparent'
                    }}>
                      {selectedDishes.some(d => d.id === dish.id) && <Check size={14} color="#fff" />}
                    </div>
                    <span>{dish.name}</span>
                    <span className={`badge ${dish.type === 'veg' ? 'badge-confirmed' : 'badge-cancelled'}`}>{dish.type}</span>
                  </div>
                  <span style={{ fontWeight: 'bold' }}>₹{dish.price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Main Course Card */}
          <div className="glass-panel mb-3" style={{ padding: '1.5rem' }}>
            <h3 className="mb-2 text-brand" style={{ fontSize: '1.2rem' }}>Main Courses</h3>
            <div className="flex flex-col gap-2">
              {dishesList.mains.map(dish => (
                <div 
                  key={dish.id} 
                  onClick={() => handleDishToggle(dish)}
                  className="glass-card flex justify-between align-center" 
                  style={{ padding: '1rem', cursor: 'pointer', borderColor: selectedDishes.some(d => d.id === dish.id) ? 'hsl(var(--brand-primary))' : 'var(--glass-border)' }}
                >
                  <div className="flex align-center gap-2">
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      border: '1px solid var(--glass-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: selectedDishes.some(d => d.id === dish.id) ? 'hsl(var(--brand-primary))' : 'transparent'
                    }}>
                      {selectedDishes.some(d => d.id === dish.id) && <Check size={14} color="#fff" />}
                    </div>
                    <span>{dish.name}</span>
                    <span className={`badge ${dish.type === 'veg' ? 'badge-confirmed' : 'badge-cancelled'}`}>{dish.type}</span>
                  </div>
                  <span style={{ fontWeight: 'bold' }}>₹{dish.price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Desserts Card */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 className="mb-2 text-brand" style={{ fontSize: '1.2rem' }}>Desserts</h3>
            <div className="flex flex-col gap-2">
              {dishesList.desserts.map(dish => (
                <div 
                  key={dish.id} 
                  onClick={() => handleDishToggle(dish)}
                  className="glass-card flex justify-between align-center" 
                  style={{ padding: '1rem', cursor: 'pointer', borderColor: selectedDishes.some(d => d.id === dish.id) ? 'hsl(var(--brand-primary))' : 'var(--glass-border)' }}
                >
                  <div className="flex align-center gap-2">
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      border: '1px solid var(--glass-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: selectedDishes.some(d => d.id === dish.id) ? 'hsl(var(--brand-primary))' : 'transparent'
                    }}>
                      {selectedDishes.some(d => d.id === dish.id) && <Check size={14} color="#fff" />}
                    </div>
                    <span>{dish.name}</span>
                    <span className="badge badge-confirmed">veg</span>
                  </div>
                  <span style={{ fontWeight: 'bold' }}>₹{dish.price}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pricing Summary panel */}
        <div>
          <div className="glass-panel" style={{ position: 'sticky', top: '90px' }}>
            <h3 className="mb-2 text-center" style={{ fontSize: '1.3rem' }}>Package Summary</h3>
            
            <div className="mt-3 mb-3">
              <div className="flex justify-between mb-1" style={{ fontSize: '0.9rem' }}>
                <span className="text-muted">Catering Service Base:</span>
                <span>₹{basePrice}</span>
              </div>
              <div className="flex justify-between mb-1" style={{ fontSize: '0.9rem' }}>
                <span className="text-muted">Selected Dishes ({selectedDishes.length}):</span>
                <span>₹{selectedDishes.reduce((sum, d) => sum + d.price, 0)}</span>
              </div>
              <hr style={{ borderColor: 'var(--glass-border)', margin: '1rem 0' }} />
              <div className="flex justify-between" style={{ fontWeight: 'bold', fontSize: '1.15rem' }}>
                <span>Price per Plate:</span>
                <span className="text-brand">₹{calculatePlatePrice()}</span>
              </div>
              <div className="flex justify-between mt-1 text-muted" style={{ fontSize: '0.85rem' }}>
                <span>Estimated Cost (200 guests):</span>
                <span>₹{(calculatePlatePrice() * 200).toLocaleString()}</span>
              </div>
            </div>

            <button 
              onClick={handleSaveSelection} 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Creating Package...' : 'Save & Select Package'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CateringCustomizer;

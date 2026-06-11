import React, { useEffect, useState } from 'react';
import api from '../../api';

const Inspiration = () => {
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInspirations = async () => {
      try {
        const { data } = await api.get('/main/landing');
        setItems(data.inspirations || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInspirations();
  }, []);

  const categories = ['All', 'Decoration', 'Mandap', 'Theme', 'Dress'];
  
  const filteredItems = activeTab === 'All' 
    ? items 
    : items.filter(item => item.category === activeTab);

  return (
    <div className="container mt-4 mb-4">
      <h1 className="mb-2" style={{ fontSize: '2.2rem' }}>Wedding Inspiration Gallery</h1>
      <p className="text-muted mb-4">Get beautiful design ideas for wedding stages, mandaps, dressing collections, and themes.</p>

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        {categories.map(cat => (
          <button 
            key={cat} 
            onClick={() => setActiveTab(cat)}
            className={`btn ${activeTab === cat ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-muted">Loading gallery items...</p>
      ) : filteredItems.length === 0 ? (
        <p className="text-muted">No items found in this category.</p>
      ) : (
        <div className="grid grid-4 gap-2" style={{ animation: 'fadeIn 0.3s ease-out' }}>
          {filteredItems.map(item => (
            <div key={item._id} className="glass-card" style={{ padding: '0.5rem' }}>
              <div style={{ height: '220px', borderRadius: '8px', overflow: 'hidden' }}>
                <img src={item.imageUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ padding: '0.75rem 0.5rem 0.25rem' }}>
                <h4 style={{ fontSize: '0.95rem' }}>{item.title}</h4>
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>{item.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Inspiration;

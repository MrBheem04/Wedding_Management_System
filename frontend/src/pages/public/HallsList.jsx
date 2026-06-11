import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Search, MapPin, Users, Filter } from 'lucide-react';

const HallsList = () => {
  const [halls, setHalls] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  
  const [filters, setFilters] = useState({
    location: '',
    max_price: '',
    min_capacity: '',
    stateId: '',
    districtId: ''
  });
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStates();
    searchHalls();
  }, []);

  const fetchStates = async () => {
    try {
      const { data } = await api.get('/main/states');
      setStates(data);
    } catch (err) {
      console.error('Failed to load states:', err);
    }
  };

  const handleStateChange = async (e) => {
    const stateId = e.target.value;
    setFilters(prev => ({ ...prev, stateId, districtId: '' }));
    if (!stateId) {
      setDistricts([]);
      return;
    }
    try {
      const { data } = await api.get(`/main/districts/${stateId}`);
      setDistricts(data);
    } catch (err) {
      console.error('Failed to load districts:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const searchHalls = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.location) queryParams.append('location', filters.location);
      if (filters.max_price) queryParams.append('max_price', filters.max_price);
      if (filters.min_capacity) queryParams.append('min_capacity', filters.min_capacity);
      if (filters.stateId) queryParams.append('stateId', filters.stateId);
      if (filters.districtId) queryParams.append('districtId', filters.districtId);

      const { data } = await api.get(`/main/halls/search?${queryParams.toString()}`);
      setHalls(data.halls);
    } catch (err) {
      console.error('Failed to search halls:', err);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFilters({
      location: '',
      max_price: '',
      min_capacity: '',
      stateId: '',
      districtId: ''
    });
    setDistricts([]);
    // Trigger immediate reload
    setLoading(true);
    api.get('/main/halls/search')
      .then(({ data }) => setHalls(data.halls))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  return (
    <div className="container mt-4 mb-4">
      <h1 className="mb-2" style={{ fontSize: '2.2rem' }}>Banquet Halls</h1>
      <p className="text-muted mb-3">Browse and reserve premium wedding venues and banquet halls.</p>

      {/* Filter panel */}
      <form onSubmit={searchHalls} className="glass-panel mb-4">
        <h3 className="mb-2 flex align-center gap-1" style={{ fontSize: '1.2rem' }}>
          <Filter size={18} /> Filter Venues
        </h3>
        <div className="grid grid-3 gap-2">
          <div className="form-group">
            <label>Keyword / Location</label>
            <input 
              type="text" 
              name="location" 
              value={filters.location} 
              onChange={handleInputChange} 
              placeholder="e.g. Mumbai, Andheri"
              className="form-control" 
            />
          </div>

          <div className="form-group">
            <label>Maximum Price (₹)</label>
            <input 
              type="number" 
              name="max_price" 
              value={filters.max_price} 
              onChange={handleInputChange} 
              placeholder="e.g. 200000"
              className="form-control" 
            />
          </div>

          <div className="form-group">
            <label>Minimum Capacity (guests)</label>
            <input 
              type="number" 
              name="min_capacity" 
              value={filters.min_capacity} 
              onChange={handleInputChange} 
              placeholder="e.g. 500"
              className="form-control" 
            />
          </div>

          <div className="form-group">
            <label>State</label>
            <select name="stateId" value={filters.stateId} onChange={handleStateChange} className="form-control">
              <option value="">Select State</option>
              {states.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>District</label>
            <select name="districtId" value={filters.districtId} onChange={handleInputChange} className="form-control" disabled={!filters.stateId}>
              <option value="">Select District</option>
              {districts.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>

          <div className="flex align-center gap-2" style={{ marginTop: 'auto', marginBottom: '1.25rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Search</button>
            <button type="button" onClick={clearFilters} className="btn btn-secondary">Reset</button>
          </div>
        </div>
      </form>

      {/* Halls Grid */}
      {loading ? (
        <p className="text-muted">Loading banquet halls...</p>
      ) : halls.length === 0 ? (
        <div className="glass-panel text-center">
          <p className="text-muted">No banquet halls found matching your search filters.</p>
        </div>
      ) : (
        <div className="grid grid-3 gap-3">
          {halls.map(hall => (
            <div key={hall._id} className="glass-card flex flex-col">
              <div style={{ height: '220px', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--glass-border)' }}>
                {hall.image ? (
                  <img 
                    src={hall.image.startsWith('http') ? hall.image : `/public/uploads/halls/${hall.image}`} 
                    alt={hall.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                ) : (
                  <div className="flex align-center justify-center" style={{ height: '100%', color: 'hsl(var(--text-muted))' }}>
                    No Image Provided
                  </div>
                )}
              </div>
              <h3 className="mt-2" style={{ fontSize: '1.2rem' }}>{hall.name}</h3>
              <p className="text-muted flex align-center gap-1 mt-1" style={{ fontSize: '0.9rem' }}>
                <MapPin size={14} /> {hall.location}
              </p>
              
              <div className="flex justify-between align-center mt-3" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: 'auto' }}>
                <div>
                  <span className="text-brand" style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>₹{hall.price.toLocaleString()}</span>
                  <span className="text-muted" style={{ fontSize: '0.8rem' }}> / Day</span>
                </div>
                <span className="text-muted flex align-center gap-1" style={{ fontSize: '0.85rem' }}>
                  <Users size={14} /> Up to {hall.capacity} guests
                </span>
              </div>

              <Link to={`/hall/${hall._id}`} className="btn btn-primary btn-sm mt-3" style={{ width: '100%' }}>
                Check Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HallsList;

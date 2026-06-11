import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import { Landmark, ArrowLeft, Image, MapPin } from 'lucide-react';

const OwnerAddHall = () => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [capacity, setCapacity] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');

  // Location Selector states
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [mandals, setMandals] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedMandal, setSelectedMandal] = useState('');

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStates();
  }, []);

  const fetchStates = async () => {
    try {
      const { data } = await api.get('/main/states');
      setStates(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStateChange = async (e) => {
    const stateId = e.target.value;
    setSelectedState(stateId);
    setSelectedDistrict('');
    setSelectedMandal('');
    setDistricts([]);
    setMandals([]);
    if (!stateId) return;

    try {
      const { data } = await api.get(`/main/districts/${stateId}`);
      setDistricts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDistrictChange = async (e) => {
    const districtId = e.target.value;
    setSelectedDistrict(districtId);
    setSelectedMandal('');
    setMandals([]);
    if (!districtId) return;

    try {
      const { data } = await api.get(`/main/mandals/${districtId}`);
      setMandals(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('price', price);
      formData.append('capacity', capacity);
      formData.append('description', description);
      formData.append('location', location);
      formData.append('contactNumber', contactNumber);
      formData.append('email', email);
      if (selectedMandal) {
        formData.append('mandalId', selectedMandal);
      }
      if (file) {
        formData.append('image', file);
      }

      await api.post('/owner/add-hall', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      navigate('/owner/my-halls');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register hall.');
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '750px' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm mb-3 flex align-center gap-1">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="glass-panel">
        <h1 className="mb-2 gradient-text flex align-center gap-2" style={{ fontSize: '2rem' }}>
          <Landmark size={24} /> Register Banquet Hall
        </h1>
        <p className="text-muted mb-3">Upload your wedding hall specifications to list on the search catalog.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Hall Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Royal Crystal Banquet" className="form-control" required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price per Day (₹)</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 150000" className="form-control" required />
            </div>
            <div className="form-group">
              <label>Maximum Capacity (Guests)</label>
              <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="e.g. 1000" className="form-control" required />
            </div>
          </div>

          <div className="form-group">
            <label>Description & Services</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="4" placeholder="Detail features like AV systems, air conditioning, parking space, and room listings..." className="form-control" required></textarea>
          </div>

          <div className="form-group">
            <label>Full Address / Location</label>
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Andheri West, Mumbai" className="form-control" required />
          </div>

          <div className="grid grid-3 gap-2">
            <div className="form-group">
              <label className="flex align-center gap-1"><MapPin size={12} /> State</label>
              <select value={selectedState} onChange={handleStateChange} className="form-control" required>
                <option value="">Select State</option>
                {states.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            
            <div className="form-group">
              <label className="flex align-center gap-1"><MapPin size={12} /> District</label>
              <select value={selectedDistrict} onChange={handleDistrictChange} className="form-control" disabled={!selectedState} required>
                <option value="">Select District</option>
                {districts.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="flex align-center gap-1"><MapPin size={12} /> Mandal / Region</label>
              <select value={selectedMandal} onChange={(e) => setSelectedMandal(e.target.value)} className="form-control" disabled={!selectedDistrict} required>
                <option value="">Select Mandal</option>
                {mandals.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Contact Phone Number</label>
              <input type="text" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} className="form-control" required />
            </div>
            <div className="form-group">
              <label>Contact Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="form-control" required />
            </div>
          </div>

          <div className="form-group">
            <label className="flex align-center gap-1"><Image size={14} /> Banquet Banner Image</label>
            <input type="file" onChange={handleFileChange} className="form-control" accept="image/*" required />
          </div>

          <div className="flex gap-2 mt-3">
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
              {loading ? 'Submitting Specifications...' : 'Register Hall'}
            </button>
            <Link to="/owner/dashboard" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OwnerAddHall;

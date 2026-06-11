import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Star, Calendar, Users, Award } from 'lucide-react';

const AdminCaterings = () => {
  const [caterings, setCaterings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCaterings = async () => {
      try {
        const { data } = await api.get('/admin/caterings');
        setCaterings(data.caterings || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCaterings();
  }, []);

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Admin Console</h3>
        <Link to="/admin/dashboard" className="sidebar-link">
          <Calendar size={18} /> Dashboard Stats
        </Link>
        <Link to="/admin/caterings" className="sidebar-link active">
          <Award size={18} /> Caterings List
        </Link>
      </div>

      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Catering Packages</h1>
        <p className="text-muted mb-3">View and review default vegetarian/non-vegetarian dining spreads.</p>

        <div className="glass-panel">
          {loading ? (
            <p className="text-muted">Loading caterings...</p>
          ) : caterings.length === 0 ? (
            <p className="text-muted">No catering packages registered.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Package name</th>
                    <th>Type</th>
                    <th>Price / plate</th>
                    <th>Features</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {caterings.map(c => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: '600' }}>{c.name}</td>
                      <td>
                        <span className={`badge ${c.menuType === 'veg' ? 'badge-confirmed' : 'badge-cancelled'}`}>{c.menuType}</span>
                      </td>
                      <td>₹{c.price}</td>
                      <td style={{ fontSize: '0.85rem' }}>
                        {c.features.split('\n').join(', ')}
                      </td>
                      <td>{c.averageRating || '5.0'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCaterings;

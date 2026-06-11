import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Star, Calendar, Users, Award } from 'lucide-react';

const AdminDecorations = () => {
  const [decorations, setDecorations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDecorations = async () => {
      try {
        const { data } = await api.get('/admin/decorations');
        setDecorations(data.decorations || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDecorations();
  }, []);

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Admin Console</h3>
        <Link to="/admin/dashboard" className="sidebar-link">
          <Calendar size={18} /> Dashboard Stats
        </Link>
        <Link to="/admin/decorations" className="sidebar-link active">
          <Award size={18} /> Decorations List
        </Link>
      </div>

      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Decoration Packages</h1>
        <p className="text-muted mb-3">View and verify default wedding backdrop stages and designs.</p>

        <div className="glass-panel">
          {loading ? (
            <p className="text-muted">Loading decorations...</p>
          ) : decorations.length === 0 ? (
            <p className="text-muted">No decoration packages registered.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Package name</th>
                    <th>Subtitle</th>
                    <th>Price</th>
                    <th>Features</th>
                    <th>Popularity</th>
                  </tr>
                </thead>
                <tbody>
                  {decorations.map(d => (
                    <tr key={d._id}>
                      <td style={{ fontWeight: '600' }}>{d.name}</td>
                      <td>{d.subtitle}</td>
                      <td>₹{d.price.toLocaleString()}</td>
                      <td style={{ fontSize: '0.85rem' }}>
                        {d.features.split('\n').join(', ')}
                      </td>
                      <td>
                        <span className={`badge ${d.isPopular ? 'badge-confirmed' : 'badge-role'}`}>
                          {d.isPopular ? 'Popular' : 'Standard'}
                        </span>
                      </td>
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

export default AdminDecorations;

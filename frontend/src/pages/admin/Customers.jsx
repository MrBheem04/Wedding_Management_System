import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Users, Home, Calendar, ArrowLeft } from 'lucide-react';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const { data } = await api.get('/admin/customers');
        setCustomers(data.customers || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Admin Console</h3>
        <Link to="/admin/dashboard" className="sidebar-link">
          <Calendar size={18} /> Dashboard Stats
        </Link>
        <Link to="/admin/customers" className="sidebar-link active">
          <Users size={18} /> Customers List
        </Link>
        <Link to="/admin/hall-owners" className="sidebar-link">
          <Users size={18} /> Hall Owners List
        </Link>
      </div>

      <div className="dashboard-content">
        <div className="flex align-center gap-2 mb-3">
          <Link to="/admin/dashboard" className="btn btn-secondary btn-sm"><ArrowLeft size={14} /></Link>
          <div>
            <h1 style={{ fontSize: '2rem' }}>Customers List</h1>
            <p className="text-muted">Registered guest accounts.</p>
          </div>
        </div>

        <div className="glass-panel">
          {loading ? (
            <p className="text-muted">Loading customers...</p>
          ) : customers.length === 0 ? (
            <p className="text-muted">No customers registered.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Avatar</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Created At</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map(c => (
                    <tr key={c._id}>
                      <td>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', backgroundColor: 'var(--glass-border)' }}>
                          <img src={c.profileImage === 'default.png' ? 'https://res.cloudinary.com/djjbplhl2/image/upload/v1769517069/the-grand-ballroom-banquet_ung6gx.jpg' : `/public/uploads/users/${c.profileImage}`} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      </td>
                      <td style={{ fontWeight: '600' }}>{c.name}</td>
                      <td>{c.email}</td>
                      <td>{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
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

export default AdminCustomers;

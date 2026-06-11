import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Star, Calendar, Trash2, SwitchCamera } from 'lucide-react';

const AdminManageVendors = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const { data } = await api.get('/admin/vendors');
      setVendors(data.vendors || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const { data } = await api.post(`/admin/vendor/${id}/approve`);
      setMessage(data.message);
      fetchVendors();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteVendor = async (id) => {
    if (!window.confirm('Permanently delete this service vendor?')) return;
    try {
      const { data } = await api.delete(`/admin/vendor/${id}`);
      setMessage(data.message);
      fetchVendors();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Admin Console</h3>
        <Link to="/admin/dashboard" className="sidebar-link">
          <Calendar size={18} /> Dashboard Stats
        </Link>
        <Link to="/admin/manage-vendors" className="sidebar-link active">
          <Star size={18} /> Manage Vendors
        </Link>
      </div>

      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Manage Service Vendors</h1>
        <p className="text-muted mb-3">Approve/suspend vendor profiles or permanently delete portfolios.</p>

        {message && <div className="alert alert-success">{message}</div>}

        <div className="glass-panel">
          {loading ? (
            <p className="text-muted">Loading vendors...</p>
          ) : vendors.length === 0 ? (
            <p className="text-muted">No vendors registered.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Vendor Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Contact Phone</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map(v => (
                    <tr key={v._id}>
                      <td style={{ fontWeight: '600' }}>{v.name}</td>
                      <td>
                        <span className="badge badge-role">{v.category}</span>
                      </td>
                      <td>₹{v.price.toLocaleString()}</td>
                      <td>{v.contactNumber}</td>
                      <td>{v.email}</td>
                      <td>
                        <span className={`badge ${v.approved ? 'badge-confirmed' : 'badge-pending'}`}>
                          {v.approved ? 'Approved' : 'Suspended'}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={() => handleToggleStatus(v._id)} className="btn btn-secondary btn-sm flex align-center gap-1">
                            <SwitchCamera size={12} /> Toggle
                          </button>
                          <button onClick={() => handleDeleteVendor(v._id)} className="btn btn-danger btn-sm flex align-center gap-1">
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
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

export default AdminManageVendors;

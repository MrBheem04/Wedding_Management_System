import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { ShieldCheck, Landmark, CheckCircle, XCircle } from 'lucide-react';

const AdminApproveHalls = () => {
  const [halls, setHalls] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPendingData();
  }, []);

  const fetchPendingData = async () => {
    try {
      const { data: hRes } = await api.get('/admin/pending-halls');
      setHalls(hRes.halls || []);
      
      const { data: vRes } = await api.get('/admin/vendors');
      setVendors(vRes.vendors.filter(v => !v.approved) || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveHall = async (id) => {
    try {
      await api.post(`/admin/approve-hall/${id}`);
      setMessage('Hall approved successfully.');
      fetchPendingData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectHall = async (id) => {
    if (!window.confirm('Reject and permanently delete this hall request?')) return;
    try {
      await api.post(`/admin/reject-hall/${id}`);
      setMessage('Hall registration request rejected.');
      fetchPendingData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveVendor = async (id) => {
    try {
      await api.post(`/admin/approve-vendor/${id}`);
      setMessage('Vendor approved successfully.');
      fetchPendingData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectVendor = async (id) => {
    if (!window.confirm('Delete this vendor registration request?')) return;
    try {
      await api.delete(`/admin/vendor/${id}`);
      setMessage('Vendor profile rejected.');
      fetchPendingData();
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
          <Landmark size={18} /> Dashboard Stats
        </Link>
        <Link to="/admin/approve-halls" className="sidebar-link active">
          <ShieldCheck size={18} /> Pending Approvals
        </Link>
      </div>

      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2rem' }}>Pending Registration Approvals</h1>
        <p className="text-muted mb-3">Review hall and vendor registrations before publication.</p>

        {message && <div className="alert alert-success">{message}</div>}

        {loading ? (
          <p className="text-muted">Loading pending requests...</p>
        ) : (
          <div className="grid grid-2 gap-3">
            {/* Halls Queue */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem' }} className="mb-2">Banquet Halls Queue ({halls.length})</h2>
              {halls.length === 0 ? (
                <p className="text-muted">No halls awaiting review.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {halls.map(hall => (
                    <div key={hall._id} className="glass-card">
                      <h4>{hall.name}</h4>
                      <p className="text-muted" style={{ fontSize: '0.85rem' }}>Location: {hall.location}</p>
                      <p className="text-muted" style={{ fontSize: '0.85rem' }}>Owner: {hall.ownerId?.name}</p>
                      
                      <div className="flex gap-2 mt-3" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}>
                        <button onClick={() => handleApproveHall(hall._id)} className="btn btn-primary btn-sm flex align-center gap-1">
                          <CheckCircle size={12} /> Approve
                        </button>
                        <button onClick={() => handleRejectHall(hall._id)} className="btn btn-danger btn-sm flex align-center gap-1">
                          <XCircle size={12} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Vendors Queue */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem' }} className="mb-2">Vendors Queue ({vendors.length})</h2>
              {vendors.length === 0 ? (
                <p className="text-muted">No vendor profiles awaiting review.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {vendors.map(vendor => (
                    <div key={vendor._id} className="glass-card">
                      <h4>{vendor.name}</h4>
                      <p className="text-muted" style={{ fontSize: '0.85rem' }}>Category: {vendor.category}</p>
                      <p className="text-muted" style={{ fontSize: '0.85rem' }}>Owner: {vendor.ownerId?.name}</p>
                      
                      <div className="flex gap-2 mt-3" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}>
                        <button onClick={() => handleApproveVendor(vendor._id)} className="btn btn-primary btn-sm flex align-center gap-1">
                          <CheckCircle size={12} /> Approve
                        </button>
                        <button onClick={() => handleRejectVendor(vendor._id)} className="btn btn-danger btn-sm flex align-center gap-1">
                          <XCircle size={12} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminApproveHalls;

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { ShieldAlert, Users, Home, Calendar, Star, FileCheck, CheckCircle } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const [stats, setStats] = useState({ customers: 0, owners: 0, halls: 0, bookings: 0 });
  const [pendingHalls, setPendingHalls] = useState([]);
  const [pendingVendors, setPendingVendors] = useState([]);
  const [charts, setCharts] = useState({ halls: { labels: [], data: [] }, caterings: { labels: [], data: [] }, decorations: { labels: [], data: [] } });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchAdminDashboard();
  }, []);

  const fetchAdminDashboard = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data.stats);
      setPendingHalls(data.pendingHalls || []);
      setPendingVendors(data.pendingVendors || []);
      setCharts(data.charts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveHall = async (id) => {
    try {
      await api.post(`/admin/approve-hall/${id}`);
      setMessage('Banquet Hall approved successfully!');
      fetchAdminDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveVendor = async (id) => {
    try {
      await api.post(`/admin/approve-vendor/${id}`);
      setMessage('Vendor profile approved successfully!');
      fetchAdminDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  const makeChartData = (label, labels, dataSet) => {
    return {
      labels,
      datasets: [
        {
          label,
          data: dataSet,
          backgroundColor: 'rgba(244, 63, 94, 0.6)',
          borderColor: 'rgb(244, 63, 94)',
          borderWidth: 1
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: 'rgba(255,255,255,0.7)' },
        grid: { color: 'rgba(255,255,255,0.08)' }
      },
      x: {
        ticks: { color: 'rgba(255,255,255,0.7)' },
        grid: { color: 'rgba(255,255,255,0.08)' }
      }
    },
    plugins: {
      legend: { labels: { color: '#fff' } }
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <h3 className="mb-2" style={{ paddingLeft: '1rem', fontSize: '1.1rem' }}>Admin Console</h3>
        <Link to="/admin/dashboard" className="sidebar-link active">
          <Calendar size={18} /> Dashboard Stats
        </Link>
        <Link to="/admin/approve-halls" className="sidebar-link">
          <FileCheck size={18} /> Pending Approvals
        </Link>
        <Link to="/admin/manage-halls" className="sidebar-link">
          <Home size={18} /> Manage Halls
        </Link>
        <Link to="/admin/manage-vendors" className="sidebar-link">
          <Star size={18} /> Manage Vendors
        </Link>
        <Link to="/admin/bookings" className="sidebar-link">
          <Calendar size={18} /> All Bookings
        </Link>
        <RouteLinks />
      </div>

      {/* Content */}
      <div className="dashboard-content">
        <h1 className="mb-1" style={{ fontSize: '2.0rem' }}>Admin Dashboard</h1>
        <p className="text-muted mb-3">View wedding analytics, approve registration requests, and moderate catalogs.</p>

        {message && <div className="alert alert-success">{message}</div>}

        {loading ? (
          <p className="text-muted">Loading metrics...</p>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-4 gap-2 mb-4">
              <Link to="/admin/customers" className="glass-card flex align-center gap-2">
                <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
                  <Users size={20} color="#fff" />
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Customers</span>
                  <h3 style={{ fontSize: '1.5rem' }}>{stats.customers}</h3>
                </div>
              </Link>

              <Link to="/admin/hall-owners" className="glass-card flex align-center gap-2">
                <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
                  <Users size={20} color="#fff" />
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Hall Owners</span>
                  <h3 style={{ fontSize: '1.5rem' }}>{stats.owners}</h3>
                </div>
              </Link>

              <Link to="/admin/manage-halls" className="glass-card flex align-center gap-2">
                <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
                  <Home size={20} color="#fff" />
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Banquet Halls</span>
                  <h3 style={{ fontSize: '1.5rem' }}>{stats.halls}</h3>
                </div>
              </Link>

              <Link to="/admin/bookings" className="glass-card flex align-center gap-2">
                <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '8px', width: '45px', height: '45px' }}>
                  <Calendar size={20} color="#fff" />
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Total Bookings</span>
                  <h3 style={{ fontSize: '1.5rem' }}>{stats.bookings}</h3>
                </div>
              </Link>
            </div>

            {/* Pending Approvals */}
            <div className="grid grid-2 gap-3 mb-4">
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 className="mb-2 flex align-center gap-1" style={{ fontSize: '1.15rem' }}><ShieldAlert size={18} className="text-brand" /> Pending Banquet Halls</h3>
                {pendingHalls.length === 0 ? (
                  <p className="text-muted" style={{ fontSize: '0.9rem' }}>No halls awaiting approval.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {pendingHalls.map(h => (
                      <div key={h._id} className="glass-card flex justify-between align-center" style={{ padding: '0.75rem 1rem' }}>
                        <div>
                          <strong>{h.name}</strong> <br />
                          <span className="text-muted" style={{ fontSize: '0.75rem' }}>Owner: {h.ownerId?.name}</span>
                        </div>
                        <button onClick={() => handleApproveHall(h._id)} className="btn btn-primary btn-sm flex align-center gap-1">
                          <CheckCircle size={12} /> Approve
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 className="mb-2 flex align-center gap-1" style={{ fontSize: '1.15rem' }}><ShieldAlert size={18} className="text-brand" /> Pending Vendors</h3>
                {pendingVendors.length === 0 ? (
                  <p className="text-muted" style={{ fontSize: '0.9rem' }}>No vendors awaiting approval.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {pendingVendors.map(v => (
                      <div key={v._id} className="glass-card flex justify-between align-center" style={{ padding: '0.75rem 1rem' }}>
                        <div>
                          <strong>{v.name}</strong> <br />
                          <span className="text-muted" style={{ fontSize: '0.75rem' }}>Category: {v.category}</span>
                        </div>
                        <button onClick={() => handleApproveVendor(v._id)} className="btn btn-primary btn-sm flex align-center gap-1">
                          <CheckCircle size={12} /> Approve
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Charts Section */}
            <div className="glass-panel">
              <h3 className="mb-3" style={{ fontSize: '1.25rem' }}>Wedding Booking Preferences Analytics</h3>
              <div className="grid grid-2 gap-3">
                <div className="glass-card" style={{ minHeight: '280px' }}>
                  <h4 className="mb-2 text-center" style={{ fontSize: '0.95rem' }}>Top 5 Banquet Halls by Reservations</h4>
                  {charts.halls.labels.length > 0 ? (
                    <Bar data={makeChartData('Reservations', charts.halls.labels, charts.halls.data)} options={chartOptions} />
                  ) : (
                    <p className="text-muted text-center mt-4">No booking statistics recorded yet.</p>
                  )}
                </div>
                <div className="glass-card" style={{ minHeight: '280px' }}>
                  <h4 className="mb-2 text-center" style={{ fontSize: '0.95rem' }}>Top 5 Catering Packages Selection</h4>
                  {charts.caterings.labels.length > 0 ? (
                    <Bar data={makeChartData('Selections', charts.caterings.labels, charts.caterings.data)} options={chartOptions} />
                  ) : (
                    <p className="text-muted text-center mt-4">No booking statistics recorded yet.</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Internal Helper for Admin route lists
const RouteLinks = () => (
  <>
    <Link to="/admin/customers" className="sidebar-link">
      <Users size={18} /> Customers List
    </Link>
    <Link to="/admin/hall-owners" className="sidebar-link">
      <Users size={18} /> Hall Owners List
    </Link>
    <Link to="/admin/caterings" className="sidebar-link">
      <Users size={18} /> Caterings List
    </Link>
    <Link to="/admin/decorations" className="sidebar-link">
      <Users size={18} /> Decorations List
    </Link>
  </>
);

export default AdminDashboard;

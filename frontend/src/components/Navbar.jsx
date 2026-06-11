import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  
  // State for city selector dropdown
  const [states, setStates] = useState([]);
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [stateSearch, setStateSearch] = useState('');
  const [loadingStates, setLoadingStates] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const fetchUnreadNotifications = async () => {
      try {
        const { data } = await api.get('/main/notifications');
        setUnreadCount(data.unreadCount || 0);
      } catch (err) {
        console.error('Failed to load notifications count:', err);
      }
    };

    fetchUnreadNotifications();
    const interval = setInterval(fetchUnreadNotifications, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const loadStates = async () => {
    if (states.length > 0) return;
    setLoadingStates(true);
    try {
      const { data } = await api.get('/main/states');
      setStates(data);
    } catch (err) {
      console.error('Failed to load states:', err);
    } finally {
      setLoadingStates(false);
    }
  };

  const handleCitySelect = (cityName) => {
    setSelectedCity(cityName);
    if (cityName === 'All Cities') {
      navigate('/halls');
    } else {
      navigate(`/halls?location=${cityName}`);
    }
  };

  const filteredStates = states.filter(s => 
    s.name.toLowerCase().includes(stateSearch.toLowerCase())
  );

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="main-header sticky-top">
      {/* Upper Header: Utility & Location */}
      <div className="top-utility-bar">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <div className="header-slogan d-none d-md-block">
            India's Favourite Wedding Planning Platform
          </div>
          <div className="header-utilities d-flex align-items-center gap-4">
            <div className="top-location-selector dropdown">
              <a 
                className="city-select-box dropdown-toggle" 
                href="#" 
                id="topLocationDropdown" 
                role="button"
                data-bs-toggle="dropdown" 
                aria-expanded="false" 
                onClick={loadStates}
              >
                <span>{selectedCity}</span>
                <i className="fas fa-chevron-down ms-1"></i>
              </a>
              <div 
                className="dropdown-menu border-0 shadow-lg p-3" 
                aria-labelledby="topLocationDropdown"
                style={{ minWidth: '250px' }}
                onClick={(e) => e.stopPropagation()} // Stop closing on input click
              >
                <input 
                  type="text" 
                  id="stateSearch" 
                  className="form-control mb-2" 
                  placeholder="Search State..."
                  value={stateSearch}
                  onChange={(e) => setStateSearch(e.target.value)}
                />
                <div id="stateList" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {loadingStates ? (
                    <div className="text-center text-muted small">
                      <i className="fas fa-spinner fa-spin"></i> Loading...
                    </div>
                  ) : (
                    <>
                      <button 
                        className="dropdown-item fw-bold border-0 bg-transparent text-start"
                        onClick={() => handleCitySelect('All Cities')}
                      >
                        All Cities (India)
                      </button>
                      <hr className="dropdown-divider" />
                      {filteredStates.length === 0 ? (
                        <div className="text-muted small text-center">No states found.</div>
                      ) : (
                        filteredStates.map(state => (
                          <button 
                            key={state._id}
                            className="dropdown-item d-flex justify-content-between align-items-center border-0 bg-transparent text-start"
                            onClick={() => handleCitySelect(state.name)}
                          >
                            {state.name}
                            <i className="fas fa-chevron-right" style={{ fontSize: '0.7rem', color: '#ccc' }}></i>
                          </button>
                        ))
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
            <Link to="/contact" className="utility-link">
              <i className="fas fa-headset me-1"></i> Support
            </Link>
            <Link to="/about" className="utility-link">
              <i className="fas fa-info-circle me-1"></i> About
            </Link>
          </div>
        </div>
      </div>

      {/* Lower Header: Main Navigation */}
      <nav className="navbar navbar-expand-lg">
        <div className="container-fluid">
          <Link className="navbar-brand brand-logo" to="/">
            <div className="heart-icon"><i className="fas fa-heart"></i></div>
            <span className="brand-text">Smart Wedding</span>
          </Link>
          <button 
            className="navbar-toggler border-0" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <i className="fas fa-bars" style={{ color: 'var(--gold)' }}></i>
          </button>

          <div className="collapse navbar-collapse justify-content-center" id="navbarNav">
            <ul className="navbar-nav">
              <li className="nav-item">
                <Link className={`nav-link ${isActive('/')}`} to="/">Home</Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${isActive('/halls')}`} to="/halls">Function Halls</Link>
              </li>
              <li className="nav-item dropdown">
                <a 
                  className="nav-link dropdown-toggle" 
                  href="#" 
                  id="vendorsDropdown" 
                  role="button" 
                  data-bs-toggle="dropdown" 
                  aria-expanded="false"
                >
                  Vendors
                </a>
                <ul className="dropdown-menu border-0 shadow-sm" aria-labelledby="vendorsDropdown">
                  <li>
                    <Link className="dropdown-item" to="/catering">
                      <i className="fas fa-utensils me-2" style={{ color: 'var(--gold)' }}></i> Catering
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/decoration">
                      <i className="fas fa-gift me-2" style={{ color: 'var(--gold)' }}></i> Decoration
                    </Link>
                  </li>
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/vendors">
                      <i className="fas fa-store me-2" style={{ color: 'var(--gold)' }}></i> Marketplace
                    </Link>
                  </li>
                </ul>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${isActive('/recommendations')}`} to="/recommendations">AI Recommendations</Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${isActive('/customer/dashboard')}`} to="/customer/dashboard">My Bookings</Link>
              </li>
            </ul>
          </div>

          <div className="d-flex align-items-center gap-3">
            {user ? (
              <>
                <Link 
                  to="/customer/notifications" 
                  className="position-relative text-dark text-decoration-none"
                  style={{ fontSize: '1.2rem', marginRight: '15px' }}
                >
                  <i className="far fa-bell" style={{ color: 'var(--text-main)' }}></i>
                  {unreadCount > 0 && (
                    <span 
                      className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                      style={{ fontSize: '0.6rem' }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </Link>
                
                <Link 
                  to={
                    user.role === 'admin' 
                      ? '/admin/dashboard' 
                      : user.role === 'vendor' 
                      ? '/vendor/dashboard' 
                      : user.role === 'owner' 
                      ? '/owner/dashboard' 
                      : '/customer/dashboard'
                  }
                  className="btn btn-sign-in"
                >
                  <i className="far fa-user me-2"></i> {user.name ? user.name.split(' ')[0] : 'Profile'}
                </Link>
                
                <button 
                  onClick={handleLogout} 
                  className="btn btn-outline-danger btn-sm border-0" 
                  title="Logout"
                  style={{ background: 'transparent' }}
                >
                  <i className="fas fa-sign-out-alt" style={{ fontSize: '1.1rem' }}></i>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-sign-in">
                  <i className="far fa-user me-2"></i> Log In
                </Link>
                <Link to="/halls" className="btn btn-book-now d-none d-lg-block">Book Now</Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;

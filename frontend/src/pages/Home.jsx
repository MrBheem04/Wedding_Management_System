import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

const Home = () => {
  const [data, setData] = useState({ halls: [], vendors: [], inspirations: [] });
  const [loading, setLoading] = useState(true);
  const [citySearch, setCitySearch] = useState('');
  const [dateSearch, setDateSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        const { data: res } = await api.get('/main/landing');
        setData(res);
      } catch (err) {
        console.error('Failed to load landing page data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLandingData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (citySearch) queryParams.append('location', citySearch);
    if (dateSearch) queryParams.append('date', dateSearch);
    navigate(`/halls?${queryParams.toString()}`);
  };

  const filteredInspirations = activeFilter === 'all'
    ? data.inspirations
    : data.inspirations.filter(
        item => item.category && item.category.toLowerCase() === activeFilter.toLowerCase()
      );

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      {/* Hero Section */}
      <div 
        className="hero-section"
        style={{
          background: "linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.6)), url('https://res.cloudinary.com/djjbplhl2/image/upload/v1767191275/hero-wedding_x5vitd.jpg') no-repeat center center/cover"
        }}
      >
        <div className="container hero-content text-start">
          <div className="hero-badge mb-3">
            <i className="fas fa-star text-white me-2"></i> #1 Wedding Planning Platform
          </div>
          <h1 className="display-3 fw-bold mb-4 font-heading" style={{ color: 'white', lineHeight: '1.2' }}>
            Plan Your Perfect<br />
            <span style={{ color: 'var(--gold)' }}>Wedding Day</span>
          </h1>
          <p className="lead mb-5 hero-subtitle">
            Book venues, catering, decoration, and all wedding services in<br />one place.
            Make your special day truly unforgettable.
          </p>

          <div className="d-flex flex-wrap gap-3">
            <Link to="/register" className="btn-book-now btn-lg px-5 py-3 shadow text-decoration-none" style={{ borderRadius: '12px' }}>
              Start Planning
            </Link>
            <Link to="/how-it-works" className="btn-outline-light-custom btn-lg px-5 py-3 text-decoration-none" style={{ borderRadius: '12px' }}>
              How It Works
            </Link>
          </div>
        </div>

        {/* Floating Search Card */}
        <div className="search-card-wrapper w-100">
          <div className="container position-relative">
            <div className="search-card shadow-lg mx-auto">
              <form onSubmit={handleSearch} className="search-form-grid m-0">
                <div className="search-input-group flex-grow-1">
                  <i className="fas fa-map-marker-alt" style={{ color: '#777' }}></i>
                  <input 
                    type="text" 
                    value={citySearch} 
                    onChange={(e) => setCitySearch(e.target.value)} 
                    className="form-control-custom w-100" 
                    placeholder="Enter your city" 
                  />
                </div>
                <div className="search-input-group flex-grow-1">
                  <i className="far fa-calendar-alt" style={{ color: '#777' }}></i>
                  <input 
                    type="text" 
                    value={dateSearch} 
                    onChange={(e) => setDateSearch(e.target.value)} 
                    className="form-control-custom w-100 placeholder-hide"
                    placeholder="dd-mm-yyyy" 
                    onFocus={(e) => (e.target.type = 'date')}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = 'text';
                    }}
                  />
                  <i className="fas fa-table" style={{ color: '#777' }}></i>
                </div>
                <button type="submit" className="btn-search">
                  <i className="fas fa-search me-2"></i> Search
                </button>
              </form>
              <div className="popular-tags mt-3">
                <span className="text-muted small me-2">Popular:</span>
                {['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad'].map((city) => (
                  <button 
                    key={city}
                    onClick={() => setCitySearch(city)} 
                    className="popular-tag border-0"
                    style={{ cursor: 'pointer' }}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container hero-spacing-bottom pt-5">
        {/* Stats Section */}
        <div className="row g-4 mb-5 justify-content-center">
          {/* Stat Card 1 */}
          <div className="col-6 col-md-3">
            <div className="stat-card-custom shadow-sm text-center">
              <div className="icon-circle mb-3 mx-auto">
                <i className="fas fa-city" style={{ color: 'var(--gold)' }}></i>
              </div>
              <h3 className="stat-number-custom mb-1 font-heading fw-bold" style={{ fontSize: '2.5rem' }}>
                500<span className="text-muted" style={{ fontWeight: 300 }}>+</span>
              </h3>
              <p className="text-muted small mb-0">Venues</p>
            </div>
          </div>
          {/* Stat Card 2 */}
          <div className="col-6 col-md-3">
            <div className="stat-card-custom shadow-sm text-center">
              <div className="icon-circle mb-3 mx-auto">
                <i className="fas fa-users" style={{ color: 'var(--gold)' }}></i>
              </div>
              <h3 className="stat-number-custom mb-1 font-heading fw-bold" style={{ fontSize: '2.5rem' }}>
                10,000<span className="text-muted" style={{ fontWeight: 300 }}>+</span>
              </h3>
              <p className="text-muted small mb-0">Happy Couples</p>
            </div>
          </div>
          {/* Stat Card 3 */}
          <div className="col-6 col-md-3">
            <div className="stat-card-custom shadow-sm text-center">
              <div className="icon-circle mb-3 mx-auto">
                <i className="far fa-calendar-alt" style={{ color: 'var(--gold)' }}></i>
              </div>
              <h3 className="stat-number-custom mb-1 font-heading fw-bold" style={{ fontSize: '2.5rem' }}>
                8,000<span className="text-muted" style={{ fontWeight: 300 }}>+</span>
              </h3>
              <p className="text-muted small mb-0">Events Hosted</p>
            </div>
          </div>
          {/* Stat Card 4 */}
          <div className="col-6 col-md-3">
            <div className="stat-card-custom shadow-sm text-center">
              <div className="icon-circle mb-3 mx-auto">
                <i className="fas fa-award" style={{ color: 'var(--gold)' }}></i>
              </div>
              <h3 className="stat-number-custom mb-1 font-heading fw-bold" style={{ fontSize: '2.5rem' }}>
                4.9
              </h3>
              <p className="text-muted small mb-0">Average Rating</p>
            </div>
          </div>
        </div>

        {/* Our Services Heading */}
        <div className="text-center section-heading-wrapper mb-5 mt-5 pt-5" style={{ marginTop: '6rem' }}>
          <span className="text-gold text-uppercase fw-bold small tracking-wider">Our Services</span>
          <h2 className="font-heading display-5 fw-bold mt-2" style={{ color: '#333' }}>
            Everything You Need for Your <span className="text-gold">Special Day</span>
          </h2>
          <p className="text-muted mx-auto mt-3" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
            From stunning venues to delectable catering, we've got every aspect of your wedding covered
          </p>
        </div>

        <div className="row g-4 mb-5">
          {/* Card 1 */}
          <div className="col-md-4">
            <div className="service-card-new shadow-sm">
              <div className="service-img-wrapper">
                <img 
                  src="https://res.cloudinary.com/djjbplhl2/image/upload/v1769427929/hall-1_hg7iox.jpg" 
                  alt="Function Halls" 
                />
                <div className="service-icon-badge"><i className="fas fa-building"></i></div>
              </div>
              <div className="service-card-content p-4">
                <h3 className="font-heading h4 fw-bold mb-3">Function Halls</h3>
                <p className="text-muted small mb-4">
                  Find the perfect venue for your dream wedding with our curated selection of banquet halls
                </p>
                <Link to="/halls" className="text-gold text-decoration-none fw-500">
                  Explore Options <i className="fas fa-chevron-right ms-2 small"></i>
                </Link>
              </div>
            </div>
          </div>
          {/* Card 2 */}
          <div className="col-md-4">
            <div className="service-card-new shadow-sm">
              <div className="service-img-wrapper">
                <img 
                  src="https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80" 
                  alt="Catering Services" 
                />
                <div className="service-icon-badge"><i className="fas fa-utensils"></i></div>
              </div>
              <div className="service-card-content p-4">
                <h3 className="font-heading h4 fw-bold mb-3">Catering Services</h3>
                <p className="text-muted small mb-4">
                  Delicious cuisine for every palate - from traditional Indian to continental delights
                </p>
                <Link to="/catering" className="text-gold text-decoration-none fw-500">
                  Explore Options <i className="fas fa-chevron-right ms-2 small"></i>
                </Link>
              </div>
            </div>
          </div>
          {/* Card 3 */}
          <div className="col-md-4">
            <div className="service-card-new shadow-sm">
              <div className="service-img-wrapper">
                <img 
                  src="https://res.cloudinary.com/djjbplhl2/image/upload/v1769428016/decoration_gwnqq1.jpg" 
                  alt="Decoration" 
                />
                <div className="service-icon-badge"><i className="fas fa-magic"></i></div>
              </div>
              <div className="service-card-content p-4">
                <h3 className="font-heading h4 fw-bold mb-3">Decoration</h3>
                <p className="text-muted small mb-4">
                  Transform your venue with stunning floral arrangements and thematic decorations
                </p>
                <Link to="/decoration" className="text-gold text-decoration-none fw-500">
                  Explore Options <i className="fas fa-chevron-right ms-2 small"></i>
                </Link>
              </div>
            </div>
          </div>
          {/* Card 4 */}
          <div className="col-md-4">
            <div className="service-card-new shadow-sm">
              <div className="service-img-wrapper">
                <img 
                  src="https://res.cloudinary.com/djjbplhl2/image/upload/v1769428004/photography_acdzym.jpg" 
                  alt="Photography" 
                />
                <div className="service-icon-badge"><i className="fas fa-camera"></i></div>
              </div>
              <div className="service-card-content p-4">
                <h3 className="font-heading h4 fw-bold mb-3">Photography</h3>
                <p className="text-muted small mb-4">
                  Capture every precious moment with our professional photography and videography services
                </p>
                <Link to="/vendors?category=Photography" className="text-gold text-decoration-none fw-500">
                  Explore Options <i className="fas fa-chevron-right ms-2 small"></i>
                </Link>
              </div>
            </div>
          </div>
          {/* Card 5 */}
          <div className="col-md-4">
            <div className="service-card-new shadow-sm">
              <div className="service-img-wrapper">
                <img 
                  src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80" 
                  alt="Music & DJ" 
                />
                <div className="service-icon-badge"><i className="fas fa-music"></i></div>
              </div>
              <div className="service-card-content p-4">
                <h3 className="font-heading h4 fw-bold mb-3">Music & DJ</h3>
                <p className="text-muted small mb-4">
                  Set the perfect mood with live bands, DJs, and traditional musicians for your celebrations
                </p>
                <Link to="/vendors?category=DJ" className="text-gold text-decoration-none fw-500">
                  Explore Options <i className="fas fa-chevron-right ms-2 small"></i>
                </Link>
              </div>
            </div>
          </div>
          {/* Card 6 */}
          <div className="col-md-4">
            <div className="service-card-new shadow-sm">
              <div className="service-img-wrapper">
                <img 
                  src="https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3" 
                  alt="Makeup Artists" 
                />
                <div className="service-icon-badge"><i className="fas fa-magic"></i></div>
              </div>
              <div className="service-card-content p-4">
                <h3 className="font-heading h4 fw-bold mb-3">Makeup Artists</h3>
                <p className="text-muted small mb-4">
                  Look your absolute best with top bridal makeup artists and styling professionals
                </p>
                <Link to="/vendors?category=Makeup" className="text-gold text-decoration-none fw-500">
                  Explore Options <i className="fas fa-chevron-right ms-2 small"></i>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Multi-Event Management Section */}
        <div className="text-center section-heading-wrapper mb-5 mt-5">
          <span className="text-gold text-uppercase fw-bold small tracking-wider">New Feature</span>
          <h2 className="font-heading display-5 fw-bold mt-2" style={{ color: '#333' }}>
            Manage Multiple <span className="text-gold">Events</span>
          </h2>
          <p className="text-muted mx-auto mt-3" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
            From Engagement to Reception, plan and track all your wedding ceremonies seamlessly in one place.
          </p>
        </div>

        <div className="row align-items-center mb-5 pb-5">
          <div className="col-lg-6 mb-4 mb-lg-0 position-relative">
            <div 
              className="position-absolute bg-gold rounded-circle opacity-25 blur-3xl" 
              style={{ width: '300px', height: '300px', top: '-50px', left: '-50px', zIndex: -1 }}
            ></div>
            <img 
              src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80" 
              alt="Multiple Events" 
              className="img-fluid shadow-lg w-100" 
              style={{ borderRadius: '20px', border: '8px solid white' }} 
            />
          </div>
          <div className="col-lg-6 ps-lg-5">
            <h3 className="font-heading fw-bold mb-4">Complete Wedding Journey Tracker</h3>
            <ul className="list-unstyled">
              <li className="mb-4 d-flex align-items-start">
                <div 
                  className="bg-white rounded-circle p-3 me-3 shadow-sm border" 
                  style={{ width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <i className="far fa-gem text-info fs-5"></i>
                </div>
                <div>
                  <strong className="d-block mb-1 fs-5">Engagement</strong>
                  <span className="text-muted small">Ring ceremony and official family announcements.</span>
                </div>
              </li>
              <li className="mb-4 d-flex align-items-start">
                <div 
                  className="bg-white rounded-circle p-3 me-3 shadow-sm border" 
                  style={{ width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <i className="fas fa-spa text-success fs-5"></i>
                </div>
                <div>
                  <strong className="d-block mb-1 fs-5">Mehendi & Haldi</strong>
                  <span className="text-muted small">Vibrant pre-wedding celebrations with music and henna.</span>
                </div>
              </li>
              <li className="mb-4 d-flex align-items-start">
                <div 
                  className="bg-white rounded-circle p-3 me-3 shadow-sm border" 
                  style={{ width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <i className="fas fa-ring text-gold fs-5"></i>
                </div>
                <div>
                  <strong className="d-block mb-1 fs-5">Main Wedding</strong>
                  <span className="text-muted small">The big day with all traditional rituals and vows.</span>
                </div>
              </li>
            </ul>
            <Link to="/customer/dashboard" className="btn mt-3 px-4 py-3 text-white fw-bold shadow-sm" style={{ backgroundColor: 'var(--gold)', borderRadius: '12px' }}>
              <i className="fas fa-glass-cheers me-2"></i> Manage My Events
            </Link>
          </div>
        </div>

        {/* Inspiration Gallery Section */}
        <div className="text-center section-heading-wrapper mb-5 mt-5 pt-5">
          <span className="text-gold text-uppercase fw-bold small tracking-wider">Get Inspired</span>
          <h2 className="font-heading display-5 fw-bold mt-2" style={{ color: '#333' }}>
            Wedding <span className="text-gold">Inspiration Gallery</span>
          </h2>
          <p className="text-muted mx-auto mt-3" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
            Discover breathtaking ideas for your special day.
          </p>
          
          <div className="mt-4 filter-buttons">
            {[
              { id: 'all', label: 'All Ideas' },
              { id: 'Decoration', label: 'Decoration' },
              { id: 'Mandap', label: 'Mandaps' },
              { id: 'Theme', label: 'Themes' },
              { id: 'Dress', label: 'Dresses' }
            ].map((btn) => (
              <button 
                key={btn.id}
                onClick={() => setActiveFilter(btn.id)}
                className={`btn btn-outline-dark mx-1 filter-btn rounded-pill px-4 py-2 ${activeFilter === btn.id ? 'active' : ''}`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Masonry Grid */}
        {loading ? (
          <p className="text-muted text-center">Loading gallery...</p>
        ) : (
          <div className="masonry-grid mb-5 pb-5">
            {filteredInspirations.map((item) => (
              <div key={item._id} className="masonry-item" data-category={item.category}>
                <div className="inspiration-card">
                  <img src={item.imageUrl} alt={item.title} loading="lazy" />
                  <div className="inspiration-overlay">
                    <h5 className="text-white font-heading m-0 mb-1" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>
                      {item.title}
                    </h5>
                    <span className="badge" style={{ background: 'var(--gold)', color: 'white' }}>
                      {item.category}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Call to Action Section */}
        <div className="cta-section-wrapper mt-5 mb-5 pb-4">
          <div 
            className="cta-banner text-center text-white"
            style={{
              background: 'linear-gradient(135deg, #a62b32 0%, #761d22 100%)',
              borderRadius: '20px',
              padding: '60px 30px',
              boxShadow: '0 10px 30px rgba(166, 43, 50, 0.15)'
            }}
          >
            <h2 className="font-heading fw-bold mb-3" style={{ fontSize: '2.5rem' }}>Ready to Plan Your Dream Wedding?</h2>
            <p className="mb-4 lead mx-auto" style={{ maxWidth: '650px', fontWeight: 300 }}>
              Join thousands of happy couples who planned their perfect wedding with Smart Wedding Planner
            </p>
            <Link to="/register" className="btn btn-lg fw-bold mt-2" style={{ backgroundColor: 'var(--gold)', color: 'white', padding: '12px 35px', borderRadius: '12px', fontSize: '1.1rem', border: 'none' }}>
              Get Started Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

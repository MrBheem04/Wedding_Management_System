import React from 'react';
import { Link } from 'react-router-dom';

const HowItWorks = () => {
  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '800px' }}>
      <div className="glass-panel">
        <h1 className="mb-2 gradient-text text-center" style={{ fontSize: '2.5rem' }}>How It Works</h1>
        <p className="text-muted text-center mb-4">Your complete wedding planning workflow in four simple steps.</p>

        <div className="flex flex-col gap-3">
          <div className="glass-card flex align-center gap-3">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '50%', width: '50px', height: '50px', fontWeight: 'bold', fontSize: '1.25rem' }}>1</div>
            <div>
              <h3>Browse and Filter Venues</h3>
              <p className="text-muted">Use our advanced geographic filters to select a banquet hall based on location, budget, and guest capacity.</p>
            </div>
          </div>

          <div className="glass-card flex align-center gap-3">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '50%', width: '50px', height: '50px', fontWeight: 'bold', fontSize: '1.25rem' }}>2</div>
            <div>
              <h3>Select & Customize Services</h3>
              <p className="text-muted">Add catering packages (or build a custom one) and select backdrop decorations matching your theme.</p>
            </div>
          </div>

          <div className="glass-card flex align-center gap-3">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '50%', width: '50px', height: '50px', fontWeight: 'bold', fontSize: '1.25rem' }}>3</div>
            <div>
              <h3>Pay to Confirm Booking</h3>
              <p className="text-muted">Submit host details and event dates. Confirm the booking by completing payment securely online.</p>
            </div>
          </div>

          <div className="glass-card flex align-center gap-3">
            <div className="gradient-bg flex align-center justify-center" style={{ borderRadius: '50%', width: '50px', height: '50px', fontWeight: 'bold', fontSize: '1.25rem' }}>4</div>
            <div>
              <h3>Design Invitations & Hires</h3>
              <p className="text-muted">Create custom e-invitations with venue maps and stream links, and hire vendors (DJs, photographers) to manage events.</p>
            </div>
          </div>
        </div>

        <div className="text-center mt-4">
          <Link to="/register" className="btn btn-primary">Start Planning Now</Link>
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;

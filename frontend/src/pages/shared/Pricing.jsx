import React from 'react';

const Pricing = () => {
  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '800px' }}>
      <div className="glass-panel text-center">
        <h1 className="mb-2 gradient-text" style={{ fontSize: '2.5rem' }}>Transparent Pricing</h1>
        <p className="text-muted mb-4">No hidden fees. Pay for what you book.</p>

        <div className="grid grid-2 gap-3 mt-4">
          <div className="glass-card" style={{ border: '2px solid hsl(var(--brand-primary))' }}>
            <span className="badge badge-confirmed mb-2">Free Plan</span>
            <h2>Digital Invitations</h2>
            <h3 className="text-brand mt-2" style={{ fontSize: '2rem' }}>₹0</h3>
            <p className="text-muted mt-2">Design, host, and share unlimited digital invitations with YouTube live-stream links.</p>
          </div>

          <div className="glass-card">
            <span className="badge badge-role mb-2">Commission Plan</span>
            <h2>Booking Service</h2>
            <h3 className="text-brand mt-2" style={{ fontSize: '2rem' }}>₹0 <span className="text-muted" style={{ fontSize: '1rem' }}>/ monthly</span></h3>
            <p className="text-muted mt-2">Zero fee for customers. We charge hall owners and vendors a nominal commission on successful bookings.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;

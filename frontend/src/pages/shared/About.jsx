import React from 'react';

const About = () => {
  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '800px' }}>
      <div className="glass-panel">
        <h1 className="mb-2 gradient-text" style={{ fontSize: '2.5rem' }}>About Smart Wedding</h1>
        <p className="text-muted mb-3" style={{ fontSize: '1.1rem' }}>
          Welcome to the Smart Wedding Event Management System. We are a premium, full-featured event planning platform designed to coordinate banquets, catering menus, decorators, service vendors, and invitations in one central workspace.
        </p>
        <h3 className="mb-2 mt-4" style={{ fontSize: '1.4rem' }}>Our Features</h3>
        <ul className="text-muted flex flex-col gap-1" style={{ paddingLeft: '1.5rem', listStyle: 'disc' }}>
          <li>Online reservation of luxurious banquet halls and wedding spaces.</li>
          <li>Interactive custom catering package calculators.</li>
          <li>Digital invitation designer with template choices and live stream integrations.</li>
          <li>Timeline sub-event planners with guest tracking and budget dashboards.</li>
          <li>Direct vendor hires with portfolios, ratings, and instant notification alerts.</li>
        </ul>
        <h3 className="mb-2 mt-4" style={{ fontSize: '1.4rem' }}>The Team</h3>
        <p className="text-muted">
          Smart Wedding is built for the Anti-Gravity Project, providing developers, organizers, owners, and guests with a unified, state-of-the-art wedding automation workflow.
        </p>
      </div>
    </div>
  );
};

export default About;

import React, { useState } from 'react';

const Contact = () => {
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess(true);
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '600px' }}>
      <div className="glass-panel">
        <h1 className="mb-2 gradient-text" style={{ fontSize: '2.2rem' }}>Contact Us</h1>
        <p className="text-muted mb-3">Have questions? Fill out the form below to get in touch with our event consultants.</p>

        {success ? (
          <div className="alert alert-success">Message sent successfully! We will contact you soon.</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input type="text" className="form-control" placeholder="Your Name" required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" className="form-control" placeholder="yourname@example.com" required />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea className="form-control" rows="4" placeholder="How can we help you?" required></textarea>
            </div>
            <button type="submit" className="btn btn-primary mt-2" style={{ width: '100%' }}>Send Message</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Contact;

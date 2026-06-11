import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hi there! 👋 I'm your Smart Assistant. You can ask me about:\n- Booking\n- Catering\n- Payment\n- Cancellation"
    }
  ]);

  const toggleChat = () => {
    setChatOpen(!chatOpen);
  };

  const getBotResponse = (input) => {
    const query = input.toLowerCase();

    if (query.includes('book') || query.includes('hall') || query.includes('reserve')) {
      return "To book a venue, go to the 'Halls' page, select a venue to see details, pick a date, and select any catering or decoration add-ons you'd like.";
    } else if (query.includes('cancel')) {
      return "You can cancel a booking from your 'My Bookings' page by clicking 'View Details' and scrolling down to the red Cancel button.";
    } else if (query.includes('cater') || query.includes('food')) {
      return "We offer various Veg and Non-Veg catering packages (Silver, Gold, Platinum). You can select them while booking your hall.";
    } else if (query.includes('pay') || query.includes('invoice')) {
      return "Payments are finalized closer to the event date, but your invoice is generated immediately in the 'My Bookings' section.";
    } else if (query.includes('hi') || query.includes('hello')) {
      return "Hello! How can I help you make your event special today?";
    } else {
      return "I'm not exactly sure how to answer that. Please use the Contact Form on the support page to send a message to our human support team!";
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;

    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text }]);
    setChatInput('');

    // Simulate typing delay
    setTimeout(() => {
      const response = getBotResponse(text);
      setMessages(prev => [...prev, { sender: 'bot', text: response }]);
    }, 600);
  };

  return (
    <>
      <footer>
        <div className="container">
          <div className="row">
            <div className="col-lg-4 col-md-6 mb-4 mb-lg-0">
              <div className="footer-logo">
                <div className="heart-icon"><i className="fas fa-heart"></i></div>
                <span>Smart Wedding</span>
              </div>
              <p className="footer-text">
                Your one-stop destination for planning the perfect wedding. Book venues, catering, decoration, and more.
              </p>
              <div className="footer-socials">
                <a href="#" className="social-icon"><i className="fab fa-instagram"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-facebook-f"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-twitter"></i></a>
              </div>
            </div>

            <div className="col-lg-2 col-md-6 mb-4 mb-lg-0">
              <h5 className="footer-heading">Services</h5>
              <ul className="footer-links">
                <li><Link to="/halls">Function Halls</Link></li>
                <li><Link to="/catering">Catering Services</Link></li>
                <li><Link to="/decoration">Decoration</Link></li>
                <li><Link to="/vendors?category=Photography">Photography</Link></li>
                <li><Link to="/vendors?category=DJ">Music & DJ</Link></li>
              </ul>
            </div>

            <div className="col-lg-2 col-md-6 mb-4 mb-md-0">
              <h5 className="footer-heading">Quick Links</h5>
              <ul className="footer-links">
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/how-it-works">How It Works</Link></li>
                <li><Link to="/pricing">Pricing Plans</Link></li>
                <li><Link to="/faq">FAQs</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
              </ul>
            </div>

            <div className="col-lg-4 col-md-6">
              <h5 className="footer-heading">Contact Us</h5>
              <ul className="contact-info">
                <li>
                  <i className="fas fa-map-marker-alt mt-1"></i>
                  <span>123 Wedding Street, Mumbai,<br />Maharashtra 400001</span>
                </li>
                <li>
                  <i className="fas fa-phone-alt mt-1"></i>
                  <span>+91 98765 43210</span>
                </li>
                <li>
                  <i className="far fa-envelope mt-1"></i>
                  <span>hello@smartwedding.com</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Chatbot */}
      {chatOpen && (
        <div 
          id="chatbot-container" 
          className="shadow-lg rounded-4 overflow-hidden d-flex flex-column"
          style={{
            position: 'fixed',
            bottom: '85px',
            right: '20px',
            width: '350px',
            height: '450px',
            background: 'white',
            zIndex: 1050,
            border: '1px solid #eee'
          }}
        >
          {/* Header */}
          <div className="p-3 text-white d-flex justify-content-between align-items-center" style={{ background: '#d4af37' }}>
            <h6 className="mb-0 fw-bold"><i class="fas fa-robot me-2"></i> Smart Assistant</h6>
            <button 
              type="button" 
              className="btn-close btn-close-white" 
              onClick={toggleChat}
              style={{ fontSize: '0.8rem' }}
            ></button>
          </div>

          {/* Chat Body */}
          <div id="chat-body" className="p-3 flex-grow-1" style={{ overflowY: 'auto', background: '#fafafa', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.map((msg, idx) => (
              <div key={idx} className={msg.sender === 'user' ? 'd-flex justify-content-end' : 'd-flex'}>
                <div 
                  className="p-2 rounded-3 small shadow-sm"
                  style={{
                    maxWidth: '80%',
                    whiteSpace: 'pre-line',
                    background: msg.sender === 'user' ? '#d4af37' : '#f1f3f5',
                    color: msg.sender === 'user' ? 'white' : '#555',
                    borderBottomRightRadius: msg.sender === 'user' ? '0' : '8px',
                    borderBottomLeftRadius: msg.sender === 'user' ? '8px' : '0'
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Input Form */}
          <div className="p-2 border-top bg-white">
            <form onSubmit={handleChatSubmit} className="d-flex align-items-center">
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="form-control border-0 bg-light me-2"
                placeholder="Type a message..." 
                required 
                style={{ borderRadius: '20px', fontSize: '0.9rem', padding: '10px 15px' }}
              />
              <button 
                type="submit" 
                className="btn rounded-circle text-white shadow-sm d-flex align-items-center justify-content-center"
                style={{
                  background: '#d4af37',
                  width: '40px',
                  height: '40px',
                  minWidth: '40px',
                  border: 'none',
                  padding: 0
                }}
              >
                <i className="fas fa-paper-plane"></i>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button 
        onClick={toggleChat} 
        className="btn rounded-circle shadow-lg text-white d-flex align-items-center justify-content-center"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '60px',
          height: '60px',
          fontSize: '1.5rem',
          background: '#d4af37',
          zIndex: 1049,
          border: '3px solid white',
          padding: 0
        }}
      >
        <i className="fas fa-comment-dots"></i>
      </button>
    </>
  );
};

export default Footer;

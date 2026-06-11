import React from 'react';

const FAQ = () => {
  const faqs = [
    { q: "How do I book a banquet hall?", a: "Browse our Halls catalog, select a venue, choose your desired date, add catering/decoration packages, and fill out host details to submit a reservation request." },
    { q: "Can I customize the catering menu?", a: "Yes! Use our Catering Customizer tool to build a customized menu plate count by selecting specific starters, mains, and desserts." },
    { q: "How do digital invitations work?", a: "Create an invitation in our template designer, enter couple names, venue, date, and optionally add a live stream YouTube/vimeo link. You can then share the unique invitation link with your guests." },
    { q: "Can I edit an existing booking?", a: "Yes, you can modify date, halls, catering packages, and decorations from your bookings dashboard. Any additional price differences will be calculated and paid online; refunds will be processed for down-gradings." }
  ];

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '800px' }}>
      <div className="glass-panel">
        <h1 className="mb-3 gradient-text" style={{ fontSize: '2.2rem' }}>Frequently Asked Questions</h1>
        <div className="flex flex-col gap-3">
          {faqs.map((faq, i) => (
            <div key={i} className="glass-card" style={{ padding: '1.25rem' }}>
              <h3 className="mb-1" style={{ fontSize: '1.1rem', color: 'hsl(var(--brand-primary))' }}>Q: {faq.q}</h3>
              <p className="text-muted">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;

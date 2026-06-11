import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api';
import { Heart, Calendar, MapPin, Video } from 'lucide-react';

const DigitalInvitationPublic = () => {
  const { id } = useParams();
  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInvitation = async () => {
      try {
        const { data } = await api.get(`/main/invitation/${id}`);
        setInvitation(data.invitation);
      } catch (err) {
        console.error(err);
        setError('Invitation not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchInvitation();
  }, [id]);

  if (loading) {
    return <div className="text-center mt-4"><p className="text-muted">Opening digital e-invite...</p></div>;
  }

  if (error || !invitation) {
    return <div className="container mt-4"><div className="alert alert-error">{error || 'Invitation not found.'}</div></div>;
  }

  // Template 1: Classic Floral/Gold
  if (invitation.templateName === 'template1') {
    return (
      <div style={{
        background: 'radial-gradient(circle, #2d1b24 0%, #170d12 100%)',
        minHeight: 'calc(100vh - 70px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem'
      }}>
        <div className="glass-panel text-center" style={{
          maxWidth: '550px',
          border: '2px solid hsl(var(--brand-gold))',
          boxShadow: '0 10px 40px rgba(234, 179, 8, 0.15)',
          padding: '3rem 2rem'
        }}>
          <Heart size={36} color="hsl(var(--brand-gold))" fill="hsl(var(--brand-gold))" style={{ marginBottom: '1rem', animation: 'glow 3s infinite' }} />
          
          <h4 style={{ color: 'hsl(var(--brand-gold))', letterSpacing: '0.2em', textTransform: 'uppercase', fontSize: '0.9rem' }} className="mb-2">
            Save The Date
          </h4>
          
          <h1 style={{ fontSize: '3rem', fontFamily: "'Outfit', sans-serif", fontWeight: '800', lineHeight: 1.2, margin: '1rem 0' }} className="gradient-text">
            {invitation.coupleName}
          </h1>

          <p style={{ color: 'hsl(var(--text-muted))', fontSize: '1rem', marginBottom: '2rem' }}>
            We invite you to celebrate our union and share in our joy.
          </p>

          <div className="flex flex-col gap-2" style={{
            background: 'rgba(255, 255, 255, 0.02)',
            borderRadius: '12px',
            padding: '1.5rem',
            border: '1px solid var(--glass-border)',
            marginBottom: '2rem'
          }}>
            <h3 className="flex align-center justify-center gap-1" style={{ fontSize: '1.2rem', color: 'hsl(var(--brand-gold))' }}>
              <Calendar size={18} /> Date & Time
            </h3>
            <p style={{ fontSize: '1.1rem', color: '#fff' }}>{invitation.eventDate}</p>

            <h3 className="flex align-center justify-center gap-1 mt-3" style={{ fontSize: '1.2rem', color: 'hsl(var(--brand-gold))' }}>
              <MapPin size={18} /> Venue
            </h3>
            <p style={{ fontSize: '1.1rem', color: '#fff' }}>{invitation.venue}</p>
          </div>

          {invitation.streamLink && (
            <div>
              <p className="text-muted mb-2" style={{ fontSize: '0.85rem' }}>Unable to attend in person? Join our live stream:</p>
              <a href={invitation.streamLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary flex align-center justify-center gap-1">
                <Video size={16} /> Watch Wedding Stream
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Template 2: Modern Violet/Sunset
  return (
    <div style={{
      background: 'linear-gradient(135deg, #1e1b4b 0%, #31102f 100%)',
      minHeight: 'calc(100vh - 70px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem'
    }}>
      <div className="glass-panel text-center" style={{
        maxWidth: '550px',
        border: '1px solid hsla(var(--brand-secondary), 0.3)',
        boxShadow: '0 10px 40px rgba(139, 92, 246, 0.15)',
        padding: '3rem 2rem'
      }}>
        <h3 className="text-brand mb-1" style={{ letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: '0.85rem' }}>
          Together with their families
        </h3>

        <h1 style={{ fontSize: '2.8rem', fontFamily: "'Outfit', sans-serif", margin: '1.5rem 0', fontWeight: '800' }}>
          {invitation.coupleName}
        </h1>

        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '1rem', marginBottom: '2.5rem' }}>
          request the honor of your presence at their wedding celebration.
        </p>

        <div className="flex justify-between" style={{
          borderTop: '1px solid var(--glass-border)',
          borderBottom: '1px solid var(--glass-border)',
          padding: '1.5rem 0',
          marginBottom: '2.5rem'
        }}>
          <div style={{ flex: 1, borderRight: '1px solid var(--glass-border)' }}>
            <Calendar size={20} className="text-brand" style={{ margin: '0 auto 0.5rem' }} />
            <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block' }}>When</span>
            <p style={{ fontWeight: '600', fontSize: '0.95rem' }}>{invitation.eventDate}</p>
          </div>
          <div style={{ flex: 1 }}>
            <MapPin size={20} className="text-brand" style={{ margin: '0 auto 0.5rem' }} />
            <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block' }}>Where</span>
            <p style={{ fontWeight: '600', fontSize: '0.95rem' }}>{invitation.venue}</p>
          </div>
        </div>

        {invitation.streamLink && (
          <a href={invitation.streamLink} target="_blank" rel="noopener noreferrer" className="btn btn-secondary flex align-center justify-center gap-1" style={{ width: '100%', borderColor: 'hsl(var(--brand-secondary))' }}>
            <Video size={16} className="text-brand" /> Join Celebration Live Stream
          </a>
        )}
      </div>
    </div>
  );
};

export default DigitalInvitationPublic;

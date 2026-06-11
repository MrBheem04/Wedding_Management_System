import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import { Bell, CheckSquare, MessageSquare } from 'lucide-react';

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/main/notifications');
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReadAll = async () => {
    try {
      await api.post('/main/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = async (notif) => {
    try {
      await api.post(`/main/notifications/read/${notif._id}`);
      if (notif.link) {
        navigate(notif.link);
      } else {
        // Just reload
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '700px' }}>
      <div className="glass-panel">
        <div className="flex justify-between align-center mb-3">
          <h1 style={{ fontSize: '2rem' }} className="flex align-center gap-2">
            <Bell size={24} className="text-brand" /> Notifications
          </h1>
          {notifications.some(n => !n.isRead) && (
            <button onClick={handleReadAll} className="btn btn-secondary btn-sm flex align-center gap-1">
              <CheckSquare size={16} /> Mark All Read
            </button>
          )}
        </div>

        {loading ? (
          <p className="text-muted">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="text-muted text-center" style={{ padding: '2rem' }}>No notifications yet.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {notifications.map(notif => (
              <div 
                key={notif._id} 
                onClick={() => handleNotificationClick(notif)}
                className="glass-card" 
                style={{ 
                  cursor: 'pointer',
                  borderLeft: notif.isRead ? '1px solid var(--glass-border)' : '4px solid hsl(var(--brand-primary))',
                  padding: '1.25rem'
                }}
              >
                <div className="flex align-center gap-2">
                  <MessageSquare size={16} className={notif.isRead ? 'text-muted' : 'text-brand'} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: notif.isRead ? '400' : '600', color: notif.isRead ? 'hsl(var(--text-muted))' : '#fff' }}>
                      {notif.message}
                    </p>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {new Date(notif.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;

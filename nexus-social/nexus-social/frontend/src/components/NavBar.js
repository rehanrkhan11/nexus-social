import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Avatar, colors as C } from './UI';
import api from '../utils/api';

export default function NavBar({ view, setView }) {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const fetchCount = () => {
      api.get('/notifications/unread-count').then(r => setUnread(r.data.count)).catch(() => {});
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const nav = [
    { key: 'feed', icon: '🏠', label: 'Home' },
    { key: 'explore', icon: '🔍', label: 'Explore' },
    { key: 'notifications', icon: '🔔', label: 'Notifications' },
    { key: 'profile', icon: '👤', label: 'Profile' },
  ];

  const handleNavClick = (key) => {
    setView(key);
    if (key === 'notifications') {
      api.put('/notifications/read-all').then(() => setUnread(0)).catch(() => {});
    }
  };

  return (
    <nav style={{
      position: 'fixed', left: 0, top: 0, bottom: 0, width: 220,
      background: C.surface, borderRight: `1px solid ${C.border}`,
      display: 'flex', flexDirection: 'column', padding: '24px 0', zIndex: 100,
    }}>
      <div style={{ padding: '0 24px 32px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 24 }}>✦</span>
        <span style={{ color: C.accent, fontWeight: 900, fontSize: 22, letterSpacing: -0.5 }}>Nexus</span>
      </div>

      {nav.map(n => (
        <button key={n.key} onClick={() => handleNavClick(n.key)} style={{
          display: 'flex', alignItems: 'center', gap: 14, padding: '12px 24px',
          background: view === n.key ? C.surface2 : 'transparent',
          border: 'none', cursor: 'pointer',
          color: view === n.key ? C.text : C.textMuted,
          fontSize: 15, fontWeight: view === n.key ? 600 : 400,
          borderLeft: view === n.key ? `3px solid ${C.accent}` : '3px solid transparent',
          transition: 'all 0.15s', position: 'relative',
        }}>
          <span style={{ fontSize: 18 }}>{n.icon}</span>
          {n.label}
          {n.key === 'notifications' && unread > 0 && (
            <span style={{
              marginLeft: 'auto', background: C.accent, color: '#fff',
              fontSize: 11, fontWeight: 700, borderRadius: 99, padding: '1px 7px',
            }}>{unread}</span>
          )}
        </button>
      ))}

      <div style={{ marginTop: 'auto', padding: '0 12px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: 12, borderRadius: 12, background: C.surface2, marginBottom: 8,
        }}>
          <Avatar user={user} size={36} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ color: C.text, fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ color: C.textMuted, fontSize: 11 }}>@{user?.username}</div>
          </div>
        </div>
        <button onClick={logout} style={{
          width: '100%', padding: '8px', background: 'transparent',
          border: `1px solid ${C.border}`, borderRadius: 8,
          color: C.textMuted, fontSize: 13, cursor: 'pointer',
        }}>Sign out</button>
      </div>
    </nav>
  );
}

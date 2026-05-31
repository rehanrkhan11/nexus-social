import { useEffect, useState } from 'react';
import { Avatar, timeAgo, Spinner, colors as C } from '../components/UI';
import api from '../utils/api';

const typeLabel = { like: 'liked your post', comment: 'commented on your post', follow: 'followed you' };
const typeIcon = { like: '❤️', comment: '💬', follow: '👤' };

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notifications').then(r => setNotifications(r.data.notifications)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 style={{ color: C.text, fontWeight: 800, marginBottom: 16, fontSize: 20 }}>Notifications</h2>
      {loading ? <Spinner /> : notifications.length === 0 ? (
        <div style={{ color: C.textMuted, textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔔</div>
          No notifications yet
        </div>
      ) : notifications.map(n => (
        <div key={n._id} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: n.read ? C.surface : C.surface2,
          border: `1px solid ${n.read ? C.border : '#3a3a5a'}`,
          borderRadius: 12, padding: '14px 16px', marginBottom: 10,
        }}>
          <Avatar user={n.actor} size={38} />
          <div style={{ flex: 1 }}>
            <span style={{ color: C.text, fontWeight: 600 }}>{n.actor?.name} </span>
            <span style={{ color: C.textMuted }}>{typeLabel[n.type]}</span>
            {n.post?.content && (
              <div style={{ color: C.textMuted, fontSize: 13, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                "{n.post.content.slice(0, 60)}{n.post.content.length > 60 ? '…' : ''}"
              </div>
            )}
            <div style={{ color: C.textMuted, fontSize: 12, marginTop: 2 }}>{timeAgo(n.createdAt)}</div>
          </div>
          <span style={{ fontSize: 20 }}>{typeIcon[n.type]}</span>
        </div>
      ))}
    </div>
  );
}

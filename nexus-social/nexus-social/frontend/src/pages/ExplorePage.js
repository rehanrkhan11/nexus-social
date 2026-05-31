import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Avatar, Input, Spinner, colors as C } from '../components/UI';
import PostCard from '../components/PostCard';
import api from '../utils/api';

function UserCard({ targetUser, currentUser, onFollowToggle, onViewProfile }) {
  const isFollowing = currentUser?.following?.some(f => (f._id || f) === targetUser._id);
  const [following, setFollowing] = useState(isFollowing);
  const [loading, setLoading] = useState(false);

  const handleFollow = async () => {
    setLoading(true);
    try {
      await api.post(`/users/${targetUser._id}/follow`);
      setFollowing(f => !f);
      onFollowToggle?.();
    } catch {}
    setLoading(false);
  };

  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 14, padding: '16px 20px', marginBottom: 12,
      display: 'flex', alignItems: 'center', gap: 14,
    }}>
      <div onClick={() => onViewProfile?.(targetUser._id)} style={{ cursor: 'pointer' }}>
        <Avatar user={targetUser} size={50} />
      </div>
      <div style={{ flex: 1 }}>
        <div onClick={() => onViewProfile?.(targetUser._id)} style={{ color: C.text, fontWeight: 700, cursor: 'pointer', fontSize: 15 }}>{targetUser.name}</div>
        <div style={{ color: C.textMuted, fontSize: 13 }}>@{targetUser.username}</div>
        {targetUser.bio && <div style={{ color: C.textMuted, fontSize: 13, marginTop: 4 }}>{targetUser.bio}</div>}
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ color: C.textMuted, fontSize: 12, marginBottom: 6 }}>
          {targetUser.followers?.length || 0} followers
        </div>
        <button onClick={handleFollow} disabled={loading} style={{
          background: following ? 'transparent' : C.accent,
          color: following ? C.textMuted : '#fff',
          border: following ? `1px solid ${C.border}` : 'none',
          borderRadius: 20, padding: '6px 18px', fontWeight: 600,
          fontSize: 13, cursor: loading ? 'default' : 'pointer',
        }}>{loading ? '…' : following ? 'Unfollow' : 'Follow'}</button>
      </div>
    </div>
  );
}

export default function ExplorePage({ onViewProfile }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('people');
  const [search, setSearch] = useState('');
  const [people, setPeople] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tab === 'people') {
      setLoading(true);
      api.get(`/users/search?q=${search}`).then(r => setPeople(r.data.users)).catch(() => {}).finally(() => setLoading(false));
    } else {
      setLoading(true);
      api.get('/posts/explore').then(r => setPosts(r.data.posts)).catch(() => {}).finally(() => setLoading(false));
    }
  }, [tab, search]);

  return (
    <div>
      <h2 style={{ color: C.text, fontWeight: 800, marginBottom: 16, fontSize: 20 }}>Explore</h2>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['people', 'posts'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '8px 20px', borderRadius: 20, border: 'none', cursor: 'pointer',
            background: tab === t ? C.accent : C.surface2,
            color: tab === t ? '#fff' : C.textMuted, fontWeight: 600, fontSize: 14,
          }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {tab === 'people' && (
        <>
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search by name or username…" style={{ marginBottom: 16 }} />
          {loading ? <Spinner /> : people.map(u => (
            <UserCard key={u._id} targetUser={u} currentUser={user} onViewProfile={onViewProfile} />
          ))}
          {!loading && people.length === 0 && (
            <div style={{ color: C.textMuted, textAlign: 'center', padding: 40 }}>No users found</div>
          )}
        </>
      )}

      {tab === 'posts' && (
        loading ? <Spinner /> : posts.map(p => (
          <PostCard key={p._id} post={p} onViewProfile={onViewProfile} />
        ))
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Avatar, Spinner, colors as C } from '../components/UI';
import PostCard from '../components/PostCard';
import api from '../utils/api';

export default function ProfilePage({ userId, onViewProfile }) {
  const { user: currentUser, updateUser } = useAuth();
  const targetId = userId || currentUser._id;
  const isOwn = targetId === currentUser._id;

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', bio: '' });

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/users/${targetId}`),
      api.get(`/posts/user/${targetId}`),
    ]).then(([uRes, pRes]) => {
      setProfile(uRes.data.user);
      setPosts(pRes.data.posts);
      setFollowing(currentUser.following?.some(f => (f._id || f) === targetId));
      setEditForm({ name: uRes.data.user.name, bio: uRes.data.user.bio || '' });
    }).catch(() => {}).finally(() => setLoading(false));
  }, [targetId]);

  const handleFollow = async () => {
    try {
      await api.post(`/users/${targetId}/follow`);
      setFollowing(f => !f);
      setProfile(p => ({
        ...p,
        followers: following
          ? p.followers.filter(f => (f._id || f) !== currentUser._id)
          : [...p.followers, { _id: currentUser._id }],
      }));
    } catch {}
  };

  const handleSaveEdit = async () => {
    try {
      const res = await api.put('/users/profile', editForm);
      setProfile(p => ({ ...p, ...res.data.user }));
      updateUser({ ...currentUser, ...res.data.user });
      setEditing(false);
    } catch {}
  };

  if (loading) return <Spinner />;
  if (!profile) return <div style={{ color: C.textMuted }}>User not found</div>;

  return (
    <div>
      <div style={{
        background: C.surface, border: `1px solid ${C.border}`,
        borderRadius: 16, padding: 24, marginBottom: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Avatar user={profile} size={72} />
          {isOwn ? (
            <button onClick={() => setEditing(!editing)} style={{
              background: 'transparent', color: C.textMuted,
              border: `1px solid ${C.border}`, borderRadius: 20,
              padding: '7px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer',
            }}>{editing ? 'Cancel' : 'Edit Profile'}</button>
          ) : (
            <button onClick={handleFollow} style={{
              background: following ? 'transparent' : C.accent,
              color: following ? C.textMuted : '#fff',
              border: following ? `1px solid ${C.border}` : 'none',
              borderRadius: 20, padding: '8px 24px', fontWeight: 700, fontSize: 14, cursor: 'pointer',
            }}>{following ? 'Unfollow' : 'Follow'}</button>
          )}
        </div>

        {editing ? (
          <div style={{ marginTop: 14 }}>
            <input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Name" style={{
                display: 'block', width: '100%', background: C.surface2, border: `1px solid ${C.border}`,
                borderRadius: 8, padding: '10px 12px', color: C.text, fontSize: 15, outline: 'none',
                marginBottom: 8, boxSizing: 'border-box',
              }} />
            <textarea value={editForm.bio} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
              placeholder="Bio" rows={3} style={{
                display: 'block', width: '100%', background: C.surface2, border: `1px solid ${C.border}`,
                borderRadius: 8, padding: '10px 12px', color: C.text, fontSize: 15, outline: 'none',
                resize: 'none', fontFamily: 'inherit', marginBottom: 8, boxSizing: 'border-box',
              }} />
            <button onClick={handleSaveEdit} style={{
              background: C.accent, color: '#fff', border: 'none', borderRadius: 8,
              padding: '9px 20px', fontWeight: 700, cursor: 'pointer',
            }}>Save Changes</button>
          </div>
        ) : (
          <div style={{ marginTop: 14 }}>
            <div style={{ color: C.text, fontWeight: 800, fontSize: 20 }}>{profile.name}</div>
            <div style={{ color: C.textMuted, fontSize: 14 }}>@{profile.username}</div>
            {profile.bio && <div style={{ color: C.text, fontSize: 14, marginTop: 8, lineHeight: 1.5 }}>{profile.bio}</div>}
          </div>
        )}

        <div style={{ display: 'flex', gap: 28, marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
          {[['Posts', posts.length], ['Followers', profile.followers?.length || 0], ['Following', profile.following?.length || 0]].map(([label, val]) => (
            <div key={label}>
              <div style={{ color: C.text, fontWeight: 800, fontSize: 18 }}>{val}</div>
              <div style={{ color: C.textMuted, fontSize: 13 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {posts.length === 0 ? (
        <div style={{ color: C.textMuted, textAlign: 'center', padding: 50 }}>No posts yet</div>
      ) : posts.map(p => (
        <PostCard key={p._id} post={p} onViewProfile={onViewProfile}
          onDelete={isOwn ? async (id) => {
            await api.delete(`/posts/${id}`);
            setPosts(prev => prev.filter(x => x._id !== id));
          } : undefined} />
      ))}
    </div>
  );
}

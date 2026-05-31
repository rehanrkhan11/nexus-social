import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Avatar, Spinner, colors as C } from '../components/UI';
import PostCard from '../components/PostCard';
import api from '../utils/api';

function CreatePost({ onPost }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handlePost = async () => {
    if (!text.trim() || loading) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('content', text.trim());
      if (image) formData.append('image', image);
      const res = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onPost(res.data.post);
      setText(''); setImage(null);
    } catch {}
    setLoading(false);
  };

  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 16, padding: 20, marginBottom: 20,
    }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <Avatar user={user} size={44} />
        <textarea
          value={text} onChange={e => setText(e.target.value)} rows={3}
          placeholder="What's on your mind?"
          style={{
            flex: 1, background: C.surface2, border: `1px solid ${C.border}`,
            borderRadius: 12, padding: '10px 14px', color: C.text, fontSize: 15,
            resize: 'none', outline: 'none', fontFamily: 'inherit', lineHeight: 1.6,
          }}
        />
      </div>
      {image && (
        <div style={{ marginTop: 10, position: 'relative', display: 'inline-block' }}>
          <img src={URL.createObjectURL(image)} alt="preview" style={{ maxHeight: 200, borderRadius: 8 }} />
          <button onClick={() => setImage(null)} style={{
            position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.6)',
            border: 'none', color: '#fff', borderRadius: '50%', width: 24, height: 24, cursor: 'pointer',
          }}>✕</button>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 10 }}>
        <button onClick={() => fileRef.current?.click()} style={{
          background: 'none', border: 'none', color: C.textMuted,
          cursor: 'pointer', fontSize: 20, padding: '0 8px 0 0',
        }}>📷</button>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
          onChange={e => setImage(e.target.files[0])} />
        <button onClick={handlePost} disabled={!text.trim() || loading} style={{
          marginLeft: 'auto', background: text.trim() ? C.accent : C.border,
          color: '#fff', border: 'none', borderRadius: 10, padding: '9px 22px',
          fontWeight: 700, fontSize: 14, cursor: text.trim() ? 'pointer' : 'default',
          transition: 'background 0.2s',
        }}>{loading ? 'Posting…' : 'Post'}</button>
      </div>
    </div>
  );
}

export default function FeedPage({ onViewProfile }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchPosts = async (p = 1) => {
    try {
      const res = await api.get(`/posts/feed?page=${p}&limit=10`);
      if (p === 1) setPosts(res.data.posts);
      else setPosts(prev => [...prev, ...res.data.posts]);
      setHasMore(p < res.data.totalPages);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchPosts(1); }, []);

  const handlePost = (newPost) => setPosts(prev => [newPost, ...prev]);

  const handleDelete = async (postId) => {
    try {
      await api.delete(`/posts/${postId}`);
      setPosts(prev => prev.filter(p => p._id !== postId));
    } catch {}
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchPosts(next);
  };

  return (
    <div>
      <CreatePost onPost={handlePost} />
      {loading ? <Spinner /> : posts.length === 0 ? (
        <div style={{ color: C.textMuted, textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🌱</div>
          <div>Your feed is empty. Follow some people to see their posts!</div>
        </div>
      ) : (
        <>
          {posts.map(p => (
            <PostCard key={p._id} post={p} onDelete={handleDelete} onViewProfile={onViewProfile} />
          ))}
          {hasMore && (
            <button onClick={loadMore} style={{
              display: 'block', margin: '0 auto 20px', background: C.surface,
              border: `1px solid ${C.border}`, color: C.textMuted,
              borderRadius: 10, padding: '10px 24px', cursor: 'pointer', fontSize: 14,
            }}>Load more</button>
          )}
        </>
      )}
    </div>
  );
}

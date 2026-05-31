import { useState } from 'react';
import { Avatar, timeAgo, Input, colors as C } from './UI';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function PostCard({ post: initialPost, onDelete, onViewProfile }) {
  const { user } = useAuth();
  const [post, setPost] = useState(initialPost);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const liked = post.likes?.some(l => (l._id || l) === user._id);

  const handleLike = async () => {
    try {
      const res = await api.post(`/posts/${post._id}/like`);
      setPost(p => ({
        ...p,
        likes: res.data.liked
          ? [...(p.likes || []), { _id: user._id }]
          : (p.likes || []).filter(l => (l._id || l) !== user._id),
      }));
    } catch {}
  };

  const handleComment = async () => {
    if (!commentText.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/posts/${post._id}/comments`, { text: commentText.trim() });
      setPost(p => ({ ...p, comments: [...(p.comments || []), res.data.comment] }));
      setCommentText('');
    } catch {}
    setSubmitting(false);
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/posts/${post._id}/comments/${commentId}`);
      setPost(p => ({ ...p, comments: p.comments.filter(c => c._id !== commentId) }));
    } catch {}
  };

  const isOwn = post.user?._id === user._id || post.user === user._id;

  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 16, padding: 20, marginBottom: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
        <div onClick={() => onViewProfile?.(post.user?._id)} style={{ cursor: 'pointer' }}>
          <Avatar user={post.user} size={44} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span onClick={() => onViewProfile?.(post.user?._id)} style={{ color: C.text, fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
              {post.user?.name}
            </span>
            <span style={{ color: C.textMuted, fontSize: 13 }}>@{post.user?.username}</span>
            <span style={{ color: C.textMuted, fontSize: 12, marginLeft: 'auto' }}>{timeAgo(post.createdAt)}</span>
            {isOwn && (
              <button onClick={() => onDelete?.(post._id)} style={{
                background: 'none', border: 'none', color: C.textMuted, cursor: 'pointer', fontSize: 16, padding: 0,
              }}>🗑</button>
            )}
          </div>
          <p style={{ color: C.text, margin: '8px 0 0', lineHeight: 1.65, fontSize: 15 }}>{post.content}</p>
          {post.image && (
            <img src={post.image} alt="post" style={{ marginTop: 10, borderRadius: 10, maxWidth: '100%', maxHeight: 400, objectFit: 'cover' }} />
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 24, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
        <button onClick={handleLike} style={{
          display: 'flex', alignItems: 'center', gap: 6, background: 'none',
          border: 'none', cursor: 'pointer', color: liked ? C.like : C.textMuted,
          fontSize: 14, padding: 0, transition: 'color 0.15s',
        }}>
          {liked ? '❤️' : '🤍'} {post.likes?.length || 0}
        </button>
        <button onClick={() => setShowComments(!showComments)} style={{
          display: 'flex', alignItems: 'center', gap: 6, background: 'none',
          border: 'none', cursor: 'pointer', color: C.textMuted, fontSize: 14, padding: 0,
        }}>
          💬 {post.comments?.length || 0}
        </button>
      </div>

      {showComments && (
        <div style={{ marginTop: 14 }}>
          {(post.comments || []).map(c => (
            <div key={c._id} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
              <Avatar user={c.user} size={30} />
              <div style={{ background: C.surface2, borderRadius: 10, padding: '8px 12px', flex: 1, position: 'relative' }}>
                <span style={{ color: C.accent, fontSize: 13, fontWeight: 600 }}>{c.user?.name} </span>
                <span style={{ color: C.text, fontSize: 14 }}>{c.text}</span>
                <div style={{ color: C.textMuted, fontSize: 11, marginTop: 2 }}>{timeAgo(c.createdAt)}</div>
                {c.user?._id === user._id && (
                  <button onClick={() => handleDeleteComment(c._id)} style={{
                    position: 'absolute', top: 8, right: 8, background: 'none',
                    border: 'none', color: C.textMuted, cursor: 'pointer', fontSize: 13,
                  }}>✕</button>
                )}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <Avatar user={user} size={30} />
            <Input
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleComment()}
              placeholder="Add a comment… (Enter to post)"
              style={{ borderRadius: 20 }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

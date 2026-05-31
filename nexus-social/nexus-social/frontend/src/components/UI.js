import { useState } from 'react';

const C = {
  primary: '#1a1a2e', accent: '#e94560', bg: '#0f0f1a',
  surface: '#16213e', surface2: '#1a1a35', border: '#2a2a4a',
  text: '#e8e8f0', textMuted: '#8888aa', like: '#ff4466',
};

export const AVATAR_COLORS = ['#e94560','#7c3aed','#0ea5e9','#10b981','#f59e0b','#ec4899'];

export function timeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export function Avatar({ user, size = 40 }) {
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: user?.avatarColor || C.accent,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: size * 0.35, color: '#fff',
      flexShrink: 0, letterSpacing: 0.5, overflow: 'hidden',
    }}>
      {user?.avatar ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
      <div style={{
        width: 32, height: 32, border: `3px solid ${C.border}`,
        borderTop: `3px solid ${C.accent}`, borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function Button({ children, onClick, variant = 'primary', disabled, style = {}, size = 'md' }) {
  const padding = size === 'sm' ? '6px 14px' : size === 'lg' ? '13px 28px' : '9px 20px';
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 14;
  const base = {
    border: 'none', borderRadius: 10, fontWeight: 700, cursor: disabled ? 'default' : 'pointer',
    transition: 'all 0.15s', padding, fontSize, fontFamily: 'inherit',
  };
  const variants = {
    primary: { background: disabled ? C.border : C.accent, color: '#fff' },
    outline: { background: 'transparent', color: C.textMuted, border: `1px solid ${C.border}` },
    ghost: { background: 'transparent', color: C.textMuted },
    danger: { background: '#7f1d1d', color: '#fca5a5' },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

export function Input({ placeholder, value, onChange, type = 'text', style = {}, onKeyDown }) {
  return (
    <input
      type={type} value={value} onChange={onChange} placeholder={placeholder} onKeyDown={onKeyDown}
      style={{
        background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10,
        padding: '11px 14px', color: C.text, fontSize: 15, outline: 'none',
        fontFamily: 'inherit', width: '100%', boxSizing: 'border-box', ...style,
      }}
    />
  );
}

export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 16, padding: '20px', marginBottom: 16, ...style,
    }}>
      {children}
    </div>
  );
}

export const colors = C;

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { colors as C } from '../components/UI';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', name: '', email: '', password: '', bio: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    setError(''); setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
    setLoading(false);
  };

  const inp = {
    width: '100%', background: C.surface2, border: `1px solid ${C.border}`,
    borderRadius: 10, padding: '12px 14px', color: C.text, fontSize: 15,
    outline: 'none', marginBottom: 12, boxSizing: 'border-box', fontFamily: 'inherit',
  };

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        background: C.surface, border: `1px solid ${C.border}`,
        borderRadius: 20, padding: '40px 36px', width: 400, maxWidth: '90vw',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>✦</div>
          <div style={{ color: C.accent, fontWeight: 900, fontSize: 30, letterSpacing: -0.5 }}>Nexus</div>
          <div style={{ color: C.textMuted, fontSize: 14, marginTop: 4 }}>Connect. Share. Inspire.</div>
        </div>

        <div style={{ display: 'flex', marginBottom: 24, background: C.surface2, borderRadius: 10, padding: 3 }}>
          {['login', 'register'].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              flex: 1, padding: 9, border: 'none', borderRadius: 8,
              background: mode === m ? C.accent : 'transparent',
              color: mode === m ? '#fff' : C.textMuted,
              fontWeight: 600, fontSize: 14, cursor: 'pointer', transition: 'all 0.15s',
            }}>{m === 'login' ? 'Sign In' : 'Sign Up'}</button>
          ))}
        </div>

        {mode === 'register' && (
          <input value={form.name} onChange={e => update('name', e.target.value)} placeholder="Full Name *" style={inp} />
        )}
        {mode === 'register' && (
          <input value={form.username} onChange={e => update('username', e.target.value)} placeholder="Username *" style={inp} />
        )}
        <input value={form.email} onChange={e => update('email', e.target.value)} placeholder="Email *" type="email" style={inp} />
        {mode === 'register' && (
          <input value={form.bio} onChange={e => update('bio', e.target.value)} placeholder="Bio (optional)" style={inp} />
        )}
        <input
          value={form.password} onChange={e => update('password', e.target.value)}
          placeholder="Password *" type="password" style={inp}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
        />

        {error && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 12 }}>{error}</div>}

        <button onClick={handleSubmit} disabled={loading} style={{
          width: '100%', background: loading ? C.border : C.accent, color: '#fff',
          border: 'none', borderRadius: 10, padding: 13, fontWeight: 700, fontSize: 16,
          cursor: loading ? 'default' : 'pointer', transition: 'background 0.2s',
        }}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </div>
    </div>
  );
}

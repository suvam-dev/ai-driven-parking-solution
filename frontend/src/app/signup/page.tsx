'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, Eye, EyeOff, Loader2, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { registerUser, loginUser, setToken, setUsername, isAuthenticated } from '@/lib/auth';
import Navigation from '@/components/Navigation';

function StrengthRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <CheckCircle2 style={{ width: 13, height: 13, color: ok ? '#34d399' : '#334155', transition: 'color 0.2s' }} />
      <span style={{ fontSize: 12, color: ok ? '#94a3b8' : '#334155' }}>{label}</span>
    </div>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsernameState] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [showCf, setShowCf]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string; confirm?: string }>({});

  useEffect(() => { if (isAuthenticated()) router.replace('/'); }, [router]);

  function validate() {
    const e: typeof fieldErrors = {};
    if (!username.trim())                             e.username = 'Username is required';
    else if (username.trim().length < 3)              e.username = 'Min. 3 characters';
    else if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) e.username = 'Letters, numbers and _ only';
    if (!password)                                    e.password = 'Password is required';
    else if (password.length < 6)                     e.password = 'Min. 6 characters';
    if (!confirm)                                     e.confirm  = 'Please confirm your password';
    else if (password !== confirm)                    e.confirm  = "Passwords don't match";
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault(); setError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await registerUser(username.trim(), password);
      const token = await loginUser(username.trim(), password);
      setToken(token); setUsername(username.trim());
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  }

  const inputBase: React.CSSProperties = {
    width: '100%', padding: '12px 16px', borderRadius: 12,
    background: 'rgba(255,255,255,0.05)', color: '#f1f5f9',
    fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
  };
  const pwChecks = [
    { ok: password.length >= 6, label: 'At least 6 characters' },
    { ok: /\d/.test(password),  label: 'Contains a number' },
    { ok: /[a-zA-Z]/.test(password), label: 'Contains a letter' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#020817', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', position: 'relative', overflow: 'hidden', fontFamily: 'ui-sans-serif,system-ui,sans-serif' }}>
      <Navigation activeView="" setActiveView={(v) => router.push('/')} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}} input::placeholder{color:#475569}`}</style>

      {/* BG orbs */}
      <div style={{ position: 'absolute', top: '-5%', right: '-10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(16,185,129,0.25) 0%,transparent 70%)', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-5%', left: '-10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(59,130,246,0.2) 0%,transparent 70%)', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ width: '100%', maxWidth: 440, position: 'relative', marginTop: 100 }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 28, padding: 40, backdropFilter: 'blur(20px)', boxShadow: '0 32px 80px rgba(0,0,0,0.6)', position: 'relative' }}>
          <div style={{ position: 'absolute', top: 0, left: '15%', right: '15%', height: 1, background: 'linear-gradient(90deg,transparent,rgba(16,185,129,0.35),transparent)' }} />

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 20 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg,#10b981,#14b8a6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(16,185,129,0.45)' }}>
                <MapPin style={{ width: 24, height: 24, color: '#fff' }} />
              </div>
              <span style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9' }}>
                Urban<span style={{ background: 'linear-gradient(90deg,#60a5fa,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Flow</span>
              </span>
            </Link>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>Create your account</h1>
            <p style={{ fontSize: 14, color: '#64748b' }}>Start analysing parking data in minutes</p>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 12, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: '#fb7185', fontSize: 13, marginBottom: 20 }}>
                <AlertCircle style={{ width: 16, height: 16, flexShrink: 0 }} /> {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* username */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 8 }}>Username</label>
              <input type="text" autoComplete="username" value={username} placeholder="your_username"
                onChange={e => { setUsernameState(e.target.value); setFieldErrors(p => ({ ...p, username: undefined })); }}
                style={{ ...inputBase, border: `1px solid ${fieldErrors.username ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.1)'}` }}
                onFocus={e => (e.currentTarget.style.borderColor = '#10b981')}
                onBlur={e => (e.currentTarget.style.borderColor = fieldErrors.username ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.1)')} />
              {fieldErrors.username && <p style={{ marginTop: 6, fontSize: 12, color: '#fb7185' }}>{fieldErrors.username}</p>}
            </div>

            {/* password */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 8 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} autoComplete="new-password" value={password} placeholder="Min. 6 characters"
                  onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: undefined })); }}
                  style={{ ...inputBase, paddingRight: 46, border: `1px solid ${fieldErrors.password ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.1)'}` }}
                  onFocus={e => (e.currentTarget.style.borderColor = '#10b981')}
                  onBlur={e => (e.currentTarget.style.borderColor = fieldErrors.password ? 'rgba(244,63,94,0.5)' : 'rgba(255,255,255,0.1)')} />
                <button type="button" onClick={() => setShowPw(p => !p)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569', display: 'flex', padding: 0 }}>
                  {showPw ? <EyeOff style={{ width: 16, height: 16 }} /> : <Eye style={{ width: 16, height: 16 }} />}
                </button>
              </div>
              {fieldErrors.password && <p style={{ marginTop: 6, fontSize: 12, color: '#fb7185' }}>{fieldErrors.password}</p>}
              {password && <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>{pwChecks.map(c => <StrengthRow key={c.label} ok={c.ok} label={c.label} />)}</div>}
            </div>

            {/* confirm */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 8 }}>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showCf ? 'text' : 'password'} autoComplete="new-password" value={confirm} placeholder="Repeat your password"
                  onChange={e => { setConfirm(e.target.value); setFieldErrors(p => ({ ...p, confirm: undefined })); }}
                  style={{ ...inputBase, paddingRight: 46, border: `1px solid ${fieldErrors.confirm ? 'rgba(244,63,94,0.5)' : confirm && confirm === password ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.1)'}` }}
                  onFocus={e => (e.currentTarget.style.borderColor = '#10b981')}
                  onBlur={e => (e.currentTarget.style.borderColor = fieldErrors.confirm ? 'rgba(244,63,94,0.5)' : confirm && confirm === password ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.1)')} />
                <button type="button" onClick={() => setShowCf(p => !p)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569', display: 'flex', padding: 0 }}>
                  {showCf ? <EyeOff style={{ width: 16, height: 16 }} /> : <Eye style={{ width: 16, height: 16 }} />}
                </button>
              </div>
              {fieldErrors.confirm && <p style={{ marginTop: 6, fontSize: 12, color: '#fb7185' }}>{fieldErrors.confirm}</p>}
              {confirm && confirm === password && !fieldErrors.confirm && (
                <p style={{ marginTop: 6, fontSize: 12, color: '#34d399', display: 'flex', alignItems: 'center', gap: 5 }}><CheckCircle2 style={{ width: 13, height: 13 }} /> Passwords match</p>
              )}
            </div>

            {/* submit */}
            <button type="submit" disabled={loading}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '13px', borderRadius: 12, background: 'linear-gradient(135deg,#059669,#0d9488)', color: '#fff', fontSize: 15, fontWeight: 700, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'all 0.2s', boxShadow: '0 0 24px rgba(16,185,129,0.35)' }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 0 40px rgba(16,185,129,0.55)'; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 0 24px rgba(16,185,129,0.35)'; }}>
              {loading ? <><Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} /> Creating account…</> : <>Create Account <ArrowRight style={{ width: 18, height: 18 }} /></>}
            </button>
          </form>

          {/* divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '24px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ fontSize: 12, color: '#334155' }}>Already have an account?</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
          </div>

          <Link href="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', fontSize: 14, fontWeight: 600, textDecoration: 'none', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.22)'; e.currentTarget.style.color = '#f1f5f9'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.background = 'transparent'; }}>
            Sign in instead <ArrowRight style={{ width: 15, height: 15 }} />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

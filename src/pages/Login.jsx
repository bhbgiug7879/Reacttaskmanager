import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCheck, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function Login() {
  const login    = useAuthStore(s => s.login);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const res = login(form.email, form.password);
    setLoading(false);
    if (res.success) { toast.success('Welcome back!'); navigate('/dashboard'); }
    else { toast.error(res.error); }
  };

  return (
    <div className="auth-bg">
      <div className="auth-glow auth-glow-1" />
      <div className="auth-glow auth-glow-2" />
      <motion.div className="auth-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }}>
        <div className="auth-logo">
          <div className="auth-logo-icon"><CheckCheck size={24} color="#fff" /></div>
          <div className="auth-logo-text">Task<span>Flow</span></div>
        </div>
        <h1 className="auth-title">Sign in</h1>
        <p className="auth-subtitle">Welcome back! Enter your details to continue.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input className="form-input" type={showPw ? 'text' : 'password'} placeholder="Your password" value={form.password} onChange={e => set('password', e.target.value)} required style={{ paddingRight: 42 }} />
              <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button className="btn btn-primary" type="submit" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
          <div className="auth-divider"><span>or</span></div>
          <button type="button" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setForm({ email: 'demo@taskflow.app', password: 'demo1234' })}>
            Use Demo Account
          </button>
        </form>
        <p className="auth-switch" style={{ marginTop: 20 }}>Don't have an account? <Link to="/register">Create one</Link></p>
      </motion.div>
    </div>
  );
}

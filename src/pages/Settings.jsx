import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Palette, Bell, Save } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const ACCENT_COLORS = [
  { label: 'Indigo', value: '#6c63ff' },
  { label: 'Blue',   value: '#3b82f6' },
  { label: 'Green',  value: '#22c55e' },
  { label: 'Rose',   value: '#f43f5e' },
  { label: 'Amber',  value: '#f59e0b' },
  { label: 'Cyan',   value: '#06b6d4' },
];

const fadeUp = (i) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07 } });

export default function Settings() {
  const user          = useAuthStore(s => s.user);
  const updateProfile = useAuthStore(s => s.updateProfile);

  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [pw, setPw]           = useState({ current: '', next: '', confirm: '' });
  const [accent, setAccent]   = useState('#6c63ff');

  const saveProfile = (e) => {
    e.preventDefault();
    if (!profile.name.trim()) { toast.error('Name is required'); return; }
    updateProfile({ name: profile.name, avatar: profile.name.slice(0, 2).toUpperCase() });
    toast.success('Profile updated!');
  };

  const changePassword = (e) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) { toast.error('Passwords do not match'); return; }
    if (pw.next.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    updateProfile({ password: pw.next });
    setPw({ current: '', next: '', confirm: '' });
    toast.success('Password changed!');
  };

  const applyAccent = (color) => {
    setAccent(color);
    document.documentElement.style.setProperty('--accent', color);
    toast.success('Theme color applied!');
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-h1">Settings</h1><p className="page-sub">Manage your account and preferences</p></div>
      </div>

      <div className="settings-grid">
        {/* Profile */}
        <motion.form {...fadeUp(0)} className="card" onSubmit={saveProfile}>
          <div className="flex items-center gap-3 mb-6">
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={20} color="var(--accent)" /></div>
            <div><div className="font-bold">Profile</div><div className="text-xs text-muted">Your public information</div></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>
              {profile.name.slice(0, 2).toUpperCase() || '??'}
            </div>
            <div><div className="font-semibold">{profile.name || 'Your Name'}</div><div className="text-xs text-muted">{profile.email}</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={profile.email} disabled style={{ opacity: 0.6 }} /><span className="text-xs text-muted mt-1">Email cannot be changed</span></div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}><Save size={14} /> Save Profile</button>
          </div>
        </motion.form>

        {/* Password */}
        <motion.form {...fadeUp(1)} className="card" onSubmit={changePassword}>
          <div className="flex items-center gap-3 mb-6">
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Lock size={20} color="#ef4444" /></div>
            <div><div className="font-bold">Security</div><div className="text-xs text-muted">Change your password</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group"><label className="form-label">Current Password</label><input className="form-input" type="password" value={pw.current} onChange={e => setPw(p => ({ ...p, current: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">New Password</label><input className="form-input" type="password" value={pw.next} onChange={e => setPw(p => ({ ...p, next: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Confirm New Password</label><input className="form-input" type="password" value={pw.confirm} onChange={e => setPw(p => ({ ...p, confirm: e.target.value }))} /></div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}><Save size={14} /> Change Password</button>
          </div>
        </motion.form>

        {/* Theme */}
        <motion.div {...fadeUp(2)} className="card">
          <div className="flex items-center gap-3 mb-6">
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'rgba(108,99,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Palette size={20} color="var(--accent)" /></div>
            <div><div className="font-bold">Appearance</div><div className="text-xs text-muted">Customize your theme</div></div>
          </div>
          <div className="form-label mb-4">Accent Color</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {ACCENT_COLORS.map(c => (
              <button key={c.value} type="button" onClick={() => applyAccent(c.value)} title={c.label}
                style={{ width: 36, height: 36, borderRadius: '50%', background: c.value, border: accent === c.value ? '3px solid #fff' : '3px solid transparent', cursor: 'pointer', boxShadow: accent === c.value ? `0 0 0 3px ${c.value}` : 'none', transition: 'all 0.2s' }} />
            ))}
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div {...fadeUp(3)} className="card">
          <div className="flex items-center gap-3 mb-6">
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'rgba(245,158,11,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bell size={20} color="#f59e0b" /></div>
            <div><div className="font-bold">Notifications</div><div className="text-xs text-muted">How you'd like to be notified</div></div>
          </div>
          {[
            { label: 'Task due reminders', def: true },
            { label: 'Overdue task alerts', def: true },
            { label: 'Weekly summary email', def: false },
            { label: 'New task assignments', def: true },
          ].map(({ label, def }) => {
            const [on, setOn] = React.useState(def);
            return (
              <div key={label} className="flex items-center justify-between mb-4">
                <span className="text-sm">{label}</span>
                <button type="button" onClick={() => { setOn(v => !v); toast.success('Preference saved'); }}
                  style={{ width: 42, height: 24, borderRadius: 12, background: on ? 'var(--accent)' : 'var(--border)', position: 'relative', border: 'none', cursor: 'pointer', transition: 'background 0.2s' }}>
                  <span style={{ position: 'absolute', top: 2, left: on ? 20 : 2, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
                </button>
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

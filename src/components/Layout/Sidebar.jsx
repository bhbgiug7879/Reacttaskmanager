import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, Columns, Settings, CheckCheck, LogOut, ChevronDown
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useTaskStore } from '../../store/taskStore';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tasks',     icon: CheckSquare,     label: 'All Tasks' },
  { to: '/board',     icon: Columns,         label: 'Kanban Board' },
  { to: '/settings',  icon: Settings,        label: 'Settings' },
];

export default function Sidebar() {
  const user             = useAuthStore(s => s.user);
  const logout           = useAuthStore(s => s.logout);
  const projects         = useTaskStore(s => s.projects);
  const tasks            = useTaskStore(s => s.tasks);
  const activeProjectId  = useTaskStore(s => s.activeProjectId);
  const setActiveProject = useTaskStore(s => s.setActiveProject);
  const navigate         = useNavigate();
  const [showUser, setShowUser] = useState(false);

  const totalOpen = tasks.filter(t => t.status !== 'done').length;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon"><CheckCheck size={20} color="#fff" /></div>
        <div className="sidebar-logo-text">Task<span>Flow</span></div>
      </div>

      <p className="sidebar-section-title">Menu</p>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Icon size={18} className="sidebar-link-icon" />
            {label}
            {label === 'All Tasks' && totalOpen > 0 && (
              <span className="sidebar-link-badge">{totalOpen}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <p className="sidebar-section-title">Projects</p>
      <div className="sidebar-projects">
        <div
          className={`project-item${!activeProjectId ? ' active' : ''}`}
          onClick={() => setActiveProject(null)}
        >
          <span className="project-dot" style={{ background: 'var(--text-muted)' }} />
          All Projects
          <span className="project-count">{totalOpen}</span>
        </div>
        {projects.map(p => (
          <div
            key={p.id}
            className={`project-item${activeProjectId === p.id ? ' active' : ''}`}
            onClick={() => setActiveProject(p.id)}
          >
            <span className="project-dot" style={{ background: p.color }} />
            {p.name}
            <span className="project-count">
              {tasks.filter(t => t.projectId === p.id && t.status !== 'done').length}
            </span>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="user-card" onClick={() => setShowUser(s => !s)}>
          <div className="user-avatar">{user?.avatar || user?.name?.slice(0, 2).toUpperCase()}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="user-name truncate">{user?.name}</div>
            <div className="user-email truncate">{user?.email}</div>
          </div>
          <ChevronDown size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        </div>

        <AnimatePresence>
          {showUser && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                marginTop: 6,
                overflow: 'hidden',
              }}
            >
              <div
                className="dropdown-item danger"
                onClick={() => { logout(); navigate('/login'); }}
              >
                <LogOut size={15} /> Sign out
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  );
}

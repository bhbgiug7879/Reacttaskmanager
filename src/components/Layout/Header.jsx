import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Plus, Search } from 'lucide-react';
import TaskModal from '../Tasks/TaskModal';

const PAGE_META = {
  '/dashboard': { title: 'Dashboard',    sub: 'Welcome back!' },
  '/tasks':     { title: 'All Tasks',    sub: 'Manage and track your tasks' },
  '/board':     { title: 'Kanban Board', sub: 'Visual task management' },
  '/settings':  { title: 'Settings',     sub: 'Account & preferences' },
};

export default function Header() {
  const location    = useLocation();
  const meta        = PAGE_META[location.pathname] || { title: 'TaskFlow', sub: '' };
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch]       = useState('');

  return (
    <>
      <header className="header">
        <div className="header-left">
          <div>
            <div className="header-title">{meta.title}</div>
            <div className="header-subtitle">{meta.sub}</div>
          </div>
        </div>

        <div className="header-right">
          <div className="header-search">
            <Search size={14} color="var(--text-muted)" />
            <input
              placeholder="Search tasks…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="icon-btn" title="Notifications">
            <Bell size={18} />
            <span className="notif-dot" />
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
            <Plus size={15} /> New Task
          </button>
        </div>
      </header>

      {showModal && <TaskModal onClose={() => setShowModal(false)} />}
    </>
  );
}

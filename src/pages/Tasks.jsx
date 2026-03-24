import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, Filter, ArrowUpDown } from 'lucide-react';
import { useTaskStore } from '../store/taskStore';
import TaskModal from '../components/Tasks/TaskModal';
import toast from 'react-hot-toast';

const STATUS_LABEL   = { backlog: 'Backlog', todo: 'To Do', progress: 'In Progress', done: 'Done' };
const STATUS_BADGE   = { backlog: 'badge-backlog', todo: 'badge-todo', progress: 'badge-progress', done: 'badge-done' };
const PRIORITY_COLOR = { low: '#22c55e', medium: '#f59e0b', high: '#f97316', urgent: '#ef4444' };
const PRIORITY_BADGE = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high', urgent: 'badge-urgent' };
const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };
const FILTERS        = ['all', 'backlog', 'todo', 'progress', 'done'];

export default function Tasks() {
  const tasks            = useTaskStore(s => s.tasks);
  const projects         = useTaskStore(s => s.projects);
  const activeProjectId  = useTaskStore(s => s.activeProjectId);
  const toggleStatus     = useTaskStore(s => s.toggleStatus);
  const deleteTask       = useTaskStore(s => s.deleteTask);

  const [search,    setSearch]    = useState('');
  const [filter,    setFilter]    = useState('all');
  const [sortBy,    setSortBy]    = useState('createdAt');
  const [sortDir,   setSortDir]   = useState('desc');
  const [showModal, setShowModal] = useState(false);
  const [editTask,  setEditTask]  = useState(null);

  const getProject = (id) => projects.find(p => p.id === id);

  const cycleSort = (field) => {
    if (sortBy === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    let list = tasks;
    if (activeProjectId) list = list.filter(t => t.projectId === activeProjectId);
    if (filter !== 'all') list = list.filter(t => t.status === filter);
    if (search) list = list.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
    list = [...list].sort((a, b) => {
      let va, vb;
      if (sortBy === 'priority') { va = PRIORITY_ORDER[a.priority]; vb = PRIORITY_ORDER[b.priority]; }
      else if (sortBy === 'dueDate') { va = a.dueDate || 'zzz'; vb = b.dueDate || 'zzz'; }
      else { va = a.createdAt; vb = b.createdAt; }
      const cmp = va > vb ? 1 : va < vb ? -1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [tasks, activeProjectId, filter, search, sortBy, sortDir]);

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-h1">All Tasks</h1>
          <p className="page-sub">{filtered.length} task{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> New Task</button>
      </div>

      <div className="filters-bar">
        <div className="search-bar">
          <Search size={14} color="var(--text-muted)" />
          <input placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {FILTERS.map(f => (
          <button key={f} className={`filter-chip${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : STATUS_LABEL[f]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="empty-state">
          <div className="empty-state-icon"><Filter size={28} color="var(--text-muted)" /></div>
          <h3>No tasks found</h3>
          <p>Try changing your filters or create a new task.</p>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="task-table-wrap">
          <table className="task-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}>#</th>
                <th onClick={() => cycleSort('title')}>Task <ArrowUpDown size={11} style={{ display: 'inline' }} /></th>
                <th>Status</th>
                <th onClick={() => cycleSort('priority')}>Priority <ArrowUpDown size={11} style={{ display: 'inline' }} /></th>
                <th>Project</th>
                <th onClick={() => cycleSort('dueDate')}>Due Date <ArrowUpDown size={11} style={{ display: 'inline' }} /></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => {
                const proj    = getProject(t.projectId);
                const overdue = t.dueDate && t.dueDate < today && t.status !== 'done';
                return (
                  <motion.tr key={t.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.025 }}>
                    <td><input type="checkbox" className="task-checkbox" checked={t.status === 'done'} onChange={() => toggleStatus(t.id)} /></td>
                    <td>
                      <span className={`task-title-cell${t.status === 'done' ? ' done-task' : ''}`}>
                        <span style={{ width: 3, height: 16, borderRadius: 2, background: PRIORITY_COLOR[t.priority], flexShrink: 0 }} />
                        {t.title}
                      </span>
                    </td>
                    <td><span className={`badge ${STATUS_BADGE[t.status]}`}>{STATUS_LABEL[t.status]}</span></td>
                    <td><span className={`badge ${PRIORITY_BADGE[t.priority]}`}>{t.priority}</span></td>
                    <td>
                      {proj
                        ? <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: proj.color }} />{proj.name}</span>
                        : <span className="text-muted text-xs">—</span>}
                    </td>
                    <td>
                      {t.dueDate
                        ? <span style={{ fontSize: '0.8rem', color: overdue ? 'var(--danger)' : 'var(--text-secondary)' }}>{overdue && '⚠ '}{t.dueDate}</span>
                        : <span className="text-muted text-xs">—</span>}
                    </td>
                    <td>
                      <div className="task-actions">
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setEditTask(t)}><Pencil size={14} /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { deleteTask(t.id); toast.success('Task deleted'); }} style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </motion.div>
      )}

      {showModal && <TaskModal onClose={() => setShowModal(false)} />}
      {editTask  && <TaskModal task={editTask} onClose={() => setEditTask(null)} />}
    </div>
  );
}

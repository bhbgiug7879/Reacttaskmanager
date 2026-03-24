import React, { useState } from 'react';
import { X, Calendar, Folder } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '../../store/taskStore';
import toast from 'react-hot-toast';

export default function TaskModal({ onClose, task: existing = null }) {
  const addTask    = useTaskStore(s => s.addTask);
  const updateTask = useTaskStore(s => s.updateTask);
  const deleteTask = useTaskStore(s => s.deleteTask);
  const projects   = useTaskStore(s => s.projects);

  const [form, setForm] = useState({
    title:       existing?.title       || '',
    description: existing?.description || '',
    status:      existing?.status      || 'todo',
    priority:    existing?.priority    || 'medium',
    dueDate:     existing?.dueDate     || '',
    projectId:   existing?.projectId   || '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Task title is required'); return; }
    if (existing) {
      updateTask(existing.id, form);
      toast.success('Task updated!');
    } else {
      addTask(form);
      toast.success('Task created!');
    }
    onClose();
  };

  const handleDelete = () => {
    deleteTask(existing.id);
    toast.success('Task deleted');
    onClose();
  };

  const priorityColor = { low: '#22c55e', medium: '#f59e0b', high: '#f97316', urgent: '#ef4444' };

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          className="modal"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          <form onSubmit={handleSubmit}>
            <div className="modal-header">
              <h2 className="modal-title">{existing ? 'Edit Task' : 'Create New Task'}</h2>
              <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input
                  className="form-input"
                  placeholder="What needs to be done?"
                  value={form.title}
                  onChange={e => set('title', e.target.value)}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  placeholder="Add more details…"
                  value={form.description}
                  onChange={e => set('description', e.target.value)}
                />
              </div>

              <div className="flex gap-3">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Status</label>
                  <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                    <option value="backlog">Backlog</option>
                    <option value="todo">To Do</option>
                    <option value="progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Priority</label>
                  <select className="form-select" value={form.priority} onChange={e => set('priority', e.target.value)}>
                    {['low','medium','high','urgent'].map(p => (
                      <option key={p} value={p} style={{ color: priorityColor[p] }}>
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">
                    <span className="flex items-center gap-2"><Calendar size={12} /> Due Date</span>
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.dueDate}
                    onChange={e => set('dueDate', e.target.value)}
                    style={{ colorScheme: 'dark' }}
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">
                    <span className="flex items-center gap-2"><Folder size={12} /> Project</span>
                  </label>
                  <select className="form-select" value={form.projectId} onChange={e => set('projectId', e.target.value)}>
                    <option value="">None</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              {existing && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleDelete}
                  style={{ marginRight: 'auto' }}
                >
                  Delete
                </button>
              )}
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm">
                {existing ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

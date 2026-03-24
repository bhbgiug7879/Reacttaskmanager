import React from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, Clock, TrendingUp, AlertCircle, Calendar } from 'lucide-react';
import { useTaskStore } from '../store/taskStore';
import { useAuthStore } from '../store/authStore';
import TaskModal from '../components/Tasks/TaskModal';

const PRIORITY_COLOR = { low: '#22c55e', medium: '#f59e0b', high: '#f97316', urgent: '#ef4444' };
const STATUS_BADGE   = { backlog: 'badge-backlog', todo: 'badge-todo', progress: 'badge-progress', done: 'badge-done' };
const STATUS_LABEL   = { backlog: 'Backlog', todo: 'To Do', progress: 'In Progress', done: 'Done' };

function ProgressRing({ value, max, size = 120 }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const pct  = max ? (value / max) : 0;
  const dash = circ * pct;
  return (
    <svg width={size} height={size} className="progress-ring">
      <circle cx={size/2} cy={size/2} r={r} className="progress-ring-bg" />
      <circle cx={size/2} cy={size/2} r={r} className="progress-ring-fill"
        style={{ strokeDasharray: `${dash} ${circ}`, strokeDashoffset: 0 }} />
    </svg>
  );
}

const fadeUp = (i) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07, duration: 0.35 } });

export default function Dashboard() {
  const user     = useAuthStore(s => s.user);
  const tasks    = useTaskStore(s => s.tasks);
  const projects = useTaskStore(s => s.projects);
  const getStats = useTaskStore(s => s.getStats);
  const stats    = getStats();
  const [editTask, setEditTask] = React.useState(null);

  const today      = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.dueDate === today);
  const recent     = [...tasks].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const getProject = (id) => projects.find(p => p.id === id);

  const statCards = [
    { label: 'Total Tasks',  value: stats.total,    icon: CheckSquare, color: 'var(--accent)',  bg: 'var(--accent-soft)' },
    { label: 'In Progress',  value: stats.progress, icon: TrendingUp,  color: '#f59e0b',        bg: 'rgba(245,158,11,0.15)' },
    { label: 'Completed',    value: stats.done,     icon: Clock,       color: '#22c55e',        bg: 'rgba(34,197,94,0.15)' },
    { label: 'Overdue',      value: stats.overdue,  icon: AlertCircle, color: '#ef4444',        bg: 'rgba(239,68,68,0.15)' },
  ];

  return (
    <div>
      <motion.div {...fadeUp(0)} className="mb-6">
        <h1 className="page-h1">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="page-sub">Here's what's happening with your tasks today.</p>
      </motion.div>

      <motion.div {...fadeUp(1)} className="stat-grid">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div className="stat-card" key={label}>
            <div className="stat-card-icon" style={{ background: bg }}><Icon size={20} color={color} /></div>
            <div>
              <div className="stat-card-value" style={{ color }}>{value}</div>
              <div className="stat-card-label">{label}</div>
            </div>
          </div>
        ))}
      </motion.div>

      <div className="dashboard-grid">
        <motion.div {...fadeUp(2)}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold" style={{ fontSize: '1rem' }}>Recent Tasks</h2>
            <a href="/tasks" style={{ color: 'var(--accent)', fontSize: '0.875rem' }}>View all →</a>
          </div>
          <div className="recent-tasks-list">
            {recent.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon"><CheckSquare size={28} color="var(--text-muted)" /></div>
                <h3>No tasks yet</h3>
                <p>Create your first task from the "New Task" button.</p>
              </div>
            )}
            {recent.map(t => {
              const proj = getProject(t.projectId);
              return (
                <div key={t.id} className="recent-task-item" onClick={() => setEditTask(t)}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', flexShrink: 0, background: PRIORITY_COLOR[t.priority] }} />
                  <span className="recent-task-title truncate" style={t.status === 'done' ? { opacity: 0.45, textDecoration: 'line-through' } : {}}>{t.title}</span>
                  {proj && <span style={{ fontSize: '0.72rem', color: proj.color, background: proj.color + '22', borderRadius: 4, padding: '2px 7px', marginLeft: 'auto', flexShrink: 0 }}>{proj.name}</span>}
                  <span className={`badge ${STATUS_BADGE[t.status]}`} style={{ marginLeft: 8 }}>{STATUS_LABEL[t.status]}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <motion.div {...fadeUp(3)} className="card">
            <h3 className="font-bold mb-4" style={{ fontSize: '0.95rem' }}>Completion Rate</h3>
            <div className="progress-ring-wrap">
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <ProgressRing value={stats.done} max={stats.total || 1} />
                <div style={{ position: 'absolute', textAlign: 'center' }}>
                  <div className="progress-label">{stats.total ? Math.round((stats.done / stats.total) * 100) : 0}%</div>
                </div>
              </div>
              <p className="progress-sublabel mt-2">{stats.done} of {stats.total} tasks done</p>
            </div>
          </motion.div>

          <motion.div {...fadeUp(4)} className="card">
            <div className="flex items-center gap-2 mb-4">
              <Calendar size={16} color="var(--accent)" />
              <h3 className="font-bold" style={{ fontSize: '0.95rem' }}>Due Today</h3>
              <span className="sidebar-link-badge" style={{ marginLeft: 'auto' }}>{todayTasks.length}</span>
            </div>
            {todayTasks.length === 0
              ? <p className="text-sm text-muted">Nothing due today 🎉</p>
              : todayTasks.map(t => (
                <div key={t.id} className="flex items-center gap-2" style={{ fontSize: '0.85rem', marginBottom: 8 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: PRIORITY_COLOR[t.priority], flexShrink: 0 }} />
                  <span className="truncate">{t.title}</span>
                </div>
              ))
            }
          </motion.div>
        </div>
      </div>

      {editTask && <TaskModal task={editTask} onClose={() => setEditTask(null)} />}
    </div>
  );
}

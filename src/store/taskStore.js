import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const PROJECTS = [
  { id: 'p1', name: 'Design System', color: '#6c63ff' },
  { id: 'p2', name: 'Backend API',   color: '#22c55e' },
  { id: 'p3', name: 'Marketing',     color: '#f59e0b' },
  { id: 'p4', name: 'Mobile App',    color: '#3b82f6' },
];

const today = new Date();
const addDays = (d, n) => {
  const r = new Date(d); r.setDate(r.getDate() + n);
  return r.toISOString().split('T')[0];
};

const SAMPLE_TASKS = [
  { id: 't1', title: 'Design the onboarding flow', description: 'Create wireframes and hi-fi mockups for the new user onboarding experience.', status: 'done',       priority: 'high',   projectId: 'p1', dueDate: addDays(today, -2), createdAt: new Date().toISOString() },
  { id: 't2', title: 'Set up CI/CD pipeline',       description: 'Configure GitHub Actions for automated testing and deployment.',                 status: 'progress', priority: 'urgent', projectId: 'p2', dueDate: addDays(today,  1), createdAt: new Date().toISOString() },
  { id: 't3', title: 'Write API documentation',     description: 'Document all REST endpoints using OpenAPI / Swagger.',                          status: 'todo',     priority: 'medium', projectId: 'p2', dueDate: addDays(today,  5), createdAt: new Date().toISOString() },
  { id: 't4', title: 'Social media campaign',       description: 'Plan Q2 social media posts and engagement strategy.',                           status: 'todo',     priority: 'low',    projectId: 'p3', dueDate: addDays(today,  7), createdAt: new Date().toISOString() },
  { id: 't5', title: 'Push notifications',          description: 'Integrate Firebase Cloud Messaging for mobile push notifications.',              status: 'backlog',  priority: 'high',   projectId: 'p4', dueDate: addDays(today, 14), createdAt: new Date().toISOString() },
  { id: 't6', title: 'Fix login screen bug',        description: 'Keyboard dismiss causes layout shift on iOS.',                                  status: 'progress', priority: 'urgent', projectId: 'p4', dueDate: addDays(today,  0), createdAt: new Date().toISOString() },
  { id: 't7', title: 'Color token audit',           description: 'Audit all color tokens and ensure WCAG AA contrast compliance.',                status: 'backlog',  priority: 'medium', projectId: 'p1', dueDate: addDays(today, 10), createdAt: new Date().toISOString() },
  { id: 't8', title: 'Launch email blast',          description: 'Send product update email to subscriber list.',                                 status: 'done',     priority: 'medium', projectId: 'p3', dueDate: addDays(today, -5), createdAt: new Date().toISOString() },
];

export const useTaskStore = create(
  persist(
    (set, get) => ({
      tasks: SAMPLE_TASKS,
      projects: PROJECTS,
      activeProjectId: null,

      setActiveProject: (id) => set({ activeProjectId: id }),

      addTask: (task) => {
        const newTask = {
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          status: 'todo',
          priority: 'medium',
          projectId: null,
          dueDate: null,
          description: '',
          ...task,
        };
        set(s => ({ tasks: [newTask, ...s.tasks] }));
        return newTask;
      },

      updateTask: (id, updates) => {
        set(s => ({
          tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t),
        }));
      },

      deleteTask: (id) => {
        set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }));
      },

      toggleStatus: (id) => {
        set(s => ({
          tasks: s.tasks.map(t => {
            if (t.id !== id) return t;
            return { ...t, status: t.status === 'done' ? 'todo' : 'done' };
          }),
        }));
      },

      moveTask: (taskId, newStatus) => {
        set(s => ({
          tasks: s.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t),
        }));
      },

      addProject: (name, color) => {
        const p = { id: crypto.randomUUID(), name, color };
        set(s => ({ projects: [...s.projects, p] }));
        return p;
      },

      getStats: () => {
        const { tasks } = get();
        const total     = tasks.length;
        const done      = tasks.filter(t => t.status === 'done').length;
        const progress  = tasks.filter(t => t.status === 'progress').length;
        const today     = new Date().toISOString().split('T')[0];
        const overdue   = tasks.filter(t => t.dueDate && t.dueDate < today && t.status !== 'done').length;
        return { total, done, progress, overdue, todo: tasks.filter(t => t.status === 'todo').length };
      },
    }),
    {
      name: 'taskflow-tasks',
      partialize: (state) => ({ tasks: state.tasks, projects: state.projects }),
    }
  )
);

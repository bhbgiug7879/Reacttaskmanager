import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Calendar } from 'lucide-react';
import { DndContext, PointerSensor, useSensor, useSensors, DragOverlay, closestCorners } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTaskStore } from '../store/taskStore';
import TaskModal from '../components/Tasks/TaskModal';

const COLUMNS = [
  { id: 'backlog',  label: 'Backlog',     color: '#8b8fa8' },
  { id: 'todo',     label: 'To Do',       color: '#3b82f6' },
  { id: 'progress', label: 'In Progress', color: '#f59e0b' },
  { id: 'done',     label: 'Done',        color: '#22c55e' },
];
const PRIORITY_COLOR = { low: '#22c55e', medium: '#f59e0b', high: '#f97316', urgent: '#ef4444' };

function KanbanCard({ task, projects, onClick }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const proj   = projects.find(p => p.id === task.projectId);
  const today  = new Date().toISOString().split('T')[0];
  const overdue = task.dueDate && task.dueDate < today && task.status !== 'done';
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
      className="kanban-card"
      onClick={() => onClick(task)}
      {...attributes} {...listeners}
    >
      <div className="priority-bar" style={{ background: PRIORITY_COLOR[task.priority] }} />
      <div className="flex gap-2 mb-2" style={{ paddingLeft: 8 }}>
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        {proj && <span style={{ fontSize: '0.68rem', color: proj.color, background: proj.color + '22', borderRadius: 4, padding: '2px 6px', fontWeight: 600 }}>{proj.name}</span>}
      </div>
      <div className="kanban-card-title">{task.title}</div>
      {task.dueDate && (
        <div className="kanban-card-due" style={{ color: overdue ? 'var(--danger)' : undefined }}>
          <Calendar size={11} /> {task.dueDate}
        </div>
      )}
    </div>
  );
}

export default function Board() {
  const tasks    = useTaskStore(s => s.tasks);
  const projects = useTaskStore(s => s.projects);
  const moveTask = useTaskStore(s => s.moveTask);
  const activeProjectId = useTaskStore(s => s.activeProjectId);

  const [activeId,      setActiveId]      = useState(null);
  const [editTask,      setEditTask]      = useState(null);
  const [showModal,     setShowModal]     = useState(false);
  const [defaultStatus, setDefaultStatus] = useState('todo');

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const getColumnTasks = (colId) => {
    let list = tasks.filter(t => t.status === colId);
    if (activeProjectId) list = list.filter(t => t.projectId === activeProjectId);
    return list;
  };

  const activeTask = tasks.find(t => t.id === activeId);

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null);
    if (!over) return;
    const targetColumn = COLUMNS.find(c => c.id === over.id);
    if (targetColumn) { moveTask(active.id, targetColumn.id); return; }
    const overTask = tasks.find(t => t.id === over.id);
    if (overTask) moveTask(active.id, overTask.status);
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={({ active }) => setActiveId(active.id)} onDragEnd={handleDragEnd}>
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-h1">Kanban Board</h1>
            <p className="page-sub">Drag & drop to move tasks between columns</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setDefaultStatus('todo'); setShowModal(true); }}><Plus size={16} /> New Task</button>
        </div>

        <div className="board-container">
          {COLUMNS.map(col => {
            const colTasks = getColumnTasks(col.id);
            return (
              <motion.div key={col.id} className="kanban-column" style={{ borderTop: `3px solid ${col.color}` }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                <div className="kanban-column-header">
                  <div className="kanban-column-title">
                    <span className="kanban-column-dot" style={{ background: col.color }} />{col.label}
                  </div>
                  <span className="kanban-column-count">{colTasks.length}</span>
                </div>
                <SortableContext items={colTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                  <div className="kanban-cards" id={col.id}>
                    {colTasks.length === 0 && <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Drop tasks here</div>}
                    {colTasks.map(task => <KanbanCard key={task.id} task={task} projects={projects} onClick={setEditTask} />)}
                  </div>
                </SortableContext>
                <button className="kanban-add-btn" onClick={() => { setDefaultStatus(col.id); setShowModal(true); }}>
                  <Plus size={14} /> Add task
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      <DragOverlay>
        {activeTask && (
          <div className="kanban-card" style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.5)', transform: 'rotate(2deg)', cursor: 'grabbing' }}>
            <div className="kanban-card-title">{activeTask.title}</div>
          </div>
        )}
      </DragOverlay>

      {showModal && <TaskModal task={{ status: defaultStatus }} onClose={() => setShowModal(false)} />}
      {editTask  && <TaskModal task={editTask} onClose={() => setEditTask(null)} />}
    </DndContext>
  );
}

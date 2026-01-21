import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Star, Calendar, Check, Zap, Sparkles } from 'lucide-react';
import useAppStore from '../../store/useAppStore';
import toast from 'react-hot-toast';
import '../../styles/KanbanBoard.css';

const KanbanBoard = () => {
    const { tasks = [], updateTask, addTask, deleteTask } = useAppStore();

    const [columns] = useState([
        { id: 'todo', title: '📋 To Do', status: 'todo', color: '#6366f1' },
        { id: 'in-progress', title: '⚡ In Progress', status: 'in-progress', color: '#8b5cf6' },
        { id: 'review', title: '👀 Review', status: 'review', color: '#ec4899' },
        { id: 'completed', title: '✅ Done', status: 'completed', color: '#10b981' },
    ]);

    const [filterPriority, setFilterPriority] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [newTaskInputs, setNewTaskInputs] = useState({});
    const [editingDateFor, setEditingDateFor] = useState(null);
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editValue, setEditValue] = useState('');
    const [showTemplates, setShowTemplates] = useState({});
    const [recentlyAdded, setRecentlyAdded] = useState(null);

    const inputRefs = useRef({});

    // **FEATURE: Quick Templates**
    const templates = {
        todo: ['Meeting', 'Call', 'Review', 'Research'],
        'in-progress': ['Coding', 'Design', 'Testing', 'Writing'],
        review: ['PR Review', 'Code Review', 'QA Check', 'Feedback'],
        completed: []
    };

    const priorities = ['low', 'medium', 'high'];
    const priorityColors = {
        low: { emoji: '🟢', label: 'Low' },
        medium: { emoji: '🟡', label: 'Med' },
        high: { emoji: '🔴', label: 'High' }
    };

    const filteredTasks = useMemo(() => {
        return tasks.filter(task => {
            const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
            const matchesSearch = !searchQuery || task.title.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesPriority && matchesSearch;
        });
    }, [tasks, filterPriority, searchQuery]);

    const getTasksByColumn = (columnStatus) => {
        return filteredTasks.filter(task => task.status === columnStatus);
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over) return;

        const taskId = active.id;
        const newStatus = over.id;

        const task = tasks.find(t => t.id === taskId);
        if (task && task.status !== newStatus) {
            updateTask(taskId, { status: newStatus });
            toast.success(`✓ Moved`);
        }
    };

    // **ENHANCED: Add task with animation feedback**
    const handleAddTask = (columnStatus, templateText = null) => {
        const inputValue = templateText || newTaskInputs[columnStatus]?.trim();
        if (!inputValue) return;

        const isDuplicate = tasks.some(t => t.title.toLowerCase() === inputValue.toLowerCase());
        if (isDuplicate) {
            toast.error('Already exists!');
            return;
        }

        const newTaskId = Date.now().toString();

        addTask({
            id: newTaskId,
            title: inputValue,
            status: columnStatus,
            priority: 'medium',
            createdAt: new Date().toISOString(),
            starred: false
        });

        // **FEATURE: Highlight newly added task**
        setRecentlyAdded(newTaskId);
        setTimeout(() => setRecentlyAdded(null), 2000);

        setNewTaskInputs({ ...newTaskInputs, [columnStatus]: '' });
        toast.success('✨ Added!', { icon: '✅' });

        if (inputRefs.current[columnStatus]) {
            inputRefs.current[columnStatus].focus();
        }

        setShowTemplates({ ...showTemplates, [columnStatus]: false });
    };

    // **FEATURE: Use Template**
    const useTemplate = (columnStatus, template) => {
        handleAddTask(columnStatus, template);
    };

    const startEdit = (task) => {
        setEditingTaskId(task.id);
        setEditValue(task.title);
    };

    const saveEdit = (taskId) => {
        const trimmedValue = editValue.trim();
        if (trimmedValue && trimmedValue !== tasks.find(t => t.id === taskId)?.title) {
            updateTask(taskId, { title: trimmedValue });
            toast.success('✓ Updated');
        }
        setEditingTaskId(null);
        setEditValue('');
    };

    const cyclePriority = (taskId, currentPriority) => {
        const currentIndex = priorities.indexOf(currentPriority || 'medium');
        const nextIndex = (currentIndex + 1) % priorities.length;
        const newPriority = priorities[nextIndex];

        updateTask(taskId, { priority: newPriority });
        toast.success(`${priorityColors[newPriority].emoji} ${priorityColors[newPriority].label}`);
    };

    const setDueDate = (taskId, date) => {
        updateTask(taskId, { dueDate: date });
        toast.success(`📅 Set`);
        setEditingDateFor(null);
    };

    const handleToggleStar = (taskId) => {
        const task = tasks.find(t => t.id === taskId);
        updateTask(taskId, { starred: !task.starred });
    };

    const moveToNextStatus = (taskId, currentStatus) => {
        const statusFlow = ['todo', 'in-progress', 'review', 'completed'];
        const currentIndex = statusFlow.indexOf(currentStatus);
        if (currentIndex < statusFlow.length - 1) {
            const nextStatus = statusFlow[currentIndex + 1];
            updateTask(taskId, { status: nextStatus });
            toast.success(`→ Moved`);
        }
    };

    const stats = useMemo(() =>
        columns.map(col => ({
            count: filteredTasks.filter(t => t.status === col.status).length
        })),
        [columns, filteredTasks]
    );

    const isOverdue = (dueDate) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    };

    return (
        <div className="kanban-board">
            <div className="kanban-container">

                {/* Ultra Compact Header */}
                <div className="board-header-compact">
                    <h1>📊 Board</h1>

                    <div className="filters-compact">
                        <select
                            value={filterPriority}
                            onChange={(e) => setFilterPriority(e.target.value)}
                            className="filter-compact"
                        >
                            <option value="all">All</option>
                            <option value="high">🔴</option>
                            <option value="medium">🟡</option>
                            <option value="low">🟢</option>
                        </select>

                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="search-compact"
                        />
                    </div>
                </div>

                {/* Kanban Columns - Optimized Layout */}
                <div className="columns-grid-compact">
                    {columns.map((column, colIndex) => {
                        const columnTasks = getTasksByColumn(column.status);

                        return (
                            <div key={column.id} className="kanban-column-compact">
                                {/* Minimal Column Header */}
                                <div className="column-header-compact" style={{ borderLeftColor: column.color }}>
                                    <span className="column-icon">{column.title.split(' ')[0]}</span>
                                    <h3>{column.title.split(' ').slice(1).join(' ')}</h3>
                                    <span className="count">{columnTasks.length}</span>
                                </div>

                                {/* **ENHANCED: Smart Add Input with Templates** */}
                                <div className="add-section">
                                    <div className="add-input-group">
                                        <input
                                            ref={el => inputRefs.current[column.status] = el}
                                            type="text"
                                            placeholder="Add..."
                                            value={newTaskInputs[column.status] || ''}
                                            onChange={(e) => setNewTaskInputs({
                                                ...newTaskInputs,
                                                [column.status]: e.target.value
                                            })}
                                            onKeyPress={(e) => {
                                                if (e.key === 'Enter') handleAddTask(column.status);
                                            }}
                                            onFocus={() => setShowTemplates({ ...showTemplates, [column.status]: true })}
                                            className="add-input-compact"
                                            maxLength={80}
                                        />
                                        <button
                                            onClick={() => handleAddTask(column.status)}
                                            className="add-btn-compact"
                                            disabled={!newTaskInputs[column.status]?.trim()}
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>

                                    {/* **FEATURE: Quick Templates Dropdown** */}
                                    {showTemplates[column.status] && templates[column.status]?.length > 0 && (
                                        <motion.div
                                            className="templates-dropdown"
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                        >
                                            {templates[column.status].map((template, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => useTemplate(column.status, template)}
                                                    className="template-item"
                                                >
                                                    <Sparkles size={12} />
                                                    {template}
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </div>

                                {/* Compact Cards Area */}
                                <div
                                    id={column.status}
                                    className="cards-area-compact"
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        const draggedId = e.dataTransfer.getData('text/html');
                                        handleDragEnd({ active: { id: draggedId }, over: { id: column.status } });
                                    }}
                                >
                                    <AnimatePresence>
                                        {columnTasks.length === 0 ? (
                                            <div className="empty-compact">Drop here</div>
                                        ) : (
                                            columnTasks.map((task, index) => (
                                                <motion.div
                                                    key={task.id}
                                                    draggable={editingTaskId !== task.id}
                                                    onDragStart={(e) => {
                                                        e.dataTransfer.effectAllowed = 'move';
                                                        e.dataTransfer.setData('text/html', task.id);
                                                    }}
                                                    className={`task-card-compact ${recentlyAdded === task.id ? 'newly-added' : ''} ${isOverdue(task.dueDate) ? 'overdue' : ''} ${editingTaskId === task.id ? 'editing' : ''}`}
                                                    style={{ borderLeftColor: column.color }}
                                                    initial={{ opacity: 0, scale: 0.9 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.8 }}
                                                    transition={{ delay: index * 0.02, duration: 0.15 }}
                                                >
                                                    {editingTaskId === task.id ? (
                                                        <div className="edit-compact">
                                                            <input
                                                                type="text"
                                                                value={editValue}
                                                                onChange={(e) => setEditValue(e.target.value)}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') saveEdit(task.id);
                                                                    if (e.key === 'Escape') setEditingTaskId(null);
                                                                }}
                                                                className="edit-input-compact"
                                                                autoFocus
                                                                maxLength={80}
                                                            />
                                                            <button onClick={() => saveEdit(task.id)} className="save-compact">
                                                                <Check size={12} />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="card-top">
                                                                <h4 onClick={() => startEdit(task)}>{task.title}</h4>
                                                                <div className="card-icons">
                                                                    {task.starred && <Star size={11} fill="currentColor" className="star-icon" />}
                                                                    <button onClick={() => deleteTask(task.id)} className="delete-compact">
                                                                        <X size={12} />
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <div className="card-bottom">
                                                                <div className="badges-compact">
                                                                    <button
                                                                        onClick={() => cyclePriority(task.id, task.priority)}
                                                                        className={`badge-compact priority-${task.priority || 'medium'}`}
                                                                    >
                                                                        {priorityColors[task.priority || 'medium'].emoji}
                                                                    </button>

                                                                    {editingDateFor === task.id ? (
                                                                        <input
                                                                            type="date"
                                                                            defaultValue={task.dueDate?.split('T')[0]}
                                                                            onChange={(e) => setDueDate(task.id, e.target.value)}
                                                                            onBlur={() => setEditingDateFor(null)}
                                                                            className="date-input-compact"
                                                                            autoFocus
                                                                        />
                                                                    ) : (
                                                                        <button
                                                                            onClick={() => setEditingDateFor(task.id)}
                                                                            className={`badge-compact date ${isOverdue(task.dueDate) ? 'overdue' : ''}`}
                                                                        >
                                                                            <Calendar size={9} />
                                                                            {task.dueDate
                                                                                ? new Date(task.dueDate).toLocaleDateString('en', { month: 'short', day: 'numeric' })
                                                                                : 'Date'
                                                                            }
                                                                        </button>
                                                                    )}
                                                                </div>

                                                                {column.status !== 'completed' && (
                                                                    <button
                                                                        onClick={() => moveToNextStatus(task.id, task.status)}
                                                                        className="next-compact"
                                                                    >
                                                                        →
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </>
                                                    )}
                                                </motion.div>
                                            ))
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default KanbanBoard;

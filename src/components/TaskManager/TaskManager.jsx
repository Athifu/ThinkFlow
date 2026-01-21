import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, X, CheckSquare, Search, Filter, Edit2, Save,
    SortAsc, Trash2, Copy, Star, Calendar, TrendingUp,
    ChevronDown, Clock, Flag
} from 'lucide-react';
import useAppStore from '../../store/useAppStore';
import { parseTaskInput } from '../../services/ai/nlpParser';
import toast from 'react-hot-toast';
import '../../styles/TaskManager.css';

const TaskManager = () => {
    const { tasks = [], addTask, deleteTask, toggleTaskComplete, updateTask } = useAppStore();
    const [newTaskInput, setNewTaskInput] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('created');
    const [editingTask, setEditingTask] = useState(null);
    const [editValue, setEditValue] = useState('');
    const [selectedTasks, setSelectedTasks] = useState([]);
    const [showQuickFilters, setShowQuickFilters] = useState(true);
    const [activeQuickFilter, setActiveQuickFilter] = useState('all');

    // **FEATURE 1: Task Templates**
    const templates = [
        { name: '📧 Email Task', template: 'Email about !medium' },
        { name: '📞 Call Task', template: 'Call !high' },
        { name: '📝 Meeting Task', template: 'Meeting tomorrow !medium #work' },
        { name: '💻 Code Task', template: 'Code !high #development' },
    ];

    const handleAddTask = (taskText = newTaskInput) => {
        if (!taskText.trim()) return;

        try {
            const parsed = parseTaskInput(taskText);
            addTask({
                ...parsed,
                id: Date.now().toString(),
                status: 'todo',
                createdAt: new Date().toISOString(),
                starred: false,
                subtasks: []
            });
            toast.success('✨ Task added!');
            setNewTaskInput('');
        } catch (error) {
            console.error('Error adding task:', error);
            toast.error('Failed to add task');
        }
    };

    // **FEATURE 2: Quick Filters**
    const getQuickFilteredTasks = () => {
        const now = new Date();
        switch (activeQuickFilter) {
            case 'today':
                return tasks.filter(t => {
                    if (!t.dueDate) return false;
                    return new Date(t.dueDate).toDateString() === now.toDateString();
                });
            case 'week':
                const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
                return tasks.filter(t => t.dueDate && new Date(t.dueDate) <= weekFromNow && new Date(t.dueDate) >= now);
            case 'overdue':
                return tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'completed');
            case 'starred':
                return tasks.filter(t => t.starred);
            case 'high':
                return tasks.filter(t => t.priority === 'high');
            default:
                return tasks;
        }
    };

    // **FEATURE 3: Advanced Sorting**
    const getSortedTasks = (tasksToSort) => {
        return [...tasksToSort].sort((a, b) => {
            switch (sortBy) {
                case 'priority':
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
                case 'dueDate':
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                case 'title':
                    return a.title.localeCompare(b.title);
                default: // created
                    return new Date(b.createdAt) - new Date(a.createdAt);
            }
        });
    };

    // Filter and sort tasks
    let filteredTasks = getQuickFilteredTasks();

    filteredTasks = filteredTasks.filter(task => {
        const matchesSearch = !searchQuery ||
            task.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterStatus === 'all' || task.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    filteredTasks = getSortedTasks(filteredTasks);

    // **FEATURE 7: Task Analytics**
    const stats = {
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'completed').length,
        active: tasks.filter(t => t.status !== 'completed').length,
        overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed').length,
        today: tasks.filter(t => {
            if (!t.dueDate) return false;
            return new Date(t.dueDate).toDateString() === new Date().toDateString();
        }).length,
        high: tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length,
        completionRate: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0
    };

    // **FEATURE 4: Bulk Actions**
    const handleBulkDelete = () => {
        if (selectedTasks.length === 0) return;
        selectedTasks.forEach(id => deleteTask(id));
        toast.success(`🗑️ Deleted ${selectedTasks.length} tasks`);
        setSelectedTasks([]);
    };

    const handleBulkComplete = () => {
        if (selectedTasks.length === 0) return;
        selectedTasks.forEach(id => {
            const task = tasks.find(t => t.id === id);
            if (task && task.status !== 'completed') {
                toggleTaskComplete(id);
            }
        });
        toast.success(`✅ Completed ${selectedTasks.length} tasks`);
        setSelectedTasks([]);
    };

    const handleDeleteCompleted = () => {
        const completedTasks = tasks.filter(t => t.status === 'completed');
        completedTasks.forEach(t => deleteTask(t.id));
        toast.success(`🗑️ Deleted ${completedTasks.length} completed tasks`);
    };

    // **FEATURE 5: Inline Editing**
    const startEdit = (task) => {
        setEditingTask(task.id);
        setEditValue(task.title);
    };

    const saveEdit = (taskId) => {
        if (editValue.trim()) {
            updateTask(taskId, { title: editValue });
            toast.success('✏️ Task updated');
        }
        setEditingTask(null);
    };

    // **FEATURE 6: Task Starring**
    const toggleStar = (taskId) => {
        const task = tasks.find(t => t.id === taskId);
        updateTask(taskId, { starred: !task.starred });
    };

    const toggleSelect = (taskId) => {
        setSelectedTasks(prev =>
            prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
        );
    };

    const selectAll = () => {
        setSelectedTasks(filteredTasks.map(t => t.id));
    };

    const deselectAll = () => {
        setSelectedTasks([]);
    };

    return (
        <div className="task-manager">
            <div className="task-manager-container">

                {/* Header with Analytics */}
                <div className="page-header">
                    <div>
                        <h1>📝 Task Management</h1>
                        <p className="page-subtitle">Stay organized and productive</p>
                    </div>

                    <div className="header-stats">
                        <div className="stat-badge">
                            <span className="stat-number">{stats.active}</span>
                            <span className="stat-label">Active</span>
                        </div>
                        <div className="stat-badge completed">
                            <span className="stat-number">{stats.completed}</span>
                            <span className="stat-label">Done</span>
                        </div>
                        <div className="stat-badge warning">
                            <span className="stat-number">{stats.overdue}</span>
                            <span className="stat-label">Overdue</span>
                        </div>
                        <div className="stat-badge info">
                            <span className="stat-number">{stats.completionRate}%</span>
                            <span className="stat-label">Rate</span>
                        </div>
                    </div>
                </div>

                {/* Quick Add with Templates */}
                <div className="quick-add-section">
                    <div className="quick-add-card">
                        <div className="input-wrapper">
                            <Plus className="input-icon" size={20} />
                            <input
                                type="text"
                                placeholder="Add a task... (try 'Meeting tomorrow !high #work')"
                                value={newTaskInput}
                                onChange={(e) => setNewTaskInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
                                className="task-input"
                            />
                        </div>
                        <button
                            className="add-button"
                            onClick={() => handleAddTask()}
                            disabled={!newTaskInput.trim()}
                        >
                            Add Task
                        </button>
                    </div>

                    {/* Task Templates */}
                    <div className="templates">
                        {templates.map((template, i) => (
                            <button
                                key={i}
                                className="template-btn"
                                onClick={() => handleAddTask(template.template)}
                                title={`Add: ${template.template}`}
                            >
                                {template.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Quick Filters */}
                <div className="quick-filters">
                    <button
                        className={`quick-filter ${activeQuickFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setActiveQuickFilter('all')}
                    >
                        All
                    </button>
                    <button
                        className={`quick-filter ${activeQuickFilter === 'today' ? 'active' : ''}`}
                        onClick={() => setActiveQuickFilter('today')}
                    >
                        <Calendar size={14} /> Today ({stats.today})
                    </button>
                    <button
                        className={`quick-filter ${activeQuickFilter === 'week' ? 'active' : ''}`}
                        onClick={() => setActiveQuickFilter('week')}
                    >
                        <Clock size={14} /> This Week
                    </button>
                    <button
                        className={`quick-filter ${activeQuickFilter === 'overdue' ? 'active' : ''}`}
                        onClick={() => setActiveQuickFilter('overdue')}
                    >
                        <Flag size={14} /> Overdue ({stats.overdue})
                    </button>
                    <button
                        className={`quick-filter ${activeQuickFilter === 'starred' ? 'active' : ''}`}
                        onClick={() => setActiveQuickFilter('starred')}
                    >
                        <Star size={14} /> Starred
                    </button>
                    <button
                        className={`quick-filter ${activeQuickFilter === 'high' ? 'active' : ''}`}
                        onClick={() => setActiveQuickFilter('high')}
                    >
                        <TrendingUp size={14} /> High Priority ({stats.high})
                    </button>
                </div>

                {/* Filters & Sort */}
                <div className="filters-section">
                    <div className="search-box">
                        <Search size={16} />
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="search-input"
                        />
                    </div>

                    <select
                        className="filter-select"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>

                    <select
                        className="filter-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="created">Sort: Created</option>
                        <option value="dueDate">Sort: Due Date</option>
                        <option value="priority">Sort: Priority</option>
                        <option value="title">Sort: A-Z</option>
                    </select>

                    {/* Bulk Actions */}
                    {selectedTasks.length > 0 && (
                        <div className="bulk-actions">
                            <span className="bulk-count">{selectedTasks.length} selected</span>
                            <button className="bulk-btn" onClick={handleBulkComplete}>
                                <CheckSquare size={14} /> Complete
                            </button>
                            <button className="bulk-btn danger" onClick={handleBulkDelete}>
                                <Trash2 size={14} /> Delete
                            </button>
                            <button className="bulk-btn" onClick={deselectAll}>
                                Clear
                            </button>
                        </div>
                    )}
                </div>

                {/* Selection Controls */}
                {filteredTasks.length > 0 && (
                    <div className="selection-controls">
                        <button className="select-btn" onClick={selectAll}>
                            Select All
                        </button>
                        {tasks.filter(t => t.status === 'completed').length > 0 && (
                            <button className="select-btn danger" onClick={handleDeleteCompleted}>
                                <Trash2 size={14} /> Clear Completed
                            </button>
                        )}
                    </div>
                )}

                {/* Tasks List */}
                <div className="tasks-list">
                    {filteredTasks.length === 0 ? (
                        <div className="empty-state">
                            <CheckSquare size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                            <h3>No tasks found</h3>
                            <p>
                                {tasks.length === 0
                                    ? "Add your first task above to get started!"
                                    : "Try adjusting your filters"}
                            </p>
                        </div>
                    ) : (
                        <AnimatePresence>
                            {filteredTasks.map((task, index) => (
                                <motion.div
                                    key={task.id}
                                    className={`task-card ${task.status === 'completed' ? 'completed' : ''} ${selectedTasks.includes(task.id) ? 'selected' : ''}`}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -100 }}
                                    transition={{ delay: index * 0.03 }}
                                >
                                    <div className="task-main">
                                        <input
                                            type="checkbox"
                                            checked={selectedTasks.includes(task.id)}
                                            onChange={() => toggleSelect(task.id)}
                                            className="task-select"
                                        />

                                        <input
                                            type="checkbox"
                                            checked={task.status === 'completed'}
                                            onChange={() => {
                                                toggleTaskComplete(task.id);
                                                toast.success(task.status === 'completed' ? '↺ Reopened' : '✅ Completed!');
                                            }}
                                            className="task-checkbox"
                                        />

                                        <div className="task-content">
                                            {editingTask === task.id ? (
                                                <div className="edit-mode">
                                                    <input
                                                        type="text"
                                                        value={editValue}
                                                        onChange={(e) => setEditValue(e.target.value)}
                                                        onKeyPress={(e) => e.key === 'Enter' && saveEdit(task.id)}
                                                        className="edit-input"
                                                        autoFocus
                                                    />
                                                    <button className="save-btn" onClick={() => saveEdit(task.id)}>
                                                        <Save size={16} />
                                                    </button>
                                                    <button className="cancel-btn" onClick={() => setEditingTask(null)}>
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            ) : (
                                                <>
                                                    <h3 className="task-title">{task.title}</h3>
                                                    {task.description && (
                                                        <p className="task-description">{task.description}</p>
                                                    )}
                                                </>
                                            )}

                                            <div className="task-meta">
                                                {task.priority && (
                                                    <span className={`priority-badge priority-${task.priority}`}>
                                                        {task.priority}
                                                    </span>
                                                )}

                                                {task.dueDate && (
                                                    <span className="task-due">
                                                        📅 {new Date(task.dueDate).toLocaleDateString()}
                                                    </span>
                                                )}

                                                {task.category && (
                                                    <span className="task-category">
                                                        {task.category}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="task-actions">
                                        <button
                                            className={`action-btn ${task.starred ? 'starred' : ''}`}
                                            onClick={() => toggleStar(task.id)}
                                            title="Star task"
                                        >
                                            <Star size={16} fill={task.starred ? 'currentColor' : 'none'} />
                                        </button>

                                        {editingTask !== task.id && (
                                            <button
                                                className="action-btn"
                                                onClick={() => startEdit(task)}
                                                title="Edit task"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                        )}

                                        <button
                                            className="action-btn danger"
                                            onClick={() => {
                                                deleteTask(task.id);
                                                toast.success('🗑️ Task deleted');
                                            }}
                                            title="Delete task"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TaskManager;

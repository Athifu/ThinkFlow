import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, CheckCircle2, Clock, TrendingUp, Zap, Target, Calendar,
    Search, Filter, X, MoreVertical, Play, Pause, BarChart3,
    Flame, Trophy, Star, Bell, ChevronRight, Activity
} from 'lucide-react';
import { format, addDays, startOfWeek } from 'date-fns';
import useAppStore from '../../store/useAppStore';
import { parseTaskInput } from '../../services/ai/nlpParser';
import Button from '../Shared/Button';
import Badge from '../Shared/Badge';
import ProgressBar from '../Shared/ProgressBar';
import toast from 'react-hot-toast';
import '../../styles/UnifiedView.css';

const UnifiedView = () => {
    const {
        tasks = [],
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        user = {},
        analytics
    } = useAppStore();

    const [quickTaskInput, setQuickTaskInput] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [isPomodoroActive, setIsPomodoroActive] = useState(false);
    const [pomodoroTime, setPomodoroTime] = useState(1500); // 25 min in seconds

    // Stats
    const stats = {
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'completed').length,
        active: tasks.filter(t => t.status !== 'completed').length,
        todayCompleted: tasks.filter(t => {
            const today = new Date().toDateString();
            return new Date(t.createdAt).toDateString() === today && t.status === 'completed';
        }).length,
        streak: user.streak || 0,
        level: user.level || 1,
        xp: user.xp || 0
    };

    const completionRate = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;

    // Filter tasks
    const filteredTasks = tasks.filter(task => {
        const matchesFilter = selectedFilter === 'all' || task.status === selectedFilter;
        const matchesSearch = !searchQuery ||
            task.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    // Upcoming tasks
    const upcomingTasks = tasks
        .filter(t => t.dueDate && t.status !== 'completed')
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);

    // Recent activity
    const recentTasks = tasks.slice(-5).reverse();

    // Week calendar
    const weekStart = startOfWeek(new Date());
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    const handleQuickAdd = () => {
        if (!quickTaskInput.trim()) return;

        const parsed = parseTaskInput(quickTaskInput);
        addTask({
            ...parsed,
            id: Date.now().toString(),
            status: 'todo',
            createdAt: new Date().toISOString()
        });

        toast.success('✨ Task added!');
        setQuickTaskInput('');
    };

    const handleToggleTask = (taskId) => {
        toggleTaskComplete(taskId);
        const task = tasks.find(t => t.id === taskId);
        toast.success(task?.status === 'completed' ? '✅ Completed!' : '↺ Reopened');
    };

    // Pomodoro timer
    useEffect(() => {
        let interval;
        if (isPomodoroActive && pomodoroTime > 0) {
            interval = setInterval(() => {
                setPomodoroTime(prev => prev - 1);
            }, 1000);
        } else if (pomodoroTime === 0) {
            setIsPomodoroActive(false);
            toast.success('🎉 Pomodoro session complete!');
            setPomodoroTime(1500);
        }
        return () => clearInterval(interval);
    }, [isPomodoroActive, pomodoroTime]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    return (
        <div className="unified-view">
            <div className="unified-container">

                {/* Hero Stats Section */}
                <div className="hero-stats">
                    <div className="hero-welcome">
                        <h1>Welcome back! 👋</h1>
                        <p>Here's your productivity overview</p>
                    </div>

                    <div className="quick-stats-row">
                        <motion.div className="stat-badge primary" whileHover={{ scale: 1.05 }}>
                            <CheckCircle2 size={24} />
                            <div>
                                <div className="stat-num">{stats.active}</div>
                                <div className="stat-label">Active</div>
                            </div>
                        </motion.div>

                        <motion.div className="stat-badge success" whileHover={{ scale: 1.05 }}>
                            <Target size={24} />
                            <div>
                                <div className="stat-num">{completionRate.toFixed(0)}%</div>
                                <div className="stat-label">Complete</div>
                            </div>
                        </motion.div>

                        <motion.div className="stat-badge warning" whileHover={{ scale: 1.05 }}>
                            <Flame size={24} />
                            <div>
                                <div className="stat-num">{stats.streak}</div>
                                <div className="stat-label">Streak</div>
                            </div>
                        </motion.div>

                        <motion.div className="stat-badge info" whileHover={{ scale: 1.05 }}>
                            <Trophy size={24} />
                            <div>
                                <div className="stat-num">L{stats.level}</div>
                                <div className="stat-label">{stats.xp} XP</div>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="unified-grid">

                    {/* Left Column - Tasks */}
                    <div className="left-section">

                        {/* Quick Add */}
                        <div className="panel quick-add-panel">
                            <div className="panel-header">
                                <Plus size={20} />
                                <h3>Quick Add Task</h3>
                            </div>
                            <div className="quick-add-form">
                                <input
                                    type="text"
                                    placeholder="What needs to be done? (e.g., 'Call client tomorrow !high')"
                                    value={quickTaskInput}
                                    onChange={(e) => setQuickTaskInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleQuickAdd()}
                                    className="unified-input"
                                />
                                <Button variant="primary" onClick={handleQuickAdd} disabled={!quickTaskInput.trim()}>
                                    Add
                                </Button>
                            </div>
                        </div>

                        {/* Tasks Panel */}
                        <div className="panel tasks-panel">
                            <div className="panel-header">
                                <div className="header-left">
                                    <Activity size={20} />
                                    <h3>Tasks</h3>
                                    <Badge variant="default">{filteredTasks.length}</Badge>
                                </div>
                                <div className="header-actions">
                                    <div className="search-box">
                                        <Search size={16} />
                                        <input
                                            type="text"
                                            placeholder="Search..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                    <select
                                        className="filter-select"
                                        value={selectedFilter}
                                        onChange={(e) => setSelectedFilter(e.target.value)}
                                    >
                                        <option value="all">All</option>
                                        <option value="todo">To Do</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                            </div>

                            <div className="tasks-list">
                                {filteredTasks.length === 0 ? (
                                    <div className="empty-state">
                                        <p>No tasks found</p>
                                    </div>
                                ) : (
                                    filteredTasks.map((task, index) => (
                                        <motion.div
                                            key={task.id}
                                            className={`task-item ${task.status === 'completed' ? 'completed' : ''}`}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.03 }}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={task.status === 'completed'}
                                                onChange={() => handleToggleTask(task.id)}
                                                className="task-checkbox"
                                            />
                                            <div className="task-content">
                                                <div className="task-title">{task.title}</div>
                                                <div className="task-meta">
                                                    {task.priority && (
                                                        <Badge
                                                            variant={
                                                                task.priority === 'high' ? 'danger' :
                                                                    task.priority === 'medium' ? 'warning' : 'info'
                                                            }
                                                            size="small"
                                                        >
                                                            {task.priority}
                                                        </Badge>
                                                    )}
                                                    {task.dueDate && (
                                                        <span className="due-date">
                                                            📅 {format(new Date(task.dueDate), 'MMM d')}
                                                        </span>
                                                    )}
                                                    {task.category && (
                                                        <span className="category">{task.category}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                className="delete-btn"
                                                onClick={() => {
                                                    deleteTask(task.id);
                                                    toast.success('🗑️ Deleted');
                                                }}
                                            >
                                                <X size={16} />
                                            </button>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Widgets */}
                    <div className="right-section">

                        {/* Pomodoro Widget */}
                        <div className="panel pomodoro-panel">
                            <div className="panel-header">
                                <Clock size={20} />
                                <h3>Focus Timer</h3>
                            </div>
                            <div className="pomodoro-display">
                                <div className="timer-circle">
                                    <div className="timer-text">{formatTime(pomodoroTime)}</div>
                                </div>
                                <div className="pomodoro-controls">
                                    <Button
                                        variant={isPomodoroActive ? 'secondary' : 'primary'}
                                        onClick={() => setIsPomodoroActive(!isPomodoroActive)}
                                        icon={isPomodoroActive ? <Pause size={16} /> : <Play size={16} />}
                                    >
                                        {isPomodoroActive ? 'Pause' : 'Start'}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        onClick={() => {
                                            setPomodoroTime(1500);
                                            setIsPomodoroActive(false);
                                        }}
                                    >
                                        Reset
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Calendar Widget */}
                        <div className="panel calendar-panel">
                            <div className="panel-header">
                                <Calendar size={20} />
                                <h3>This Week</h3>
                            </div>
                            <div className="mini-calendar">
                                {weekDays.map((day, i) => {
                                    const isToday = new Date().toDateString() === day.toDateString();
                                    return (
                                        <div key={i} className={`calendar-day ${isToday ? 'today' : ''}`}>
                                            <div className="day-name">{format(day, 'EEE')}</div>
                                            <div className="day-num">{format(day, 'd')}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Upcoming Deadlines */}
                        <div className="panel deadlines-panel">
                            <div className="panel-header">
                                <Bell size={20} />
                                <h3>Upcoming</h3>
                            </div>
                            <div className="deadlines-list">
                                {upcomingTasks.length === 0 ? (
                                    <div className="empty-state">No deadlines</div>
                                ) : (
                                    upcomingTasks.map((task, i) => (
                                        <div key={task.id} className="deadline-item">
                                            <div className="deadline-date">
                                                {format(new Date(task.dueDate), 'd')}
                                                <span>{format(new Date(task.dueDate), 'MMM')}</span>
                                            </div>
                                            <div className="deadline-info">
                                                <div className="deadline-title">{task.title}</div>
                                                <Badge
                                                    variant={task.priority === 'high' ? 'danger' : 'default'}
                                                    size="small"
                                                >
                                                    {task.priority}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Progress Card */}
                        <div className="panel progress-panel">
                            <div className="panel-header">
                                <BarChart3 size={20} />
                                <h3>Progress</h3>
                            </div>
                            <div className="progress-content">
                                <div className="progress-item">
                                    <div className="progress-label">
                                        <span>Completion Rate</span>
                                        <span>{completionRate.toFixed(0)}%</span>
                                    </div>
                                    <ProgressBar value={completionRate} max={100} showLabel={false} variant="success" />
                                </div>
                                <div className="progress-item">
                                    <div className="progress-label">
                                        <span>Today's Tasks</span>
                                        <span>{stats.todayCompleted} / {stats.active}</span>
                                    </div>
                                    <ProgressBar
                                        value={stats.todayCompleted}
                                        max={stats.active || 1}
                                        showLabel={false}
                                        variant="primary"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating Quick Actions */}
            <div className="floating-actions">
                <motion.button
                    className="fab"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="Quick Add Task"
                    onClick={() => document.querySelector('.unified-input')?.focus()}
                >
                    <Plus size={24} />
                </motion.button>
            </div>
        </div>
    );
};

export default UnifiedView;

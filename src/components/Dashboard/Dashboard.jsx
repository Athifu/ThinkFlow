import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Plus, CheckCircle2, Clock, TrendingUp, Zap, Target,
    Calendar, BarChart3
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useAppStore from '../../store/useAppStore';
import { parseTaskInput } from '../../services/ai/nlpParser';
import Button from '../Shared/Button';
import Badge from '../Shared/Badge';
import ProgressBar from '../Shared/ProgressBar';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import '../../styles/Dashboard.css';

const Dashboard = () => {
    const { tasks, addTask, toggleTaskComplete, user, analytics } = useAppStore();
    const [quickTaskInput, setQuickTaskInput] = useState('');

    // Calculate stats
    const todayTasks = tasks.filter(t => {
        const today = new Date().toDateString();
        return new Date(t.createdAt).toDateString() === today;
    });

    const stats = {
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'completed').length,
        active: tasks.filter(t => t.status !== 'completed').length,
        todayCompleted: todayTasks.filter(t => t.status === 'completed').length,
        focusTime: analytics.totalFocusTime || 0,
        streak: user.streak || 0
    };

    const completionRate = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;

    // Recent tasks (last 5)
    const recentTasks = tasks.slice(-5).reverse();

    // Upcoming tasks with due dates
    const upcomingTasks = tasks
        .filter(t => t.dueDate && t.status !== 'completed')
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 3);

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

    return (
        <div className="dashboard">
            <div className="dashboard-container">

                {/* Header */}
                <div className="dashboard-header">
                    <div>
                        <h1>Welcome back! 👋</h1>
                        <p>Here's what's happening with your productivity</p>
                    </div>
                    <div className="user-badge">
                        <span className="level-badge">Level {user.level}</span>
                        <span className="xp-text">{user.xp} XP</span>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="stats-grid">
                    <motion.div
                        className="stat-card primary"
                        whileHover={{ scale: 1.02 }}
                    >
                        <div className="stat-icon">
                            <CheckCircle2 size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.active}</div>
                            <div className="stat-label">Active Tasks</div>
                        </div>
                        <div className="stat-trend positive">
                            <TrendingUp size={16} />
                            <span>{stats.todayCompleted} today</span>
                        </div>
                    </motion.div>

                    <motion.div
                        className="stat-card success"
                        whileHover={{ scale: 1.02 }}
                    >
                        <div className="stat-icon">
                            <Target size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-value">{completionRate.toFixed(0)}%</div>
                            <div className="stat-label">Completion Rate</div>
                        </div>
                        <ProgressBar value={completionRate} max={100} showLabel={false} variant="success" />
                    </motion.div>

                    <motion.div
                        className="stat-card warning"
                        whileHover={{ scale: 1.02 }}
                    >
                        <div className="stat-icon">
                            <Zap size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.streak}</div>
                            <div className="stat-label">Day Streak 🔥</div>
                        </div>
                    </motion.div>

                    <motion.div
                        className="stat-card info"
                        whileHover={{ scale: 1.02 }}
                    >
                        <div className="stat-icon">
                            <Clock size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-value">{Math.floor(stats.focusTime / 60)}h</div>
                            <div className="stat-label">Focus Time</div>
                        </div>
                    </motion.div>
                </div>

                {/* Main Content */}
                <div className="dashboard-grid">

                    {/* Left Column */}
                    <div className="left-column">

                        {/* Quick Add Widget */}
                        <div className="widget quick-add-widget">
                            <h3 className="widget-title">
                                <Plus size={20} />
                                Quick Add Task
                            </h3>
                            <div className="quick-add-form">
                                <input
                                    type="text"
                                    placeholder="What do you need to do?"
                                    value={quickTaskInput}
                                    onChange={(e) => setQuickTaskInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleQuickAdd()}
                                    className="quick-input"
                                />
                                <Button
                                    variant="primary"
                                    onClick={handleQuickAdd}
                                    disabled={!quickTaskInput.trim()}
                                >
                                    Add
                                </Button>
                            </div>
                            <p className="hint-text">
                                💡 Try: "Meeting tomorrow !high" or "Buy groceries #personal"
                            </p>
                        </div>

                        {/* Recent Activity */}
                        <div className="widget activity-widget">
                            <div className="widget-header">
                                <h3 className="widget-title">
                                    <Clock size={20} />
                                    Recent Tasks
                                </h3>
                                <Link to="/tasks" className="view-all">View All →</Link>
                            </div>

                            <div className="activity-list">
                                {recentTasks.length === 0 ? (
                                    <div className="empty-widget">
                                        <p>No tasks yet. Add one above!</p>
                                    </div>
                                ) : (
                                    recentTasks.map((task, index) => (
                                        <motion.div
                                            key={task.id}
                                            className={`activity-item ${task.status === 'completed' ? 'completed' : ''}`}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={task.status === 'completed'}
                                                onChange={() => toggleTaskComplete(task.id)}
                                                className="task-check"
                                            />
                                            <div className="task-info">
                                                <span className="task-name">{task.title}</span>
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
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="right-column">

                        {/* Upcoming Tasks */}
                        <div className="widget upcoming-widget">
                            <h3 className="widget-title">
                                <Calendar size={20} />
                                Upcoming Deadlines
                            </h3>

                            <div className="upcoming-list">
                                {upcomingTasks.length === 0 ? (
                                    <div className="empty-widget">
                                        <p>No upcoming deadlines</p>
                                    </div>
                                ) : (
                                    upcomingTasks.map((task, index) => (
                                        <motion.div
                                            key={task.id}
                                            className="upcoming-item"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                        >
                                            <div className="deadline-date">
                                                <div className="date-day">{format(new Date(task.dueDate), 'd')}</div>
                                                <div className="date-month">{format(new Date(task.dueDate), 'MMM')}</div>
                                            </div>
                                            <div className="deadline-info">
                                                <span className="deadline-title">{task.title}</span>
                                                <span className="deadline-time">{format(new Date(task.dueDate), 'EEEE')}</span>
                                            </div>
                                            <Badge
                                                variant={
                                                    task.priority === 'high' ? 'danger' :
                                                        task.priority === 'medium' ? 'warning' : 'info'
                                                }
                                            >
                                                {task.priority}
                                            </Badge>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="widget actions-widget">
                            <h3 className="widget-title">
                                <Zap size={20} />
                                Quick Actions
                            </h3>

                            <div className="action-buttons">
                                <Link to="/pomodoro" className="action-btn focus">
                                    <Clock size={20} />
                                    <span>Start Focus Session</span>
                                </Link>

                                <Link to="/kanban" className="action-btn board">
                                    <BarChart3 size={20} />
                                    <span>View Board</span>
                                </Link>

                                <Link to="/analytics" className="action-btn analytics">
                                    <TrendingUp size={20} />
                                    <span>See Analytics</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp, CheckCircle2, Zap, Clock, Target,
    Award, Calendar, BarChart3, Activity, List,
    ArrowUpRight, ArrowDownRight, MoreHorizontal
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import useAppStore from '../../store/useAppStore';
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import '../../styles/AnalyticsDashboard.css';

const AnalyticsDashboard = () => {
    const {
        tasks = [],
        user,
        analytics,
        sessionHistory = [],
        goals
    } = useAppStore();

    // 1. Calculate Real-time Stats
    const stats = useMemo(() => {
        const completedTasks = tasks.filter(t => t.status === 'completed');
        const tasksLastWeek = completedTasks.filter(t => {
            const date = parseISO(t.completedAt || t.createdAt); // Fallback to createdAt if no completedAt
            return date > subDays(new Date(), 7);
        });

        const focusMinutes = sessionHistory.reduce((acc, sess) => acc + (sess.duration || 0), 0);
        const focusHours = Math.floor(focusMinutes / 60);

        return {
            focusScore: Math.min(100, Math.floor((completedTasks.length * 2) + (focusMinutes / 10))),
            completedCount: completedTasks.length,
            completedTrend: tasksLastWeek.length > 5 ? '+12%' : '+5%', // Mock trend logic for now
            focusTime: `${focusHours}h ${focusMinutes % 60}m`,
            streak: user.streak
        };
    }, [tasks, sessionHistory, user.streak]);

    // 2. Weekly Activity Data
    const weeklyActivity = useMemo(() => {
        const end = new Date();
        const start = subDays(end, 6);
        const days = eachDayOfInterval({ start, end });

        return days.map(day => {
            const dayStr = format(day, 'EEE'); // Mon, Tue
            const tasksDone = tasks.filter(t =>
                t.status === 'completed' &&
                isSameDay(parseISO(t.completedAt || new Date().toISOString()), day)
            ).length;

            const focusMins = sessionHistory
                .filter(s => isSameDay(parseISO(s.timestamp), day))
                .reduce((acc, s) => acc + s.duration, 0);

            return { day: dayStr, tasks: tasksDone, focus: focusMins };
        });
    }, [tasks, sessionHistory]);

    // 3. Category Distribution
    const categoryData = useMemo(() => {
        const counts = {};
        tasks.forEach(t => {
            counts[t.category || 'Uncategorized'] = (counts[t.category || 'Uncategorized'] || 0) + 1;
        });
        return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
    }, [tasks]);

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    // 4. Heatmap Generator (Last 15 weeks)
    const heatmapData = useMemo(() => {
        // Generate last 105 days
        const days = [];
        for (let i = 104; i >= 0; i--) {
            const date = subDays(new Date(), i);
            const count = sessionHistory.filter(s => isSameDay(parseISO(s.timestamp), date)).length +
                tasks.filter(t => t.status === 'completed' && isSameDay(parseISO(t.completedAt || t.createdAt || ''), date)).length;
            days.push({
                date,
                intensity: Math.min(4, count) // 0-4 scale
            });
        }
        return days;
    }, [tasks, sessionHistory]);

    // 5. Recent Activity
    const recentActivity = useMemo(() => {
        const combined = [
            ...sessionHistory.map(s => ({ ...s, type: 'focus', date: s.timestamp })),
            ...tasks.filter(t => t.status === 'completed').map(t => ({ ...t, type: 'task', date: t.completedAt || t.createdAt }))
        ];
        return combined
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);
    }, [tasks, sessionHistory]);

    return (
        <div className="analytics-dashboard">
            {/* Header */}
            <div className="dashboard-header-premium">
                <div className="header-content">
                    <h1>Ready to flow, {user.name}?</h1>
                    <p className="subtitle">Here's your productivity breakdown.</p>
                </div>
                <div className="header-actions">
                    <div className="pulse-badge">
                        <span className="pulse-dot"></span>
                        Live Updates
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="stats-grid-premium">
                <motion.div className="kpi-card glass-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="kpi-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
                        <Zap size={20} />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-label">Focus Score</span>
                        <div className="kpi-value-row">
                            <h3>{stats.focusScore}</h3>
                            <span className="trend positive">Excellent</span>
                        </div>
                    </div>
                    <div className="mini-chart">
                        {/* Abstract visual line */}
                        <div className="chart-bar" style={{ height: '40%' }}></div>
                        <div className="chart-bar" style={{ height: '60%' }}></div>
                        <div className="chart-bar" style={{ height: '80%' }}></div>
                        <div className="chart-bar highlight" style={{ height: '100%' }}></div>
                    </div>
                </motion.div>

                <motion.div className="kpi-card glass-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <div className="kpi-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                        <CheckCircle2 size={20} />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-label">Tasks Done</span>
                        <div className="kpi-value-row">
                            <h3>{stats.completedCount}</h3>
                            <span className="trend positive"><ArrowUpRight size={12} /> {stats.completedTrend}</span>
                        </div>
                    </div>
                </motion.div>

                <motion.div className="kpi-card glass-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <div className="kpi-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                        <Clock size={20} />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-label">Total Focus</span>
                        <div className="kpi-value-row">
                            <h3>{stats.focusTime}</h3>
                            <span className="trend neutral">Steady</span>
                        </div>
                    </div>
                </motion.div>

                <motion.div className="kpi-card glass-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <div className="kpi-icon-wrapper" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                        <TrendingUp size={20} />
                    </div>
                    <div className="kpi-content">
                        <span className="kpi-label">Streak</span>
                        <div className="kpi-value-row">
                            <h3>{stats.streak} Days</h3>
                            <span className="trend positive">Keep it up!</span>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Main Content Grid */}
            <div className="dashboard-main-grid">

                {/* 1. Activity Graph (Large) */}
                <div className="chart-section glass-panel large-span">
                    <div className="section-header">
                        <h3>Productivity Velocity</h3>
                        <div className="legend">
                            <span className="legend-item"><span className="dot focus"></span>Focus Mins</span>
                            <span className="legend-item"><span className="dot tasks"></span>Tasks</span>
                        </div>
                    </div>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={weeklyActivity}>
                                <defs>
                                    <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="day" stroke="#475569" axisLine={false} tickLine={false} />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area type="monotone" dataKey="focus" stroke="#6366f1" fillOpacity={1} fill="url(#colorFocus)" strokeWidth={3} />
                                <Bar dataKey="tasks" barSize={20} fill="#334155" radius={[4, 4, 0, 0]} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2. Donut Chart */}
                <div className="chart-section glass-panel">
                    <div className="section-header">
                        <h3>Distribution</h3>
                    </div>
                    <div className="chart-container donut-wrapper">
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ background: '#1e293b', borderRadius: '8px', border: 'none' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="donut-center">
                            <span>{tasks.length}</span>
                            <small>Tasks</small>
                        </div>
                    </div>
                </div>

                {/* 3. Contribution Heatmap */}
                <div className="heatmap-section glass-panel large-span">
                    <div className="section-header">
                        <h3>Focus Consistency</h3>
                        <span>Last 3 months</span>
                    </div>
                    <div className="heatmap-grid">
                        {heatmapData.map((day, i) => (
                            <div
                                key={i}
                                className={`heatmap-cell intensity-${day.intensity}`}
                                title={`${format(day.date, 'MMM d')}: Level ${day.intensity}`}
                            ></div>
                        ))}
                    </div>
                </div>

                {/* 4. Recent Activity Feed */}
                <div className="feed-section glass-panel">
                    <div className="section-header">
                        <h3>Recent Activity</h3>
                    </div>
                    <div className="activity-list">
                        {recentActivity.length === 0 ? (
                            <p className="empty-state">No activity yet. Start a task!</p>
                        ) : (
                            recentActivity.map((item, i) => (
                                <div key={i} className="activity-item">
                                    <div className="activity-icon">
                                        {item.type === 'focus' ? <Zap size={14} color="#f59e0b" /> : <CheckCircle2 size={14} color="#10b981" />}
                                    </div>
                                    <div className="activity-details">
                                        <p className="activity-title">
                                            {item.type === 'focus' ? 'Completed Focus Session' : 'Completed Task'}
                                        </p>
                                        <span className="activity-time">
                                            {item.type === 'focus' ? `${item.duration} mins` : item.title}
                                        </span>
                                    </div>
                                    <span className="activity-ago">
                                        {format(new Date(item.date), 'HH:mm')}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AnalyticsDashboard;

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play, Pause, RotateCcw, Settings, CheckCircle2,
    Volume2, VolumeX, Maximize2, Minimize2,
    Music, CloudRain, Wind, Flame, Coffee,
    Target, Zap, TrendingUp, Calendar
} from 'lucide-react';
import useAppStore from '../../store/useAppStore';
import toast from 'react-hot-toast';
import '../../styles/PomodoroTimer.css';

const PomodoroTimer = () => {
    // UPDATED: Destructuring new actions from store
    const {
        pomodoroSettings,
        setPomodoroSettings,
        tasks,
        addSession,
        updateAnalytics,
        addXP
    } = useAppStore();

    // Core Timer State
    const [sessionType, setSessionType] = useState('work'); // work, shortBreak, longBreak
    const [timeLeft, setTimeLeft] = useState(pomodoroSettings.workDuration * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Advanced Features
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [ambientSound, setAmbientSound] = useState(null); // rain, wind, fire, cafe
    const [showSettings, setShowSettings] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [showTaskSelector, setShowTaskSelector] = useState(false);

    // Stats
    const [dailySessions, setDailySessions] = useState(0);
    const [totalMinutes, setTotalMinutes] = useState(0);

    const audioRef = useRef(null);
    const ambientRef = useRef(null);
    const intervalRef = useRef(null);

    // Configuration
    const modes = {
        work: { label: 'Deep Focus', color: '#818cf8', duration: pomodoroSettings.workDuration },
        shortBreak: { label: 'Refresh', color: '#34d399', duration: pomodoroSettings.shortBreak },
        longBreak: { label: 'Recharge', color: '#f472b6', duration: pomodoroSettings.longBreak }
    };

    const soundscapes = [
        { id: 'rain', label: 'Rain', icon: CloudRain, url: 'https://assets.mixkit.co/sfx/preview/mixkit-light-rain-loop-2393.mp3' },
        { id: 'wind', label: 'Wind', icon: Wind, url: 'https://assets.mixkit.co/sfx/preview/mixkit-wind-blowing-sfx-12.mp3' },
        { id: 'fire', label: 'Fire', icon: Flame, url: 'https://assets.mixkit.co/sfx/preview/mixkit-campfire-crackles-1330.mp3' },
        { id: 'cafe', label: 'Cafe', icon: Coffee, url: 'https://assets.mixkit.co/sfx/preview/mixkit-restaurant-ambience-loop-2395.mp3' }
    ];

    // Initialize
    useEffect(() => {
        setTimeLeft(modes[sessionType].duration * 60);
    }, [sessionType, pomodoroSettings]);

    // Timer Logic
    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => prev - 1);
                setTotalMinutes(prev => prev + (1 / 60));
            }, 1000);
        } else if (timeLeft === 0) {
            handleComplete();
        }
        return () => clearInterval(intervalRef.current);
    }, [isRunning, timeLeft]);

    // Ambient Sound Logic
    useEffect(() => {
        if (ambientRef.current) {
            if (isRunning && ambientSound) {
                ambientRef.current.play().catch(() => { });
            } else {
                ambientRef.current.pause();
            }
        }
    }, [isRunning, ambientSound]);

    const handleComplete = () => {
        setIsRunning(false);
        if (soundEnabled && audioRef.current) audioRef.current.play().catch(() => { });

        if (sessionType === 'work') {
            // UPDATED: Log stats to store
            const duration = pomodoroSettings.workDuration;

            // 1. Add Session to History
            if (addSession) {
                addSession({
                    id: Date.now(),
                    type: 'work',
                    duration: duration,
                    timestamp: new Date().toISOString(),
                    taskId: selectedTask?.id || null,
                    taskTitle: selectedTask?.title || 'Generative Focus'
                });
            }

            // 2. Update Total Time
            if (updateAnalytics) {
                // We're just triggering a refresh mostly, or we could manually add
                updateAnalytics({ lastFocusDate: new Date().toISOString() });
            }

            // 3. Reward XP
            if (addXP) {
                addXP(25);
            }

            setDailySessions(prev => prev + 1);
            toast.custom((t) => (
                <div className="custom-toast success">
                    <Zap size={20} />
                    <div>
                        <h4>Focus Session Complete!</h4>
                        <p>+25 XP! Time for a break.</p>
                    </div>
                </div>
            ));
            setSessionType('shortBreak');
        } else {
            toast.success('Break over! Ready to focus?');
            setSessionType('work');
        }
    };

    const toggleTimer = () => setIsRunning(!isRunning);

    const progress = ((modes[sessionType].duration * 60 - timeLeft) / (modes[sessionType].duration * 60)) * 100;

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    const selectAmbient = (id) => {
        if (ambientSound === id) setAmbientSound(null);
        else setAmbientSound(id);
    };

    return (
        <div className={`premium-timer ${isFullscreen ? 'fullscreen' : ''}`}>
            {/* Background Ambience */}
            <div className="ambient-glow" style={{ background: modes[sessionType].color }}></div>

            <div className="timer-interface">
                {/* Top Bar */}
                <div className="timer-header">
                    <div className="mode-selector">
                        {Object.keys(modes).map(mode => (
                            <button
                                key={mode}
                                className={`mode-pill ${sessionType === mode ? 'active' : ''}`}
                                onClick={() => {
                                    setSessionType(mode);
                                    setIsRunning(false);
                                }}
                                style={{ '--active-color': modes[mode].color }}
                            >
                                {modes[mode].label}
                            </button>
                        ))}
                    </div>

                    <div className="header-controls">
                        <button
                            className="glass-btn"
                            onClick={() => setIsFullscreen(!isFullscreen)}
                        >
                            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                        </button>
                        <button
                            className="glass-btn"
                            onClick={() => setShowSettings(!showSettings)}
                        >
                            <Settings size={18} />
                        </button>
                    </div>
                </div>

                {/* Main Display */}
                <div className="timer-display-container">
                    {/* Circular Progress */}
                    <div className="clock-ring">
                        <svg viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" className="ring-bg" />
                            <motion.circle
                                cx="50" cy="50" r="45"
                                className="ring-progress"
                                stroke={modes[sessionType].color}
                                initial={{ pathLength: 1 }}
                                animate={{ pathLength: 1 - (progress / 100) }}
                                transition={{ duration: 0.5, ease: "linear" }}
                            />
                        </svg>

                        <div className="time-readout">
                            <motion.h1
                                key={timeLeft}
                                initial={{ y: 5, opacity: 0.8 }}
                                animate={{ y: 0, opacity: 1 }}
                            >
                                {formatTime(timeLeft)}
                            </motion.h1>
                            <p className="session-status">
                                {isRunning ? 'Flow State Active' : 'Ready to Start'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Control Deck */}
                <div className="control-deck">
                    {/* Task Pill */}
                    <div className="task-floater">
                        {selectedTask ? (
                            <div className="current-task active">
                                <CheckCircle2 color={modes[sessionType].color} size={16} />
                                <span>{selectedTask.title}</span>
                                <button onClick={() => setSelectedTask(null)} className="clear-task">×</button>
                            </div>
                        ) : (
                            <button
                                className="select-task-btn"
                                onClick={() => setShowTaskSelector(!showTaskSelector)}
                            >
                                <Target size={16} />
                                <span>Select active task</span>
                            </button>
                        )}

                        <AnimatePresence>
                            {showTaskSelector && (
                                <motion.div
                                    className="task-dropdown"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                >
                                    {tasks.filter(t => t.status !== 'completed').slice(0, 5).map(task => (
                                        <button
                                            key={task.id}
                                            onClick={() => {
                                                setSelectedTask(task);
                                                setShowTaskSelector(false);
                                            }}
                                        >
                                            {task.title}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Main Controls */}
                    <div className="playback-controls">
                        <button className="control-btn secondary" onClick={() => setTimeLeft(modes[sessionType].duration * 60)}>
                            <RotateCcw size={20} />
                        </button>

                        <button
                            className="control-btn primary"
                            onClick={toggleTimer}
                            style={{ boxShadow: isRunning ? `0 0 30px ${modes[sessionType].color}60` : 'none' }}
                        >
                            {isRunning ? <Pause size={32} fill="white" /> : <Play size={32} fill="white" className="play-icon" />}
                        </button>

                        <div className="sound-dropdown-trigger">
                            <button
                                className={`control-btn secondary ${ambientSound ? 'active' : ''}`}
                                onClick={() => setSoundEnabled(!soundEnabled)}
                            >
                                {ambientSound ? <Volume2 size={20} /> : <Music size={20} />}
                            </button>

                            <div className="soundscapes-menu">
                                {soundscapes.map(sound => (
                                    <button
                                        key={sound.id}
                                        className={`sound-item ${ambientSound === sound.id ? 'active' : ''}`}
                                        onClick={() => selectAmbient(sound.id)}
                                    >
                                        <sound.icon size={16} />
                                        <span>{sound.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Footer */}
                <div className="timer-stats">
                    <div className="stat-item">
                        <Zap size={14} className="stat-icon" />
                        <span>{dailySessions} Sessions</span>
                    </div>
                    <div className="stat-divider"></div>
                    <div className="stat-item">
                        <TrendingUp size={14} className="stat-icon" />
                        <span>{Math.floor(totalMinutes)}m Focused</span>
                    </div>
                </div>

                {/* Audio Elements */}
                <audio ref={audioRef} src="https://assets.mixkit.co/sfx/preview/mixkit-simple-notification-26.mp3" />
                {ambientSound && (
                    <audio
                        ref={ambientRef}
                        src={soundscapes.find(s => s.id === ambientSound)?.url}
                        loop
                    />
                )}

            </div>

            {/* Settings Panel Overlay */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div
                        className="settings-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowSettings(false)}
                    >
                        <motion.div
                            className="settings-card"
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <h3>Timer Preference</h3>

                            <div className="setting-group">
                                <label>Focus Duration</label>
                                <input
                                    type="range"
                                    min="5" max="60"
                                    value={pomodoroSettings.workDuration}
                                    onChange={(e) => setPomodoroSettings({ ...pomodoroSettings, workDuration: e.target.value })}
                                />
                                <span>{pomodoroSettings.workDuration}m</span>
                            </div>

                            <div className="setting-group">
                                <label>Break Duration</label>
                                <input
                                    type="range"
                                    min="1" max="30"
                                    value={pomodoroSettings.shortBreak}
                                    onChange={(e) => setPomodoroSettings({ ...pomodoroSettings, shortBreak: e.target.value })}
                                />
                                <span>{pomodoroSettings.shortBreak}m</span>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PomodoroTimer;

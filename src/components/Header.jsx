import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    CheckSquare, Command, Palette, Settings, User, Bell,
    ChevronDown, Sparkles
} from 'lucide-react';
import useAppStore from '../store/useAppStore';
import '../styles/Header.css';

const Header = ({ onThemeClick, onSettingsClick }) => {
    const { setCommandPaletteOpen, user = {} } = useAppStore();
    const location = useLocation();
    const [showUserMenu, setShowUserMenu] = useState(false);

    const isActive = (path) => location.pathname === path;

    const navItems = [
        { path: '/dashboard', label: 'Home', emoji: '🏠' },
        { path: '/tasks', label: 'Tasks', emoji: '📝' },
        { path: '/kanban', label: 'Board', emoji: '📊' },
        { path: '/pomodoro', label: 'Focus', emoji: '⏱️' },
        { path: '/analytics', label: 'Stats', emoji: '📈' },
    ];

    return (
        <motion.header
            className="premium-header"
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 100 }}
        >
            <div className="header-glow"></div>

            <div className="header-content">
                {/* Logo */}
                <Link to="/" className="premium-logo">
                    <motion.div
                        className="logo-icon"
                        whileHover={{ rotate: 360, scale: 1.1 }}
                        transition={{ duration: 0.6 }}
                    >
                        <Sparkles size={28} />
                    </motion.div>
                    <div className="logo-text-group">
                        <span className="logo-text">ThinkFlow</span>
                        <span className="logo-subtitle">Intelligent Productivity</span>
                    </div>
                </Link>

                {/* Navigation */}
                <nav className="premium-nav">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                        >
                            <span className="nav-emoji">{item.emoji}</span>
                            <span className="nav-label">{item.label}</span>
                            {isActive(item.path) && (
                                <motion.div
                                    className="nav-indicator"
                                    layoutId="activeNav"
                                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                />
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Actions */}
                <div className="header-actions">
                    <motion.button
                        className="action-btn"
                        onClick={() => setCommandPaletteOpen(true)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Command size={18} />
                        <span className="btn-label">Quick Actions</span>
                        <kbd className="kbd">⌘K</kbd>
                    </motion.button>

                    <motion.button
                        className="icon-action"
                        onClick={onThemeClick}
                        whileHover={{ scale: 1.1, rotate: 15 }}
                        whileTap={{ scale: 0.9 }}
                        title="Customize Theme"
                    >
                        <Palette size={20} />
                    </motion.button>

                    <motion.button
                        className="icon-action"
                        onClick={onSettingsClick}
                        whileHover={{ scale: 1.1, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        title="Settings"
                    >
                        <Settings size={20} />
                    </motion.button>

                    {/* User Menu */}
                    <div className="user-menu-container">
                        <motion.button
                            className="user-trigger"
                            onClick={() => setShowUserMenu(!showUserMenu)}
                            whileHover={{ scale: 1.05 }}
                        >
                            <div className="user-avatar">
                                <User size={18} />
                            </div>
                            <div className="user-info">
                                <span className="user-level">Level {user.level}</span>
                                <span className="user-xp">{user.xp} XP</span>
                            </div>
                            <ChevronDown size={16} className={showUserMenu ? 'rotated' : ''} />
                        </motion.button>

                        {showUserMenu && (
                            <motion.div
                                className="user-dropdown"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                            >
                                <div className="dropdown-header">
                                    <div className="user-badge-large">
                                        <User size={24} />
                                    </div>
                                    <div>
                                        <div className="dropdown-name">Productivity Master</div>
                                        <div className="dropdown-streak">🔥 {user.streak} day streak</div>
                                    </div>
                                </div>
                                <div className="dropdown-divider"></div>
                                <button className="dropdown-item" onClick={onSettingsClick}>
                                    <Settings size={16} />
                                    Settings
                                </button>
                                <button className="dropdown-item">
                                    <Bell size={16} />
                                    Notifications
                                </button>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </motion.header>
    );
};

export default Header;

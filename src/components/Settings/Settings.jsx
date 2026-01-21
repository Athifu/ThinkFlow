import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Settings as SettingsIcon, User, Bell, Palette, Zap,
    Lock, Database, Moon, Sun, Volume2, VolumeX,
    Globe, Mail, Key, Download, Trash2, X
} from 'lucide-react';
import useAppStore from '../../store/useAppStore';
import Button from '../Shared/Button';
import Badge from '../Shared/Badge';
import Modal from '../Shared/Modal';
import '../../styles/Settings.css';

const Settings = ({ isOpen, onClose }) => {
    const { theme, setTheme, pomodoroSettings, setPomodoroSettings, user } = useAppStore();
    const [activeTab, setActiveTab] = useState('general');
    const [notifications, setNotifications] = useState(true);
    const [sounds, setSounds] = useState(true);

    const tabs = [
        { id: 'general', label: 'General', icon: SettingsIcon },
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'productivity', label: 'Productivity', icon: Zap },
        { id: 'account', label: 'Account', icon: User },
        { id: 'data', label: 'Data & Privacy', icon: Database },
    ];

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Settings"
            size="large"
        >
            <div className="settings-container">

                {/* Sidebar Tabs */}
                <div className="settings-sidebar">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <Icon size={20} />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Content */}
                <div className="settings-content">

                    {/* General Settings */}
                    {activeTab === 'general' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="settings-section"
                        >
                            <h3>General Settings</h3>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Language</div>
                                    <div className="setting-description">Choose your preferred language</div>
                                </div>
                                <select className="setting-select">
                                    <option>English</option>
                                    <option>Spanish</option>
                                    <option>French</option>
                                    <option>German</option>
                                </select>
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Time Zone</div>
                                    <div className="setting-description">Set your time zone</div>
                                </div>
                                <select className="setting-select">
                                    <option>(GMT-8:00) Pacific Time</option>
                                    <option>(GMT-5:00) Eastern Time</option>
                                    <option>(GMT+0:00) UTC</option>
                                    <option>(GMT+5:30) India</option>
                                </select>
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Date Format</div>
                                    <div className="setting-description">How dates are displayed</div>
                                </div>
                                <select className="setting-select">
                                    <option>MM/DD/YYYY</option>
                                    <option>DD/MM/YYYY</option>
                                    <option>YYYY-MM-DD</option>
                                </select>
                            </div>
                        </motion.div>
                    )}

                    {/* Appearance Settings */}
                    {activeTab === 'appearance' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="settings-section"
                        >
                            <h3>Appearance</h3>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Theme</div>
                                    <div className="setting-description">Choose your theme preference</div>
                                </div>
                                <div className="theme-selector">
                                    <button
                                        className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                                        onClick={() => setTheme('dark')}
                                    >
                                        <Moon size={18} />
                                        Dark
                                    </button>
                                    <button
                                        className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                                        onClick={() => setTheme('light')}
                                    >
                                        <Sun size={18} />
                                        Light
                                    </button>
                                </div>
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Font Size</div>
                                    <div className="setting-description">Adjust text size</div>
                                </div>
                                <div className="slider-container">
                                    <input type="range" min="12" max="20" defaultValue="16" className="slider" />
                                    <span className="slider-value">16px</span>
                                </div>
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Animations</div>
                                    <div className="setting-description">Enable smooth animations</div>
                                </div>
                                <label className="toggle-switch">
                                    <input type="checkbox" defaultChecked />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>
                        </motion.div>
                    )}

                    {/* Notifications Settings */}
                    {activeTab === 'notifications' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="settings-section"
                        >
                            <h3>Notifications</h3>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Push Notifications</div>
                                    <div className="setting-description">Receive push notifications</div>
                                </div>
                                <label className="toggle-switch">
                                    <input
                                        type="checkbox"
                                        checked={notifications}
                                        onChange={(e) => setNotifications(e.target.checked)}
                                    />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Sound Effects</div>
                                    <div className="setting-description">Play sounds for actions</div>
                                </div>
                                <label className="toggle-switch">
                                    <input
                                        type="checkbox"
                                        checked={sounds}
                                        onChange={(e) => setSounds(e.target.checked)}
                                    />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Task Reminders</div>
                                    <div className="setting-description">Get reminded about tasks</div>
                                </div>
                                <label className="toggle-switch">
                                    <input type="checkbox" defaultChecked />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Focus Session Alerts</div>
                                    <div className="setting-description">Alerts when focus session ends</div>
                                </div>
                                <label className="toggle-switch">
                                    <input type="checkbox" defaultChecked />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>
                        </motion.div>
                    )}

                    {/* Productivity Settings */}
                    {activeTab === 'productivity' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="settings-section"
                        >
                            <h3>Productivity Settings</h3>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Work Duration (Pomodoro)</div>
                                    <div className="setting-description">Minutes per work session</div>
                                </div>
                                <input
                                    type="number"
                                    className="setting-input number"
                                    value={pomodoroSettings.workDuration}
                                    onChange={(e) => setPomodoroSettings({
                                        ...pomodoroSettings,
                                        workDuration: parseInt(e.target.value)
                                    })}
                                    min="1"
                                    max="60"
                                />
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Short Break</div>
                                    <div className="setting-description">Minutes for short breaks</div>
                                </div>
                                <input
                                    type="number"
                                    className="setting-input number"
                                    value={pomodoroSettings.shortBreak}
                                    onChange={(e) => setPomodoroSettings({
                                        ...pomodoroSettings,
                                        shortBreak: parseInt(e.target.value)
                                    })}
                                    min="1"
                                    max="30"
                                />
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Long Break</div>
                                    <div className="setting-description">Minutes for long breaks</div>
                                </div>
                                <input
                                    type="number"
                                    className="setting-input number"
                                    value={pomodoroSettings.longBreak}
                                    onChange={(e) => setPomodoroSettings({
                                        ...pomodoroSettings,
                                        longBreak: parseInt(e.target.value)
                                    })}
                                    min="1"
                                    max="60"
                                />
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Auto-start Next Session</div>
                                    <div className="setting-description">Automatically start next Pomodoro</div>
                                </div>
                                <label className="toggle-switch">
                                    <input type="checkbox" />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>
                        </motion.div>
                    )}

                    {/* Account Settings */}
                    {activeTab === 'account' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="settings-section"
                        >
                            <h3>Account</h3>

                            <div className="account-card">
                                <div className="account-avatar">
                                    <User size={32} />
                                </div>
                                <div className="account-details">
                                    <div className="account-name">Productivity Master</div>
                                    <div className="account-email">user@thinkflow.app</div>
                                    <Badge variant="success">Level {user.level}</Badge>
                                </div>
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Email</div>
                                    <div className="setting-description">Your email address</div>
                                </div>
                                <input
                                    type="email"
                                    className="setting-input"
                                    placeholder="user@example.com"
                                />
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Password</div>
                                    <div className="setting-description">Change your password</div>
                                </div>
                                <Button variant="outline">Change Password</Button>
                            </div>
                        </motion.div>
                    )}

                    {/* Data & Privacy */}
                    {activeTab === 'data' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="settings-section"
                        >
                            <h3>Data & Privacy</h3>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Export Data</div>
                                    <div className="setting-description">Download all your data</div>
                                </div>
                                <Button variant="outline" icon={<Download size={16} />}>
                                    Export
                                </Button>
                            </div>

                            <div className="setting-item">
                                <div className="setting-info">
                                    <div className="setting-label">Clear Cache</div>
                                    <div className="setting-description">Clear local cache data</div>
                                </div>
                                <Button variant="outline">Clear Cache</Button>
                            </div>

                            <div className="setting-item danger">
                                <div className="setting-info">
                                    <div className="setting-label">Delete Account</div>
                                    <div className="setting-description">Permanently delete your account</div>
                                </div>
                                <Button variant="danger" icon={<Trash2 size={16} />}>
                                    Delete Account
                                </Button>
                            </div>
                        </motion.div>
                    )}

                </div>
            </div>
        </Modal>
    );
};

export default Settings;

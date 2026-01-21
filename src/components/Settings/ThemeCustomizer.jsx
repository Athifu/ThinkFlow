import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Palette, Type, Sliders } from 'lucide-react';
import useAppStore from '../../store/useAppStore';
import Button from '../Shared/Button';
import Modal from '../Shared/Modal';
import '../../styles/ThemeCustomizer.css';

const ThemeCustomizer = ({ isOpen, onClose }) => {
    const { theme, setTheme, accentColor, setAccentColor } = useAppStore();

    const accentColors = [
        { name: 'Indigo', value: '#6366f1' },
        { name: 'Purple', value: '#8b5cf6' },
        { name: 'Pink', value: '#ec4899' },
        { name: 'Red', value: '#ef4444' },
        { name: 'Orange', value: '#f97316' },
        { name: 'Amber', value: '#f59e0b' },
        { name: 'Green', value: '#10b981' },
        { name: 'Teal', value: '#14b8a6' },
        { name: 'Blue', value: '#3b82f6' },
        { name: 'Cyan', value: '#06b6d4' }
    ];

    const [localAccent, setLocalAccent] = useState(accentColor);

    const handleSave = () => {
        setAccentColor(localAccent);
        // Apply to CSS variable
        document.documentElement.style.setProperty('--accent-color', localAccent);
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Theme Customizer"
            size="medium"
        >
            <div className="theme-customizer">
                {/* Theme Mode */}
                <div className="customizer-section">
                    <div className="section-header">
                        <div className="section-icon">
                            <Palette size={20} />
                        </div>
                        <div>
                            <h3>Theme Mode</h3>
                            <p>Choose your preferred theme</p>
                        </div>
                    </div>

                    <div className="theme-mode-selector">
                        <button
                            className={`theme-mode-btn ${theme === 'dark' ? 'active' : ''}`}
                            onClick={() => setTheme('dark')}
                        >
                            <Moon size={20} />
                            <span>Dark</span>
                        </button>

                        <button
                            className={`theme-mode-btn ${theme === 'light' ? 'active' : ''}`}
                            onClick={() => setTheme('light')}
                        >
                            <Sun size={20} />
                            <span>Light</span>
                        </button>
                    </div>
                </div>

                {/* Accent Color */}
                <div className="customizer-section">
                    <div className="section-header">
                        <div className="section-icon">
                            <Sliders size={20} />
                        </div>
                        <div>
                            <h3>Accent Color</h3>
                            <p>Customize your accent color</p>
                        </div>
                    </div>

                    <div className="color-grid">
                        {accentColors.map(color => (
                            <button
                                key={color.value}
                                className={`color-option ${localAccent === color.value ? 'active' : ''}`}
                                style={{ backgroundColor: color.value }}
                                onClick={() => setLocalAccent(color.value)}
                                title={color.name}
                            >
                                {localAccent === color.value && (
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                        <path
                                            d="M13.3332 4L5.99984 11.3333L2.6665 8"
                                            stroke="white"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="color-preview">
                        <div className="preview-label">Preview:</div>
                        <div className="preview-elements">
                            <button
                                className="preview-button"
                                style={{ background: localAccent }}
                            >
                                Button
                            </button>
                            <div
                                className="preview-badge"
                                style={{
                                    background: `${localAccent}20`,
                                    border: `1px solid ${localAccent}50`,
                                    color: localAccent
                                }}
                            >
                                Badge
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="customizer-actions">
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={handleSave}>
                        Save Changes
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ThemeCustomizer;

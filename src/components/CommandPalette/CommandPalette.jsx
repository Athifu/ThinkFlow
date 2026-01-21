import React, { useState, useEffect, useRef } from 'react';
import { Command } from 'cmdk';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, Plus, Calendar, CheckSquare, FileText, Settings,
    Zap, Moon, Sun, BarChart3, Target, ListTodo
} from 'lucide-react';
import useAppStore from '../../store/useAppStore';
import { parseTaskInput } from '../../services/ai/nlpParser';
import '../../styles/CommandPalette.css';

const CommandPalette = () => {
    const {
        commandPaletteOpen,
        setCommandPaletteOpen,
        addTask,
        addNote,
        setTaskView,
        theme,
        setTheme
    } = useAppStore();

    const [search, setSearch] = useState('');
    const inputRef = useRef(null);

    // Keyboard shortcut (Cmd+K)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setCommandPaletteOpen(true);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [setCommandPaletteOpen]);

    // Focus input when opened
    useEffect(() => {
        if (commandPaletteOpen && inputRef.current) {
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [commandPaletteOpen]);

    const handleClose = () => {
        setCommandPaletteOpen(false);
        setSearch('');
    };

    const quickActions = [
        {
            id: 'new-task',
            name: 'Create new task',
            icon: <Plus size={18} />,
            action: () => {
                const parsed = parseTaskInput(search || 'New Task');
                addTask(parsed);
                handleClose();
            }
        },
        {
            id: 'new-note',
            name: 'Create new note',
            icon: <FileText size={18} />,
            action: () => {
                addNote({ title: search || 'New Note', content: '' });
                handleClose();
            }
        }
    ];

    const views = [
        {
            id: 'list-view',
            name: 'Switch to List View',
            icon: <ListTodo size={18} />,
            action: () => {
                setTaskView('list');
                handleClose();
            }
        },
        {
            id: 'kanban-view',
            name: 'Switch to Kanban View',
            icon: <BarChart3 size={18} />,
            action: () => {
                setTaskView('kanban');
                handleClose();
            }
        },
        {
            id: 'calendar-view',
            name: 'Switch to Calendar View',
            icon: <Calendar size={18} />,
            action: () => {
                setTaskView('calendar');
                handleClose();
            }
        }
    ];

    const preferences = [
        {
            id: 'toggle-theme',
            name: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
            icon: theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />,
            action: () => {
                setTheme(theme === 'dark' ? 'light' : 'dark');
                handleClose();
            }
        }
    ];

    return (
        <AnimatePresence>
            {commandPaletteOpen && (
                <div className="command-palette-overlay" onClick={handleClose}>
                    <motion.div
                        className="command-palette-container"
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        transition={{ duration: 0.15 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Command className="command-palette" label="Command Menu">
                            <div className="command-input-wrapper">
                                <Search className="command-search-icon" size={18} />
                                <Command.Input
                                    ref={inputRef}
                                    value={search}
                                    onValueChange={setSearch}
                                    placeholder="Type a command or search..."
                                    className="command-input"
                                />
                            </div>

                            <Command.List className="command-list">
                                <Command.Empty className="command-empty">
                                    No results found.
                                </Command.Empty>

                                <Command.Group heading="Quick Actions" className="command-group">
                                    {quickActions.map(action => (
                                        <Command.Item
                                            key={action.id}
                                            onSelect={action.action}
                                            className="command-item"
                                        >
                                            {action.icon}
                                            <span>{action.name}</span>
                                        </Command.Item>
                                    ))}
                                </Command.Group>

                                <Command.Group heading="Views" className="command-group">
                                    {views.map(view => (
                                        <Command.Item
                                            key={view.id}
                                            onSelect={view.action}
                                            className="command-item"
                                        >
                                            {view.icon}
                                            <span>{view.name}</span>
                                        </Command.Item>
                                    ))}
                                </Command.Group>

                                <Command.Group heading="Preferences" className="command-group">
                                    {preferences.map(pref => (
                                        <Command.Item
                                            key={pref.id}
                                            onSelect={pref.action}
                                            className="command-item"
                                        >
                                            {pref.icon}
                                            <span>{pref.name}</span>
                                        </Command.Item>
                                    ))}
                                </Command.Group>
                            </Command.List>

                            <div className="command-footer">
                                <kbd>↑↓</kbd> Navigate
                                <kbd>↵</kbd> Select
                                <kbd>esc</kbd> Close
                            </div>
                        </Command>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CommandPalette;

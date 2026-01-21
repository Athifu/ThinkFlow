import { useEffect } from 'react';
import useAppStore from '../store/useAppStore';

// Keyboard shortcut map
const shortcuts = {
    // Global
    'mod+k': 'toggleCommandPalette',
    'mod+/': 'showKeyboardShortcuts',
    'mod+b': 'toggleSidebar',

    // Tasks
    'mod+n': 'newTask',
    'mod+shift+n': 'newNote',
    'c': 'completeTask',
    'e': 'editTask',
    'd': 'deleteTask',

    // Focus
    'mod+f': 'toggleFocusMode',
    'mod+p': 'startPomodoro',

    // Navigation
    '1': 'goToDashboard',
    '2': 'goToTasks',
    '3': 'goToNotes',
    '4': 'goToAnalytics',

    // Views
    'v l': 'listView',
    'v k': 'kanbanView',
    'v c': 'calendarView',
    'v m': 'matrixView',

    // Quick Actions
    '/': 'search',
    '?': 'help',
    'esc': 'close'
};

const useKeyboardShortcuts = (callbacks = {}) => {
    const {
        toggleCommandPalette,
        toggleSidebar,
        toggleFocusMode,
        setTaskView
    } = useAppStore();

    useEffect(() => {
        const handleKeyDown = (event) => {
            const { key, ctrlKey, metaKey, shiftKey, altKey, target } = event;

            // Ignore if typing in input/textarea
            if (
                target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.isContentEditable
            ) {
                // Only allow certain shortcuts while typing
                if (key === 'Escape') {
                    target.blur();
                    event.preventDefault();
                }
                return;
            }

            const mod = ctrlKey || metaKey;
            let shortcutKey = '';

            // Build shortcut string
            if (mod) shortcutKey += 'mod+';
            if (shiftKey) shortcutKey += 'shift+';
            if (altKey) shortcutKey += 'alt+';
            shortcutKey += key.toLowerCase();

            // Execute built-in shortcuts
            switch (shortcutKey) {
                case 'mod+k':
                    event.preventDefault();
                    toggleCommandPalette();
                    break;

                case 'mod+b':
                    event.preventDefault();
                    toggleSidebar();
                    break;

                case 'mod+f':
                    event.preventDefault();
                    toggleFocusMode();
                    break;

                case 'mod+shift+l':
                    event.preventDefault();
                    setTaskView('list');
                    break;

                case 'mod+shift+k':
                    event.preventDefault();
                    setTaskView('kanban');
                    break;

                case 'mod+shift+c':
                    event.preventDefault();
                    setTaskView('calendar');
                    break;

                case 'escape':
                    if (callbacks.onEscape) {
                        event.preventDefault();
                        callbacks.onEscape();
                    }
                    break;

                case '/':
                    event.preventDefault();
                    if (callbacks.onSearch) {
                        callbacks.onSearch();
                    }
                    break;

                default:
                    // Check for custom callbacks
                    if (callbacks[shortcutKey]) {
                        event.preventDefault();
                        callbacks[shortcutKey]();
                    }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [callbacks, toggleCommandPalette, toggleSidebar, toggleFocusMode, setTaskView]);
};

export default useKeyboardShortcuts;

// Export shortcut descriptions for help menu
export const shortcutDescriptions = [
    {
        category: 'Global',
        shortcuts: [
            { keys: ['⌘', 'K'], description: 'Open command palette' },
            { keys: ['⌘', 'B'], description: 'Toggle sidebar' },
            { keys: ['⌘', 'F'], description: 'Toggle focus mode' },
            { keys: ['/'], description: 'Search' },
            { keys: ['?'], description: 'Show keyboard shortcuts' },
            { keys: ['Esc'], description: 'Close/Cancel' }
        ]
    },
    {
        category: 'Tasks',
        shortcuts: [
            { keys: ['⌘', 'N'], description: 'New task' },
            { keys: ['⌘', '⇧', 'N'], description: 'New note' },
            { keys: ['C'], description: 'Complete task' },
            { keys: ['E'], description: 'Edit task' },
            { keys: ['D'], description: 'Delete task' }
        ]
    },
    {
        category: 'Views',
        shortcuts: [
            { keys: ['⌘', '⇧', 'L'], description: 'List view' },
            { keys: ['⌘', '⇧', 'K'], description: 'Kanban view' },
            { keys: ['⌘', '⇧', 'C'], description: 'Calendar view' }
        ]
    },
    {
        category: 'Focus',
        shortcuts: [
            { keys: ['⌘', 'P'], description: 'Start Pomodoro' },
            { keys: ['⌘', 'F'], description: 'Enter focus mode' }
        ]
    }
];

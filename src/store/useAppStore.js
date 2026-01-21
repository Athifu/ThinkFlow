import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAppStore = create(
    persist(
        (set, get) => ({
            // Theme & UI State
            theme: 'dark',
            accentColor: '#6366f1',
            sidebarOpen: true,
            commandPaletteOpen: false,

            // Focus Mode
            focusMode: false,
            currentFocusSession: null,
            sessionHistory: [], // New: Store completed sessions
            pomodoroSettings: {
                workDuration: 25,
                shortBreak: 5,
                longBreak: 15,
                sessionsBeforeLongBreak: 4
            },

            // User Data
            user: {
                name: 'ATHIF',
                avatar: null,
                level: 1,
                xp: 0,
                streak: 0
            },

            // ... (Tasks State remains same)

            // Actions - Focus Mode
            toggleFocusMode: () => set((state) => ({ focusMode: !state.focusMode })),
            setFocusMode: (enabled) => set({ focusMode: enabled }),
            startFocusSession: (session) => set({ currentFocusSession: session }),
            endFocusSession: () => set({ currentFocusSession: null }),
            addSession: (session) => set((state) => ({
                sessionHistory: [session, ...state.sessionHistory]
            })),
            updatePomodoroSettings: (settings) =>
                set((state) => ({
                    pomodoroSettings: { ...state.pomodoroSettings, ...settings }
                })),

            // Actions - Tasks
            setTasks: (tasks) => set({ tasks }),
            addTask: (task) => set((state) => ({
                tasks: [...state.tasks, { ...task, id: Date.now() }]
            })),
            updateTask: (id, updates) => set((state) => ({
                tasks: state.tasks.map(task =>
                    task.id === id ? { ...task, ...updates } : task
                )
            })),
            deleteTask: (id) => set((state) => ({
                tasks: state.tasks.filter(task => task.id !== id)
            })),
            setSelectedTask: (task) => set({ selectedTask: task }),
            setTaskView: (view) => set({ taskView: view }),
            setTaskFilters: (filters) => set((state) => ({
                taskFilters: { ...state.taskFilters, ...filters }
            })),
            toggleTaskComplete: (id) => set((state) => ({
                tasks: state.tasks.map(task =>
                    task.id === id
                        ? { ...task, status: task.status === 'completed' ? 'todo' : 'completed' }
                        : task
                )
            })),

            // Actions - Projects
            addProject: (project) => set((state) => ({
                projects: [...state.projects, { ...project, id: Date.now() }]
            })),
            updateProject: (id, updates) => set((state) => ({
                projects: state.projects.map(project =>
                    project.id === id ? { ...project, ...updates } : project
                )
            })),
            deleteProject: (id) => set((state) => ({
                projects: state.projects.filter(project => project.id !== id)
            })),

            // Actions - Notes
            setNotes: (notes) => set({ notes }),
            addNote: (note) => set((state) => ({
                notes: [...state.notes, { ...note, id: Date.now() }]
            })),
            updateNote: (id, updates) => set((state) => ({
                notes: state.notes.map(note =>
                    note.id === id ? { ...note, ...updates } : note
                )
            })),
            deleteNote: (id) => set((state) => ({
                notes: state.notes.filter(note => note.id !== id)
            })),
            setSelectedNote: (note) => set({ selectedNote: note }),

            // Actions - Analytics
            updateAnalytics: (data) => set((state) => ({
                analytics: { ...state.analytics, ...data }
            })),
            incrementFocusScore: (amount) => set((state) => ({
                analytics: {
                    ...state.analytics,
                    focusScore: Math.min(100, state.analytics.focusScore + amount)
                }
            })),

            // Actions - User
            updateUser: (data) => set((state) => ({
                user: { ...state.user, ...data }
            })),
            addXP: (amount) => set((state) => {
                const newXP = state.user.xp + amount;
                const newLevel = Math.floor(newXP / 1000) + 1;
                return {
                    user: { ...state.user, xp: newXP, level: newLevel }
                };
            }),
            incrementStreak: () => set((state) => ({
                user: { ...state.user, streak: state.user.streak + 1 }
            })),

            // Actions - Habits
            addHabit: (habit) => set((state) => ({
                habits: [...state.habits, { ...habit, id: Date.now() }]
            })),
            toggleHabitComplete: (id, date) => set((state) => ({
                habits: state.habits.map(habit => {
                    if (habit.id === id) {
                        const completedDates = habit.completedDates || [];
                        const dateIndex = completedDates.indexOf(date);
                        if (dateIndex > -1) {
                            completedDates.splice(dateIndex, 1);
                        } else {
                            completedDates.push(date);
                        }
                        return { ...habit, completedDates };
                    }
                    return habit;
                })
            })),

            // Actions - Goals
            addGoal: (goal) => set((state) => ({
                goals: [...state.goals, { ...goal, id: Date.now() }]
            })),
            updateGoalProgress: (id, progress) => set((state) => ({
                goals: state.goals.map(goal =>
                    goal.id === id ? { ...goal, current: progress } : goal
                )
            })),

            // Actions - Achievements
            unlockAchievement: (achievement) => set((state) => ({
                unlockedAchievements: [...state.unlockedAchievements, {
                    ...achievement,
                    unlockedAt: new Date().toISOString()
                }]
            })),

            // Actions - Notifications
            addNotification: (notification) => set((state) => ({
                notifications: [...state.notifications, {
                    ...notification,
                    id: Date.now(),
                    read: false
                }]
            })),
            markNotificationRead: (id) => set((state) => ({
                notifications: state.notifications.map(notif =>
                    notif.id === id ? { ...notif, read: true } : notif
                )
            })),
            clearNotifications: () => set({ notifications: [] }),

            // Actions - Settings
            updateSettings: (category, settings) => set((state) => ({
                settings: {
                    ...state.settings,
                    [category]: { ...state.settings[category], ...settings }
                }
            })),

            // Actions - Command Palette
            toggleCommandPalette: () => set((state) => ({
                commandPaletteOpen: !state.commandPaletteOpen
            })),
            setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

            // Reset all data
            resetStore: () => set({
                tasks: [],
                notes: [],
                habits: [],
                goals: [],
                projects: [],
                analytics: {
                    focusScore: 0,
                    tasksCompleted: 0,
                    totalFocusTime: 0,
                    streak: 0
                }
            })
        }),
        {
            name: 'thinkflow-storage',
            partialize: (state) => ({
                theme: state.theme,
                accentColor: state.accentColor,
                user: state.user,
                categories: state.categories,
                pomodoroSettings: state.pomodoroSettings,
                settings: state.settings,
                tasks: state.tasks,
                projects: state.projects,
                notes: state.notes,
                sessionHistory: state.sessionHistory,
                habits: state.habits,
                goals: state.goals,
                analytics: state.analytics
            })
        }
    )
);

export default useAppStore;

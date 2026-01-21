import Dexie from 'dexie';

// Initialize IndexedDB database
export const db = new Dexie('ThinkFlowDB');

// Define database schema
db.version(1).stores({
    tasks: '++id, title, status, priority, dueDate, createdAt, updatedAt, categoryId, projectId, userId',
    projects: '++id, name, color, createdAt, userId',
    categories: '++id, name, color, icon',
    notes: '++id, title, content, createdAt, updatedAt, tags, folderId',
    folders: '++id, name, parentId',
    habits: '++id, name, frequency, createdAt, completedDates',
    focusSessions: '++id, type, duration, startTime, endTime, taskId',
    analytics: '++id, date, focusScore, tasksCompleted, focusTime, breakTime',
    achievements: '++id, type, unlockedAt, name, description',
    settings: 'key, value',
    goals: '++id, title, target, current, deadline, createdAt',
    tags: '++id, name, color'
});

// Task operations
export const taskOperations = {
    async getAllTasks() {
        return await db.tasks.toArray();
    },

    async getTaskById(id) {
        return await db.tasks.get(id);
    },

    async addTask(task) {
        return await db.tasks.add({
            ...task,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: task.status || 'todo'
        });
    },

    async updateTask(id, updates) {
        return await db.tasks.update(id, {
            ...updates,
            updatedAt: new Date().toISOString()
        });
    },

    async deleteTask(id) {
        return await db.tasks.delete(id);
    },

    async getTasksByStatus(status) {
        return await db.tasks.where('status').equals(status).toArray();
    },

    async getTasksByPriority(priority) {
        return await db.tasks.where('priority').equals(priority).toArray();
    },

    async searchTasks(query) {
        return await db.tasks
            .filter(task =>
                task.title.toLowerCase().includes(query.toLowerCase()) ||
                (task.description && task.description.toLowerCase().includes(query.toLowerCase()))
            )
            .toArray();
    }
};

// Note operations
export const noteOperations = {
    async getAllNotes() {
        return await db.notes.toArray();
    },

    async addNote(note) {
        return await db.notes.add({
            ...note,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
    },

    async updateNote(id, updates) {
        return await db.notes.update(id, {
            ...updates,
            updatedAt: new Date().toISOString()
        });
    },

    async deleteNote(id) {
        return await db.notes.delete(id);
    }
};

// Analytics operations
export const analyticsOperations = {
    async addAnalyticsEntry(data) {
        return await db.analytics.add({
            ...data,
            date: new Date().toISOString()
        });
    },

    async getAnalyticsByDateRange(startDate, endDate) {
        return await db.analytics
            .where('date')
            .between(startDate, endDate)
            .toArray();
    },

    async getTodayAnalytics() {
        const today = new Date().toISOString().split('T')[0];
        return await db.analytics
            .where('date')
            .startsWith(today)
            .first();
    }
};

// Settings operations
export const settingsOperations = {
    async getSetting(key) {
        const setting = await db.settings.get(key);
        return setting ? setting.value : null;
    },

    async setSetting(key, value) {
        return await db.settings.put({ key, value });
    },

    async getAllSettings() {
        const settings = await db.settings.toArray();
        return settings.reduce((acc, { key, value }) => {
            acc[key] = value;
            return acc;
        }, {});
    }
};

// Focus session operations
export const focusSessionOperations = {
    async startSession(type, taskId = null) {
        return await db.focusSessions.add({
            type,
            taskId,
            startTime: new Date().toISOString(),
            duration: 0
        });
    },

    async endSession(id) {
        const session = await db.focusSessions.get(id);
        if (session) {
            const duration = new Date() - new Date(session.startTime);
            return await db.focusSessions.update(id, {
                endTime: new Date().toISOString(),
                duration: Math.floor(duration / 1000) // in seconds
            });
        }
    },

    async getTodaySessions() {
        const today = new Date().toISOString().split('T')[0];
        return await db.focusSessions
            .where('startTime')
            .startsWith(today)
            .toArray();
    }
};

// Export/Import operations
export const dataOperations = {
    async exportAllData() {
        const data = {
            tasks: await db.tasks.toArray(),
            projects: await db.projects.toArray(),
            notes: await db.notes.toArray(),
            habits: await db.habits.toArray(),
            focusSessions: await db.focusSessions.toArray(),
            analytics: await db.analytics.toArray(),
            settings: await db.settings.toArray(),
            goals: await db.goals.toArray(),
            exportDate: new Date().toISOString()
        };
        return data;
    },

    async importData(data) {
        // Clear existing data
        await db.tasks.clear();
        await db.projects.clear();
        await db.notes.clear();
        await db.habits.clear();
        await db.focusSessions.clear();
        await db.analytics.clear();
        await db.goals.clear();

        // Import new data
        if (data.tasks) await db.tasks.bulkAdd(data.tasks);
        if (data.projects) await db.projects.bulkAdd(data.projects);
        if (data.notes) await db.notes.bulkAdd(data.notes);
        if (data.habits) await db.habits.bulkAdd(data.habits);
        if (data.focusSessions) await db.focusSessions.bulkAdd(data.focusSessions);
        if (data.analytics) await db.analytics.bulkAdd(data.analytics);
        if (data.goals) await db.goals.bulkAdd(data.goals);

        return true;
    },

    async clearAllData() {
        await db.tasks.clear();
        await db.projects.clear();
        await db.notes.clear();
        await db.habits.clear();
        await db.focusSessions.clear();
        await db.analytics.clear();
        await db.achievements.clear();
        await db.goals.clear();
        return true;
    }
};

export default db;

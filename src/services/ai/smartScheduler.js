import { parseISO, addMinutes, isWithinInterval, startOfDay, endOfDay } from 'date-fns';

/**
 * Smart task scheduler that finds optimal time slots for tasks
 */
export const scheduleTask = (task, existingTasks, userPreferences = {}) => {
    const {
        workHoursStart = 9,
        workHoursEnd = 17,
        lunchBreak = { start: 12, end: 13 },
        preferredFocusHours = [9, 10, 11, 14, 15]
    } = userPreferences;

    const suggestedSlots = [];
    const today = new Date();

    // Estimate task duration (if not provided)
    const estimatedDuration = task.estimatedDuration || estimateDuration(task);

    // Check each hour of the day
    for (let hour = workHoursStart; hour < workHoursEnd; hour++) {
        // Skip lunch break
        if (hour >= lunchBreak.start && hour < lunchBreak.end) continue;

        const slotStart = new Date(today);
        slotStart.setHours(hour, 0, 0, 0);
        const slotEnd = addMinutes(slotStart, estimatedDuration);

        // Check if slot conflicts with existing tasks
        const hasConflict = existingTasks.some(existingTask => {
            if (!existingTask.scheduledTime) return false;

            const taskStart = parseISO(existingTask.scheduledTime);
            const taskEnd = addMinutes(taskStart, existingTask.estimatedDuration || 60);

            return isWithinInterval(slotStart, { start: taskStart, end: taskEnd }) ||
                isWithinInterval(slotEnd, { start: taskStart, end: taskEnd });
        });

        if (!hasConflict) {
            const score = calculateSlotScore(hour, task, preferredFocusHours);
            suggestedSlots.push({
                startTime: slotStart.toISOString(),
                endTime: slotEnd.toISOString(),
                score,
                reason: getSlotReason(hour, task, preferredFocusHours)
            });
        }
    }

    // Sort by score (highest first)
    return suggestedSlots.sort((a, b) => b.score - a.score);
};

/**
 * Estimate task duration based on title and priority
 */
const estimateDuration = (task) => {
    let baseDuration = 30; // minutes

    // Adjust based on priority
    if (task.priority === 'high') baseDuration = 60;
    if (task.priority === 'low') baseDuration = 20;

    // Adjust based on keywords
    const longKeywords = ['research', 'write', 'create', 'develop', 'design'];
    const shortKeywords = ['call', 'email', 'review', 'check'];

    const titleLower = task.title.toLowerCase();

    if (longKeywords.some(kw => titleLower.includes(kw))) {
        baseDuration *= 2;
    } else if (shortKeywords.some(kw => titleLower.includes(kw))) {
        baseDuration *= 0.5;
    }

    return baseDuration;
};

/**
 * Calculate score for a time slot
 */
const calculateSlotScore = (hour, task, preferredHours) => {
    let score = 50; // base score

    // Bonus for preferred hours
    if (preferredHours.includes(hour)) {
        score += 30;
    }

    // High priority tasks -> morning
    if (task.priority === 'high' && hour < 12) {
        score += 20;
    }

    // Creative tasks -> morning
    const creativeKeywords = ['design', 'write', 'create', 'brainstorm'];
    if (creativeKeywords.some(kw => task.title.toLowerCase().includes(kw)) && hour < 12) {
        score += 15;
    }

    // Routine tasks -> afternoon
    const routineKeywords = ['email', 'review', 'respond', 'organize'];
    if (routineKeywords.some(kw => task.title.toLowerCase().includes(kw)) && hour >= 14) {
        score += 15;
    }

    return score;
};

/**
 * Get human-readable reason for slot suggestion
 */
const getSlotReason = (hour, task, preferredHours) => {
    if (preferredHours.includes(hour)) {
        return 'Matches your peak productivity hours';
    }

    if (task.priority === 'high' && hour < 12) {
        return 'High-priority tasks are best tackled in the morning';
    }

    if (hour < 10) {
        return 'Early morning for fresh mind';
    }

    if (hour >= 14 && hour < 16) {
        return 'Good afternoon slot';
    }

    return 'Available time slot';
};

/**
 * Auto-adjust schedule when conflicts arise
 */
export const resolveScheduleConflicts = (tasks) => {
    const resolved = [];
    const conflicts = [];

    // Sort by priority and due date
    const sortedTasks = [...tasks].sort((a, b) => {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        const aPriority = priorityWeight[a.priority] || 2;
        const bPriority = priorityWeight[b.priority] || 2;

        if (aPriority !== bPriority) return bPriority - aPriority;

        if (a.dueDate && b.dueDate) {
            return new Date(a.dueDate) - new Date(b.dueDate);
        }

        return 0;
    });

    sortedTasks.forEach(task => {
        if (!task.scheduledTime) {
            resolved.push(task);
            return;
        }

        const hasConflict = resolved.some(resolvedTask => {
            if (!resolvedTask.scheduledTime) return false;

            const taskStart = parseISO(task.scheduledTime);
            const taskEnd = addMinutes(taskStart, task.estimatedDuration || 60);
            const resolvedStart = parseISO(resolvedTask.scheduledTime);
            const resolvedEnd = addMinutes(resolvedStart, resolvedTask.estimatedDuration || 60);

            return isWithinInterval(taskStart, { start: resolvedStart, end: resolvedEnd }) ||
                isWithinInterval(taskEnd, { start: resolvedStart, end: resolvedEnd });
        });

        if (hasConflict) {
            conflicts.push(task);
        } else {
            resolved.push(task);
        }
    });

    return {
        resolved,
        conflicts,
        needsRescheduling: conflicts.length > 0
    };
};

/**
 * Suggest task batching for similar tasks
 */
export const suggestTaskBatching = (tasks) => {
    const batches = {};

    tasks.forEach(task => {
        const category = task.category || 'uncategorized';
        if (!batches[category]) {
            batches[category] = [];
        }
        batches[category].push(task);
    });

    const suggestions = [];

    Object.entries(batches).forEach(([category, categoryTasks]) => {
        if (categoryTasks.length >= 3) {
            const estimatedTime = categoryTasks.reduce(
                (sum, t) => sum + (t.estimatedDuration || 30),
                0
            );

            suggestions.push({
                category,
                tasks: categoryTasks,
                estimatedTime,
                benefit: 'Batching similar tasks reduces context switching and improves focus'
            });
        }
    });

    return suggestions;
};

export default {
    scheduleTask,
    resolveScheduleConflicts,
    suggestTaskBatching
};

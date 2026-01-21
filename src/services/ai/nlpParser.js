import { format, parseISO, isToday, isTomorrow, isPast, addDays } from 'date-fns';

// Natural language date patterns
const datePatterns = [
    { pattern: /today/i, fn: () => new Date() },
    { pattern: /tomorrow/i, fn: () => addDays(new Date(), 1) },
    { pattern: /next week/i, fn: () => addDays(new Date(), 7) },
    { pattern: /(\d+)\s*days?/i, fn: (match) => addDays(new Date(), parseInt(match[1])) },
    { pattern: /monday|mon/i, fn: () => getNextWeekday(1) },
    { pattern: /tuesday|tue/i, fn: () => getNextWeekday(2) },
    { pattern: /wednesday|wed/i, fn: () => getNextWeekday(3) },
    { pattern: /thursday|thu/i, fn: () => getNextWeekday(4) },
    { pattern: /friday|fri/i, fn: () => getNextWeekday(5) },
    { pattern: /saturday|sat/i, fn: () => getNextWeekday(6) },
    { pattern: /sunday|sun/i, fn: () => getNextWeekday(0) }
];

// Priority keywords
const priorityKeywords = {
    high: ['urgent', 'important', 'asap', 'critical', 'high', '!!!', 'priority'],
    medium: ['medium', 'normal', '!!'],
    low: ['low', 'someday', 'maybe', '!']
};

// Category keywords
const categoryKeywords = {
    work: ['work', 'office', 'meeting', 'project', 'client', 'deadline'],
    personal: ['personal', 'home', 'family', 'friend'],
    health: ['health', 'gym', 'workout', 'exercise', 'doctor', 'fitness'],
    learning: ['learn', 'study', 'read', 'course', 'tutorial', 'book']
};

const getNextWeekday = (targetDay) => {
    const today = new Date();
    const currentDay = today.getDay();
    let daysUntilTarget = targetDay - currentDay;

    if (daysUntilTarget <= 0) {
        daysUntilTarget += 7;
    }

    return addDays(today, daysUntilTarget);
};

/**
 * Parse natural language input into a task object
 * Example inputs:
 * - "Finish report by tomorrow !high"
 * - "Call mom next monday"
 * - "Workout 3 days from now"
 */
export const parseTaskInput = (input) => {
    const task = {
        title: input,
        priority: 'medium',
        dueDate: null,
        category: null,
        tags: []
    };

    let cleanedInput = input;

    // Extract priority
    for (const [priority, keywords] of Object.entries(priorityKeywords)) {
        for (const keyword of keywords) {
            const regex = new RegExp(`\\b${keyword}\\b|${keyword}`, 'gi');
            if (regex.test(cleanedInput)) {
                task.priority = priority;
                cleanedInput = cleanedInput.replace(regex, '').trim();
                break;
            }
        }
    }

    // Extract date
    for (const { pattern, fn } of datePatterns) {
        const match = cleanedInput.match(pattern);
        if (match) {
            task.dueDate = fn(match).toISOString();
            cleanedInput = cleanedInput.replace(pattern, '').trim();
            break;
        }
    }

    // Extract category
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
        for (const keyword of keywords) {
            const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
            if (regex.test(cleanedInput)) {
                task.category = category;
                break;
            }
        }
        if (task.category) break;
    }

    // Extract tags (words starting with #)
    const tagMatches = cleanedInput.match(/#[\w]+/g);
    if (tagMatches) {
        task.tags = tagMatches.map(tag => tag.substring(1));
        cleanedInput = cleanedInput.replace(/#[\w]+/g, '').trim();
    }

    // Clean up title
    task.title = cleanedInput
        .replace(/\s+by\s+/gi, '')
        .replace(/\s+/g, ' ')
        .trim();

    return task;
};

/**
 * Generate smart task suggestions based on context
 */
export const generateTaskSuggestions = (tasks, currentTime = new Date()) => {
    const suggestions = [];
    const hour = currentTime.getHours();

    // Morning suggestions (6 AM - 12 PM)
    if (hour >= 6 && hour < 12) {
        suggestions.push({
            title: 'Review today\'s priorities',
            priority: 'high',
            category: 'work',
            reason: 'Morning planning helps set a productive tone'
        });

        if (!tasks.some(t => t.category === 'health')) {
            suggestions.push({
                title: 'Morning workout',
                priority: 'medium',
                category: 'health',
                reason: 'Morning exercise boosts energy'
            });
        }
    }

    // Afternoon suggestions (12 PM - 5 PM)
    if (hour >= 12 && hour < 17) {
        const uncompletedHighPriority = tasks.filter(
            t => t.priority === 'high' && t.status !== 'completed'
        );

        if (uncompletedHighPriority.length > 0) {
            suggestions.push({
                title: `Focus on: ${uncompletedHighPriority[0].title}`,
                priority: 'high',
                reason: 'High-priority task still pending'
            });
        }
    }

    // Evening suggestions (5 PM - 10 PM)
    if (hour >= 17 && hour < 22) {
        suggestions.push({
            title: 'Review today\'s accomplishments',
            priority: 'medium',
            reason: 'Evening reflection improves learning'
        });

        suggestions.push({
            title: 'Plan tomorrow\'s top 3 tasks',
            priority: 'medium',
            category: 'work',
            reason: 'Evening planning reduces morning stress'
        });
    }

    // Check for overdue tasks
    const overdueTasks = tasks.filter(t => {
        return t.dueDate && isPast(parseISO(t.dueDate)) && t.status !== 'completed';
    });

    if (overdueTasks.length > 0) {
        suggestions.push({
            title: `Reschedule or complete: ${overdueTasks[0].title}`,
            priority: 'high',
            reason: `${overdueTasks.length} overdue task(s)`
        });
    }

    return suggestions;
};

/**
 * Auto-categorize task based on title and description
 */
export const autoCategorizeTask = (task) => {
    const text = `${task.title} ${task.description || ''}`.toLowerCase();

    for (const [category, keywords] of Object.entries(categoryKeywords)) {
        for (const keyword of keywords) {
            if (text.includes(keyword)) {
                return category;
            }
        }
    }

    return 'personal'; // default category
};

/**
 * Smart scheduling - suggest optimal time for task
 */
export const suggestOptimalTime = (task, userEnergyPattern = null) => {
    // Default energy pattern (high in morning, dip after lunch, medium evening)
    const defaultPattern = {
        morning: 0.9,    // 6 AM - 12 PM
        afternoon: 0.7,  // 12 PM - 5 PM
        evening: 0.6     // 5 PM - 10 PM
    };

    const pattern = userEnergyPattern || defaultPattern;

    // High priority tasks -> highest energy time
    if (task.priority === 'high') {
        return {
            timeSlot: 'morning',
            reason: 'High-priority tasks are best tackled when energy is highest'
        };
    }

    // Creative tasks -> morning when mind is fresh
    const creativeKeywords = ['design', 'write', 'create', 'brainstorm', 'plan'];
    if (creativeKeywords.some(kw => task.title.toLowerCase().includes(kw))) {
        return {
            timeSlot: 'morning',
            reason: 'Creative work benefits from a fresh mind'
        };
    }

    // Routine/admin tasks -> afternoon or evening
    const routineKeywords = ['email', 'respond', 'review', 'organize', 'file'];
    if (routineKeywords.some(kw => task.title.toLowerCase().includes(kw))) {
        return {
            timeSlot: 'afternoon',
            reason: 'Routine tasks can be done during lower-energy periods'
        };
    }

    return {
        timeSlot: 'afternoon',
        reason: 'Standard task scheduling'
    };
};

export default {
    parseTaskInput,
    generateTaskSuggestions,
    autoCategorizeTask,
    suggestOptimalTime
};

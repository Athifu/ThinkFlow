import { parseISO, differenceInMinutes, isWithinInterval, startOfHour, endOfHour } from 'date-fns';

/**
 * Calculate productivity insights from task and focus data
 */
export const calculateProductivityInsights = (tasks, focusSessions, analytics) => {
    const insights = [];

    // 1. Completion Rate Insight
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    if (completionRate > 80) {
        insights.push({
            type: 'success',
            title: 'Excellent Completion Rate',
            message: `You\'re completing ${completionRate.toFixed(0)}% of your tasks!`,
            score: 10,
            icon: '🎯'
        });
    } else if (completionRate < 40) {
        insights.push({
            type: 'warning',
            title: 'Low Completion Rate',
            message: `Only ${completionRate.toFixed(0)}% of tasks completed. Consider reducing task count or breaking them into smaller pieces.`,
            score: 3,
            icon: '⚠️',
            action: 'Review your task list and prioritize'
        });
    }

    // 2. Peak Performance Hours
    const performanceByHour = {};
    focusSessions.forEach(session => {
        const hour = new Date(session.startTime).getHours();
        performanceByHour[hour] = (performanceByHour[hour] || 0) + session.duration;
    });

    const peakHour = Object.entries(performanceByHour)
        .sort(([, a], [, b]) => b - a)[0];

    if (peakHour) {
        const hourLabel = formatHourRange(parseInt(peakHour[0]));
        insights.push({
            type: 'info',
            title: 'Peak Performance Window',
            message: `You\'re most productive during ${hourLabel}`,
            score: 8,
            icon: '⏰',
            action: `Schedule important tasks during ${hourLabel}`
        });
    }

    // 3. Focus Consistency
    const avgSessionDuration = focusSessions.length > 0
        ? focusSessions.reduce((sum, s) => sum + s.duration, 0) / focusSessions.length
        : 0;

    if (avgSessionDuration > 1200) { // 20 minutes
        insights.push({
            type: 'success',
            title: 'Great Focus Duration',
            message: `Average focus session: ${Math.round(avgSessionDuration / 60)} minutes`,
            score: 9,
            icon: '🎯'
        });
    } else if (avgSessionDuration < 600 && focusSessions.length > 0) {
        insights.push({
            type: 'tip',
            title: 'Short Focus Sessions',
            message: 'Try the Pomodoro technique (25 min) to build longer focus periods',
            score: 5,
            icon: '🍅',
            action: 'Start a Pomodoro session'
        });
    }

    // 4. Task Priority Balance
    const priorityCounts = {
        high: tasks.filter(t => t.priority === 'high').length,
        medium: tasks.filter(t => t.priority === 'medium').length,
        low: tasks.filter(t => t.priority === 'low').length
    };

    if (priorityCounts.high > totalTasks * 0.5) {
        insights.push({
            type: 'warning',
            title: 'Too Many High-Priority Tasks',
            message: `${priorityCounts.high} high-priority tasks may cause stress. Try to limit to 3-5.`,
            score: 4,
            icon: '🔥',
            action: 'Re-evaluate task priorities'
        });
    }

    // 5. Overdue Tasks Warning
    const overdueTasks = tasks.filter(t => {
        if (!t.dueDate || t.status === 'completed') return false;
        return new Date(t.dueDate) < new Date();
    });

    if (overdueTasks.length > 0) {
        insights.push({
            type: 'alert',
            title: 'Overdue Tasks',
            message: `${overdueTasks.length} task(s) are overdue`,
            score: 2,
            icon: '⏱️',
            action: 'Review overdue tasks',
            data: overdueTasks.slice(0, 3)
        });
    }

    // 6. Streak Analysis
    if (analytics.streak > 7) {
        insights.push({
            type: 'success',
            title: 'Amazing Streak!',
            message: `${analytics.streak} days of consistent productivity! 🔥`,
            score: 10,
            icon: '🔥'
        });
    }

    // 7. Work-Life Balance
    const workTasks = tasks.filter(t => t.category === 'work').length;
    const personalTasks = tasks.filter(t => t.category === 'personal' || t.category === 'health').length;

    if (workTasks > personalTasks * 3) {
        insights.push({
            type: 'tip',
            title: 'Work-Life Balance',
            message: 'Consider adding more personal and health-related tasks',
            score: 6,
            icon: '⚖️',
            action: 'Add a personal goal'
        });
    }

    return insights.sort((a, b) => a.score - b.score);
};

/**
 * Detect patterns in user productivity
 */
export const detectPatterns = (tasks, focusSessions, timeRange = 7) => {
    const patterns = [];

    // Pattern 1: Procrastination Detection
    const tasksCreatedVsCompleted = [];
    tasks.forEach(task => {
        if (task.createdAt && task.completedAt) {
            const timeToComplete = differenceInMinutes(
                new Date(task.completedAt),
                new Date(task.createdAt)
            );
            tasksCreatedVsCompleted.push(timeToComplete);
        }
    });

    const avgTimeToComplete = tasksCreatedVsCompleted.length > 0
        ? tasksCreatedVsCompleted.reduce((a, b) => a + b, 0) / tasksCreatedVsCompleted.length
        : 0;

    if (avgTimeToComplete > 2880) { // More than 2 days
        patterns.push({
            type: 'procrastination',
            severity: 'medium',
            description: 'Tasks are taking longer than average to complete',
            suggestion: 'Try breaking tasks into smaller, more manageable pieces'
        });
    }

    // Pattern 2: Focus Decline Detection
    if (focusSessions.length >= 5) {
        const recentSessions = focusSessions.slice(-5);
        const isDeclineDecreasing = recentSessions.every((session, i) => {
            if (i === 0) return true;
            return session.duration < recentSessions[i - 1].duration;
        });

        if (isDeclineDecreasing) {
            patterns.push({
                type: 'focus_decline',
                severity: 'high',
                description: 'Focus duration is consistently decreasing',
                suggestion: 'You might need a break or change of environment'
            });
        }
    }

    // Pattern 3: Task Hoarding
    const incompleteTasks = tasks.filter(t => t.status !== 'completed').length;
    if (incompleteTasks > 50) {
        patterns.push({
            type: 'task_hoarding',
            severity: 'medium',
            description: 'Large number of incomplete tasks',
            suggestion: 'Archive or delete tasks you\'re unlikely to complete'
        });
    }

    return patterns;
};

/**
 * Generate personalized recommendations
 */
export const generateRecommendations = (insights, patterns, user) => {
    const recommendations = [];

    // Based on insights
    const lowCompletionInsight = insights.find(i => i.title.includes('Low Completion'));
    if (lowCompletionInsight) {
        recommendations.push({
            priority: 'high',
            title: 'Reduce Task Overload',
            description: 'Focus on 3-5 important tasks per day instead of a long list',
            action: 'Review and prioritize your task list',
            impact: 'high'
        });
    }

    // Based on patterns
    const procrastinationPattern = patterns.find(p => p.type === 'procrastination');
    if (procrastinationPattern) {
        recommendations.push({
            priority: 'medium',
            title: 'Combat Procrastination',
            description: 'Use the 2-minute rule: If it takes less than 2 minutes, do it now',
            action: 'Sort tasks by estimated time',
            impact: 'medium'
        });
    }

    // General recommendations
    if (user.level < 5) {
        recommendations.push({
            priority: 'low',
            title: 'Build Your Streak',
            description: 'Complete at least one task daily to build momentum',
            action: 'Set a daily reminder',
            impact: 'medium'
        });
    }

    return recommendations;
};

/**
 * Predict productivity score for upcoming day
 */
export const predictProductivityScore = (historicalData, upcomingTasks) => {
    // Simple predictive model based on:
    // 1. Historical average
    // 2. Number of tasks scheduled
    // 3. Mix of priorities

    const avgHistoricalScore = historicalData.length > 0
        ? historicalData.reduce((sum, d) => sum + d.focusScore, 0) / historicalData.length
        : 70;

    const taskCountFactor = Math.min(1, upcomingTasks.length / 10); // Optimal: ~10 tasks
    const highPriorityCount = upcomingTasks.filter(t => t.priority === 'high').length;
    const priorityFactor = highPriorityCount > 5 ? 0.8 : 1; // Penalty for too many high-priority

    const predictedScore = avgHistoricalScore * taskCountFactor * priorityFactor;

    return {
        score: Math.round(predictedScore),
        confidence: historicalData.length > 7 ? 'high' : 'medium',
        factors: {
            historical: avgHistoricalScore,
            taskLoad: taskCountFactor,
            priorityBalance: priorityFactor
        }
    };
};

// Helper function
const formatHourRange = (hour) => {
    const period = hour < 12 ? 'AM' : 'PM';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour}:00 ${period}`;
};

export default {
    calculateProductivityInsights,
    detectPatterns,
    generateRecommendations,
    predictProductivityScore
};

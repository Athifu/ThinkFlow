import { useMemo } from 'react';
import useAppStore from '../store/useAppStore';
import { startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, parseISO, subDays } from 'date-fns';

const useAnalytics = () => {
    const { tasks = [], sessionHistory = [], user } = useAppStore();

    const calculateFocusScore = () => {
        // Simple algorithm: (Tasks Completed * 10) + (Focus Minutes / 2) + (Streak * 5)
        // Cap at 100
        const completedCount = tasks.filter(t => t.status === 'completed').length;
        const totalFocusMinutes = sessionHistory.reduce((acc, s) => acc + s.duration, 0);

        const rawScore = (completedCount * 10) + (totalFocusMinutes / 2) + (user.streak * 5);
        return Math.min(100, Math.floor(rawScore)) || 0;
    };

    const getInsights = () => {
        const insights = [];
        const completedCount = tasks.filter(t => t.status === 'completed').length;

        // Insight 1: Streak
        if (user.streak > 3) {
            insights.push({
                type: 'success',
                icon: '🔥',
                message: `You're on a ${user.streak} day streak! Keep it up!`,
                action: 'Start a focus session'
            });
        }

        // Insight 2: Productivity Time
        // Mock logic: assume morning is best for now
        insights.push({
            type: 'info',
            icon: '🌅',
            message: 'You tend to be most productive between 9AM and 11AM.',
            action: 'Schedule deep work'
        });

        // Insight 3: Unfinished tasks
        const highPriorityPending = tasks.filter(t => t.status !== 'completed' && t.priority === 'high').length;
        if (highPriorityPending > 0) {
            insights.push({
                type: 'warning',
                icon: '⚠️',
                message: `You have ${highPriorityPending} high priority tasks pending.`,
                action: 'View tasks'
            });
        }

        return insights;
    };

    return {
        calculateFocusScore,
        getInsights
    };
};

export default useAnalytics;

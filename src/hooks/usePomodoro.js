import { useState, useEffect, useRef, useCallback } from 'react';
import useAppStore from '../store/useAppStore';

const POMODORO_TYPES = {
    WORK: 'work',
    SHORT_BREAK: 'short_break',
    LONG_BREAK: 'long_break'
};

const usePomodoro = () => {
    const { pomodoroSettings, startFocusSession, endFocusSession, addXP } = useAppStore();

    const [isActive, setIsActive] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [timeLeft, setTimeLeft] = useState(pomodoroSettings.workDuration * 60);
    const [currentType, setCurrentType] = useState(POMODORO_TYPES.WORK);
    const [sessionCount, setSessionCount] = useState(0);
    const [totalSessions, setTotalSessions] = useState(0);

    const intervalRef = useRef(null);
    const notificationRef = useRef(null);

    // Request notification permission
    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    // Timer logic
    useEffect(() => {
        if (isActive && !isPaused) {
            intervalRef.current = setInterval(() => {
                setTimeLeft((prevTime) => {
                    if (prevTime <= 1) {
                        handleTimerComplete();
                        return 0;
                    }
                    return prevTime - 1;
                });
            }, 1000);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isActive, isPaused]);

    const handleTimerComplete = () => {
        // Show notification
        if ('Notification' in window && Notification.permission === 'granted') {
            const title = currentType === POMODORO_TYPES.WORK
                ? 'Work session complete! 🎉'
                : 'Break time over!';
            const body = currentType === POMODORO_TYPES.WORK
                ? 'Great job! Time for a break.'
                : 'Ready to get back to work?';

            notificationRef.current = new Notification(title, {
                body,
                icon: '/icon.png',
                tag: 'pomodoro'
            });
        }

        // Play sound
        const audio = new Audio('/notification.mp3');
        audio.play().catch(() => { });

        // Auto-switch to next session
        if (currentType === POMODORO_TYPES.WORK) {
            setSessionCount(prev => prev + 1);
            setTotalSessions(prev => prev + 1);
            addXP(50); // Reward for completing work session

            // Determine next break type
            const nextBreakType = (sessionCount + 1) % pomodoroSettings.sessionsBeforeLongBreak === 0
                ? POMODORO_TYPES.LONG_BREAK
                : POMODORO_TYPES.SHORT_BREAK;

            setCurrentType(nextBreakType);
            endFocusSession();
        } else {
            setCurrentType(POMODORO_TYPES.WORK);
        }

        setIsActive(false);
    };

    const start = useCallback(() => {
        setIsActive(true);
        setIsPaused(false);

        if (currentType === POMODORO_TYPES.WORK) {
            startFocusSession({ type: 'pomodoro', duration: pomodoroSettings.workDuration * 60 });
        }
    }, [currentType, pomodoroSettings.workDuration, startFocusSession]);

    const pause = useCallback(() => {
        setIsPaused(true);
    }, []);

    const resume = useCallback(() => {
        setIsPaused(false);
    }, []);

    const reset = useCallback(() => {
        setIsActive(false);
        setIsPaused(false);

        const duration = currentType === POMODORO_TYPES.WORK
            ? pomodoroSettings.workDuration
            : currentType === POMODORO_TYPES.SHORT_BREAK
                ? pomodoroSettings.shortBreak
                : pomodoroSettings.longBreak;

        setTimeLeft(duration * 60);
    }, [currentType, pomodoroSettings]);

    const skip = useCallback(() => {
        handleTimerComplete();
    }, [currentType, sessionCount]);

    const switchType = useCallback((type) => {
        setIsActive(false);
        setIsPaused(false);
        setCurrentType(type);

        const duration = type === POMODORO_TYPES.WORK
            ? pomodoroSettings.workDuration
            : type === POMODORO_TYPES.SHORT_BREAK
                ? pomodoroSettings.shortBreak
                : pomodoroSettings.longBreak;

        setTimeLeft(duration * 60);
    }, [pomodoroSettings]);

    // Format time for display
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Calculate progress percentage
    const getProgress = () => {
        const totalDuration = currentType === POMODORO_TYPES.WORK
            ? pomodoroSettings.workDuration * 60
            : currentType === POMODORO_TYPES.SHORT_BREAK
                ? pomodoroSettings.shortBreak * 60
                : pomodoroSettings.longBreak * 60;

        return ((totalDuration - timeLeft) / totalDuration) * 100;
    };

    return {
        isActive,
        isPaused,
        timeLeft,
        currentType,
        sessionCount,
        totalSessions,
        formattedTime: formatTime(timeLeft),
        progress: getProgress(),
        start,
        pause,
        resume,
        reset,
        skip,
        switchType,
        POMODORO_TYPES
    };
};

export default usePomodoro;

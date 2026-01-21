import React from 'react';
import { motion } from 'framer-motion';
import '../../styles/Shared.css';

const ProgressBar = ({
    value,
    max = 100,
    showLabel = true,
    variant = 'primary',
    size = 'medium',
    animated = true,
    className = ''
}) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    const progressClasses = [
        'progress-bar',
        `progress-${variant}`,
        `progress-${size}`,
        className
    ].filter(Boolean).join(' ');

    return (
        <div className={progressClasses}>
            <div className="progress-track">
                <motion.div
                    className="progress-fill"
                    initial={animated ? { width: 0 } : { width: `${percentage}%` }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                />
            </div>
            {showLabel && (
                <span className="progress-label">{Math.round(percentage)}%</span>
            )}
        </div>
    );
};

export default ProgressBar;

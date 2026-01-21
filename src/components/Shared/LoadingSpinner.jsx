import React from 'react';
import { motion } from 'framer-motion';
import '../../styles/Shared.css';

const LoadingSpinner = ({
    size = 'medium',
    variant = 'primary',
    fullscreen = false,
    text = '',
    className = ''
}) => {
    const spinnerClasses = [
        'spinner',
        `spinner-${size}`,
        `spinner-${variant}`,
        className
    ].filter(Boolean).join(' ');

    const spinner = (
        <div className={fullscreen ? 'spinner-fullscreen' : 'spinner-container'}>
            <motion.div
                className={spinnerClasses}
                animate={{ rotate: 360 }}
                transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: 'linear'
                }}
            />
            {text && <p className="spinner-text">{text}</p>}
        </div>
    );

    return spinner;
};

export default LoadingSpinner;

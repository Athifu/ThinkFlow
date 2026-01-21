import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../../styles/Shared.css';

const Tooltip = ({
    children,
    content,
    position = 'top',
    delay = 400,
    disabled = false
}) => {
    const [isVisible, setIsVisible] = useState(false);
    let timeoutId;

    const handleMouseEnter = () => {
        if (disabled) return;
        timeoutId = setTimeout(() => setIsVisible(true), delay);
    };

    const handleMouseLeave = () => {
        clearTimeout(timeoutId);
        setIsVisible(false);
    };

    const getPositionStyles = () => {
        switch (position) {
            case 'top':
                return { bottom: '100%', left: '50%', transform: 'translateX(-50%) translateY(-8px)' };
            case 'bottom':
                return { top: '100%', left: '50%', transform: 'translateX(-50%) translateY(8px)' };
            case 'left':
                return { right: '100%', top: '50%', transform: 'translateY(-50%) translateX(-8px)' };
            case 'right':
                return { left: '100%', top: '50%', transform: 'translateY(-50%) translateX(8px)' };
            default:
                return {};
        }
    };

    return (
        <div
            className="tooltip-wrapper"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {children}

            <AnimatePresence>
                {isVisible && content && (
                    <motion.div
                        className={`tooltip tooltip-${position}`}
                        style={getPositionStyles()}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                    >
                        {content}
                        <div className={`tooltip-arrow tooltip-arrow-${position}`} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Tooltip;

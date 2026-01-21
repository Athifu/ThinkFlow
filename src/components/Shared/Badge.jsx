import React from 'react';
import '../../styles/Shared.css';

const Badge = ({
    children,
    variant = 'default',
    size = 'medium',
    rounded = false,
    className = ''
}) => {
    const badgeClasses = [
        'badge',
        `badge-${variant}`,
        `badge-${size}`,
        rounded && 'badge-rounded',
        className
    ].filter(Boolean).join(' ');

    return (
        <span className={badgeClasses}>
            {children}
        </span>
    );
};

export default Badge;

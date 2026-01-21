import React from 'react';
import { motion } from 'framer-motion';
import { Inbox, Search, FileX } from 'lucide-react';
import Button from './Button';
import '../../styles/Shared.css';

const EmptyState = ({
    icon: CustomIcon,
    title,
    description,
    action,
    actionLabel,
    type = 'default',
    className = ''
}) => {
    const getDefaultIcon = () => {
        switch (type) {
            case 'search':
                return Search;
            case 'error':
                return FileX;
            default:
                return Inbox;
        }
    };

    const Icon = CustomIcon || getDefaultIcon();

    return (
        <motion.div
            className={`empty-state ${className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="empty-state-icon">
                <Icon size={48} strokeWidth={1.5} />
            </div>

            {title && <h3 className="empty-state-title">{title}</h3>}

            {description && <p className="empty-state-description">{description}</p>}

            {action && actionLabel && (
                <Button onClick={action} variant="primary" className="empty-state-action">
                    {actionLabel}
                </Button>
            )}
        </motion.div>
    );
};

export default EmptyState;

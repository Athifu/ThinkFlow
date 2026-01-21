import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import '../../styles/Shared.css';

const Dropdown = ({
    trigger,
    children,
    align = 'left',
    className = '',
    closeOnClick = true
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    const handleItemClick = () => {
        if (closeOnClick) {
            setIsOpen(false);
        }
    };

    return (
        <div className={`dropdown ${className}`} ref={dropdownRef}>
            <div className="dropdown-trigger" onClick={() => setIsOpen(!isOpen)}>
                {trigger}
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className={`dropdown-menu dropdown-${align}`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.15 }}
                        onClick={handleItemClick}
                    >
                        {children}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export const DropdownItem = ({ icon, children, onClick, className = '', danger = false }) => {
    return (
        <div
            className={`dropdown-item ${danger ? 'dropdown-item-danger' : ''} ${className}`}
            onClick={onClick}
        >
            {icon && <span className="dropdown-item-icon">{icon}</span>}
            <span className="dropdown-item-text">{children}</span>
        </div>
    );
};

export const DropdownDivider = () => {
    return <div className="dropdown-divider" />;
};

export default Dropdown;

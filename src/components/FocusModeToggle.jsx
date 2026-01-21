import React, { useState, useEffect } from 'react';
import '../styles/FocusModeToggle.css';

const FocusModeToggle = () => {
    const [isFocusMode, setIsFocusMode] = useState(false);

    useEffect(() => {
        if (isFocusMode) {
            document.body.classList.add('focus-active');
        } else {
            document.body.classList.remove('focus-active');
        }
    }, [isFocusMode]);

    return (
        <div className="focus-toggle-container">
            <button
                className={`focus-toggle-btn ${isFocusMode ? 'active' : ''}`}
                onClick={() => setIsFocusMode(!isFocusMode)}
                aria-label="Toggle Focus Mode"
            >
                <span className="focus-icon">{isFocusMode ? '👁️' : '👁️‍🗨️'}</span>
                <span className="focus-label">{isFocusMode ? 'Focus On' : 'Focus Mode'}</span>
            </button>
        </div>
    );
};

export default FocusModeToggle;

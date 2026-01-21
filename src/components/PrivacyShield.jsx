import React from 'react';
import '../styles/PrivacyShield.css';

const PrivacyShield = () => {
    return (
        <section className="privacy-section">
            <div className="privacy-content">
                <div className="shield-container">
                    <svg className="shield-icon" viewBox="0 0 24 24">
                        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12v4.7c0 4.67-3.13 8.96-7 10.16-3.87-1.2-7-5.49-7-10.16V6.3l7-3.12z" />
                        <path className="lock-core" d="M12 7a2 2 0 0 0-2 2v2H9v5h6v-5h-1V9a2 2 0 0 0-2-2z" />
                    </svg>
                    <div className="shield-ring"></div>
                    <div className="shield-pulse"></div>
                </div>
                <h3>Your thoughts stay yours.</h3>
                <p>Local-first architecture means your data never leaves your device unless you want it to.</p>
            </div>
        </section>
    );
};

export default PrivacyShield;

import React, { useEffect, useState } from 'react';
import '../styles/Hero.css';

const promises = [
    "Thinks with you, not against you.",
    "Adapts to your energy & focus.",
    "Turns clarity into action."
];

const Hero = () => {
    const [promiseIndex, setPromiseIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setPromiseIndex((prev) => (prev + 1) % promises.length);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    return (
        <section className="hero-section">
            <div className="hero-background">
                <div className="glow-orb orb-1"></div>
                <div className="glow-orb orb-2"></div>
            </div>

            <div className="hero-content">
                <h1 className="hero-title">
                    Work Smarter,<br /> Not Longer.
                </h1>
                <div className="hero-subtitle-container">
                    <p key={promiseIndex} className="hero-subtitle fade-in">
                        {promises[promiseIndex]}
                    </p>
                </div>
                <div className="hero-cta-group">
                    <button className="cta-button-primary">Start Flowing</button>
                    <button className="cta-button-secondary">Learn the Method</button>
                </div>
            </div>
        </section>
    );
};

export default Hero;

import React from 'react';
import '../styles/Philosophy.css';

const Philosophy = () => {
    return (
        <section id="philosophy" className="philosophy-section">
            <div className="philosophy-container">
                <h2>We promise <span className="text-gradient">privacy-first design</span>, intelligent automation, and human-centered productivity.</h2>
                <div className="divider"></div>
                <p className="philosophy-text">
                    ThinkFlow is not just a task manager. It’s a system for intentional work and sustainable success.
                    Technology should work for you, not the other way around.
                </p>
            </div>
        </section>
    );
};

export default Philosophy;

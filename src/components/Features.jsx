import React from 'react';
import '../styles/Features.css';

const featuresData = [
    {
        title: "Neural Sync",
        desc: "Adapts to your optimal working hours and energy levels.",
        icon: "🧠",
        size: "large"
    },
    {
        title: "Deep Flow",
        desc: "Intelligent notifications that respect your focus.",
        icon: "🌊",
        size: "small"
    },
    {
        title: "Privacy Shield",
        desc: "Your thoughts are yours. Local-first architecture.",
        icon: "🛡️",
        size: "small"
    },
    {
        title: "Actionable Clarity",
        desc: "Transforms scattered notes into a cohesive plan.",
        icon: "⚡",
        size: "medium"
    },
    {
        title: "Sustainable Pace",
        desc: "Burnout protection built into the core.",
        icon: "🌱",
        size: "medium"
    }
];

const Features = () => {
    return (
        <section id="features" className="features-section">
            <div className="features-header">
                <h2>Intelligence that <span className="highlight">feels human</span>.</h2>
                <p>A system designed to reduce noise, not add to it.</p>
            </div>

            <div className="bento-grid">
                {featuresData.map((feature, index) => (
                    <div key={index} className={`bento-card ${feature.size}`}>
                        <div className="card-icon">{feature.icon}</div>
                        <h3>{feature.title}</h3>
                        <p>{feature.desc}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Features;

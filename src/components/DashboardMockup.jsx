import React from 'react';
import '../styles/DashboardMockup.css';

const DashboardMockup = () => {
    return (
        <section className="dashboard-section">
            <div className="dashboard-intro">
                <h2>Your day, <span className="highlight">decoded</span>.</h2>
                <p>Visualize where your energy goes and optimize for impact.</p>
            </div>

            <div className="dashboard-container">
                <div className="dashboard-glass">
                    <div className="dash-header">
                        <div className="dash-title">Today's Flow</div>
                        <div className="dash-user">
                            <span className="status-dot"></span>
                            ATHIF
                        </div>
                    </div>

                    <div className="dash-grid">
                        <div className="dash-card focus-score">
                            <h4>Focus Score</h4>
                            <div className="score-ring">
                                <span className="score-val">94</span>
                                <svg className="ring-svg" viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="45" />
                                    <circle cx="50" cy="50" r="45" className="progress" />
                                </svg>
                            </div>
                            <p className="trend">+12% from yesterday</p>
                        </div>

                        <div className="dash-card energy-map">
                            <h4>Energy Map</h4>
                            <div className="chart-bars">
                                <div className="bar" style={{ height: '40%' }}></div>
                                <div className="bar" style={{ height: '70%' }}></div>
                                <div className="bar active" style={{ height: '90%' }}></div>
                                <div className="bar" style={{ height: '60%' }}></div>
                                <div className="bar" style={{ height: '30%' }}></div>
                            </div>
                            <p className="insight">Peak performance window: 10 AM - 12 PM</p>
                        </div>

                        <div className="dash-card tasks-smart">
                            <h4>Smart Queue</h4>
                            <ul className="task-list">
                                <li className="priority-high">
                                    <span className="check"></span>
                                    <span className="task-text">Finalize System Architecture</span>
                                </li>
                                <li>
                                    <span className="check"></span>
                                    <span className="task-text">Review Design Tokens</span>
                                </li>
                                <li>
                                    <span className="check"></span>
                                    <span className="task-text">Update Documentation</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DashboardMockup;

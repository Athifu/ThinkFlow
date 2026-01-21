import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Features from './components/Features';
import DashboardMockup from './components/DashboardMockup';
import PrivacyShield from './components/PrivacyShield';
import Philosophy from './components/Philosophy';
import FocusModeToggle from './components/FocusModeToggle';
import Footer from './components/Footer';
import UnifiedView from './components/Unified/UnifiedView';
import Dashboard from './components/Dashboard/Dashboard';
import TaskManager from './components/TaskManager/TaskManager';
import KanbanBoard from './components/TaskManager/KanbanBoard';
import PomodoroTimer from './components/Focus/PomodoroTimer';
import AnalyticsDashboard from './components/Analytics/AnalyticsDashboard';
import CommandPalette from './components/CommandPalette/CommandPalette';
import ToastNotification from './components/Toast/ToastNotification';
import ThemeCustomizer from './components/Settings/ThemeCustomizer';
import Settings from './components/Settings/Settings';
import useAppStore from './store/useAppStore';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import { db } from './utils/db';
import './index.css';

// Landing Page Component
const LandingPage = () => (
  <>
    <Hero />
    <Features />
    <DashboardMockup />
    <PrivacyShield />
    <Philosophy />
  </>
);

function App() {
  const { theme } = useAppStore();
  const [themeCustomizerOpen, setThemeCustomizerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Initialize database
  useEffect(() => {
    // Database will auto-initialize via Dexie
    console.log('ThinkFlow initialized');
  }, []);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Global keyboard shortcuts
  useKeyboardShortcuts({
    'mod+shift+t': () => setThemeCustomizerOpen(true),
    'mod+,': () => setSettingsOpen(true)
  });

  return (
    <Router>
      <div className="app-container">
        <Header
          onThemeClick={() => setThemeCustomizerOpen(true)}
          onSettingsClick={() => setSettingsOpen(true)}
        />
        <main>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<UnifiedView />} />
            <Route path="/tasks" element={<TaskManager />} />
            <Route path="/kanban" element={<KanbanBoard />} />
            <Route path="/pomodoro" element={<PomodoroTimer />} />
            <Route path="/analytics" element={<AnalyticsDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <FocusModeToggle />
        <CommandPalette />
        <ToastNotification />
        <ThemeCustomizer
          isOpen={themeCustomizerOpen}
          onClose={() => setThemeCustomizerOpen(false)}
        />
        <Settings
          isOpen={settingsOpen}
          onClose={() => setSettingsOpen(false)}
        />
      </div>
    </Router>
  );
}

export default App;

import React from 'react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle-btn"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <div className="theme-toggle-track">
        <span className="theme-toggle-icon sun-icon">☀️</span>
        <span className="theme-toggle-icon moon-icon">🌙</span>
        <div className={`theme-toggle-thumb ${isDark ? 'is-dark' : 'is-light'}`} />
      </div>
    </button>
  );
};

export default ThemeToggle;

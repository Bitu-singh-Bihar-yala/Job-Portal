import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { FaSun, FaMoon } from 'react-icons/fa';

const ThemeToggle = () => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle"
      aria-label="Toggle theme"
    >
      {isDarkMode ? (
        <FaSun style={{ fontSize: '1.25rem', color: '#fbbf24' }} />
      ) : (
        <FaMoon style={{ fontSize: '1.25rem', color: '#374151' }} />
      )}
    </button>
  );
};

export default ThemeToggle;
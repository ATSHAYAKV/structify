import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';
import API from '../api/axios';

export const ThemeContext = createContext();

/**
 * ThemeProvider - manages application theme
 * Supports: light, dark, pastel
 */
export const ThemeProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [theme, setTheme] = useState(() => {
    // First check localStorage, then user preference
    const saved = localStorage.getItem('structify_theme');
    return saved || 'pastel';
  });

  // Sync theme with user's saved preference when they log in
  useEffect(() => {
    if (user?.theme) {
      setTheme(user.theme);
      localStorage.setItem('structify_theme', user.theme);
    }
  }, [user]);

  // Apply theme class to document
  useEffect(() => {
    localStorage.setItem('structify_theme', theme);

    // Remove all theme classes
    document.documentElement.classList.remove('light', 'dark');

    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#1a1a2e';
      document.body.style.color = '#e2e8f0';
    } else if (theme === 'pastel') {
      document.documentElement.classList.add('light');
      document.body.style.backgroundColor = '#fdf2f8';
      document.body.style.color = '#334155';
    } else if (theme === 'retro') {
      document.documentElement.classList.add('light');
      document.body.style.backgroundColor = '#fffbeb';
      document.body.style.color = '#44403c';
    } else {
      // light
      document.documentElement.classList.add('light');
      document.body.style.backgroundColor = '#f9fafb';
      document.body.style.color = '#1f2937';
    }
  }, [theme]);

  /**
   * Save theme to backend
   */
  const saveThemeToBackend = async (newTheme) => {
    try {
      await API.put('/auth/profile', { theme: newTheme });
    } catch (error) {
      console.error('Failed to save theme to backend:', error);
    }
  };

  /**
   * Toggle between themes
   */
  const toggleTheme = () => {
    setTheme(prev => {
      const themes = ['light', 'dark', 'pastel', 'retro'];
      const currentIndex = themes.indexOf(prev);
      const nextTheme = themes[(currentIndex + 1) % themes.length];
      saveThemeToBackend(nextTheme);
      return nextTheme;
    });
  };

  /**
   * Set specific theme
   */
  const changeTheme = (newTheme) => {
    setTheme(newTheme);
    saveThemeToBackend(newTheme);
  };

  const value = {
    theme,
    setTheme: changeTheme,
    toggleTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
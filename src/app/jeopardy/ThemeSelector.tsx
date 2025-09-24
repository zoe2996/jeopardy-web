'use client';

import { useState, useEffect } from 'react';
import { Select, Box } from '@mantine/core';
import styles from '@/styles/ThemeSelector.module.scss';

interface ThemeSelectorProps {
  onThemeChange: (theme: string) => void;
  initialTheme?: string;
}

export function ThemeSelector({ onThemeChange, initialTheme = 'default' }: ThemeSelectorProps) {
  const [theme, setTheme] = useState(initialTheme);
  
  const themes = [
    { value: 'default', label: 'Default' },
    { value: 'dark', label: 'Dark' },
    { value: 'light', label: 'Light' },
    { value: 'classic', label: 'Classic (80s/90s)' },
    { value: 'modern', label: 'Modern' },
  ];
  
  useEffect(() => {
    // Load theme from localStorage if available
    const savedTheme = typeof window !== 'undefined' ? localStorage.getItem('jeopardy-theme') : null;
    if (savedTheme) {
      setTheme(savedTheme);
      applyTheme(savedTheme);
    } else {
      // Apply initial theme if no saved theme
      applyTheme(initialTheme);
    }
  }, [initialTheme]);
  
  const applyTheme = (selectedTheme: string) => {
    // Remove all theme classes first
    document.body.classList.remove('theme-default', 'theme-dark', 'theme-light', 'theme-classic', 'theme-modern');
    
    // Add the selected theme class
    if (selectedTheme !== 'default') {
      document.body.classList.add(`theme-${selectedTheme}`);
    }
    
    // Call the parent's onThemeChange callback
    onThemeChange(selectedTheme);
  };
  
  const handleThemeChange = (value: string | null) => {
    if (!value) return;
    
    setTheme(value);
    applyTheme(value);
    
    // Save theme preference to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('jeopardy-theme', value);
    }
  };
  
  return (
    <Box className={styles.themeSelectorContainer}>
      <Select
        label="Game Theme"
        value={theme}
        onChange={handleThemeChange}
        data={themes}
      />
    </Box>
  );
}

export default ThemeSelector;
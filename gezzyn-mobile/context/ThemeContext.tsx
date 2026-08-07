import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Theme = 'dark' | 'light';

export interface ThemeColors {
  isDark: boolean;
  background: string;
  cardBg: string;
  subCardBg: string;
  headerBg: string;
  inputBg: string;
  text: string;
  subText: string;
  mutedText: string;
  border: string;
  primary: string;
  primaryLight: string;
  accentYellow: string;
  accentRed: string;
  statusPlanningBg: string;
  statusPlanningText: string;
}

export const lightColors: ThemeColors = {
  isDark: false,
  background: '#F6F5FA',
  cardBg: '#FFFFFF',
  subCardBg: '#F0EEF8',
  headerBg: '#2D2356',
  inputBg: '#F2F0F7',
  text: '#1F1938',
  subText: '#4A4468',
  mutedText: '#7A7398',
  border: '#E2DFEC',
  primary: '#7B5EA7',
  primaryLight: '#F4F0FF',
  accentYellow: '#D4A017',
  accentRed: '#FF6B6B',
  statusPlanningBg: '#F4F0FF',
  statusPlanningText: '#7B5EA7',
};

export const darkColors: ThemeColors = {
  isDark: true,
  background: '#0F0B1E',
  cardBg: '#18132E',
  subCardBg: '#251D42',
  headerBg: '#18132E',
  inputBg: '#110C24',
  text: '#FFFFFF',
  subText: '#D0C8E8',
  mutedText: '#A096C0',
  border: '#2E2650',
  primary: '#7B5EA7',
  primaryLight: '#251D42',
  accentYellow: '#FFD166',
  accentRed: '#FF6B6B',
  statusPlanningBg: '#251D42',
  statusPlanningText: '#B8A8D8',
};

interface ThemeContextType {
  theme: Theme;
  colors: ThemeColors;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');

  useEffect(() => {
    AsyncStorage.getItem('gezzyn-theme').then((savedTheme) => {
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setThemeState(savedTheme);
      }
    });
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    AsyncStorage.setItem('gezzyn-theme', newTheme);
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  };

  const colors = theme === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme, colors, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

const themes = {
  light: {
    background: '#F1F6FC',
    surface: '#FFFFFF',
    text: '#14233B',
    muted: '#61738D',
    border: '#D5E0EE',
    subtle: '#E5EEF8',
    button: '#183B68',
    buttonText: '#FFFFFF',
    accent: '#2563EB',
    danger: '#C2414B',
    overlay: 'rgba(10, 28, 52, 0.68)',
  },
  dark: {
    background: '#071426',
    surface: '#10223A',
    text: '#EAF2FF',
    muted: '#A3B6D1',
    border: '#294363',
    subtle: '#18314F',
    button: '#2563EB',
    buttonText: '#FFFFFF',
    accent: '#80B7FF',
    danger: '#FF8A8A',
    overlay: 'rgba(3, 10, 20, 0.82)',
  },
};

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(false);
  const [nome, setNome] = useState('Modo claro');

  function trocarTema() {
    const nextDark = !dark;
    setDark(nextDark);
    setNome(nextDark ? 'Modo escuro' : 'Modo claro');
  }

  const value = {
    dark,
    trocarTema,
    nome,
    setNome,
    theme: dark ? themes.dark : themes.light,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme deve ser usado dentro de ThemeProvider.');
  }
  return context;
}

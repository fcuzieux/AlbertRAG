import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppConfig } from '../types';

const DEFAULT_CONFIG: AppConfig = {
  theme: 'light',
  // URL relative pour le proxy Vite (en développement)
  // En production, l'utilisateur devra configurer l'URL complète
  baseUrl: '/freebox-proxy',
  timeout: 30000,
};

interface ConfigContextType {
  config: AppConfig;
  setConfig: (newConfig: Partial<AppConfig>) => void;
  resetConfig: () => void;
  toggleTheme: () => void;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

interface ConfigProviderProps {
  children: ReactNode;
}

export const ConfigProvider: React.FC<ConfigProviderProps> = ({ children }) => {
  const [config, setConfigState] = useState<AppConfig>(() => {
    if (typeof window !== 'undefined') {
      const savedConfig = localStorage.getItem('albert-rag-config');
      if (savedConfig) {
        try {
          return { ...DEFAULT_CONFIG, ...JSON.parse(savedConfig) };
        } catch (e) {
          console.error('Failed to parse saved config:', e);
        }
      }
    }
    return DEFAULT_CONFIG;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('albert-rag-config', JSON.stringify(config));
      document.documentElement.setAttribute('data-theme', config.theme);
    }
  }, [config]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.setAttribute('data-theme', config.theme);
    }
  }, []);

  const setConfig = (newConfig: Partial<AppConfig>) => {
    setConfigState(prev => ({ ...prev, ...newConfig }));
  };

  const resetConfig = () => {
    setConfigState(DEFAULT_CONFIG);
  };

  const toggleTheme = () => {
    setConfigState(prev => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light'
    }));
  };

  return (
    <ConfigContext.Provider value={{ config, setConfig, resetConfig, toggleTheme }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = (): ConfigContextType => {
  const context = useContext(ConfigContext);
  if (!context) throw new Error('useConfig must be used within a ConfigProvider');
  return context;
};

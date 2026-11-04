import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useConfig } from '../contexts/ConfigContext';
import { Switch } from './Switch';

export const Navbar: React.FC = () => {
  const { config, toggleTheme } = useConfig();
  const location = useLocation();
  
  const isActive = (path: string) => 
    location.pathname === path || location.pathname.startsWith(path + '/');
  
  const navItems = [
    { path: '/', label: 'Accueil' },
    { path: '/api', label: 'API RAG' },
    { path: '/ingestion', label: 'Ingestion' },
    { path: '/chat', label: 'Chat RAG' },
    { path: '/config', label: 'Configuration' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-content container">
        <Link to="/" className="navbar-brand">
          <div className="navbar-brand-logo">
            <span>AR</span>
          </div>
          <span className="navbar-brand-name">Albert RAG</span>
        </Link>
        
        <div className="navbar-nav">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`navbar-link ${isActive(item.path) ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </div>
        
        <div className="navbar-actions">
          <Switch 
            checked={config.theme === 'dark'} 
            onChange={toggleTheme} 
          />
        </div>
      </div>
    </nav>
  );
};

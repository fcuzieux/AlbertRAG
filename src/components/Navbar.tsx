import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useConfig } from '../contexts/ConfigContext';
import { useUser } from '../contexts/UserContext';
import { Switch } from './Switch';

export const Navbar: React.FC = () => {
  const { config, toggleTheme } = useConfig();
  const { user } = useUser();
  const location = useLocation();
  
  const isActive = (path: string) => 
    location.pathname === path || location.pathname.startsWith(path + '/');
  
  const isConfigValid = config.baseUrl && config.baseUrl.trim() !== '';
  
  const navItems = [
    { path: '/', label: 'Accueil' },
    { path: '/collections', label: 'Collections' },
    { path: '/ingestion', label: 'Ingestion' },
    { path: '/upload', label: 'Upload' },
    { path: '/chat', label: 'Chat RAG' },
    { path: '/api', label: 'API RAG', disabled: !isConfigValid },
    { path: '/config', label: 'Configuration' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-content container">
        <Link to="/" className="navbar-brand">
          <div className="navbar-brand-logo">
            <span>AR</span>
          </div>
          <div className="navbar-brand-info">
            <span className="navbar-brand-name">Albert RAG</span>
            {user && (
              <div className="navbar-user-info">
                <span className="navbar-user-name">{user.name}</span>
                <span className="navbar-user-id">ID: {user.id}</span>
                <span className="navbar-user-org">Org: {user.organization_id}</span>
              </div>
            )}
          </div>
        </Link>
        
        <div className="navbar-nav">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`navbar-link ${isActive(item.path) ? 'active' : ''} ${item.disabled ? 'disabled' : ''}`}
              style={item.disabled ? { pointerEvents: 'none', opacity: 0.5, cursor: 'not-allowed' } : {}}
              aria-disabled={item.disabled}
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

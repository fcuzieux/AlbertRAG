import React, { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  footer?: ReactNode;
  hoverable?: boolean;
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  footer,
  hoverable = false,
  interactive = false,
  className = '',
  ...props
}) => {
  // Construction des classes pour la carte
  const cardClass = [
    'r-card',
    hoverable || interactive ? 'r-card-interactive' : '',
    interactive ? 'cursor-pointer' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={cardClass} {...props}>
      {(title || subtitle) && (
        <div className="r-card-header">
          {title && <h3 className="r-card-title">{title}</h3>}
          {subtitle && <p className="r-card-desc">{subtitle}</p>}
        </div>
      )}
      <div className="r-card-desc">{children}</div>
      {footer && <div className="r-card-footer">{footer}</div>}
    </div>
  );
};

export const CardGrid: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = ''
}) => {
  return (
    <div className={`ds-grid-3 ${className}`}>
      {children}
    </div>
  );
};

// Carte de statistiques (Stat Card)
interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  change,
  changeType = 'neutral',
  icon,
  className = ''
}) => {
  const changeClass = changeType === 'up' ? 'r-stat-change-up' :
                     changeType === 'down' ? 'r-stat-change-down' : '';

  return (
    <div className={`r-stat-card ${className}`}>
      {icon && <div className="r-stat-icon">{icon}</div>}
      <span className="r-stat-label">{label}</span>
      <span className="r-stat-value">{value}</span>
      {change && (
        <span className={`r-stat-change ${changeClass}`}>
          {changeType === 'up' && (
            <span className="material-icons-round" style={{ fontSize: '16px' }}>arrow_upward</span>
          )}
          {changeType === 'down' && (
            <span className="material-icons-round" style={{ fontSize: '16px' }}>arrow_downward</span>
          )}
          {change}
        </span>
      )}
    </div>
  );
};

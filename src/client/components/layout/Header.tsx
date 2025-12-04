/**
 * Header component with branding
 */

import React from 'react';
import { useLocation, useParams } from 'react-router-dom';
import './Header.css';

function getBreadcrumbs(pathname: string, featureId?: string): string[] {
  const parts = pathname.split('/').filter(Boolean);
  const breadcrumbs: string[] = [];

  if (parts[0] === 'constitution') {
    breadcrumbs.push('Constitution');
  } else if (parts[0] === 'features' && featureId) {
    breadcrumbs.push('Features');
    breadcrumbs.push(featureId);
    if (parts[2]) {
      breadcrumbs.push(parts[2].charAt(0).toUpperCase() + parts[2].slice(1));
    }
  }

  return breadcrumbs;
}

export function Header() {
  const location = useLocation();
  const { featureId } = useParams<{ featureId: string }>();
  const breadcrumbs = getBreadcrumbs(location.pathname, featureId);

  return (
    <header className="header">
      <div className="header-content">
        <nav className="breadcrumbs">
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={index}>
              {index > 0 && <span className="breadcrumb-separator">/</span>}
              <span
                className={`breadcrumb ${index === breadcrumbs.length - 1 ? 'current' : ''}`}
              >
                {crumb}
              </span>
            </React.Fragment>
          ))}
        </nav>
      </div>
    </header>
  );
}

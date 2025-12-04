/**
 * Sidebar component with feature navigation
 */

import React from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { useFeatures } from '../../hooks/useArtifacts';
import './Sidebar.css';

export function Sidebar() {
  const { features, loading, error } = useFeatures();
  const { featureId } = useParams<{ featureId: string }>();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-title">SpecKit</h1>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <NavLink
            to="/constitution"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">&#x1F4DC;</span>
            <span className="nav-label">Constitution</span>
          </NavLink>
        </div>

        <div className="nav-section">
          <h2 className="nav-section-title">Features</h2>
          {loading && <div className="nav-loading">Loading...</div>}
          {error && <div className="nav-error">{error}</div>}
          {!loading && !error && features.length === 0 && (
            <div className="nav-empty">No features found</div>
          )}
          {features.map((feature) => (
            <div key={feature.id} className="feature-group">
              <div
                className={`feature-header ${featureId === feature.id ? 'expanded' : ''}`}
              >
                <span className="feature-name">{feature.shortName}</span>
                {feature.progress !== undefined && (
                  <span className="feature-progress">
                    {feature.progress}%
                  </span>
                )}
              </div>
              <div className="feature-artifacts">
                <NavLink
                  to={`/features/${feature.id}/spec`}
                  className={({ isActive }) =>
                    `nav-item artifact-link ${isActive ? 'active' : ''}`
                  }
                >
                  <span className="nav-label">Spec</span>
                </NavLink>
                <NavLink
                  to={`/features/${feature.id}/plan`}
                  className={({ isActive }) =>
                    `nav-item artifact-link ${isActive ? 'active' : ''}`
                  }
                >
                  <span className="nav-label">Plan</span>
                </NavLink>
                <NavLink
                  to={`/features/${feature.id}/tasks`}
                  className={({ isActive }) =>
                    `nav-item artifact-link ${isActive ? 'active' : ''}`
                  }
                >
                  <span className="nav-label">Tasks</span>
                </NavLink>
              </div>
            </div>
          ))}
        </div>
      </nav>
    </aside>
  );
}

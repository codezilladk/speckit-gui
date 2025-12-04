/**
 * Root App layout component with React Router
 */

import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import './components/layout/Sidebar.css';
import './components/layout/Header.css';

export function AppLayout() {
  return (
    <ErrorBoundary>
      <div className="app-container">
        <Sidebar />
        <div className="main-content">
          <Header />
          <main className="content-area">
            <Outlet />
          </main>
        </div>
      </div>
    </ErrorBoundary>
  );
}

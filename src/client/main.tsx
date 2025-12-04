/**
 * React application entry point
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppLayout } from './App';
import { ConstitutionView } from './components/artifacts/ConstitutionView';
import { SpecView } from './components/artifacts/SpecView';
import { PlanView } from './components/artifacts/PlanView';
import { TasksView } from './components/artifacts/TasksView';
import './styles/global.css';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <ConstitutionView /> },
      { path: 'constitution', element: <ConstitutionView /> },
      { path: 'features/:featureId', element: <SpecView /> },
      { path: 'features/:featureId/spec', element: <SpecView /> },
      { path: 'features/:featureId/plan', element: <PlanView /> },
      { path: 'features/:featureId/tasks', element: <TasksView /> },
      {
        path: '*',
        element: (
          <div className="not-found">
            <h2>Page Not Found</h2>
            <p>The requested page does not exist.</p>
          </div>
        ),
      },
    ],
  },
]);

const root = document.getElementById('root');

if (!root) {
  throw new Error('Root element not found');
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);

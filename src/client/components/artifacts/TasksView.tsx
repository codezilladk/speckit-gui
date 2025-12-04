/**
 * Tasks view component with editing support
 */

import React, { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useTasks } from '../../hooks/useArtifacts';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { MarkdownEditor } from './MarkdownEditor';
import { api } from '../../services/api';
import './ArtifactView.css';
import './TasksView.css';

export function TasksView() {
  const { featureId } = useParams<{ featureId: string }>();
  const { tasks, loading, error, refetch } = useTasks(featureId || '');

  const handleSave = useCallback(
    async (content: string) => {
      if (featureId) {
        await api.updateTasks(featureId, content);
        await refetch();
      }
    },
    [featureId, refetch]
  );

  const {
    content,
    setContent,
    isDirty,
    isEditing,
    isSaving,
    error: saveError,
    startEditing,
    cancelEditing,
    save,
  } = useUnsavedChanges({
    initialValue: tasks?.content || '',
    onSave: handleSave,
  });

  if (!featureId) {
    return (
      <div className="artifact-error">
        <h3>No feature selected</h3>
        <p>Please select a feature from the sidebar.</p>
      </div>
    );
  }

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  if (error) {
    return (
      <div className="artifact-error">
        <h3>Error loading tasks</h3>
        <p>{error}</p>
        <button className="btn-primary" onClick={refetch}>
          Retry
        </button>
      </div>
    );
  }

  if (!tasks || !tasks.exists) {
    return (
      <div className="empty-state">
        <h2>No Tasks Found</h2>
        <p>
          Create a tasks file at <code>specs/{featureId}/tasks.md</code> to track your
          implementation tasks.
        </p>
      </div>
    );
  }

  const completedCount = tasks.items.filter((t) => t.status === 'completed').length;
  const totalCount = tasks.items.length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;

  return (
    <div className="artifact-view">
      <div className="artifact-header">
        <div className="artifact-header-left">
          <h2 className="artifact-title">Tasks</h2>
          <div className="artifact-meta">
            <span className="artifact-path">{tasks.path}</span>
            {tasks.lastModified && (
              <span className="artifact-modified">
                Modified: {new Date(tasks.lastModified).toLocaleString()}
              </span>
            )}
            {isDirty && <span className="artifact-dirty">Unsaved changes</span>}
          </div>
        </div>
        <div className="artifact-actions">
          {isEditing ? (
            <>
              <button
                className="btn-secondary"
                onClick={cancelEditing}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button className="btn-primary" onClick={save} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </>
          ) : (
            <button className="btn-primary" onClick={startEditing}>
              Edit
            </button>
          )}
        </div>
      </div>

      {saveError && <div className="error">{saveError}</div>}

      {!isEditing && (
        <div className="tasks-progress">
          <div className="progress-header">
            <span className="progress-label">Progress</span>
            <span className="progress-value">
              {completedCount} / {totalCount} ({Math.round(progress * 100)}%)
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="artifact-content">
        {isEditing ? (
          <MarkdownEditor value={content} onChange={setContent} height="600px" />
        ) : (
          <MarkdownRenderer content={tasks.content} />
        )}
      </div>
    </div>
  );
}

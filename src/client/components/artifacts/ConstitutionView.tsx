/**
 * Constitution view component with markdown rendering and editing
 */

import React, { useCallback } from 'react';
import { useConstitution } from '../../hooks/useArtifacts';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { MarkdownEditor } from './MarkdownEditor';
import { api } from '../../services/api';
import './ArtifactView.css';

export function ConstitutionView() {
  const { constitution, loading, error, refetch } = useConstitution();

  const handleSave = useCallback(
    async (content: string) => {
      await api.updateConstitution(content);
      await refetch();
    },
    [refetch]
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
    initialValue: constitution?.content || '',
    onSave: handleSave,
  });

  if (loading) {
    return <div className="loading">Loading constitution...</div>;
  }

  if (error) {
    return (
      <div className="artifact-error">
        <h3>Error loading constitution</h3>
        <p>{error}</p>
        <button className="btn-primary" onClick={refetch}>
          Retry
        </button>
      </div>
    );
  }

  if (!constitution || !constitution.exists) {
    return (
      <div className="empty-state">
        <h2>No Constitution Found</h2>
        <p>
          Create a constitution file at <code>.specify/memory/constitution.md</code> to
          define your project principles.
        </p>
      </div>
    );
  }

  return (
    <div className="artifact-view">
      <div className="artifact-header">
        <div className="artifact-header-left">
          <h2 className="artifact-title">Constitution</h2>
          <div className="artifact-meta">
            <span className="artifact-path">{constitution.path}</span>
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

      <div className="artifact-content">
        {isEditing ? (
          <MarkdownEditor value={content} onChange={setContent} height="600px" />
        ) : (
          <MarkdownRenderer content={constitution.content} />
        )}
      </div>
    </div>
  );
}

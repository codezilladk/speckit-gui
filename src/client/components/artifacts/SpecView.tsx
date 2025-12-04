/**
 * Spec view component with markdown rendering and editing
 */

import React, { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSpec } from '../../hooks/useArtifacts';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { MarkdownEditor } from './MarkdownEditor';
import { api } from '../../services/api';
import './ArtifactView.css';

export function SpecView() {
  const { featureId } = useParams<{ featureId: string }>();
  const { artifact, loading, error, refetch } = useSpec(featureId || '');
  const [regenerating, setRegenerating] = useState(false);
  const [regenerateStatus, setRegenerateStatus] = useState<string | null>(null);

  const handleSave = useCallback(
    async (content: string) => {
      if (featureId) {
        await api.updateSpec(featureId, content);
        await refetch();
      }
    },
    [featureId, refetch]
  );

  const handleRegenerate = useCallback(async () => {
    if (!featureId) return;
    setRegenerating(true);
    setRegenerateStatus(null);
    try {
      const result = await api.regenerate(featureId, 'plan');
      if (result.copiedToClipboard) {
        setRegenerateStatus(`Command copied: ${result.slashCommand} - paste in Claude Code`);
      } else if (result.error) {
        setRegenerateStatus(`Error: ${result.error}`);
      }
    } catch (err) {
      setRegenerateStatus(`Failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setRegenerating(false);
      setTimeout(() => setRegenerateStatus(null), 5000);
    }
  }, [featureId]);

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
    initialValue: artifact?.content || '',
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
    return <div className="loading">Loading spec...</div>;
  }

  if (error) {
    return (
      <div className="artifact-error">
        <h3>Error loading spec</h3>
        <p>{error}</p>
        <button className="btn-primary" onClick={refetch}>
          Retry
        </button>
      </div>
    );
  }

  if (!artifact || !artifact.exists) {
    return (
      <div className="empty-state">
        <h2>No Spec Found</h2>
        <p>
          Create a spec file at <code>specs/{featureId}/spec.md</code> to define your
          feature specification.
        </p>
      </div>
    );
  }

  return (
    <div className="artifact-view">
      <div className="artifact-header">
        <div className="artifact-header-left">
          <h2 className="artifact-title">Specification</h2>
          <div className="artifact-meta">
            <span className="artifact-path">{artifact.path}</span>
            {artifact.lastModified && (
              <span className="artifact-modified">
                Modified: {new Date(artifact.lastModified).toLocaleString()}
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
            <>
              <button
                className="btn-secondary"
                onClick={handleRegenerate}
                disabled={regenerating}
              >
                {regenerating ? 'Copying...' : 'Regenerate Plan'}
              </button>
              <button className="btn-primary" onClick={startEditing}>
                Edit
              </button>
            </>
          )}
        </div>
      </div>

      {saveError && <div className="error">{saveError}</div>}
      {regenerateStatus && (
        <div className={regenerateStatus.startsWith('Error') ? 'error' : 'info'}>
          {regenerateStatus}
        </div>
      )}

      <div className="artifact-content">
        {isEditing ? (
          <MarkdownEditor value={content} onChange={setContent} height="600px" />
        ) : (
          <MarkdownRenderer content={artifact.content} />
        )}
      </div>
    </div>
  );
}

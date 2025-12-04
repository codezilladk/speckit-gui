/**
 * Hook for tracking unsaved changes and warning before navigation
 */

import { useState, useCallback, useEffect } from 'react';
import { useBlocker } from 'react-router-dom';

interface UseUnsavedChangesOptions {
  initialValue: string;
  onSave: (content: string) => Promise<void>;
}

interface UseUnsavedChangesResult {
  content: string;
  setContent: (content: string) => void;
  isDirty: boolean;
  isEditing: boolean;
  isSaving: boolean;
  error: string | null;
  startEditing: () => void;
  cancelEditing: () => void;
  save: () => Promise<void>;
}

export function useUnsavedChanges({
  initialValue,
  onSave,
}: UseUnsavedChangesOptions): UseUnsavedChangesResult {
  const [content, setContent] = useState(initialValue);
  const [originalContent, setOriginalContent] = useState(initialValue);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDirty = content !== originalContent;

  // Update state when initialValue changes (e.g., after external refresh)
  useEffect(() => {
    if (!isEditing) {
      setContent(initialValue);
      setOriginalContent(initialValue);
    }
  }, [initialValue, isEditing]);

  // Block navigation when there are unsaved changes
  useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) => {
        if (isDirty && isEditing && currentLocation.pathname !== nextLocation.pathname) {
          return !window.confirm(
            'You have unsaved changes. Are you sure you want to leave?'
          );
        }
        return false;
      },
      [isDirty, isEditing]
    )
  );

  // Warn on browser close/refresh
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty && isEditing) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, isEditing]);

  const startEditing = useCallback(() => {
    setIsEditing(true);
    setError(null);
  }, []);

  const cancelEditing = useCallback(() => {
    setContent(originalContent);
    setIsEditing(false);
    setError(null);
  }, [originalContent]);

  const save = useCallback(async () => {
    setIsSaving(true);
    setError(null);

    try {
      await onSave(content);
      setOriginalContent(content);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  }, [content, onSave]);

  return {
    content,
    setContent,
    isDirty,
    isEditing,
    isSaving,
    error,
    startEditing,
    cancelEditing,
    save,
  };
}

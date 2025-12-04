/**
 * Hook for fetching and caching artifacts
 */

import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import type {
  Constitution,
  FeatureSummary,
  Feature,
  Artifact,
  TasksArtifact,
} from '../../shared/types';

interface UseConstitutionResult {
  constitution: Constitution | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useConstitution(): UseConstitutionResult {
  const [constitution, setConstitution] = useState<Constitution | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getConstitution();
      setConstitution(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch constitution');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { constitution, loading, error, refetch };
}

interface UseFeaturesResult {
  features: FeatureSummary[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useFeatures(): UseFeaturesResult {
  const [features, setFeatures] = useState<FeatureSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listFeatures();
      setFeatures(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch features');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { features, loading, error, refetch };
}

interface UseFeatureResult {
  feature: Feature | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useFeature(featureId: string): UseFeatureResult {
  const [feature, setFeature] = useState<Feature | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!featureId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getFeature(featureId);
      setFeature(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch feature');
    } finally {
      setLoading(false);
    }
  }, [featureId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { feature, loading, error, refetch };
}

interface UseArtifactResult {
  artifact: Artifact | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useSpec(featureId: string): UseArtifactResult {
  const [artifact, setArtifact] = useState<Artifact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!featureId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getSpec(featureId);
      setArtifact(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch spec');
    } finally {
      setLoading(false);
    }
  }, [featureId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { artifact, loading, error, refetch };
}

export function usePlan(featureId: string): UseArtifactResult {
  const [artifact, setArtifact] = useState<Artifact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!featureId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPlan(featureId);
      setArtifact(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch plan');
    } finally {
      setLoading(false);
    }
  }, [featureId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { artifact, loading, error, refetch };
}

interface UseTasksResult {
  tasks: TasksArtifact | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useTasks(featureId: string): UseTasksResult {
  const [tasks, setTasks] = useState<TasksArtifact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!featureId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getTasks(featureId);
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [featureId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { tasks, loading, error, refetch };
}

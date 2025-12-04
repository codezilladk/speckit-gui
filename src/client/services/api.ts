/**
 * API client for SpecKit GUI backend
 */

import type {
  Constitution,
  FeatureSummary,
  Feature,
  Artifact,
  TasksArtifact,
  TaskItem,
  RegenerationRequest,
  RegenerationResponse,
  HealthResponse,
  ApiError,
} from '../../shared/types';

const API_BASE = '/api';

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        error: 'UNKNOWN_ERROR',
        message: `HTTP ${response.status}: ${response.statusText}`,
      }));
      throw new Error(error.message);
    }

    return response.json();
  }

  // Constitution
  async getConstitution(): Promise<Constitution> {
    return this.request<Constitution>('/constitution');
  }

  async updateConstitution(content: string): Promise<Constitution> {
    return this.request<Constitution>('/constitution', {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  }

  // Features
  async listFeatures(): Promise<FeatureSummary[]> {
    return this.request<FeatureSummary[]>('/features');
  }

  async getFeature(featureId: string): Promise<Feature> {
    return this.request<Feature>(`/features/${featureId}`);
  }

  // Artifacts
  async getSpec(featureId: string): Promise<Artifact> {
    return this.request<Artifact>(`/features/${featureId}/spec`);
  }

  async updateSpec(featureId: string, content: string): Promise<Artifact> {
    return this.request<Artifact>(`/features/${featureId}/spec`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  }

  async getPlan(featureId: string): Promise<Artifact> {
    return this.request<Artifact>(`/features/${featureId}/plan`);
  }

  async updatePlan(featureId: string, content: string): Promise<Artifact> {
    return this.request<Artifact>(`/features/${featureId}/plan`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  }

  async getTasks(featureId: string): Promise<TasksArtifact> {
    return this.request<TasksArtifact>(`/features/${featureId}/tasks`);
  }

  async updateTasks(featureId: string, content: string): Promise<TasksArtifact> {
    return this.request<TasksArtifact>(`/features/${featureId}/tasks`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  }

  // Task toggling
  async toggleTask(
    featureId: string,
    taskId: string,
    status: 'pending' | 'in_progress' | 'completed'
  ): Promise<TaskItem> {
    return this.request<TaskItem>(`/features/${featureId}/tasks/${taskId}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
  }

  // Regeneration
  async regenerate(featureId: string, command: RegenerationRequest['command']): Promise<RegenerationResponse> {
    return this.request<RegenerationResponse>(`/features/${featureId}/regenerate`, {
      method: 'POST',
      body: JSON.stringify({ command }),
    });
  }

  // Health
  async health(): Promise<HealthResponse> {
    return this.request<HealthResponse>('/health');
  }
}

export const api = new ApiClient();

/**
 * Artifact Service - Read/write spec-kit artifacts from the file system
 */

import fs from 'fs/promises';
import path from 'path';
import type {
  Constitution,
  ConstitutionMetadata,
  Feature,
  FeatureSummary,
  Artifact,
  TasksArtifact,
  TaskItem,
  TaskStats,
  TaskStatus,
} from '../../shared/types.js';
import { notFound } from '../middleware/error.js';

/** Feature directory pattern: 3 digits, dash, kebab-case name */
const FEATURE_DIR_PATTERN = /^(\d{3})-([a-z0-9-]+)$/;

/** Task line pattern: checkbox, optional task ID, description */
const TASK_LINE_PATTERN = /^- \[([ xX-])\] (T\d{3})?\s*(.*)$/;

export class ArtifactService {
  constructor(private projectRoot: string) {}

  /**
   * Get the constitution document
   */
  async getConstitution(): Promise<Constitution> {
    const constitutionPath = '.specify/memory/constitution.md';
    const fullPath = path.join(this.projectRoot, constitutionPath);

    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      const stats = await fs.stat(fullPath);
      const metadata = this.parseConstitutionMetadata(content);

      return {
        path: constitutionPath,
        content,
        metadata,
        lastModified: stats.mtime.toISOString(),
        exists: true,
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // Return empty state instead of throwing
        return {
          path: constitutionPath,
          content: '',
          metadata: { version: '', ratifiedDate: '', lastAmended: '' },
          lastModified: '',
          exists: false,
        };
      }
      throw error;
    }
  }

  /**
   * Parse constitution metadata from content
   */
  private parseConstitutionMetadata(content: string): ConstitutionMetadata {
    const defaults: ConstitutionMetadata = {
      version: '0.0.0',
      ratifiedDate: '',
      lastAmended: '',
    };

    // Look for version line: **Version**: X.Y.Z | **Ratified**: YYYY-MM-DD | **Last Amended**: YYYY-MM-DD
    const versionMatch = content.match(
      /\*\*Version\*\*:\s*([^\s|]+).*?\*\*Ratified\*\*:\s*([^\s|]+).*?\*\*Last Amended\*\*:\s*([^\s|]+)/
    );

    if (versionMatch) {
      return {
        version: versionMatch[1],
        ratifiedDate: versionMatch[2],
        lastAmended: versionMatch[3],
      };
    }

    return defaults;
  }

  /**
   * List all features in the specs directory
   */
  async listFeatures(): Promise<FeatureSummary[]> {
    const specsDir = path.join(this.projectRoot, 'specs');

    try {
      const entries = await fs.readdir(specsDir, { withFileTypes: true });
      const features: FeatureSummary[] = [];

      for (const entry of entries) {
        if (!entry.isDirectory()) continue;

        const match = FEATURE_DIR_PATTERN.exec(entry.name);
        if (!match) continue;

        const featurePath = path.join('specs', entry.name);
        const hasSpec = await this.fileExists(path.join(specsDir, entry.name, 'spec.md'));
        const hasPlan = await this.fileExists(path.join(specsDir, entry.name, 'plan.md'));
        const hasTasks = await this.fileExists(path.join(specsDir, entry.name, 'tasks.md'));

        let progress = 0;
        if (hasTasks) {
          try {
            const tasks = await this.getTasksArtifact(entry.name);
            progress =
              tasks.stats.total > 0
                ? Math.round((tasks.stats.completed / tasks.stats.total) * 100)
                : 0;
          } catch {
            // Ignore errors parsing tasks
          }
        }

        features.push({
          id: entry.name,
          number: parseInt(match[1], 10),
          shortName: match[2],
          path: featurePath,
          progress,
          hasSpec,
          hasPlan,
          hasTasks,
        });
      }

      // Sort by feature number
      features.sort((a, b) => a.number - b.number);

      return features;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  /**
   * Get a feature with all its artifacts
   */
  async getFeature(featureId: string): Promise<Feature> {
    const features = await this.listFeatures();
    const summary = features.find((f) => f.id === featureId);

    if (!summary) {
      throw notFound(`Feature not found: ${featureId}`);
    }

    const spec = summary.hasSpec ? await this.getArtifact(featureId, 'spec') : null;
    const plan = summary.hasPlan ? await this.getArtifact(featureId, 'plan') : null;
    const tasks = summary.hasTasks ? await this.getTasksArtifact(featureId) : null;

    return {
      ...summary,
      artifacts: { spec, plan, tasks },
    };
  }

  /**
   * Get a specific artifact
   */
  async getArtifact(featureId: string, type: 'spec' | 'plan'): Promise<Artifact> {
    const artifactPath = `specs/${featureId}/${type}.md`;
    const fullPath = path.join(this.projectRoot, artifactPath);

    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      const stats = await fs.stat(fullPath);

      return {
        type,
        path: artifactPath,
        content,
        lastModified: stats.mtime.toISOString(),
        exists: true,
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // Return empty state for better UX
        return {
          type,
          path: artifactPath,
          content: '',
          lastModified: '',
          exists: false,
        };
      }
      throw error;
    }
  }

  /**
   * Get tasks artifact with parsed task items
   */
  async getTasksArtifact(featureId: string): Promise<TasksArtifact> {
    const artifactPath = `specs/${featureId}/tasks.md`;
    const fullPath = path.join(this.projectRoot, artifactPath);

    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      const stats = await fs.stat(fullPath);
      const { tasks, stats: taskStats } = this.parseTasksContent(content);

      return {
        type: 'tasks',
        path: artifactPath,
        content,
        lastModified: stats.mtime.toISOString(),
        exists: true,
        items: tasks,
        stats: taskStats,
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // Return empty state for better UX
        return {
          type: 'tasks',
          path: artifactPath,
          content: '',
          lastModified: '',
          exists: false,
          items: [],
          stats: { total: 0, completed: 0, inProgress: 0, pending: 0 },
        };
      }
      throw error;
    }
  }

  /**
   * Parse tasks.md content into TaskItem array
   */
  private parseTasksContent(content: string): { tasks: TaskItem[]; stats: TaskStats } {
    const lines = content.split('\n');
    const tasks: TaskItem[] = [];
    let currentPhase = 'Unknown Phase';
    let taskIdCounter = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Check for phase heading (## Phase N: ...)
      const phaseMatch = line.match(/^##\s+(Phase\s+\d+:?.*)$/i);
      if (phaseMatch) {
        currentPhase = phaseMatch[1];
        continue;
      }

      // Check for task line
      const taskMatch = TASK_LINE_PATTERN.exec(line);
      if (taskMatch) {
        const checkbox = taskMatch[1];
        const taskId = taskMatch[2] || `T${String(++taskIdCounter).padStart(3, '0')}`;
        const description = taskMatch[3];

        // Determine status from checkbox
        let status: TaskStatus;
        if (checkbox === 'x' || checkbox === 'X') {
          status = 'completed';
        } else if (checkbox === '-') {
          status = 'in_progress';
        } else {
          status = 'pending';
        }

        // Check for [P] parallel marker
        const isParallel = description.includes('[P]');

        // Check for [US#] user story marker
        const userStoryMatch = description.match(/\[US(\d+)\]/);
        const userStory = userStoryMatch ? `US${userStoryMatch[1]}` : null;

        tasks.push({
          id: taskId,
          description: description.replace(/\[P\]\s*/g, '').replace(/\[US\d+\]\s*/g, '').trim(),
          status,
          lineNumber: i + 1,
          phase: currentPhase,
          userStory,
          isParallel,
        });
      }
    }

    const stats: TaskStats = {
      total: tasks.length,
      completed: tasks.filter((t) => t.status === 'completed').length,
      inProgress: tasks.filter((t) => t.status === 'in_progress').length,
      pending: tasks.filter((t) => t.status === 'pending').length,
    };

    return { tasks, stats };
  }

  /**
   * Save artifact content to disk
   */
  async saveArtifact(artifactPath: string, content: string): Promise<void> {
    const fullPath = path.join(this.projectRoot, artifactPath);

    // Ensure parent directory exists
    await fs.mkdir(path.dirname(fullPath), { recursive: true });

    await fs.writeFile(fullPath, content, 'utf-8');
  }

  /**
   * Toggle a task's status in tasks.md
   */
  async toggleTaskStatus(
    featureId: string,
    taskId: string,
    newStatus: TaskStatus
  ): Promise<TaskItem> {
    const tasksArtifact = await this.getTasksArtifact(featureId);
    const task = tasksArtifact.items.find((t) => t.id === taskId);

    if (!task) {
      throw notFound(`Task not found: ${taskId}`);
    }

    // Update the checkbox in the content
    const lines = tasksArtifact.content.split('\n');
    const lineIndex = task.lineNumber - 1;

    if (lineIndex >= 0 && lineIndex < lines.length) {
      const line = lines[lineIndex];

      // Replace checkbox
      let newCheckbox: string;
      switch (newStatus) {
        case 'completed':
          newCheckbox = 'x';
          break;
        case 'in_progress':
          newCheckbox = '-';
          break;
        default:
          newCheckbox = ' ';
      }

      lines[lineIndex] = line.replace(/- \[[ xX-]\]/, `- [${newCheckbox}]`);

      // Save updated content
      await this.saveArtifact(tasksArtifact.path, lines.join('\n'));

      // Return updated task
      return {
        ...task,
        status: newStatus,
      };
    }

    throw new Error(`Could not find task line at ${task.lineNumber}`);
  }

  /**
   * Check if a file exists
   */
  private async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }
}

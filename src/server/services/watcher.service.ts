/**
 * File watcher service using chokidar
 * Watches spec-kit artifact files for changes
 */

import chokidar from 'chokidar';
import path from 'path';
import type { FileChangeEvent, FileChangeType, ArtifactType } from '../../shared/types.js';

export type WatcherCallback = (event: FileChangeEvent) => void;

export class WatcherService {
  private watcher: chokidar.FSWatcher | null = null;
  private callbacks: Set<WatcherCallback> = new Set();

  constructor(private projectRoot: string) {}

  /**
   * Start watching for file changes
   */
  start(): void {
    if (this.watcher) {
      return;
    }

    // Watch spec-kit directories
    const watchPaths = [
      path.join(this.projectRoot, '.specify'),
      path.join(this.projectRoot, 'specs'),
    ];

    this.watcher = chokidar.watch(watchPaths, {
      ignored: /(^|[\/\\])\../, // ignore dotfiles
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 300,
        pollInterval: 100,
      },
    });

    this.watcher.on('add', (filePath) => this.handleChange('add', filePath));
    this.watcher.on('change', (filePath) => this.handleChange('change', filePath));
    this.watcher.on('unlink', (filePath) => this.handleChange('unlink', filePath));
  }

  /**
   * Stop watching for file changes
   */
  async stop(): Promise<void> {
    if (this.watcher) {
      await this.watcher.close();
      this.watcher = null;
    }
  }

  /**
   * Subscribe to file change events
   */
  subscribe(callback: WatcherCallback): () => void {
    this.callbacks.add(callback);
    return () => {
      this.callbacks.delete(callback);
    };
  }

  /**
   * Handle a file change event
   */
  private handleChange(type: FileChangeType, filePath: string): void {
    const relativePath = path.relative(this.projectRoot, filePath);
    const event = this.createEvent(type, relativePath);

    for (const callback of this.callbacks) {
      try {
        callback(event);
      } catch (error) {
        console.error('Error in watcher callback:', error);
      }
    }
  }

  /**
   * Create a FileChangeEvent from a file path
   */
  private createEvent(type: FileChangeType, relativePath: string): FileChangeEvent {
    const artifactType = this.getArtifactType(relativePath);
    const featureId = this.getFeatureId(relativePath);

    return {
      type,
      path: relativePath,
      artifactType,
      featureId,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Determine artifact type from file path
   */
  private getArtifactType(relativePath: string): ArtifactType | 'unknown' {
    if (relativePath.includes('constitution.md')) {
      return 'constitution';
    }
    if (relativePath.endsWith('spec.md')) {
      return 'spec';
    }
    if (relativePath.endsWith('plan.md')) {
      return 'plan';
    }
    if (relativePath.endsWith('tasks.md')) {
      return 'tasks';
    }
    return 'unknown';
  }

  /**
   * Extract feature ID from file path
   */
  private getFeatureId(relativePath: string): string | null {
    const match = relativePath.match(/specs\/([^/]+)\//);
    return match ? match[1] : null;
  }
}

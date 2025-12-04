/**
 * SpecKit GUI - Visual interface for spec-kit artifacts
 * @module speckit-gui
 */

export { startServer } from './server/index.js';
export type {
  Constitution,
  Feature,
  FeatureSummary,
  Artifact,
  TasksArtifact,
  TaskItem,
  FileChangeEvent,
  RegenerationRequest,
  RegenerationResponse,
} from './shared/types.js';

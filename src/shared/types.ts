/**
 * Shared TypeScript types for SpecKit GUI
 * Used by both server and client
 */

/** Constitution metadata parsed from the document */
export interface ConstitutionMetadata {
  /** Semantic version (e.g., "1.0.0") */
  version: string;
  /** ISO date when constitution was ratified */
  ratifiedDate: string;
  /** ISO date when constitution was last amended */
  lastAmended: string;
}

/** The project's governing principles document */
export interface Constitution {
  /** File path relative to project root */
  path: string;
  /** Raw markdown content */
  content: string;
  /** Parsed metadata from constitution */
  metadata: ConstitutionMetadata;
  /** Last modified timestamp (from file system) */
  lastModified: string;
  /** Whether file exists on disk */
  exists: boolean;
}

/** Summary of a feature for list views */
export interface FeatureSummary {
  /** Feature identifier (directory name, e.g., "001-speckit-gui") */
  id: string;
  /** Numeric portion for sorting */
  number: number;
  /** Short name portion (e.g., "speckit-gui") */
  shortName: string;
  /** Directory path relative to project root */
  path: string;
  /** Derived progress from tasks (0-100) */
  progress: number;
  /** Whether spec.md exists */
  hasSpec: boolean;
  /** Whether plan.md exists */
  hasPlan: boolean;
  /** Whether tasks.md exists */
  hasTasks: boolean;
}

/** Artifact types */
export type ArtifactType = 'spec' | 'plan' | 'tasks' | 'constitution';

/** A markdown document within a feature */
export interface Artifact {
  /** Artifact type */
  type: ArtifactType;
  /** File path relative to project root */
  path: string;
  /** Raw markdown content */
  content: string;
  /** Last modified timestamp (ISO string) */
  lastModified: string;
  /** Whether file exists on disk */
  exists: boolean;
}

/** Task status values */
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

/** A single task item parsed from tasks.md */
export interface TaskItem {
  /** Task ID (e.g., "T001") */
  id: string;
  /** Task description text */
  description: string;
  /** Current status */
  status: TaskStatus;
  /** Line number in source file (for updates) */
  lineNumber: number;
  /** Phase this task belongs to */
  phase: string;
  /** User story tag if present (e.g., "US1") */
  userStory: string | null;
  /** Whether task is parallelizable */
  isParallel: boolean;
}

/** Task statistics */
export interface TaskStats {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
}

/** Extended artifact type for tasks with parsed task items */
export interface TasksArtifact extends Artifact {
  type: 'tasks';
  /** Parsed task items from markdown checkboxes */
  items: TaskItem[];
  /** Summary statistics */
  stats: TaskStats;
}

/** Full feature with all artifacts */
export interface Feature extends FeatureSummary {
  /** Available artifacts in this feature */
  artifacts: {
    spec: Artifact | null;
    plan: Artifact | null;
    tasks: TasksArtifact | null;
  };
}

/** File change event types */
export type FileChangeType = 'add' | 'change' | 'unlink';

/** Event emitted when a watched file changes */
export interface FileChangeEvent {
  /** Type of change */
  type: FileChangeType;
  /** File path relative to project root */
  path: string;
  /** Artifact type affected */
  artifactType: ArtifactType | 'unknown';
  /** Feature ID if applicable */
  featureId: string | null;
  /** Timestamp of event (ISO string) */
  timestamp: string;
}

/** Regeneration command types */
export type RegenerationCommand = 'plan' | 'tasks' | 'clarify' | 'implement';

/** Request to trigger a spec-kit command via terminal injection */
export interface RegenerationRequest {
  /** Feature to regenerate */
  featureId: string;
  /** Command to execute */
  command: RegenerationCommand;
}

/** Response from regeneration request */
export interface RegenerationResponse {
  /** Whether command was injected successfully */
  success: boolean;
  /** Error message if failed */
  error?: string;
  /** Fallback: command copied to clipboard */
  copiedToClipboard?: boolean;
  /** The actual command that was executed/copied */
  slashCommand?: string;
}

/** API error response */
export interface ApiError {
  /** Error code */
  error: string;
  /** Human-readable message */
  message: string;
  /** Additional details */
  details?: Record<string, unknown>;
}

/** Health check response */
export interface HealthResponse {
  status: 'ok';
  version: string;
}

/** WebSocket message types */
export type WebSocketMessageType =
  | 'file:changed'
  | 'file:added'
  | 'file:deleted'
  | 'regeneration:started'
  | 'regeneration:completed'
  | 'error'
  | 'ping'
  | 'pong'
  | 'subscribe';

/** Base WebSocket message structure */
export interface WebSocketMessage<T = unknown> {
  type: WebSocketMessageType;
  payload: T;
  timestamp: string;
}

/** Subscription request payload */
export interface SubscribePayload {
  featureIds?: string[];
  includeConstitution?: boolean;
}

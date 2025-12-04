# Data Model: SpecKit GUI

**Feature**: 001-speckit-gui
**Date**: 2025-12-03
**Status**: Complete

## Overview

The SpecKit GUI operates on file-based artifacts stored in the project directory. There is no database; all data is read from and written to markdown files. The data model describes the structure of these artifacts as TypeScript types used throughout the application.

## Core Entities

### Constitution

The project's governing principles document.

```typescript
interface Constitution {
  /** File path relative to project root */
  path: string;  // ".specify/memory/constitution.md"

  /** Raw markdown content */
  content: string;

  /** Parsed metadata from constitution */
  metadata: {
    version: string;       // e.g., "1.0.0"
    ratifiedDate: string;  // ISO date
    lastAmended: string;   // ISO date
  };

  /** Last modified timestamp (from file system) */
  lastModified: Date;
}
```

**Source**: `.specify/memory/constitution.md`
**Validation**: File must exist; markdown must be valid
**State**: Read-only display; editable via editor mode

---

### Feature

A spec-kit feature directory containing related artifacts.

```typescript
interface Feature {
  /** Feature identifier (directory name) */
  id: string;  // e.g., "001-speckit-gui"

  /** Numeric portion for sorting */
  number: number;  // e.g., 1

  /** Short name portion */
  shortName: string;  // e.g., "speckit-gui"

  /** Directory path relative to project root */
  path: string;  // e.g., "specs/001-speckit-gui"

  /** Available artifacts in this feature */
  artifacts: {
    spec: Artifact | null;
    plan: Artifact | null;
    tasks: TasksArtifact | null;
  };

  /** Derived progress from tasks (0-100) */
  progress: number;
}
```

**Source**: `specs/*/` directories
**Validation**: Directory name must match pattern `\d{3}-[a-z0-9-]+`
**State**: Container entity; not directly editable

---

### Artifact

A markdown document within a feature.

```typescript
interface Artifact {
  /** Artifact type */
  type: 'spec' | 'plan' | 'tasks' | 'constitution';

  /** File path relative to project root */
  path: string;

  /** Raw markdown content */
  content: string;

  /** Last modified timestamp */
  lastModified: Date;

  /** Whether file exists on disk */
  exists: boolean;
}
```

**Source**: `spec.md`, `plan.md`, `tasks.md` within feature directories
**Validation**: Valid markdown syntax
**State**: Viewable and editable

---

### TasksArtifact (extends Artifact)

Extended artifact type for tasks with parsed task items.

```typescript
interface TasksArtifact extends Artifact {
  type: 'tasks';

  /** Parsed task items from markdown checkboxes */
  tasks: TaskItem[];

  /** Summary statistics */
  stats: {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
  };
}

interface TaskItem {
  /** Task ID (e.g., "T001") */
  id: string;

  /** Task description text */
  description: string;

  /** Current status */
  status: 'pending' | 'in_progress' | 'completed';

  /** Line number in source file (for updates) */
  lineNumber: number;

  /** Phase this task belongs to */
  phase: string;  // e.g., "Phase 1: Setup"

  /** User story tag if present (e.g., "US1") */
  userStory: string | null;

  /** Whether task is parallelizable */
  isParallel: boolean;
}
```

**Source**: `tasks.md` with `- [ ]`, `- [x]`, `- [-]` checkbox syntax
**Parsing Rules**:
- `- [ ]` → pending
- `- [x]` → completed
- `- [-]` → in_progress (convention)
- Task ID extracted from pattern `T\d{3}`
- `[P]` marker indicates parallel task
- `[US\d+]` marker indicates user story

---

### FileChangeEvent

Event emitted when a watched file changes.

```typescript
interface FileChangeEvent {
  /** Type of change */
  type: 'add' | 'change' | 'unlink';

  /** File path relative to project root */
  path: string;

  /** Artifact type affected */
  artifactType: 'constitution' | 'spec' | 'plan' | 'tasks' | 'unknown';

  /** Feature ID if applicable */
  featureId: string | null;

  /** Timestamp of event */
  timestamp: Date;
}
```

**Source**: chokidar file watcher
**Delivery**: WebSocket push to connected clients

---

### RegenerationRequest

Request to trigger a spec-kit command via terminal injection.

```typescript
interface RegenerationRequest {
  /** Feature to regenerate */
  featureId: string;

  /** Command to execute */
  command: 'plan' | 'tasks' | 'clarify' | 'implement';

  /** Full slash command to inject */
  slashCommand: string;  // e.g., "/speckit.plan"
}

interface RegenerationResponse {
  /** Whether command was injected successfully */
  success: boolean;

  /** Error message if failed */
  error?: string;

  /** Fallback: command copied to clipboard */
  copiedToClipboard?: boolean;
}
```

**Validation**: Feature must exist; command must be valid spec-kit command
**Terminal Injection**: Uses node-pty to write command to active terminal

---

## Entity Relationships

```text
┌─────────────────┐
│   Constitution  │
│  (singleton)    │
└─────────────────┘

┌─────────────────┐       ┌─────────────────┐
│     Feature     │ 1───* │    Artifact     │
│  (001-name/)    │       │ (spec/plan/md)  │
└─────────────────┘       └────────┬────────┘
                                   │
                                   │ extends
                                   ▼
                          ┌─────────────────┐       ┌─────────────────┐
                          │  TasksArtifact  │ 1───* │    TaskItem     │
                          │   (tasks.md)    │       │  (checkbox)     │
                          └─────────────────┘       └─────────────────┘
```

## State Transitions

### Task Status

```text
pending ──[start work]──▶ in_progress ──[complete]──▶ completed
   ▲                            │
   └────────[revert]────────────┘
```

**Persistence**: Toggle updates the checkbox in `tasks.md`:
- `- [ ] T001 ...` (pending)
- `- [-] T001 ...` (in_progress)
- `- [x] T001 ...` (completed)

### Artifact Edit State (Client-side only)

```text
viewing ──[click edit]──▶ editing ──[save]──▶ viewing
                              │
                              └──[cancel]──▶ viewing (discard)
                              │
                              └──[navigate]──▶ warn unsaved
```

## Validation Rules

| Entity | Field | Rule |
|--------|-------|------|
| Feature | id | Must match `^\d{3}-[a-z0-9-]+$` |
| Artifact | content | Valid UTF-8; reasonable size (< 1MB) |
| TaskItem | id | Must match `^T\d{3}$` |
| Constitution | metadata.version | Valid SemVer |

## File Path Conventions

| Artifact | Path Pattern |
|----------|--------------|
| Constitution | `.specify/memory/constitution.md` |
| Feature Spec | `specs/{id}/spec.md` |
| Feature Plan | `specs/{id}/plan.md` |
| Feature Tasks | `specs/{id}/tasks.md` |
| Feature Research | `specs/{id}/research.md` |
| Feature Data Model | `specs/{id}/data-model.md` |
| Feature Contracts | `specs/{id}/contracts/*.yaml` |

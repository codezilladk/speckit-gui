# Implementation Plan: SpecKit GUI

**Branch**: `001-speckit-gui` | **Date**: 2025-12-03 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-speckit-gui/spec.md`

## Summary

Build an npm package (`speckit-gui`) that developers install as a dev dependency to launch a localhost web GUI for viewing, editing, and managing GitHub spec-kit artifacts. The GUI displays constitution, specifications, plans, and tasks with markdown rendering, provides inline editing with save-to-disk, tracks task progress, and triggers spec-kit regeneration commands via direct terminal injection to Claude Code.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode enabled)
**Primary Dependencies**:
- Server: Express.js (lightweight HTTP server)
- Frontend: React 18 with Vite (fast dev builds, modern bundling)
- Markdown: marked or remark (parsing), Monaco Editor (editing)
- File watching: chokidar (cross-platform file system watcher)
- Terminal injection: node-pty (pseudo-terminal spawning)
- Browser opening: open (cross-platform browser launcher)

**Storage**: File system only (reads/writes markdown files in project directory)
**Testing**: Vitest (unit + integration), Playwright (E2E for browser testing)
**Target Platform**: Node.js 18+ (macOS, Linux, Windows)
**Project Type**: Web application (backend server + frontend SPA bundled together)
**Performance Goals**: Server start < 3s, artifact load < 5s, file watch refresh < 2s
**Constraints**: Local development tool only, single user, no auth required
**Scale/Scope**: Typical spec-kit project (1-50 features, 1 constitution)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Package-First Design | ✅ PASS | Single npm package with clear responsibility (spec-kit GUI); modular internal structure; ESM + CJS dual export planned |
| II. JavaScript Best Practices | ✅ PASS | TypeScript strict mode; ES6+ features; async/await for file ops; named exports |
| III. Test-Driven Quality | ✅ PASS | Vitest for unit/integration tests; Playwright for E2E; test coverage for all public APIs |
| IV. Documentation Standards | ✅ PASS | TSDoc for public APIs; README with install/quickstart/API docs planned |
| V. Semantic Versioning | ✅ PASS | SemVer compliance; CHANGELOG.md; initial version 0.1.0 |
| Code Quality Standards | ✅ PASS | ESLint + Prettier configured; TypeScript strict; npm audit in CI |
| Development Workflow | ✅ PASS | Feature branches; conventional commits; CI checks for lint/type/test/build |

**Gate Result**: PASS - No violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-speckit-gui/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (API contracts)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── cli/
│   └── index.ts              # CLI entry point (bin command)
├── server/
│   ├── index.ts              # Express server setup
│   ├── routes/
│   │   ├── api.ts            # REST API routes
│   │   └── static.ts         # Static file serving
│   ├── services/
│   │   ├── artifact.service.ts    # Read/write spec-kit artifacts
│   │   ├── watcher.service.ts     # File system watching
│   │   └── terminal.service.ts    # Terminal injection for Claude Code
│   └── middleware/
│       └── error.ts          # Error handling middleware
├── client/
│   ├── index.html            # SPA entry
│   ├── main.tsx              # React entry
│   ├── App.tsx               # Root component
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx       # Navigation sidebar
│   │   │   └── Header.tsx        # Top header bar
│   │   ├── artifacts/
│   │   │   ├── ConstitutionView.tsx
│   │   │   ├── SpecView.tsx
│   │   │   ├── PlanView.tsx
│   │   │   ├── TasksView.tsx
│   │   │   └── MarkdownEditor.tsx
│   │   └── common/
│   │       ├── ProgressBar.tsx
│   │       └── ErrorBoundary.tsx
│   ├── hooks/
│   │   ├── useArtifacts.ts       # Fetch/cache artifacts
│   │   ├── useFileWatcher.ts     # WebSocket for live updates
│   │   └── useUnsavedChanges.ts  # Track dirty state
│   ├── services/
│   │   └── api.ts                # API client
│   └── styles/
│       └── global.css
└── shared/
    └── types.ts              # Shared TypeScript types

tests/
├── unit/
│   ├── server/
│   │   └── artifact.service.test.ts
│   └── client/
│       └── hooks/
├── integration/
│   └── api.test.ts
└── e2e/
    └── workflow.spec.ts

dist/                         # Build output (gitignored)
├── server/                   # Compiled server code
└── client/                   # Bundled frontend assets
```

**Structure Decision**: Web application structure selected. The package bundles both a Node.js server (Express) and a React SPA frontend. The server serves the static frontend assets and provides REST API + WebSocket endpoints. Single `src/` directory with `server/`, `client/`, and `shared/` subdirectories for clear separation.

## Complexity Tracking

> No violations to justify. Design follows constitution principles.

N/A

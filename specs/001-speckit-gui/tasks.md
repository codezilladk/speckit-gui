# Tasks: SpecKit GUI

**Input**: Design documents from `/specs/001-speckit-gui/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are NOT explicitly requested in the specification. Test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **This project**: `src/server/`, `src/client/`, `src/shared/` (web app structure per plan.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Initialize npm package with package.json (name: speckit-gui, version: 0.1.0) in repository root
- [x] T002 Configure TypeScript with strict mode in tsconfig.json
- [x] T003 [P] Configure ESLint with TypeScript rules in .eslintrc.cjs
- [x] T004 [P] Configure Prettier in .prettierrc
- [x] T005 [P] Configure Vite for React frontend in vite.config.ts
- [x] T006 [P] Configure tsup for dual ESM/CJS build in tsup.config.ts
- [x] T007 Create directory structure per plan.md (src/cli/, src/server/, src/client/, src/shared/)
- [x] T008 Add npm scripts (dev, build, lint, format) to package.json

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T009 Create shared TypeScript types in src/shared/types.ts (Constitution, Feature, Artifact, TaskItem, etc.)
- [x] T010 Implement CLI entry point with commander in src/cli/index.ts (--port, --no-open flags)
- [x] T011 Implement Express server setup in src/server/index.ts (port binding, graceful shutdown)
- [x] T012 [P] Implement error handling middleware in src/server/middleware/error.ts
- [x] T013 [P] Implement static file serving for frontend assets in src/server/routes/static.ts
- [x] T014 Implement artifact service base (read file, parse markdown) in src/server/services/artifact.service.ts
- [x] T015 Create React app entry point in src/client/main.tsx
- [x] T016 [P] Create root App component with React Router in src/client/App.tsx
- [x] T017 [P] Create API client service in src/client/services/api.ts
- [x] T018 [P] Create global styles in src/client/styles/global.css
- [x] T019 Configure bin entry in package.json for speckit-gui CLI command

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - View Spec-Kit Artifacts (Priority: P1) 🎯 MVP

**Goal**: Developers can view constitution, specs, plans, and tasks in a visual dashboard with markdown rendering

**Independent Test**: Run `npm run speckit-gui`, verify browser opens showing dashboard with all artifacts displayed and clickable

### Implementation for User Story 1

- [x] T020 [US1] Implement getConstitution() in src/server/services/artifact.service.ts
- [x] T021 [US1] Implement listFeatures() scanning specs/ directory in src/server/services/artifact.service.ts
- [x] T022 [US1] Implement getFeature() with spec/plan/tasks artifacts in src/server/services/artifact.service.ts
- [x] T023 [US1] Implement GET /api/constitution endpoint in src/server/routes/api.ts
- [x] T024 [US1] Implement GET /api/features endpoint in src/server/routes/api.ts
- [x] T025 [US1] Implement GET /api/features/:id endpoint in src/server/routes/api.ts
- [x] T026 [US1] Implement GET /api/features/:id/spec endpoint in src/server/routes/api.ts
- [x] T027 [US1] Implement GET /api/features/:id/plan endpoint in src/server/routes/api.ts
- [x] T028 [US1] Implement GET /api/features/:id/tasks endpoint in src/server/routes/api.ts
- [x] T029 [P] [US1] Implement useArtifacts hook for fetching/caching in src/client/hooks/useArtifacts.ts
- [x] T030 [P] [US1] Create Sidebar component with feature navigation in src/client/components/layout/Sidebar.tsx
- [x] T031 [P] [US1] Create Header component with branding in src/client/components/layout/Header.tsx
- [x] T032 [US1] Create ConstitutionView component with markdown rendering in src/client/components/artifacts/ConstitutionView.tsx
- [x] T033 [US1] Create SpecView component with markdown rendering in src/client/components/artifacts/SpecView.tsx
- [x] T034 [US1] Create PlanView component with markdown rendering in src/client/components/artifacts/PlanView.tsx
- [x] T035 [US1] Create TasksView component (read-only for now) in src/client/components/artifacts/TasksView.tsx
- [x] T036 [US1] Create ErrorBoundary component in src/client/components/common/ErrorBoundary.tsx
- [x] T037 [US1] Implement browser auto-open using 'open' package in src/cli/index.ts
- [x] T038 [US1] Handle empty state when no artifacts exist (show guidance) in src/client/App.tsx
- [x] T039 [US1] Handle malformed markdown files gracefully with error display

**Checkpoint**: User Story 1 complete - users can view all artifacts in browser

---

## Phase 4: User Story 2 - Edit Spec-Kit Artifacts (Priority: P2)

**Goal**: Users can edit artifacts in-browser and save changes to disk

**Independent Test**: Click edit on any artifact, modify content, click save, verify file on disk is updated

### Implementation for User Story 2

- [x] T040 [US2] Implement PUT /api/constitution endpoint in src/server/routes/api.ts
- [x] T041 [US2] Implement PUT /api/features/:id/spec endpoint in src/server/routes/api.ts
- [x] T042 [US2] Implement PUT /api/features/:id/plan endpoint in src/server/routes/api.ts
- [x] T043 [US2] Implement PUT /api/features/:id/tasks endpoint in src/server/routes/api.ts
- [x] T044 [US2] Implement saveArtifact() with file write in src/server/services/artifact.service.ts
- [x] T045 [US2] Create MarkdownEditor component using Monaco Editor in src/client/components/artifacts/MarkdownEditor.tsx
- [x] T046 [US2] Add edit/save/cancel buttons to ConstitutionView in src/client/components/artifacts/ConstitutionView.tsx
- [x] T047 [US2] Add edit/save/cancel buttons to SpecView in src/client/components/artifacts/SpecView.tsx
- [x] T048 [US2] Add edit/save/cancel buttons to PlanView in src/client/components/artifacts/PlanView.tsx
- [x] T049 [US2] Add edit/save/cancel buttons to TasksView in src/client/components/artifacts/TasksView.tsx
- [x] T050 [US2] Implement useUnsavedChanges hook for dirty state tracking in src/client/hooks/useUnsavedChanges.ts
- [x] T051 [US2] Add unsaved changes warning on navigation in src/client/App.tsx
- [x] T052 [US2] Handle file write errors (locked/read-only) with user feedback

**Checkpoint**: User Story 2 complete - users can edit and save artifacts

---

## Phase 5: User Story 3 - Regenerate Artifacts via Claude Code (Priority: P3)

**Goal**: Users can trigger spec-kit commands via terminal injection to regenerate artifacts

**Independent Test**: Click "Regenerate Plan" on a spec, verify command appears in Claude Code terminal

### Implementation for User Story 3

- [x] T053 [US3] Implement terminal service with node-pty in src/server/services/terminal.service.ts
- [x] T054 [US3] Implement POST /api/features/:id/regenerate endpoint in src/server/routes/api.ts
- [x] T055 [US3] Implement clipboard fallback when terminal unavailable in src/server/services/terminal.service.ts
- [x] T056 [US3] Add "Regenerate Plan" button to SpecView in src/client/components/artifacts/SpecView.tsx
- [x] T057 [US3] Add "Regenerate Tasks" button to PlanView in src/client/components/artifacts/PlanView.tsx
- [x] T058 [US3] Implement regeneration API call in src/client/services/api.ts
- [x] T059 [US3] Show regeneration status feedback (loading, success, clipboard fallback) in UI
- [x] T060 [US3] Implement file watcher service with chokidar in src/server/services/watcher.service.ts
- [x] T061 [US3] Implement WebSocket server for real-time updates in src/server/index.ts
- [x] T062 [US3] Implement useFileWatcher hook for WebSocket connection in src/client/hooks/useFileWatcher.ts
- [x] T063 [US3] Auto-refresh artifact views when files change externally

**Checkpoint**: User Story 3 complete - users can trigger regeneration and see live updates

---

## Phase 6: User Story 4 - Track Implementation Progress (Priority: P4)

**Goal**: Users can view and toggle task completion status with progress indicators

**Independent Test**: View tasks, click checkboxes to toggle status, verify progress percentage updates and file is modified

### Implementation for User Story 4

- [x] T064 [US4] Implement task parsing (extract TaskItem[] from tasks.md) in src/server/services/artifact.service.ts
- [x] T065 [US4] Implement POST /api/features/:id/tasks/:taskId/toggle endpoint in src/server/routes/api.ts
- [x] T066 [US4] Implement task status toggle (update checkbox in file) in src/server/services/artifact.service.ts
- [x] T067 [US4] Create ProgressBar component in src/client/components/common/ProgressBar.tsx
- [x] T068 [US4] Update TasksView with interactive checkboxes in src/client/components/artifacts/TasksView.tsx
- [x] T069 [US4] Add progress percentage display to TasksView in src/client/components/artifacts/TasksView.tsx
- [x] T070 [US4] Add progress indicator to feature list in Sidebar in src/client/components/layout/Sidebar.tsx
- [x] T071 [US4] Persist checkbox changes immediately on toggle

**Checkpoint**: User Story 4 complete - users can track and update task progress

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T072 [P] Add GET /api/health endpoint in src/server/routes/api.ts
- [x] T073 [P] Implement port auto-increment when default port busy in src/cli/index.ts
- [x] T074 Add README.md with installation, usage, and API documentation
- [x] T075 Add CHANGELOG.md with initial version entry
- [x] T076 Verify build output includes client assets in dist/
- [ ] T077 Test npm pack and local install workflow
- [ ] T078 Run quickstart.md validation (manual smoke test)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3 → P4)
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Uses components from US1 but independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Requires US1 views but independently testable
- **User Story 4 (P4)**: Can start after Foundational (Phase 2) - Extends US1 TasksView but independently testable

### Within Each User Story

- Server endpoints before client components that consume them
- Services before routes that use them
- Hooks before components that use them
- Core implementation before error handling

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T003, T004, T005, T006)
- All Foundational tasks marked [P] can run in parallel (T012, T013, T016, T017, T018)
- Within US1: T029, T030, T031 can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch parallel tasks for layout components:
Task: "T030 [P] [US1] Create Sidebar component in src/client/components/layout/Sidebar.tsx"
Task: "T031 [P] [US1] Create Header component in src/client/components/layout/Header.tsx"

# Launch parallel tasks for hooks:
Task: "T029 [P] [US1] Implement useArtifacts hook in src/client/hooks/useArtifacts.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready - users can view artifacts!

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Demo (MVP!)
3. Add User Story 2 → Test independently → Demo (editing!)
4. Add User Story 3 → Test independently → Demo (regeneration!)
5. Add User Story 4 → Test independently → Demo (progress tracking!)
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (server endpoints)
   - Developer B: User Story 1 (client components)
3. After US1:
   - Developer A: User Story 2
   - Developer B: User Story 3
   - Developer C: User Story 4

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Monaco Editor should be lazy-loaded to reduce initial bundle size
- node-pty requires native compilation - ensure build works on all platforms

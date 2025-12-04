# Research: SpecKit GUI

**Feature**: 001-speckit-gui
**Date**: 2025-12-03
**Status**: Complete

## Research Areas

### 1. Terminal Injection for Claude Code

**Decision**: Use `node-pty` for pseudo-terminal spawning and command injection

**Rationale**:
- `node-pty` provides cross-platform (macOS, Linux, Windows) pseudo-terminal support
- Allows spawning a shell and programmatically writing commands
- Works with any terminal-based tool including Claude Code CLI
- Mature library with active maintenance (used by VS Code terminal)
- Supports streaming output capture for feedback

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| `child_process.spawn` | No PTY support; cannot interact with terminal-based tools that expect TTY |
| Direct clipboard | Requires user action to paste; poor UX for automated workflows |
| WebSocket IPC | Would require Claude Code to expose an API; not currently available |
| AppleScript (macOS) | Platform-specific; complex to maintain |

**Implementation Notes**:
- Spawn shell with `node-pty.spawn(shell, [], { cwd: projectRoot })`
- Write command with `pty.write('/speckit.plan\n')`
- Monitor exit via process events
- Fallback: Copy command to clipboard if PTY fails

---

### 2. Markdown Rendering and Editing

**Decision**: Use `marked` for rendering and `Monaco Editor` for editing

**Rationale**:
- `marked`: Fast, lightweight markdown parser; GFM support; easy to customize
- `Monaco Editor`: VS Code's editor; excellent markdown support; syntax highlighting; familiar UX
- Both are well-maintained with large communities
- Monaco provides a rich editing experience without building custom editor

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| `remark` + plugins | More complex setup; overkill for rendering; better for AST manipulation |
| CodeMirror 6 | Excellent but less familiar to VS Code users; Monaco is industry standard |
| SimpleMDE | Simpler but lacks Monaco's features (syntax highlighting, IntelliSense-like features) |
| Textarea + preview | Poor editing UX; no syntax highlighting |

**Implementation Notes**:
- Use `marked` in client for rendering artifact content as HTML
- Monaco Editor with markdown language mode for editing
- Configure Monaco for minimal bundle (only markdown language support)
- Lazy-load Monaco to reduce initial bundle size

---

### 3. Real-time File Watching

**Decision**: Use `chokidar` for file system watching with WebSocket push to client

**Rationale**:
- `chokidar` is the de facto standard for Node.js file watching
- Handles cross-platform differences (FSEvents on macOS, inotify on Linux, ReadDirectoryChangesW on Windows)
- Debouncing built-in to avoid rapid-fire events
- WebSocket provides instant push updates vs polling

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| Native `fs.watch` | Inconsistent behavior across platforms; no debouncing |
| Polling | Higher latency (spec requires < 2s); unnecessary CPU usage |
| Server-Sent Events | One-way only; WebSocket allows bidirectional (useful for future features) |

**Implementation Notes**:
- Watch paths: `.specify/memory/`, `specs/*/`
- Debounce: 300ms to batch rapid changes
- WebSocket: Socket.io or ws library for real-time push
- Events: `add`, `change`, `unlink` → notify client to refresh specific artifact

---

### 4. React + Vite Frontend Architecture

**Decision**: React 18 with Vite for frontend; no SSR (SPA only)

**Rationale**:
- React: Ubiquitous; excellent component ecosystem; hooks for state management
- Vite: Fast HMR; native ESM; simple config; optimal for dev tools
- SPA sufficient for local dev tool (no SEO concerns; single user)
- No need for heavy state management (React Query or SWR for API caching)

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| Next.js | Overkill for local tool; SSR not needed; adds complexity |
| Vue/Svelte | Less ecosystem support for markdown editors; team familiarity with React |
| Webpack | Slower builds; Vite provides better DX |
| Remix | Server-focused; unnecessary for embedded local server |

**Implementation Notes**:
- Use React Query for API state management and caching
- Component structure: layouts, artifacts, common
- CSS: Tailwind CSS for utility-first styling (fast development)
- Build: Single bundle embedded in npm package

---

### 5. Express.js Server Architecture

**Decision**: Express.js with modular routing; embedded static file serving

**Rationale**:
- Express: Lightweight; minimal overhead; well-understood
- Sufficient for local dev tool with simple REST API
- Easy to embed Vite-built frontend as static assets
- Supports middleware pattern for error handling, logging

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| Fastify | Faster but adds learning curve; Express sufficient for this scale |
| Koa | Smaller ecosystem; Express more familiar |
| Hono | Newer; less mature ecosystem |
| Native Node.js HTTP | More boilerplate; Express adds minimal overhead |

**Implementation Notes**:
- Routes: `/api/constitution`, `/api/features`, `/api/features/:id/spec|plan|tasks`
- WebSocket: Separate ws server on same port (upgrade handler)
- Static: Serve `dist/client/` for frontend assets
- CORS: Not needed (same origin)

---

### 6. CLI Entry Point Design

**Decision**: Single bin command `speckit-gui` that starts server and opens browser

**Rationale**:
- Simple UX: one command does everything
- Uses `open` package for cross-platform browser opening
- Port selection: Default 3333, auto-increment if busy
- Graceful shutdown on SIGINT (Ctrl+C)

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| Multiple commands (start, open, stop) | Overcomplicates simple use case |
| Config file for port | Unnecessary complexity; CLI flags sufficient |
| Daemon mode | Local dev tool; user expects foreground process |

**Implementation Notes**:
- Parse args with `commander` or `yargs-parser`
- Options: `--port`, `--no-open` (skip browser)
- Print server URL to console
- Bind to 127.0.0.1 only (security: no external access)

---

### 7. npm Package Configuration

**Decision**: Dual ESM/CJS build with TypeScript; bin entry for CLI

**Rationale**:
- ESM primary (modern Node.js); CJS fallback for legacy
- TypeScript compiled to both formats via tsup or esbuild
- Single package.json with `exports` field for dual format
- `bin` field maps `speckit-gui` to CLI entry

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| ESM only | Some legacy tools still need CJS |
| CJS only | ESM is the future; named exports preferred |
| Unbundled | Larger install size; slower startup |

**Implementation Notes**:
- Build tool: `tsup` (wraps esbuild; simple config for dual format)
- `package.json` exports: `{ ".": { "import": "./dist/index.mjs", "require": "./dist/index.cjs" } }`
- `bin`: `{ "speckit-gui": "./dist/cli/index.mjs" }`
- Include `dist/client/` assets in package

---

## Summary

All technical decisions have been made. No NEEDS CLARIFICATION items remain. The architecture leverages well-established, battle-tested libraries:

| Component | Technology |
|-----------|------------|
| Language | TypeScript 5.x (strict) |
| Server | Express.js |
| Frontend | React 18 + Vite |
| Markdown | marked (render) + Monaco Editor (edit) |
| File watching | chokidar + WebSocket |
| Terminal injection | node-pty |
| Browser opening | open |
| Build | tsup (dual ESM/CJS) |
| Testing | Vitest + Playwright |

Ready for Phase 1: Data Model and Contracts.

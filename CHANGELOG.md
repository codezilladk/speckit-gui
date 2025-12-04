# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2024-01-01

### Added

- Initial release of SpecKit GUI
- **View Artifacts**: Browse constitution, specifications, plans, and tasks in a visual dashboard
- **Edit In-Browser**: Edit markdown artifacts with Monaco Editor and save directly to disk
- **Regenerate**: Trigger spec-kit commands (copies to clipboard for pasting in Claude Code)
- **Track Progress**: View task completion status with interactive checkboxes and progress indicators
- **Real-time Updates**: File changes are reflected automatically via WebSocket

### Technical Features

- Express.js server with REST API endpoints
- React 18 frontend with Vite bundling
- Monaco Editor for markdown editing (lazy-loaded)
- WebSocket server for real-time file change notifications
- File watcher using chokidar for `.specify/` and `specs/` directories
- CLI with `--port` and `--no-open` options
- Automatic browser launch on startup
- Port auto-increment when default port is busy
- Dual ESM/CJS builds for Node.js compatibility

### API Endpoints

- `GET /api/health` - Health check
- `GET /api/constitution` - Get constitution document
- `PUT /api/constitution` - Update constitution
- `GET /api/features` - List all features
- `GET /api/features/:id` - Get feature details
- `GET /api/features/:id/spec` - Get spec artifact
- `PUT /api/features/:id/spec` - Update spec
- `GET /api/features/:id/plan` - Get plan artifact
- `PUT /api/features/:id/plan` - Update plan
- `GET /api/features/:id/tasks` - Get tasks artifact
- `PUT /api/features/:id/tasks` - Update tasks
- `POST /api/features/:id/tasks/:taskId/toggle` - Toggle task status
- `POST /api/features/:id/regenerate` - Trigger regeneration command

# SpecKit GUI

A visual GUI for viewing, editing, and managing [spec-kit](https://github.com/github/spec-kit) artifacts. Built for use with Claude Code and other AI coding assistants.

## Features

- **View Artifacts**: Browse constitution, specifications, plans, and tasks in a visual dashboard
- **Edit In-Browser**: Edit markdown artifacts with Monaco Editor and save directly to disk
- **Regenerate**: Trigger spec-kit commands (copies to clipboard for pasting in Claude Code)
- **Track Progress**: View task completion status with progress indicators
- **Real-time Updates**: File changes are reflected automatically via WebSocket

## Installation

```bash
npm install --save-dev speckit-gui
```

Or install globally:

```bash
npm install -g speckit-gui
```

## Usage

### As a dev dependency

Add a script to your `package.json`:

```json
{
  "scripts": {
    "speckit-gui": "speckit-gui"
  }
}
```

Then run:

```bash
npm run speckit-gui
```

### As a global package

```bash
speckit-gui
```

### CLI Options

```
Usage: speckit-gui [options]

Options:
  -p, --port <number>  Port to run the server on (default: 3333)
  --no-open            Do not automatically open browser
  -V, --version        Output version number
  -h, --help           Display help
```

### Examples

```bash
# Start on default port (3333), auto-open browser
speckit-gui

# Start on custom port
speckit-gui --port 8080

# Start without opening browser
speckit-gui --no-open
```

## Expected Directory Structure

SpecKit GUI expects your project to have the following structure:

```
your-project/
├── .specify/
│   └── memory/
│       └── constitution.md    # Project principles
└── specs/
    └── 001-feature-name/      # Feature directories (###-kebab-case)
        ├── spec.md            # Feature specification
        ├── plan.md            # Implementation plan
        └── tasks.md           # Task list with checkboxes
```

## API Endpoints

The server exposes a REST API:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/constitution` | Get constitution document |
| PUT | `/api/constitution` | Update constitution |
| GET | `/api/features` | List all features |
| GET | `/api/features/:id` | Get feature details |
| GET | `/api/features/:id/spec` | Get spec artifact |
| PUT | `/api/features/:id/spec` | Update spec |
| GET | `/api/features/:id/plan` | Get plan artifact |
| PUT | `/api/features/:id/plan` | Update plan |
| GET | `/api/features/:id/tasks` | Get tasks artifact |
| PUT | `/api/features/:id/tasks` | Update tasks |
| POST | `/api/features/:id/tasks/:taskId/toggle` | Toggle task status |
| POST | `/api/features/:id/regenerate` | Trigger regeneration command |

## WebSocket

Connect to `/ws` for real-time file change notifications:

```javascript
const ws = new WebSocket('ws://localhost:3333/ws');

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  // message.type: 'file:changed' | 'file:added' | 'file:deleted'
  // message.payload: { path, artifactType, featureId, timestamp }
};
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode (Vite dev server + API server)
npm run dev

# Build for production
npm run build

# Type check
npm run typecheck

# Lint
npm run lint

# Format code
npm run format
```

## Requirements

- Node.js >= 18.0.0

## License

MIT

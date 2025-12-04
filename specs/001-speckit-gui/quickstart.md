# Quickstart: SpecKit GUI

**Feature**: 001-speckit-gui
**Date**: 2025-12-03

## Installation

Install speckit-gui as a dev dependency in your project:

```bash
npm install --save-dev speckit-gui
```

## Setup

Add a script to your `package.json`:

```json
{
  "scripts": {
    "speckit-gui": "speckit-gui"
  }
}
```

## Usage

### Start the GUI

```bash
npm run speckit-gui
```

This will:
1. Start a local server on port 3333 (or next available port)
2. Open your default browser to `http://localhost:3333`
3. Display all spec-kit artifacts in your project

### CLI Options

```bash
# Specify a custom port
npm run speckit-gui -- --port 4000

# Don't auto-open browser
npm run speckit-gui -- --no-open

# Show version
npm run speckit-gui -- --version

# Show help
npm run speckit-gui -- --help
```

## Features

### View Artifacts

The dashboard displays:
- **Constitution**: Your project's governing principles
- **Features**: List of all spec-kit features with progress indicators
- **Specs**: Feature specifications with requirements and user stories
- **Plans**: Implementation plans with technical context
- **Tasks**: Task lists with completion tracking

Click any artifact to view its full content with markdown rendering.

### Edit Artifacts

1. Click the **Edit** button on any artifact
2. Make changes in the Monaco editor (VS Code-like experience)
3. Click **Save** to write changes to disk
4. Click **Cancel** to discard changes

Unsaved changes trigger a warning if you try to navigate away.

### Track Progress

Task lists show:
- Checkbox status (pending, in-progress, completed)
- Progress percentage per feature
- Click checkboxes to toggle task status

Changes are saved automatically to the `tasks.md` file.

### Regenerate Artifacts

Click the **Regenerate** button to trigger spec-kit commands:
- **Regenerate Plan**: Runs `/speckit.plan`
- **Regenerate Tasks**: Runs `/speckit.tasks`

Commands are injected into your active Claude Code terminal session.

### Live Updates

The GUI automatically refreshes when:
- Files are modified outside the GUI (e.g., by Claude Code)
- New features are added
- Artifacts are updated by spec-kit commands

## Project Structure Requirements

SpecKit GUI expects the standard spec-kit directory structure:

```text
your-project/
├── .specify/
│   └── memory/
│       └── constitution.md    # Project constitution
├── specs/
│   ├── 001-feature-name/
│   │   ├── spec.md            # Feature specification
│   │   ├── plan.md            # Implementation plan
│   │   └── tasks.md           # Task list
│   └── 002-another-feature/
│       └── ...
└── package.json
```

## Troubleshooting

### Port already in use

The GUI will automatically try the next available port. Check the terminal output for the actual URL.

### Files not updating

Ensure the file watcher has permission to read the project directory. Try restarting the GUI.

### Regeneration not working

Regeneration requires an active Claude Code terminal session. If terminal injection fails, the command is copied to your clipboard instead.

## API Access

The GUI exposes a REST API for programmatic access:

- `GET /api/constitution` - Get constitution
- `GET /api/features` - List all features
- `GET /api/features/:id/spec` - Get feature spec
- `PUT /api/features/:id/spec` - Update feature spec

See `contracts/api.yaml` for the full OpenAPI specification.

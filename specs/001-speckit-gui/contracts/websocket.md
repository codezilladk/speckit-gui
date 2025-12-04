# WebSocket Contract: SpecKit GUI

**Feature**: 001-speckit-gui
**Date**: 2025-12-03
**Protocol**: WebSocket (ws://)

## Connection

**Endpoint**: `ws://localhost:3333/ws`

The WebSocket connection is established when the GUI client loads. It provides real-time push notifications for file changes.

## Message Format

All messages use JSON format:

```typescript
interface WebSocketMessage {
  type: string;
  payload: unknown;
  timestamp: string;  // ISO 8601
}
```

## Server → Client Messages

### `file:changed`

Sent when a watched file is modified.

```json
{
  "type": "file:changed",
  "payload": {
    "event": "change",
    "path": "specs/001-speckit-gui/spec.md",
    "artifactType": "spec",
    "featureId": "001-speckit-gui"
  },
  "timestamp": "2025-12-03T10:30:00.000Z"
}
```

**Payload Fields**:
| Field | Type | Description |
|-------|------|-------------|
| event | `"add" \| "change" \| "unlink"` | Type of file system event |
| path | string | File path relative to project root |
| artifactType | `"constitution" \| "spec" \| "plan" \| "tasks" \| "unknown"` | Type of artifact |
| featureId | string \| null | Feature ID if applicable |

### `file:added`

Sent when a new file is created in watched directories.

```json
{
  "type": "file:added",
  "payload": {
    "event": "add",
    "path": "specs/002-new-feature/spec.md",
    "artifactType": "spec",
    "featureId": "002-new-feature"
  },
  "timestamp": "2025-12-03T10:31:00.000Z"
}
```

### `file:deleted`

Sent when a watched file is deleted.

```json
{
  "type": "file:deleted",
  "payload": {
    "event": "unlink",
    "path": "specs/001-speckit-gui/tasks.md",
    "artifactType": "tasks",
    "featureId": "001-speckit-gui"
  },
  "timestamp": "2025-12-03T10:32:00.000Z"
}
```

### `regeneration:started`

Sent when a regeneration command is injected into the terminal.

```json
{
  "type": "regeneration:started",
  "payload": {
    "featureId": "001-speckit-gui",
    "command": "plan",
    "slashCommand": "/speckit.plan"
  },
  "timestamp": "2025-12-03T10:33:00.000Z"
}
```

### `regeneration:completed`

Sent when regeneration appears to have completed (file change detected).

```json
{
  "type": "regeneration:completed",
  "payload": {
    "featureId": "001-speckit-gui",
    "command": "plan",
    "artifactPath": "specs/001-speckit-gui/plan.md"
  },
  "timestamp": "2025-12-03T10:35:00.000Z"
}
```

### `error`

Sent when a server-side error occurs.

```json
{
  "type": "error",
  "payload": {
    "code": "FILE_WATCH_ERROR",
    "message": "Failed to watch directory: Permission denied"
  },
  "timestamp": "2025-12-03T10:36:00.000Z"
}
```

## Client → Server Messages

### `ping`

Heartbeat to keep connection alive.

```json
{
  "type": "ping",
  "payload": {},
  "timestamp": "2025-12-03T10:37:00.000Z"
}
```

**Response**: Server sends `pong` message.

### `subscribe`

Subscribe to specific file/feature updates (optional optimization).

```json
{
  "type": "subscribe",
  "payload": {
    "featureIds": ["001-speckit-gui"],
    "includeConstitution": true
  },
  "timestamp": "2025-12-03T10:38:00.000Z"
}
```

**Note**: By default, all clients receive all file change notifications. Subscription allows filtering.

## Connection Lifecycle

1. **Connect**: Client opens WebSocket to `/ws`
2. **Ready**: Server sends initial state (optional)
3. **Watch**: Server pushes file changes as they occur
4. **Heartbeat**: Client sends `ping` every 30s; server responds with `pong`
5. **Disconnect**: Either side closes connection gracefully

## Reconnection Strategy

Client should implement exponential backoff:
- Initial delay: 1s
- Max delay: 30s
- Multiplier: 2x
- Jitter: ±10%

## Error Codes

| Code | Description |
|------|-------------|
| `FILE_WATCH_ERROR` | Failed to initialize or maintain file watcher |
| `PARSE_ERROR` | Invalid message format received |
| `INTERNAL_ERROR` | Unexpected server error |

/**
 * Express server setup for SpecKit GUI
 */

import express, { Express } from 'express';
import { createServer, Server } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { apiRouter } from './routes/api.js';
import { staticRouter } from './routes/static.js';
import { errorHandler } from './middleware/error.js';
import { ArtifactService } from './services/artifact.service.js';
import { TerminalService } from './services/terminal.service.js';
import { WatcherService } from './services/watcher.service.js';

export interface ServerOptions {
  port: number;
  projectRoot: string;
}

export interface ServerInstance {
  app: Express;
  server: Server;
  wss: WebSocketServer;
  artifactService: ArtifactService;
  close: () => Promise<void>;
}

let serverInstance: ServerInstance | null = null;

/**
 * Start the SpecKit GUI server
 * @param options Server configuration options
 * @returns The actual port the server is running on
 */
export async function startServer(options: ServerOptions): Promise<number> {
  const { port, projectRoot } = options;

  const app = express();
  const server = createServer(app);

  // Initialize services
  const artifactService = new ArtifactService(projectRoot);
  const terminalService = new TerminalService();

  // Middleware
  app.use(express.json());

  // Store services on app for route access
  app.locals.artifactService = artifactService;
  app.locals.terminalService = terminalService;
  app.locals.projectRoot = projectRoot;

  // Routes
  app.use('/api', apiRouter);
  app.use(staticRouter);

  // Error handling
  app.use(errorHandler);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
        }
      } catch {
        // Ignore invalid messages
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  // File watcher for real-time updates
  const watcherService = new WatcherService(projectRoot);
  watcherService.start();

  // Broadcast file changes to all WebSocket clients
  watcherService.subscribe((event) => {
    const message = JSON.stringify({
      type: `file:${event.type === 'add' ? 'added' : event.type === 'unlink' ? 'deleted' : 'changed'}`,
      payload: event,
      timestamp: new Date().toISOString(),
    });

    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  });

  // Store services on app for broadcasting
  app.locals.wss = wss;
  app.locals.watcherService = watcherService;

  // Try to bind to the specified port, increment if busy
  let actualPort = port;
  const maxAttempts = 10;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      await new Promise<void>((resolve, reject) => {
        server.once('error', (err: NodeJS.ErrnoException) => {
          if (err.code === 'EADDRINUSE') {
            actualPort++;
            reject(err);
          } else {
            reject(err);
          }
        });

        server.listen(actualPort, '127.0.0.1', () => {
          resolve();
        });
      });
      break;
    } catch (err) {
      if (attempt === maxAttempts - 1) {
        throw new Error(`Could not find available port after ${maxAttempts} attempts`);
      }
      // Continue to next port
    }
  }

  // Graceful shutdown handler
  const shutdown = async () => {
    console.log('\nShutting down SpecKit GUI...');

    // Stop file watcher
    await watcherService.stop();

    // Close WebSocket connections
    wss.clients.forEach((client) => {
      client.close();
    });

    // Close HTTP server
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });

    console.log('Server stopped.');
    serverInstance = null;
  };

  // Handle shutdown signals
  process.on('SIGINT', async () => {
    await shutdown();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await shutdown();
    process.exit(0);
  });

  serverInstance = {
    app,
    server,
    wss,
    artifactService,
    close: shutdown,
  };

  return actualPort;
}

/**
 * Get the current server instance (if running)
 */
export function getServerInstance(): ServerInstance | null {
  return serverInstance;
}

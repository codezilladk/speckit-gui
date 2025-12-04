/**
 * Static file serving for frontend assets
 */

import { Router, Request, Response } from 'express';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const staticRouter = Router();

// Path to built client assets
const clientDistPath = path.resolve(__dirname, '../../client');
const clientBuildPath = path.resolve(__dirname, '../../../dist/client');

// Determine which path exists (dev vs built)
const staticPath = fs.existsSync(clientBuildPath) ? clientBuildPath : clientDistPath;

// Serve static files
staticRouter.use(express.static(staticPath));

// SPA fallback - serve index.html for all non-API routes
staticRouter.get('*', (_req: Request, res: Response) => {
  const indexPath = path.join(staticPath, 'index.html');

  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    // Development mode - return a simple HTML page
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>SpecKit GUI</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background: #1a1a2e;
              color: #eee;
            }
            .container {
              text-align: center;
              padding: 2rem;
            }
            h1 { color: #4ade80; }
            p { color: #888; }
            code {
              background: #333;
              padding: 0.2rem 0.5rem;
              border-radius: 4px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>SpecKit GUI</h1>
            <p>The frontend is not built yet.</p>
            <p>Run <code>npm run build:client</code> to build the frontend.</p>
            <p>Or run <code>npm run dev</code> to start the Vite dev server.</p>
          </div>
        </body>
      </html>
    `);
  }
});

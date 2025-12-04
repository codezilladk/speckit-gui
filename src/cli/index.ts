/**
 * SpecKit GUI CLI
 * Starts a local server for viewing and managing spec-kit artifacts
 */

import { Command } from 'commander';
import { startServer } from '../server/index.js';
import open from 'open';

const DEFAULT_PORT = 3333;

const program = new Command();

program
  .name('speckit-gui')
  .description('Visual GUI for viewing, editing, and managing spec-kit artifacts')
  .version('0.1.0')
  .option('-p, --port <number>', 'Port to run the server on', String(DEFAULT_PORT))
  .option('--no-open', 'Do not automatically open browser')
  .action(async (options) => {
    const port = parseInt(options.port, 10);
    const shouldOpen = options.open !== false;

    if (isNaN(port) || port < 1 || port > 65535) {
      console.error(`Invalid port number: ${options.port}`);
      process.exit(1);
    }

    try {
      // Get the current working directory (where speckit-gui is run from)
      const projectRoot = process.cwd();

      console.log(`Starting SpecKit GUI...`);
      console.log(`Project root: ${projectRoot}`);

      const actualPort = await startServer({ port, projectRoot });
      const url = `http://localhost:${actualPort}`;

      console.log(`\n  SpecKit GUI is running at: ${url}\n`);

      if (shouldOpen) {
        console.log('  Opening browser...');
        await open(url);
      }

      console.log('  Press Ctrl+C to stop the server.\n');
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Failed to start server: ${error.message}`);
      } else {
        console.error('Failed to start server:', error);
      }
      process.exit(1);
    }
  });

program.parse();

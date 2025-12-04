/**
 * Terminal service for regeneration commands
 * Copies spec-kit commands to clipboard (terminal injection requires native dependencies)
 */

import clipboardy from 'clipboardy';
import type { RegenerationCommand, RegenerationResponse } from '../../shared/types.js';

export class TerminalService {
  /**
   * Trigger a regeneration command
   * Currently uses clipboard fallback - terminal injection requires node-pty
   */
  async triggerRegeneration(
    featureId: string,
    command: RegenerationCommand
  ): Promise<RegenerationResponse> {
    const slashCommand = this.buildSlashCommand(featureId, command);

    try {
      // Copy command to clipboard as fallback
      await clipboardy.write(slashCommand);

      return {
        success: true,
        copiedToClipboard: true,
        slashCommand,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to copy to clipboard',
        copiedToClipboard: false,
        slashCommand,
      };
    }
  }

  /**
   * Build the spec-kit slash command
   */
  private buildSlashCommand(featureId: string, command: RegenerationCommand): string {
    // Spec-kit commands follow the pattern /speckit.<command>
    // The feature context is typically inferred from the current directory
    const commandMap: Record<RegenerationCommand, string> = {
      plan: '/speckit.plan',
      tasks: '/speckit.tasks',
      clarify: '/speckit.clarify',
      implement: '/speckit.implement',
    };

    return commandMap[command];
  }
}

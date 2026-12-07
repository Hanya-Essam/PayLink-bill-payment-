import { Injectable, Logger } from '@nestjs/common';
import type { Command } from './command.interface.js';

@Injectable()
export class CommandInvoker {
  private readonly logger = new Logger(CommandInvoker.name);

  async run(commands: Command[]): Promise<{ succeeded: number; failed: number }> {
    let succeeded = 0;
    let failed = 0;
    for (const command of commands) {
      try {
        await command.execute();
        succeeded += 1;
      } catch (error) {
        failed += 1;
        this.logger.error(`${command.name} failed: ${String(error)}`);
      }
    }
    return { succeeded, failed };
  }
}
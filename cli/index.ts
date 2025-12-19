import { Command } from 'commander';
import { initCommand } from './commands/init';

const program = new Command();

program
  .name('surface-ai')
  .description('CLI to set up Surface AI in Next.js apps')
  .version('0.1.0');

program
  .command('init')
  .description('Initialize Surface AI in your Next.js app')
  .action(initCommand);

program.parse();

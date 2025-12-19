import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { execSync } from 'child_process';
import { select, input, password } from '@inquirer/prompts';

// ============================================================================
// PROVIDER CONFIGURATIONS
// ============================================================================

const PROVIDERS = {
  anthropic: {
    name: 'Anthropic',
    package: '@ai-sdk/anthropic',
    envVar: 'ANTHROPIC_API_KEY',
    models: [
      { value: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4 (Recommended)' },
      { value: 'claude-opus-4-20250514', name: 'Claude Opus 4' },
      { value: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet' },
      { value: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku (Fast)' },
    ],
  },
  openai: {
    name: 'OpenAI',
    package: '@ai-sdk/openai',
    envVar: 'OPENAI_API_KEY',
    models: [
      { value: 'gpt-4o', name: 'GPT-4o (Recommended)' },
      { value: 'gpt-4o-mini', name: 'GPT-4o Mini (Fast)' },
      { value: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
      { value: 'o1', name: 'o1 (Reasoning)' },
    ],
  },
  google: {
    name: 'Google',
    package: '@ai-sdk/google',
    envVar: 'GOOGLE_GENERATIVE_AI_API_KEY',
    models: [
      { value: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Recommended)' },
      { value: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
      { value: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (Fast)' },
    ],
  },
} as const;

type ProviderKey = keyof typeof PROVIDERS;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function detectPackageManager(): 'npm' | 'yarn' | 'pnpm' | 'bun' {
  if (fs.existsSync('bun.lockb')) return 'bun';
  if (fs.existsSync('pnpm-lock.yaml')) return 'pnpm';
  if (fs.existsSync('yarn.lock')) return 'yarn';
  return 'npm';
}

function getInstallCommand(pm: string, pkg: string): string {
  const commands: Record<string, string> = {
    npm: `npm install ${pkg}`,
    yarn: `yarn add ${pkg}`,
    pnpm: `pnpm add ${pkg}`,
    bun: `bun add ${pkg}`,
  };
  return commands[pm];
}

function isInteractive(): boolean {
  return process.stdin.isTTY === true;
}

// ============================================================================
// MAIN INIT COMMAND
// ============================================================================

export async function initCommand() {
  console.log(chalk.blue('\n  Surface AI Setup\n'));

  // Check if we're in a Next.js project
  if (
    !fs.existsSync('next.config.js') &&
    !fs.existsSync('next.config.ts') &&
    !fs.existsSync('next.config.mjs')
  ) {
    console.error(chalk.red('This doesn\'t look like a Next.js project'));
    console.log(chalk.yellow('Please run this command in your Next.js project root directory'));
    process.exit(1);
  }

  // Check for app directory (App Router required)
  if (!fs.existsSync('app')) {
    console.error(chalk.red('No app directory found. Surface AI requires Next.js App Router'));
    console.log(chalk.yellow('Please ensure you\'re using Next.js 13+ with App Router'));
    process.exit(1);
  }

  let provider: ProviderKey;
  let model: string;
  let apiKey: string = '';

  // Check if interactive mode is available
  if (isInteractive()) {
    // Step 1: Select provider
    provider = await select<ProviderKey>({
      message: 'Which AI provider would you like to use?',
      choices: [
        { value: 'anthropic', name: 'Anthropic (Claude)' },
        { value: 'openai', name: 'OpenAI (GPT)' },
        { value: 'google', name: 'Google (Gemini)' },
      ],
    });

    const providerConfig = PROVIDERS[provider];

    // Step 2: Select model
    model = await select({
      message: 'Which model would you like to use?',
      choices: providerConfig.models,
    });

    // Step 3: Ask for API key (optional)
    apiKey = await password({
      message: `Enter your ${providerConfig.name} API key (or press Enter to set later):`,
      mask: '*',
    });
  } else {
    // Non-interactive mode: use defaults
    console.log(chalk.yellow('Running in non-interactive mode. Using Anthropic Claude Sonnet 4 as default.'));
    provider = 'anthropic';
    model = 'claude-sonnet-4-20250514';
  }

  const providerConfig = PROVIDERS[provider];
  const modelString = `${provider}:${model}`;

  console.log(chalk.blue('\nInstalling dependencies...\n'));

  // Detect package manager
  const packageManager = detectPackageManager();
  console.log(chalk.gray(`  Using ${packageManager}`));

  // Install AI SDK core and provider package
  try {
    const aiInstallCmd = getInstallCommand(packageManager, 'ai');
    console.log(chalk.gray(`  $ ${aiInstallCmd}`));
    execSync(aiInstallCmd, { stdio: 'inherit' });

    const providerInstallCmd = getInstallCommand(packageManager, providerConfig.package);
    console.log(chalk.gray(`  $ ${providerInstallCmd}`));
    execSync(providerInstallCmd, { stdio: 'inherit' });
  } catch (error) {
    console.error(chalk.yellow(`\nCould not install packages automatically.`));
    console.log(chalk.yellow(`Please install manually:`));
    console.log(chalk.gray(`  ${getInstallCommand(packageManager, 'ai')}`));
    console.log(chalk.gray(`  ${getInstallCommand(packageManager, providerConfig.package)}`));
  }

  console.log(chalk.blue('\nCreating files...\n'));

  // Create API route directory
  const apiPath = path.join('app', 'api', 'surfaceai');
  fs.mkdirSync(apiPath, { recursive: true });

  // Create the API route
  const routeContent = `// Generated by surface-ai init
import { createHandler } from 'surface-ai/server';
import config from '@/surfaceai.config';

export const POST = createHandler(config);
`;

  const routePath = path.join(apiPath, 'route.ts');
  fs.writeFileSync(routePath, routeContent);
  console.log(chalk.green(`  Created ${routePath}`));

  // Create config file at project root
  const configContent = `// Surface AI Configuration
import { defineConfig } from 'surface-ai';

export default defineConfig({
  llm: {
    // Model in format "provider:model"
    // Supported providers: anthropic, openai, google
    model: '${modelString}',
  },

  // System prompt for the AI
  systemPrompt: \`
    You are a helpful assistant that creates interactive UIs.
    Be concise and helpful.
  \`,

  // Custom components (optional)
  // components: {
  //   MyChart: MyChartComponent,
  // },
});
`;

  const configPath = 'surfaceai.config.ts';
  if (!fs.existsSync(configPath)) {
    fs.writeFileSync(configPath, configContent);
    console.log(chalk.green(`  Created ${configPath}`));
  } else {
    console.log(chalk.yellow(`  Skipped ${configPath} (already exists)`));
  }

  // Update .env.local
  const envPath = '.env.local';
  const envLine = `\n# Surface AI - ${providerConfig.name}\n${providerConfig.envVar}=${apiKey || 'your-api-key-here'}\n`;

  if (fs.existsSync(envPath)) {
    const existingEnv = fs.readFileSync(envPath, 'utf8');
    if (!existingEnv.includes(providerConfig.envVar)) {
      fs.appendFileSync(envPath, envLine);
      console.log(chalk.green(`  Updated ${envPath}`));
    } else {
      console.log(chalk.yellow(`  Skipped ${envPath} (${providerConfig.envVar} already exists)`));
    }
  } else {
    fs.writeFileSync(envPath, envLine.trim() + '\n');
    console.log(chalk.green(`  Created ${envPath}`));
  }

  // Success message and next steps
  console.log(chalk.green('\n  Surface AI initialized successfully!\n'));

  if (!apiKey) {
    console.log(chalk.yellow('  Next steps:'));
    console.log(chalk.cyan('  1.') + ` Add your API key to .env.local (${providerConfig.envVar})`);
    console.log(chalk.cyan('  2.') + ' Use the component in your page:\n');
  } else {
    console.log(chalk.yellow('  Next steps:'));
    console.log(chalk.cyan('  1.') + ' Use the component in your page:\n');
  }

  console.log(chalk.gray(`     import { SurfaceAI } from 'surface-ai';

     export default function Page() {
       return (
         <SurfaceAI
           initialMessage="Help me create something"
           className="h-[500px]"
         />
       );
     }`));
  console.log();
}

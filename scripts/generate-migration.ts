/* eslint-disable prettier/prettier */
// scripts/generate-migration.ts
import { execSync } from 'child_process';

const name = process.argv[2];

if (!name) {
  console.error('❌ Please provide a migration name.\nUsage: npm run migration:gen <name>');
  process.exit(1);
}

const command = `npx ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js migration:generate migrations/${name} -d data-source.ts`;

console.log(`🚀 Generating migration: ${name}`);
execSync(command, { stdio: 'inherit' });

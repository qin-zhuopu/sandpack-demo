#!/usr/bin/env node
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const E2E_DIR = join(__dirname, '..', 'e2e');

console.log('\n📋 Sandpack Demo - E2E Tests\n');

const files = readdirSync(E2E_DIR).filter(f => f.endsWith('.spec.ts'));

if (files.length === 0) {
  console.log('  No E2E tests found.\n');
  process.exit(0);
}

let totalTests = 0;

files.forEach((file, index) => {
  const filePath = join(E2E_DIR, file);
  const content = readFileSync(filePath, 'utf-8');

  const describes = content.match(/test\.describe\(['"`]([^'"`]+)['"`]/g) || [];
  const tests = content.match(/test\(['"`]([^'"`]+)['"`]/g) || [];
  totalTests += tests.length;

  const groupNames = describes.map(d => d.match(/['"`]([^'"`]+)['"`]/)[1]).join(', ');

  console.log(`  ${index + 1}. npm run test:e2e -- e2e/${file}`);
  console.log(`     ${groupNames} (${tests.length}个测试)`);

  // live-preview.spec.ts 显示关键测试
  if (file === 'live-preview.spec.ts') {
    tests.slice(3, 5).forEach(t => {
      const name = t.match(/['"`]([^'"`]+)['"`]/)[1];
      console.log(`       → ${name}`);
    });
  }
  console.log('');
});

console.log('\n' + '─'.repeat(50));
console.log(`  Total: ${files.length} files, ${totalTests} tests`);
console.log('\n  Run all:     npm run test:e2e');
console.log('  Run single:  npm run test:e2e -- e2e/<file>');
console.log('  Run headed:  npm run test:e2e:headed\n');

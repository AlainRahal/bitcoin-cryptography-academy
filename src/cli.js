#!/usr/bin/env node
import { MODULES, getModuleById, getCourseProgress } from './curriculum.js';

const args = process.argv.slice(2);
const command = args[0] ?? 'list';

function printUsage() {
  console.log('Usage:');
  console.log('  node src/cli.js list');
  console.log('  node src/cli.js module <id>');
  console.log('  node src/cli.js progress [id1,id2,...]');
}

if (command === 'list') {
  console.log('Bitcoin & Applied Cryptography Academy');
  console.log('======================================');
  for (const mod of MODULES) {
    console.log(`[${mod.id}] ${mod.title} (${mod.durationMinutes} min)`);
  }
  process.exit(0);
}

if (command === 'module') {
  const id = args[1];
  if (!id) {
    console.error('Error: missing module id.');
    printUsage();
    process.exit(1);
  }
  const mod = getModuleById(id);
  if (!mod) {
    console.error(`Error: unknown module id "${id}".`);
    process.exit(1);
  }
  console.log(`[${mod.id}] ${mod.title} (${mod.durationMinutes} min)`);
  console.log('');
  console.log(mod.summary);
  console.log('');
  console.log('Key Concepts:');
  for (const concept of mod.keyConcepts) {
    console.log(`  - ${concept}`);
  }
  console.log('');
  console.log(`Lab Command: ${mod.labCommand}`);
  console.log('');
  console.log(`Self-Check: ${mod.quiz.question}`);
  mod.quiz.options.forEach((opt, idx) => {
    console.log(`  ${idx + 1}. ${opt}`);
  });
  process.exit(0);
}

if (command === 'progress') {
  const raw = args[1] ?? '';
  const completedIds = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const progress = getCourseProgress(completedIds);
  console.log(
    `Progress: ${progress.completedCount}/${progress.totalModules} modules (${progress.percent}%)`
  );
  console.log(`Minutes:  ${progress.completedMinutes}/${progress.totalMinutes} min`);
  console.log(
    `Completed: ${progress.completedIds.length > 0 ? progress.completedIds.join(', ') : 'none'}`
  );
  process.exit(0);
}

console.error(`Error: unknown command "${command}".`);
printUsage();
process.exit(1);

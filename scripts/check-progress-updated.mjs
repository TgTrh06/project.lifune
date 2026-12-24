import { execSync } from 'node:child_process';

const PROGRESS_FILE = 'docs/roadmap-progress.json';
const CODE_PATTERN = /^(apps|packages|scripts)\//;

function getStagedFiles() {
  try {
    const out = execSync('git diff --cached --name-only', { encoding: 'utf8' });
    return out
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

const staged = getStagedFiles();
const touchesCode = staged.some((file) => CODE_PATTERN.test(file));
const touchesProgress = staged.includes(PROGRESS_FILE);

if (touchesCode && !touchesProgress) {
  console.log('\x1b[33m[Lifune Reminder]\x1b[0m Code changes are staged without updating \x1b[36mdocs/roadmap-progress.json\x1b[0m.');
  console.log('If you finished or started a task, please update \x1b[36mdocs/roadmap-progress.json\x1b[0m (and \x1b[36mdocs/openapi.json\x1b[0m if endpoints changed) so /roadmap stays accurate.');
} else if (touchesProgress) {
  console.log('\x1b[32m[Lifune Check]\x1b[0m docs/roadmap-progress.json is staged. Nice work keeping /roadmap in sync!');
} else {
  console.log('\x1b[36m[Lifune Check]\x1b[0m No staged code changes detected.');
}

// Soft check: never block commits
process.exit(0);

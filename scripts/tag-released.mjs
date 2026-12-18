/**
 * Create and push a git tag for each publishable workspace whose
 * `<name>@<version>` tag does not already exist on the remote.
 *
 * `yarn changeset tag` cannot be used here: it emits a tag for every package at
 * its current version, whether or not that version was just released. The
 * changesets GitHub action then parses those lines and pushes every tag, and
 * pushing an existing tag is rejected — so a release containing one changed
 * package fails the whole workflow.
 *
 * Idempotent by design: re-running it is a no-op.
 *
 * Pass --dry-run to report what would be tagged without creating or pushing.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function git(args, opts = {}) {
  return execFileSync('git', args, { encoding: 'utf8', ...opts }).trim();
}

const workspaces = JSON.parse(
  `[${execFileSync('yarn', ['workspaces', 'list', '--json'], {
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .join(',')}]`
);

const remoteTags = new Set(
  git(['ls-remote', '--tags', 'origin'])
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split('refs/tags/')[1])
    .filter((tag) => tag && !tag.endsWith('^{}'))
);

const dryRun = process.argv.includes('--dry-run');
let tagged = 0;

for (const ws of workspaces) {
  if (ws.location === '.') continue;

  const pkg = JSON.parse(readFileSync(`${ws.location}/package.json`, 'utf8'));
  if (pkg.private) continue;

  const tag = `${pkg.name}@${pkg.version}`;
  if (remoteTags.has(tag)) {
    console.log(`skip  ${tag} (already tagged)`);
    continue;
  }

  if (dryRun) {
    console.log(`would tag  ${tag}`);
  } else {
    git(['tag', tag]);
    git(['push', 'origin', tag]);
    console.log(`tag   ${tag}`);
  }
  tagged += 1;
}

console.log(
  tagged === 0
    ? 'No new tags.'
    : `${dryRun ? 'Would push' : 'Pushed'} ${tagged} tag(s).`
);

// Checks the skill against the engine published on writesheet.fyi (or WRITESHEET_SITE).
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
test('documented commands work with the published engine', async () => {
  const work = await mkdtemp(path.join(os.tmpdir(), 'writesheet-live-'));
  const run = (args, input) => {
    const result = spawnSync(process.execPath, [path.join(root, 'scripts/writesheet.mjs'), ...args], {cwd: work, input, encoding: 'utf8', env: {...process.env, XDG_CACHE_HOME: work}});
    assert.equal(result.status, 0, result.stdout + result.stderr);
    return result.stdout;
  };
  try {
    const help = run(['help']);
    for (const file of ['SKILL.md', 'README.md', 'README.zh-CN.md']) {
      const used = (await readFile(path.join(root, file), 'utf8')).match(/writesheet\.mjs [^\n]+/g) || [];
      for (const [option] of used.join('\n').matchAll(/--[a-z-]+/g)) assert(help.includes(option), `${file} uses ${option}`);
    }
    const sheet = JSON.parse(run(['make', '--subject', 'hanzi', '--title', '春晓', '--text-file', '-'], '春眠不觉晓\n'));
    assert.deepEqual(sheet.items, ['春', '眠', '不', '觉', '晓']); assert.deepEqual(sheet.warnings, []);
    assert.match(sheet.previewUrl, /^https?:\/\/[^/]+\/hanzi\/zh-cn\/\?from=skill#ws=[\w-]+$/);
    assert.equal((await readFile(sheet.file)).subarray(0, 5).toString(), '%PDF-');
    assert.equal(JSON.parse(run(['make', '--subject', 'english', '--text', 'Emma', '--title', 'My name'])).pages, 1);
    assert(JSON.parse(run(['patterns'])).patterns.length > 0);
  } finally { await rm(work, {recursive: true, force: true}); }
});

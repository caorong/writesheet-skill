// Runs the real launcher and included engine. The stand-in website serves only a
// manifest and records requests, so no test needs an external network.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {after, before, beforeEach, test} from 'node:test';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const included = createHash('sha256').update(await readFile(path.join(root, 'scripts/engine.mjs'))).digest('hex');
let server, site, work, manifest, requests;
async function run(args, env = {}) {
  const child = spawn(process.execPath, [path.join(root, 'scripts/writesheet.mjs'), ...args], {cwd: work, env: {...process.env, WRITESHEET_SITE: site, XDG_CACHE_HOME: path.join(work, 'cache'), ...env}});
  let stdout = '', stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk; }); child.stderr.on('data', chunk => { stderr += chunk; });
  const [status] = await once(child, 'close');
  assert.equal(stderr, '');
  return {status, stdout, json: stdout.startsWith('{') ? JSON.parse(stdout) : null};
}
before(async () => {
  work = await mkdtemp(path.join(os.tmpdir(), 'writesheet-skill-'));
  server = createServer((request, response) => {
    requests.push(request.url);
    if (request.url === '/agent/manifest.json' && manifest !== undefined) response.end(manifest);
    else response.writeHead(404).end();
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  site = `http://127.0.0.1:${server.address().port}`;
});
beforeEach(() => { requests = []; manifest = JSON.stringify({protocol: 1, sha256: included}); });
after(async () => { server.closeAllConnections(); server.close(); await rm(work, {recursive: true, force: true}); });

test('runs the included engine and reports its hash', async () => {
  const {status, json} = await run(['patterns']);
  assert.equal(status, 0); assert.equal(json.patterns.length, 48);
  assert.equal(json.engine, included.slice(0, 12)); assert.equal(json.updateAvailable, undefined);
});
test('reports a different published engine without downloading it', async () => {
  manifest = JSON.stringify({protocol: 1, engine: '/agent/engine-aaaaaaaaaaaaaaaa.mjs', sha256: 'a'.repeat(64)});
  const {status, json} = await run(['patterns']);
  assert.equal(status, 0); assert.equal(json.updateAvailable, true); assert.equal(json.engine, included.slice(0, 12));
  assert.deepEqual(requests, ['/agent/manifest.json']);
});
test('works when the update check fails or returns nonsense', async () => {
  for (const value of [undefined, 'not json', '{}', 'null']) {
    manifest = value; const {status, json} = await run(['patterns']);
    assert.equal(status, 0); assert.equal(json.updateAvailable, undefined);
  }
  assert.equal((await run(['patterns'], {WRITESHEET_SITE: 'http://127.0.0.1:9'})).status, 0);
});
test('uses the temporary folder when the cache location is not writable', async () => {
  const blocked = path.join(work, 'blocked'), temporary = path.join(work, 'temporary');
  await writeFile(blocked, 'a file, not a folder');
  await (await import('node:fs/promises')).mkdir(temporary);
  assert.equal((await run(['patterns'], {XDG_CACHE_HOME: blocked, TMPDIR: temporary, TEMP: temporary, TMP: temporary})).status, 0);
  assert.match((await readdir(temporary)).join(), /writesheet-/);
});
test('accepts only local addresses as a development site', async () => {
  for (const address of ['https://evil.example', 'http://evil.example', 'https://writesheet.fyi.evil.example', 'nonsense']) {
    assert.match((await run([], {WRITESHEET_SITE: address})).json.message, /local/);
  }
});
test('documented options exist in the included engine', async () => {
  const help = (await run(['help'])).stdout;
  for (const file of ['SKILL.md', 'README.md', 'README.zh-CN.md']) {
    const used = (await readFile(path.join(root, file), 'utf8')).match(/writesheet\.mjs [^\n]+/g) || [];
    for (const [option] of used.join('\n').matchAll(/--[a-z-]+/g)) assert(help.includes(option), `${file} uses ${option}`);
  }
});
test('the launcher has no way to run downloaded code', async () => {
  const source = await readFile(path.join(root, 'scripts/writesheet.mjs'), 'utf8');
  assert.deepEqual([...source.matchAll(/\bimport\(([^)]*)\)/g)].map(match => match[1]), ["'./engine.mjs'"]);
});

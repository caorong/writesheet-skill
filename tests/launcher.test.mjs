// Runs the real launcher against a local stand-in website. No external network.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import {mkdtemp, rm} from 'node:fs/promises';
import {createServer} from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {after, before, beforeEach, test} from 'node:test';
import {fileURLToPath} from 'node:url';

const launcher = fileURLToPath(new URL('../scripts/writesheet.mjs', import.meta.url));
const files = new Map();
let server, site, work, cache = 0;
const sha = text => createHash('sha256').update(text).digest('hex');
const engine = label => `export const main = async (args, context) => { process.stdout.write(JSON.stringify({label: ${JSON.stringify(label)}, args, ...context, ...globalThis.__WRITESHEET_AGENT__})); return args.includes('bad') ? 1 : 0; };`;
function publish(source, changes = {}) {
  const sha256 = changes.sha256 ?? sha(source), manifest = {protocol: 1, version: '1.2.3', engine: `/agent/engine-${sha256.slice(0, 16)}.mjs`, sha256, ...changes};
  files.clear(); files.set(manifest.engine, source); files.set('/agent/manifest.json', JSON.stringify(manifest));
}
async function run(args, env = {}) {
  const child = spawn(process.execPath, [launcher, ...args], {env: {...process.env, WRITESHEET_SITE: site, XDG_CACHE_HOME: path.join(work, String(cache)), ...env}});
  let stdout = '', stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk; }); child.stderr.on('data', chunk => { stderr += chunk; });
  const [status] = await once(child, 'close');
  assert.equal(stderr, '');
  return {status, stdout, json: JSON.parse(stdout)};
}
before(async () => {
  work = await mkdtemp(path.join(os.tmpdir(), 'writesheet-skill-'));
  server = createServer((request, response) => {
    const body = files.get(request.url);
    if (body?.redirect) response.writeHead(302, {Location: body.redirect}).end();
    else response.writeHead(body === undefined ? 404 : 200).end(body);
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  site = `http://127.0.0.1:${server.address().port}`;
});
beforeEach(() => { cache++; });
after(async () => { server.closeAllConnections(); server.close(); await rm(work, {recursive: true, force: true}); });

test('runs the published engine and passes arguments, version and exit code through', async () => {
  publish(engine('one'));
  const result = await run(['make', '--text', '春 "晓"']);
  assert.equal(result.status, 0);
  assert.deepEqual(result.json.args, ['make', '--text', '春 "晓"']);
  assert.equal(result.json.stale, false); assert.equal(result.json.site, site); assert.match(result.json.engine, /^1\.2\.3\+[0-9a-f]{12}$/);
  assert.equal((await run(['bad'])).status, 1);
});
test('uses a new engine on the next run', async () => {
  publish(engine('one')); assert.equal((await run([])).json.label, 'one');
  publish(engine('two')); assert.equal((await run([])).json.label, 'two');
});
test('falls back to the last verified engine and marks it stale', async () => {
  publish(engine('one')); await run([]);
  files.clear();
  const offline = await run([]);
  assert.equal(offline.json.label, 'one'); assert.equal(offline.json.stale, true);
});
test('explains a first run without a reachable engine', async () => {
  files.clear();
  const result = await run([]);
  assert.equal(result.status, 1); assert.equal(result.json.code, 'ENGINE_UNAVAILABLE'); assert.match(result.json.message, /404/);
});
test('never runs a download that fails its hash, even with an older copy', async () => {
  publish(engine('one')); await run([]);
  publish(engine('tampered'), {sha256: 'a'.repeat(64)});
  const result = await run([]);
  assert.equal(result.status, 1); assert.match(result.json.message, /hash/);
});
test('rejects unknown protocols, foreign engine addresses and redirects', async () => {
  for (const changes of [{protocol: 2}, {engine: 'https://evil.example/engine.mjs'}, {engine: '/agent/../engine.mjs'}, {sha256: 'short'}]) {
    publish(engine('one'), changes); assert.equal((await run([])).json.code, 'ENGINE_UNAVAILABLE');
  }
  publish(engine('one')); files.set('/agent/manifest.json', {redirect: '/elsewhere'});
  assert.equal((await run([])).json.code, 'ENGINE_UNAVAILABLE');
});
test('accepts only local addresses as a development site', async () => {
  for (const address of ['https://evil.example', 'http://evil.example', 'https://writesheet.fyi.evil.example', 'nonsense']) {
    assert.match((await run([], {WRITESHEET_SITE: address})).json.message, /local/);
  }
});

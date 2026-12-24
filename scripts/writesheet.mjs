#!/usr/bin/env node
/* Thin launcher: runs the worksheet engine currently published by the website.
 * It holds no layout code or option list, so it stays in step with the site. */
import {createHash, randomUUID} from 'node:crypto';
import {mkdir, readFile, rename, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const PROTOCOL = 1;
const OFFICIAL = 'https://writesheet.fyi';
const fail = message => { process.stdout.write(JSON.stringify({ok: false, code: 'ENGINE_UNAVAILABLE', message}, null, 2) + '\n'); process.exit(1); };
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function siteOrigin() {
  if (!process.env.WRITESHEET_SITE) return OFFICIAL;
  // Development only: a local build. Code is never accepted from another website.
  const url = URL.parse(process.env.WRITESHEET_SITE);
  if (url?.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(url.hostname)) fail('WRITESHEET_SITE may only be a local http://127.0.0.1 address');
  return url.origin;
}
function checked(manifest) {
  if (manifest?.protocol !== PROTOCOL) throw Object.assign(new Error('The website uses a newer agent protocol; update the writesheet skill'), {fatal: true});
  if (!/^\/agent\/engine-[0-9a-f]{16}\.mjs$/.test(manifest.engine) || !/^[0-9a-f]{64}$/.test(manifest.sha256)) throw Object.assign(new Error('The website returned an invalid engine manifest'), {fatal: true});
  return manifest;
}
async function save(file, bytes) {
  await mkdir(path.dirname(file), {recursive: true});
  const temporary = `${file}.${randomUUID()}.tmp`;
  await writeFile(temporary, bytes, {mode: 0o600});
  await rename(temporary, file);
}
async function download(url, timeout) {
  const response = await fetch(url, {redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(timeout)});
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

const site = siteOrigin();
const cacheDir = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache'), 'writesheet', new URL(site).host.replace(':', '_'));
const manifestFile = path.join(cacheDir, 'manifest.json');
const engineFile = manifest => path.join(cacheDir, path.basename(manifest.engine));
async function cachedEngine(manifest) {
  const bytes = await readFile(engineFile(manifest)).catch(() => null);
  return bytes && digest(bytes) === manifest.sha256 ? engineFile(manifest) : null;
}
async function current() {
  const manifest = checked(JSON.parse(await download(`${site}/agent/manifest.json`, 8000)));
  if (!await cachedEngine(manifest)) {
    const bytes = await download(site + manifest.engine, 60000);
    if (digest(bytes) !== manifest.sha256) throw Object.assign(new Error('The downloaded engine does not match its published hash; it was not run'), {fatal: true});
    await save(engineFile(manifest), bytes);
  }
  await save(manifestFile, JSON.stringify(manifest));
  return {manifest, stale: false};
}
async function previous(cause) {
  try {
    const manifest = checked(JSON.parse(await readFile(manifestFile, 'utf8')));
    if (await cachedEngine(manifest)) return {manifest, stale: true};
  } catch { /* No usable earlier download. */ }
  return fail(`Could not get the worksheet engine from ${site}: ${cause.message}`);
}

let selected;
try { selected = await current(); }
catch (error) { selected = error.fatal ? fail(error.message) : await previous(error); }
const {manifest, stale} = selected;
globalThis.__WRITESHEET_AGENT__ = {site, cacheDir};
const {main} = await import(pathToFileURL(engineFile(manifest)).href);
process.exitCode = await main(process.argv.slice(2), {engine: `${manifest.version}+${manifest.sha256.slice(0, 12)}`, stale});

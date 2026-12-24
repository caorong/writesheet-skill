#!/usr/bin/env node
/* Runs the engine included in this folder. It never downloads code: the website is
 * asked only for its engine hash (to report updates), fonts and stroke data. */
import {createHash, randomUUID} from 'node:crypto';
import {mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const stop = message => { process.stdout.write(JSON.stringify({ok: false, code: 'ENGINE_UNAVAILABLE', message}, null, 2) + '\n'); process.exit(1); };

function siteOrigin() {
  if (!process.env.WRITESHEET_SITE) return 'https://writesheet.fyi';
  // Development only: data from a local build of the website.
  const url = URL.parse(process.env.WRITESHEET_SITE);
  if (url?.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(url.hostname)) stop('WRITESHEET_SITE may only be a local http://127.0.0.1 address');
  return url.origin;
}
/** Agent sandboxes often allow writes only in the project and the temporary folder. */
async function writableCache(site) {
  const name = new URL(site).host.replace(':', '_');
  const candidates = [path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache'), 'writesheet', name), path.join(os.tmpdir(), `writesheet-${os.userInfo().uid}`, name)];
  for (const directory of candidates) {
    const probe = path.join(directory, `.${randomUUID()}`);
    try { await mkdir(directory, {recursive: true, mode: 0o700}); await writeFile(probe, ''); await rm(probe); return directory; } catch { /* Try the next one. */ }
  }
  return candidates.at(-1); // The engine works without a cache.
}
/** A short, optional check. Sheets do not depend on it. */
async function publishedHash(site) {
  try {
    const response = await fetch(`${site}/agent/manifest.json`, {redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(2500)});
    const {sha256} = await response.json();
    return response.ok && /^[0-9a-f]{64}$/.test(sha256) ? sha256 : null;
  } catch { return null; }
}

const site = siteOrigin();
const included = createHash('sha256').update(await readFile(fileURLToPath(new URL('engine.mjs', import.meta.url)))).digest('hex');
const [cacheDir, published] = await Promise.all([writableCache(site), publishedHash(site)]);
globalThis.__WRITESHEET_AGENT__ = {site, cacheDir};
const {main} = await import('./engine.mjs');
process.exitCode = await main(process.argv.slice(2), {engine: included.slice(0, 12), updateAvailable: published !== null && published !== included});

/* Maintainers: replace scripts/engine.mjs with the one published by the website.
 * Exits without changes when it is already current. Review the diff before merging. */
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';

const site = 'https://writesheet.fyi', target = new URL('../scripts/engine.mjs', import.meta.url);
const get = async url => {
  const response = await fetch(url, {redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(60000)});
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
};
const manifest = JSON.parse(await get(`${site}/agent/manifest.json`));
if (manifest.protocol !== 1) throw new Error(`Unsupported engine protocol ${manifest.protocol}; update the launcher first`);
if (!/^\/agent\/engine-[0-9a-f]{16}\.mjs$/.test(manifest.engine)) throw new Error('Invalid engine manifest');
const engine = await get(site + manifest.engine), hash = createHash('sha256').update(engine).digest('hex');
if (hash !== manifest.sha256) throw new Error('The downloaded engine does not match its published hash');
if (engine.equals(await readFile(target).catch(() => Buffer.alloc(0)))) console.log(`Already current: ${hash.slice(0, 12)}`);
else { await writeFile(target, engine); console.log(`Updated to ${hash.slice(0, 12)}`); }

// Regenerates one poster per distinct art (IPFS video) choosing a representative, non-black frame.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const GW = ['https://ipfs.filebase.io/ipfs/', 'https://gateway.pinata.cloud/ipfs/', 'https://ipfs.io/ipfs/'];
const meta = JSON.parse(fs.readFileSync('site/data/types.json', 'utf8'));
const hashes = [...new Set(Object.values(meta.collections).flatMap(c => c.types.map(t => t.hash)).filter(Boolean))];
fs.mkdirSync('site/img/types', { recursive: true });
for (const h of hashes) {
  const out = `site/img/types/${h}.webp`, tmp = `/tmp/${h}`;
  let ok = false;
  for (const g of GW) {
    try {
      const r = await fetch(g + h, { signal: AbortSignal.timeout(120000) });
      if (!r.ok) continue;
      fs.writeFileSync(tmp, Buffer.from(await r.arrayBuffer()));
      // 'thumbnail' picks the most representative frame among the first 120 frames after skipping the first 0.5s
      try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '0.5', '-i', tmp, '-vf', 'thumbnail=120,scale=480:-2', '-frames:v', '1', '-q:v', '80', out]); }
      catch { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-vf', 'scale=480:-2', '-frames:v', '1', '-q:v', '80', out]); }
      ok = true; break;
    } catch (e) { }
  }
  console.log(ok ? 'ok' : 'FAIL', h);
}

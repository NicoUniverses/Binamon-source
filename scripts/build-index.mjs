// Builds a static index of every Binamon NFT (Genesis, Z1, Energy) from BNB Smart Chain,
// plus a poster image for every distinct art (IPFS video -> webp frame).
// Output: site/data/<col>.bin (4 bytes per token: type, attack, hornpower, element) and site/data/types.json
// Run: node scripts/build-index.mjs   (Node 20+, ffmpeg in PATH for posters)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const RPC = ['https://bsc-dataseed.binance.org/', 'https://bsc-dataseed1.binance.org/', 'https://bsc-dataseed2.binance.org/', 'https://bsc-dataseed3.binance.org/', 'https://bsc-dataseed4.binance.org/', 'https://bsc-dataseed1.defibit.io/', 'https://bsc-dataseed1.ninicoin.io/', 'https://bsc-rpc.publicnode.com', 'https://1rpc.io/bnb', 'https://bsc.drpc.org'];
const bad = new Map();
let errLogs = 0;
const GW = ['https://ipfs.filebase.io/ipfs/', 'https://gateway.pinata.cloud/ipfs/', 'https://ipfs.io/ipfs/'];
const COL = {
  genesis: '0x39F742ba717F6203e081fBC0418FA60F1e245Ea1',
  z1: '0x9678A9b37738cc5c6cF1Df39CA9Fe4590EBe015c',
  energy: '0x425D23145F19bd5Ef64992bcd1e72c8eA8921C9C',
};
const EL = ['Fire', 'Water', 'Forest', 'Light', 'Psiquic', 'Quantum'];
const SEL = { totalSupply: '0x18160ddd', totalTypes: '0xf15df2e5', tokenDetails: '0xfc314e31', typeByIndex: '0x5b7852c9' };
const OUT = path.resolve('site/data');
const IMG = path.resolve('site/img/types');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(IMG, { recursive: true });

const pad = n => BigInt(n).toString(16).padStart(64, '0');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const W = (h, i) => BigInt('0x' + h.slice(i * 64, i * 64 + 64));
const S = (h, off) => { const b = Number(off) / 32; const len = Number(W(h, b)); return Buffer.from(h.slice((b + 1) * 64, (b + 1) * 64 + len * 2), 'hex').toString('utf8'); };
const typeT = a => ({ class: Number(W(a, 0)), hash: S(a, W(a, 1)), name: S(a, W(a, 2)) });
const decDetails = r => { const h = r.slice(2); const a = h.slice(Number(W(h, 0)) / 32 * 64); return { type: Number(W(a, 0)), attack: Number(W(a, 1)), hp: Number(W(a, 2)), element: S(a, W(a, 3)) }; };
const decType = r => { const h = r.slice(2); return typeT(h.slice(Number(W(h, 0)) / 32 * 64)); };
const req = (to, data, id) => ({ jsonrpc: '2.0', id, method: 'eth_call', params: [{ to, data }, 'latest'] });

const MC = '0xcA11bde05977b3631167028862bE2a173976CA11'; // Multicall3 on BSC
const h32 = n => BigInt(n).toString(16).padStart(64, '0');
function encAggregate3(target, datas) {
  // aggregate3((address target,bool allowFailure,bytes callData)[])
  const tgt = target.toLowerCase().replace('0x', '').padStart(64, '0');
  const tuples = datas.map(d => { const b = d.replace('0x', ''); const len = b.length / 2; const padded = b.padEnd(Math.ceil(len / 32) * 64, '0'); return tgt + h32(1) + h32(96) + h32(len) + padded; });
  let head = '', off = datas.length * 32; for (const t of tuples) { head += h32(off); off += t.length / 2; }
  return '0x82ad56cb' + h32(32) + h32(datas.length) + head + tuples.join('');
}
function decAggregate3(r) {
  const h = r.slice(2); const base = Number(W(h, 0)) / 32; const n = Number(W(h, base)); const arr = h.slice((base + 1) * 64); const out = [];
  for (let i = 0; i < n; i++) { const t = arr.slice(Number(W(arr, i)) * 2); const ok = W(t, 0) === 1n; const bo = Number(W(t, 1)) / 32; const len = Number(W(t, bo)); out.push(ok && len ? '0x' + t.slice((bo + 1) * 64, (bo + 1) * 64 + len * 2) : null); }
  return out;
}
async function multi(target, datas) {
  const [r] = await rpc([req(MC, encAggregate3(target, datas), 1)].map(x => x));
  return decAggregate3(r.result);
}
let rr = 0;
async function rpc(batch) {
  for (let attempt = 0; attempt < 40; attempt++) {
    let url = RPC[rr++ % RPC.length];
    if ((bad.get(url) || 0) > Date.now()) { await sleep(100); continue; }
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(batch.length === 1 ? batch[0] : batch), signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      const arr = Array.isArray(j) ? j : [j];
      const err = arr.find(x => x.error);
      if (err && !/revert|nonexistent|invalid token/i.test(err.error.message || '')) throw new Error('rpc: ' + err.error.message);
      if (arr.length !== batch.length) throw new Error('short batch ' + arr.length);
      return arr;
    } catch (e) {
      bad.set(url, Date.now() + 15000);
      if (errLogs++ < 40) console.log('retry', url, String(e.message || e).slice(0, 120));
      await sleep(Math.min(8000, 300 * (attempt + 1)));
    }
  }
  throw new Error('RPC failed');
}

async function buildCollection(col, addr, types) {
  const [s] = await rpc([req(addr, SEL.totalSupply, 0)]);
  const supply = parseInt(s.result, 16);
  const buf = Buffer.alloc(supply * 4);
  const BATCH = 500, CONC = 3;
  let next = 1, done = 0, missing = [];
  async function worker() {
    while (next <= supply) {
      const start = next; next += BATCH;
      const ids = []; for (let i = start; i < start + BATCH && i <= supply; i++) ids.push(i);
      const res = await multi(addr, ids.map(id => SEL.tokenDetails + pad(id)));
      for (let k = 0; k < ids.length; k++) {
        const id = ids[k]; const result = res[k];
        if (!result) { missing.push(id); continue; }
        const d = decDetails(result);
        const o = (id - 1) * 4;
        buf[o] = d.type; buf[o + 1] = Math.min(255, d.attack); buf[o + 2] = Math.min(255, d.hp);
        let e = EL.indexOf(d.element); buf[o + 3] = e < 0 ? 255 : e;
      }
      done += ids.length; await sleep(250);
      if (done % 8000 < BATCH) console.log(col, done, '/', supply);
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  // retry missing one by one
  for (const id of missing.splice(0)) {
    const [r] = await rpc([req(addr, SEL.tokenDetails + pad(id), id)]);
    if (r.result && r.result !== '0x') { const d = decDetails(r.result); const o = (id - 1) * 4; buf[o] = d.type; buf[o + 1] = d.attack; buf[o + 2] = d.hp; const e = EL.indexOf(d.element); buf[o + 3] = e < 0 ? 255 : e; }
    else { const o = (id - 1) * 4; buf[o + 3] = 254; } // 254 = burned/nonexistent
  }
  fs.writeFileSync(path.join(OUT, col + '.bin'), buf);
  console.log(col, 'done', supply);
  return supply;
}

async function loadTypes(addr) {
  const [t] = await rpc([req(addr, SEL.totalTypes, 0)]);
  const n = parseInt(t.result, 16);
  const out = [];
  for (let i = 0; i < n; i += 40) {
    const ids = []; for (let k = i; k < Math.min(n, i + 40); k++) ids.push(k);
    const res = await multi(addr, ids.map(k => SEL.typeByIndex + pad(k)));
    res.forEach((r, j) => out[ids[j]] = r ? decType(r) : { class: 0, hash: '', name: '?' });
  }
  return out;
}

async function poster(hash) {
  const file = path.join(IMG, hash + '.webp');
  if (fs.existsSync(file)) return true;
  const tmp = path.join('/tmp', hash);
  for (const g of GW) {
    try {
      const r = await fetch(g + hash, { signal: AbortSignal.timeout(120000) });
      if (!r.ok) continue;
      fs.writeFileSync(tmp, Buffer.from(await r.arrayBuffer()));
      try {
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1', '-i', tmp, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '78', file]);
      } catch { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '78', file]); }
      fs.unlinkSync(tmp);
      return true;
    } catch (e) { /* next gateway */ }
  }
  console.log('poster failed', hash);
  return false;
}

const meta = { generatedAt: new Date().toISOString(), elements: EL, collections: {} };
for (const [col, addr] of Object.entries(COL)) {
  const types = await loadTypes(addr);
  const supply = await buildCollection(col, addr, types);
  meta.collections[col] = { address: addr, supply, types };
}
fs.writeFileSync(path.join(OUT, 'types.json'), JSON.stringify(meta));
const hashes = [...new Set(Object.values(meta.collections).flatMap(c => c.types.map(t => t.hash)))];
console.log('posters', hashes.length);
for (const h of hashes) await poster(h);
console.log('all done');

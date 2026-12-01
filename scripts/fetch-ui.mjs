// Downloads the original Binamon marketplace UI assets (element icons, Z1 gem) from the Wayback Machine.
import fs from 'node:fs';
fs.mkdirSync('site/img/ui', { recursive: true });
const files = ['icons/fire', 'icons/water', 'icons/forest', 'icons/light', 'icons/psiquic', 'icons/quantum', 'z1', 'bronze', 'silver', 'gold'];
for (const f of files) {
  const url = `https://web.archive.org/web/20220224084750im_/https://nft.binamon.org/img/${f}.png`;
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(url);
      const b = Buffer.from(await r.arrayBuffer());
      if (r.ok && b[0] === 0x89) { fs.writeFileSync(`site/img/ui/${f.replace('icons/', 'el-')}.png`, b); console.log('ok', f, b.length); break; }
      console.log('bad', f, r.status);
    } catch (e) { console.log('err', f, e.message); }
    await new Promise(r => setTimeout(r, 3000));
  }
}

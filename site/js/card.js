/* Binamon card — recreation of the original 2021 marketplace card (nft.binamon.org).
   Layout from the "BINAMON-UI-27-5-2021" design and the archived marketplace code:
   element-coloured frame with orange border, header (element icon · name · shield = hornpower×10),
   animated art, class + #token strip, QR to BscScan with attack, and POWER on top. */
(function () {
  const EL = {
    Fire:    { a: '#ff3b2f', b: '#c81d12', c: '#ff8a5c' },
    Water:   { a: '#1e88ff', b: '#0b4fd6', c: '#69c3ff' },
    Forest:  { a: '#22c25a', b: '#0f8a3c', c: '#7be89e' },
    Light:   { a: '#e9d10f', b: '#b59a00', c: '#fff27a' },
    Psiquic: { a: '#e83ea0', b: '#a51c74', c: '#ff8fd0' },
    Quantum: { a: '#8b4dff', b: '#5a22c9', c: '#c2a1ff' },
  };
  const PROB = { Forest: 1 / 0.35, Water: 4, Fire: 5, Light: 1 / 0.15, Psiquic: 25 };
  // Original formula from the marketplace: class × attack × hornpower × (1 / element probability)
  const power = x => Math.floor((x.class || 0) * (x.attack || 0) * (x.hornpower || 0) * (PROB[x.element] || 100));

  const tri = (light) => {
    // low-poly facet texture like the original card backgrounds
    const s = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'>
<polygon points='0,0 60,0 20,50' fill='white' fill-opacity='.10'/><polygon points='60,0 120,0 95,40' fill='white' fill-opacity='.05'/>
<polygon points='20,50 60,0 95,40' fill='black' fill-opacity='.06'/><polygon points='0,0 20,50 0,90' fill='black' fill-opacity='.08'/>
<polygon points='20,50 95,40 60,100' fill='white' fill-opacity='.07'/><polygon points='95,40 120,0 120,80' fill='black' fill-opacity='.05'/>
<polygon points='0,90 20,50 60,100' fill='white' fill-opacity='.04'/><polygon points='60,100 95,40 120,80' fill='black' fill-opacity='.09'/>
<polygon points='0,90 60,100 0,120' fill='black' fill-opacity='.05'/><polygon points='60,100 120,80 120,120 0,120' fill='white' fill-opacity='.06'/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  };
  const SHIELD = `<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill="#e0700f"/><path d="M12 5l5 2v4c0 3.3-2.1 6.3-5 7.6z" fill="#ffb347"/></svg>`;
  const GEM = `<svg viewBox="0 0 24 24"><path d="M12 3l9 7-9 11-9-11z" fill="#e0700f"/><path d="M12 3l9 7H3z" fill="#ffb347"/></svg>`;
  const SWORD = `<svg viewBox="0 0 24 24"><path d="M20 3l1 1-9.5 9.5-1-1z M19 3h2v2" fill="#e0700f"/><path d="M4 14l6 6-1.5 1.5-2-2-2.5 2.5-1.5-1.5 2.5-2.5-2-2z" fill="#ffb347"/><path d="M8.5 12.5l3 3" stroke="#e0700f" stroke-width="2"/></svg>`;

  const css = `
.bcard{container-type:inline-size;width:100%;font-family:Roboto Condensed,Oswald,Inter,system-ui,sans-serif;user-select:none}
.bcard .pw{text-align:center;font:700 5.2cqw/1 Fredoka,Inter,sans-serif;letter-spacing:.06em;color:#f4f1ea;margin-bottom:3cqw}
.bcard .pw b{color:#ebab00}
.bcard .fr{position:relative;aspect-ratio:216/366;border-radius:3.5cqw;padding:3.2cqw;background:#e0700f;box-shadow:0 0 0 .8cqw #8a3c00 inset,0 12cqw 26cqw -10cqw var(--ga)}
.bcard .bd{position:absolute;inset:3.2cqw;border-radius:2cqw;background:var(--tx),linear-gradient(160deg,var(--c) 0%,var(--a) 35%,var(--b) 100%);background-size:46cqw 46cqw,cover;overflow:hidden}
.bcard .hd{position:absolute;left:5cqw;right:5cqw;top:4.2cqw;height:9cqw;background:#fff;border-radius:1.6cqw;display:flex;align-items:center;padding:0 2.6cqw 0 11cqw;box-shadow:0 .6cqw 0 rgba(0,0,0,.18)}
.bcard .ei{position:absolute;left:-1.5cqw;top:50%;transform:translateY(-50%);width:12cqw;height:12cqw;border-radius:50%;background:radial-gradient(circle at 35% 30%,var(--c),var(--a) 55%,var(--b));box-shadow:0 0 0 .7cqw #fff,0 .8cqw 1.6cqw rgba(0,0,0,.35);display:grid;place-items:center;overflow:hidden}
.bcard .ei img{width:100%;height:100%;object-fit:cover}
.bcard .nm{flex:1;font-weight:700;font-size:5cqw;color:#2b1a0a;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.02em}
.bcard .sh{display:flex;align-items:center;gap:.6cqw;font-weight:800;font-size:5cqw;color:#2b1a0a}
.bcard .sh svg{width:5.4cqw;height:5.4cqw}
.bcard .art{position:absolute;left:7cqw;right:7cqw;top:15.5cqw;aspect-ratio:1/1;border-radius:2.4cqw;overflow:hidden;background:#0d0b13;box-shadow:0 0 0 1cqw var(--b),0 0 0 1.6cqw rgba(255,255,255,.35)}
.bcard .art video,.bcard .art img{width:100%;height:100%;object-fit:cover;display:block}
.bcard .art .ld{position:absolute;inset:0;display:grid;place-items:center;color:#fff8;font:500 3.6cqw Inter}
.bcard .strip{position:absolute;left:5cqw;right:5cqw;top:calc(15.5cqw + 86cqw + 2.4cqw);height:7cqw;display:flex;align-items:center;justify-content:space-between;padding:0 2cqw;background:linear-gradient(90deg,rgba(255,255,255,.55),rgba(255,255,255,.18));border-radius:1.2cqw;font-weight:800;font-size:4.6cqw;color:#2b1a0a}
.bcard .strip span{display:flex;align-items:center;gap:1cqw}.bcard .strip svg{width:4.6cqw;height:4.6cqw}
.bcard .strip .tk{color:#c45a00}
.bcard .qrb{position:absolute;left:7cqw;right:7cqw;bottom:4.5cqw;top:calc(15.5cqw + 86cqw + 11.5cqw);background:#fff;border-radius:2cqw;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 .9cqw var(--b)}
.bcard .qrb a{display:block;height:84%;aspect-ratio:1/1}
.bcard .qrb svg.q{width:100%;height:100%;display:block}
.bcard .atk{position:absolute;right:2.4cqw;bottom:1.6cqw;display:flex;align-items:center;gap:.6cqw;font-weight:800;font-size:4.6cqw;color:#2b1a0a}
.bcard .atk svg{width:4.6cqw;height:4.6cqw}
.bcard .lbl{position:absolute;left:2.4cqw;bottom:1.8cqw;font:700 3cqw Inter;letter-spacing:.1em;color:#9a8f86;text-transform:uppercase}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const GW = ['https://ipfs.filebase.io/ipfs/', 'https://gateway.pinata.cloud/ipfs/', 'https://ipfs.io/ipfs/', 'https://dweb.link/ipfs/'];

  function loadArt(box, hash, poster, label) {
    box.innerHTML = poster ? `<img src="${poster}" alt="" onerror="this.remove()">` : `<div class="ld">${label || 'IPFS…'}</div>`;
    if (!hash) return;
    let gi = 0, asImg = false;
    const next = () => {
      if (gi >= GW.length) { if (!asImg) { asImg = true; gi = 0; } else return; }
      const el = document.createElement(asImg ? 'img' : 'video');
      if (!asImg) { el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true; }
      el.style.cssText = 'position:absolute;inset:0;opacity:0;transition:opacity .4s';
      const to = setTimeout(bad, 25000);
      function ok() { clearTimeout(to); el.style.opacity = 1; box.querySelector('.ld')?.remove(); if (!asImg) el.play().catch(() => {}); }
      function bad() { clearTimeout(to); el.remove(); next(); }
      if (asImg) { el.onload = ok; el.onerror = bad; } else { el.onloadeddata = ok; el.onerror = bad; }
      el.src = GW[gi++] + hash; box.appendChild(el);
    };
    next();
  }

  /* x: {id, name, element, class, attack, hornpower, hash, contract, kind, poster, video:true|false} */
  window.BinamonCard = function (x, opt = {}) {
    const e = EL[x.element] || EL.Quantum;
    const wrap = document.createElement('div'); wrap.className = 'bcard';
    wrap.style.setProperty('--a', e.a); wrap.style.setProperty('--b', e.b); wrap.style.setProperty('--c', e.c);
    wrap.style.setProperty('--ga', e.a + '88'); wrap.style.setProperty('--tx', tri());
    const energy = x.kind === 'energy';
    const qrUrl = `https://bscscan.com/token/${x.contract}?a=${x.id}`;
    let qrSvg = '';
    try { const q = qrcode(0, 'L'); q.addData(qrUrl); q.make(); qrSvg = q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }).replace('<svg ', '<svg class="q" '); } catch (err) { }
    const elIcon = `<img src="/img/ui/el-${(x.element || '').toLowerCase()}.png" alt="" onerror="this.remove()">`;
    wrap.innerHTML = `
      ${opt.power === false || energy ? '' : `<div class="pw">POWER <b>${power(x).toLocaleString()}</b></div>`}
      <div class="fr"><div class="bd">
        <div class="hd"><div class="ei">${elIcon}</div><div class="nm">${x.name || '—'}</div>${energy ? '' : `<div class="sh">${SHIELD}${(x.hornpower || 0) * 10}</div>`}</div>
        <div class="art"></div>
        <div class="strip"><span>${GEM}${x.class ?? '—'}</span><span class="tk">#${x.id ?? '—'}</span></div>
        <div class="qrb">${x.id != null ? `<a href="${qrUrl}" target="_blank" rel="noopener" title="BscScan">${qrSvg}</a>` : ''}
          ${energy || x.attack == null ? '' : `<div class="atk">${SWORD}${x.attack}</div>`}
        </div>
      </div></div>`;
    const art = wrap.querySelector('.art');
    if (opt.video === false) art.innerHTML = x.poster ? `<img src="${x.poster}" alt="" loading="lazy" onerror="this.remove()">` : '';
    else loadArt(art, x.hash, x.poster, opt.loadingLabel);
    if (opt.hoverPlay && x.hash) {
      let started = false;
      wrap.addEventListener('mouseenter', () => { if (!started) { started = true; loadArt(art, x.hash, x.poster); } });
    }
    return wrap;
  };
  window.BinamonCard.power = power;
})();

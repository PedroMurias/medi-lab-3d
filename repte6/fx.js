/* Efectes d'encert i error (com el Dojo d'Explora): so, franja central animada, partícules i moviment */
window.GRFx = (function () {
  let ac = null;
  const api = {}; const on = () => !(api.isOn && api.isOn() === false);
  function sound(kind) {
    if (!on()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const seq = kind === 'streak' ? [[523, 0, .12], [659, .1, .12], [784, .2, .12], [1047, .3, .35]]
        : kind === 'ok' ? [[659, 0, .12], [880, .11, .28]]
        : kind === 'tap' ? [[880, 0, .05]]
        : [[330, 0, .16], [247, .15, .32]];
      seq.forEach(([f, t, du]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = kind === 'ko' ? 'triangle' : 'sine'; o.frequency.value = f; o.connect(g); g.connect(ac.destination); const t0 = ac.currentTime + t; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(kind === 'tap' ? .08 : .22, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + du); o.start(t0); o.stop(t0 + du + .03); });
    } catch (e) { /* sense àudio */ }
  }
  const css = `
.grfx{position:fixed;inset:0;z-index:9990;pointer-events:none;display:flex;align-items:center;animation:grfi .3s ease-out both}
.grfx.out{animation:grfo .45s ease-in forwards}
.grfx-band{position:relative;width:100%;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:clamp(12px,3vw,26px);padding:clamp(16px,3.2vw,28px) 20px;color:#fff;box-shadow:0 18px 50px #0005;animation:grsl .5s cubic-bezier(.2,1.2,.3,1) both}
.grfx.ok .grfx-band{background:linear-gradient(90deg,#15803D,#22C55E 50%,#15803D)}
.grfx.streak .grfx-band{background:linear-gradient(90deg,#B45309,#F59E0B 50%,#B45309)}
.grfx.ko .grfx-band{background:linear-gradient(90deg,#9F1239,#E11D48 50%,#9F1239);animation:grsl .5s cubic-bezier(.2,1.2,.3,1) both,grsh .45s .45s}
.grfx-ic{font-size:clamp(44px,8vw,72px);line-height:1;animation:grbn .6s .12s cubic-bezier(.2,1.6,.4,1) both;filter:drop-shadow(0 4px 6px #0004)}
.grfx-tx{text-align:left;animation:grfi .5s .25s both;max-width:70vw}
.grfx-tx strong{display:block;font:900 clamp(26px,5vw,46px)/1.05 'Fredoka','Outfit',system-ui;text-shadow:0 4px 0 #0003}
.grfx-tx em{display:block;font:700 clamp(15px,2.4vw,22px)/1.2 system-ui;opacity:.95;font-style:normal;margin-top:4px;overflow:hidden;text-overflow:ellipsis}
.grfx-shine{position:absolute;top:0;bottom:0;width:30%;left:-40%;background:linear-gradient(100deg,#fff0,#ffffff70,#fff0);transform:skewX(-20deg);animation:grsn 1.1s .3s ease-in-out}
.grfx-band u{position:absolute;bottom:-30px;text-decoration:none;opacity:0;animation:grup 1.6s ease-out both}
@keyframes grfi{from{opacity:0}to{opacity:1}}@keyframes grfo{to{opacity:0;transform:scale(1.04)}}
@keyframes grsl{from{transform:scaleY(.2) scaleX(.6);opacity:0}to{transform:none;opacity:1}}
@keyframes grbn{from{transform:scale(.2) rotate(-12deg);opacity:0}to{transform:none;opacity:1}}
@keyframes grsn{to{left:130%}}@keyframes grup{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:1}100%{transform:translateY(-170px) scale(1.2) rotate(25deg);opacity:0}}
@keyframes grsh{0%,100%{transform:none}25%{transform:translateX(-14px)}50%{transform:translateX(14px)}75%{transform:translateX(-7px)}}
.grfx-bounce{animation:grbo .55s cubic-bezier(.2,1.6,.4,1)}@keyframes grbo{0%{transform:scale(1)}35%{transform:scale(1.035)}100%{transform:scale(1)}}
.grfx-shake{animation:grsh .45s}
.k-muted{color:#3B4B86}
html .k-wt{color:#fff !important}
.grfx-spark{position:fixed;z-index:9991;pointer-events:none;font-size:22px;animation:grsp .9s ease-out forwards}
@keyframes grsp{from{transform:translate(0,0) scale(.5);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1.2) rotate(30deg);opacity:0}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let tmr = null;
  /* kind: 'ok' | 'streak' | 'ko' */
  function pop(kind, title, sub, icon) {
    const o = document.getElementById('grfx'); if (o) o.remove(); clearTimeout(tmr);
    const m = document.createElement('div'); m.id = 'grfx'; m.className = 'grfx ' + kind;
    let ps = ''; if (kind !== 'ko') { const em = kind === 'streak' ? ['🔥', '⭐', '✨', '🌟'] : ['⭐', '✨', '💚', '🌟']; for (let n = 0; n < 14; n++) ps += `<u style="left:${4 + Math.random() * 92}%;animation-delay:${(Math.random() * .5).toFixed(2)}s;font-size:${16 + Math.random() * 20 | 0}px">${em[n % em.length]}</u>`; }
    m.innerHTML = `<div class="grfx-band"><div class="grfx-shine"></div>${ps}<div class="grfx-ic">${icon || (kind === 'ko' ? '❌' : kind === 'streak' ? '🔥' : '✅')}</div><div class="grfx-tx"><strong>${esc(title)}</strong>${sub ? `<em>${esc(sub)}</em>` : ''}</div></div>`;
    document.body.appendChild(m);
    tmr = setTimeout(() => { m.classList.add('out'); setTimeout(() => m.remove(), 450); }, kind === 'ko' ? 1500 : 1100);
  }
  /* moviment de l'element (targeta) i espurnes des d'un punt */
  function move(el, ok) { if (!el) return; const c = ok ? 'grfx-bounce' : 'grfx-shake'; el.classList.remove('grfx-bounce', 'grfx-shake'); void el.offsetWidth; el.classList.add(c); setTimeout(() => el.classList.remove(c), 600); }
  function sparks(el) {
    if (!el || !el.getBoundingClientRect) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let i = 0; i < 12; i++) { const s = document.createElement('span'); s.className = 'grfx-spark'; s.textContent = ['⭐', '✨', '🌟'][i % 3]; const a = Math.PI * 2 * i / 12; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', Math.cos(a) * (70 + Math.random() * 60) + 'px'); s.style.setProperty('--dy', Math.sin(a) * (50 + Math.random() * 50) + 'px'); document.body.appendChild(s); setTimeout(() => s.remove(), 950); }
  }
  /* tot junt: so + franja + moviment */
  function answer(ok, opts) {
    opts = opts || {}; const kind = ok ? (opts.streak ? 'streak' : 'ok') : 'ko';
    if (!opts.silent) sound(kind); move(opts.el, ok); if (ok) sparks(opts.from || opts.el);
    if (opts.title !== false) pop(kind, opts.title || (ok ? 'Correcte!' : 'Oh! No és correcte'), opts.sub || '', opts.icon);
  }
  return Object.assign(api, { sound, pop, move, sparks, answer });
})();

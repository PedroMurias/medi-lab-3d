/* Tipus d'activitat de la Ràfega, a més de triar entre 4 opcions:
   tf    · és correcta aquesta resposta? (Sí / No)
   write · escriu la resposta
   spell · toca les lletres en ordre per formar la resposta
   order · posa els elements en l'ordre correcte (frases, nombres, fets...) */
window.Kinds = (function () {
  const TX = {
    ca: { write: 'Escriu la resposta', check: 'Comprova', letters: 'lletres', tf: 'És correcta aquesta resposta?', yes: 'Sí, és correcta', no: 'No, és incorrecta', order: 'Toca-ho en l\'ordre correcte', spell: 'Toca les lletres en l\'ordre correcte', clear: 'Esborra', first: 'Comença per', right: 'L\'ordre correcte', was: 'Era', prop: 'Resposta proposada', tfNo: 'no era correcta' },
    es: { write: 'Escribe la respuesta', check: 'Comprueba', letters: 'letras', tf: '¿Es correcta esta respuesta?', yes: 'Sí, es correcta', no: 'No, es incorrecta', order: 'Tócalo en el orden correcto', spell: 'Toca las letras en el orden correcto', clear: 'Borrar', first: 'Empieza por', right: 'El orden correcto', was: 'Era', prop: 'Respuesta propuesta', tfNo: 'no era correcta' },
    en: { write: 'Write the answer', check: 'Check', letters: 'letters', tf: 'Is this answer correct?', yes: 'Yes, it is correct', no: 'No, it is wrong', order: 'Tap them in the right order', spell: 'Tap the letters in the right order', clear: 'Clear', first: 'It starts with', right: 'The right order', was: 'It was', prop: 'Suggested answer', tfNo: 'was not correct' }
  };
  const T = (lg, k) => (TX[lg] || TX.ca)[k];
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const course = () => (window.Course && Course.curCourse && Course.curCourse()) || 6;
  const lvlId = () => (typeof curLevel === 'function' ? curLevel().id : 'normal');

  /* ---------- comparar respostes escrites ---------- */
  const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const low = s => String(s).toLowerCase().trim().replace(/\s+/g, ' ').replace(/[’`´]/g, "'");
  const numOf = s => { s = String(s).replace(/\s/g, ''); if (!/^-?[\d.,]+$/.test(s)) return null; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const v = parseFloat(s); return isNaN(v) ? null : v; };
  const strictAcc = c => { const f = c.options.map(o => strip(low(o))); return new Set(f).size < f.length || /ortograf|accent|diacr|tilde/i.test(c.cat + ' ' + c.q); };
  function accepted(c) { const a = String(c.options[c.answer]); return [a, ...a.split(/\s*\/\s*/)].filter(Boolean); }
  function same(c, typed) {
    const t = low(typed); if (!t) return false; const sa = strictAcc(c);
    return accepted(c).some(a => { const na = numOf(a), nt = numOf(t); if (na != null && nt != null) return Math.abs(na - nt) < 1e-9; return sa ? low(a) === t : strip(low(a)) === strip(t); });
  }

  /* ---------- quines preguntes es poden transformar ---------- */
  const BAD_Q = /(d'aquest|de les seg|de los sig|de estas|de estos|of these|of the following|aquestes|aquests|següent|siguiente|these|following|\bNO\b|incorrect|fals|falso|false|opci[óo]|option|ben escrit|bien escrit|correctly|correcta|correcto|\bcorrect\b|diferent|different|intrús|intruso|odd one|quina és|cuál es la palabra|millor|mejor|best)/i;
  function writable(c) {
    if (!c || !c.options || c.options.length < 2 || c.img || c.tb || c.pre) return false;
    if (/escolta|escucha|listen|text|texto|escena|tono|significa|means|vol dir|quiere decir|autor|narrador|personatge|personaje|character/i.test(c.q)) return false;
    const a = String(c.options[c.answer]).trim(); if (c.q.length < 8 || BAD_Q.test(c.q)) return false;
    const parts = a.split(/\s*\/\s*/);
    const okWord = w => /^[\p{L}][\p{L}'’·-]{1,13}$/u.test(w) || /^-?\d[\d.,]{0,8}$/.test(w);
    if (!parts.every(okWord)) return false;
    if (!/^-?\d/.test(a) && /^\p{Lu}/u.test(a) && !/^\p{Lu}+$/u.test(a) && !/de quin país|capital|país|country|ciutat|ciudad|city|comarca|comunitat|riu|río|river/i.test(c.q)) return false;
    if (c.options.filter((o, i) => i !== c.answer).some(o => low(o) === low(a))) return false;
    return true;
  }
  const spellable = c => writable(c) && /^[\p{L}]{3,10}$/u.test(String(c.options[c.answer]).trim());
  const tfable = c => c && c.options && c.options.length >= 2 && !/^(vertader|fals|true|false|verdadero|falso|sí|si|no|yes)$/i.test(String(c.options[c.answer]).trim()) && !BAD_Q.test(c.q.replace(/correct|correcta|correcto/gi, ''));

  /* ---------- barreja de tipus per a una partida ---------- */
  function orderCard() {
    try {
      const sets = window.Mini && Mini._sets && Mini._sets.ordSets ? Mini._sets.ordSets() : []; if (!sets.length) return null;
      for (let k = 0; k < 4; k++) {
        const set = sets[Math.random() * sets.length | 0](); if (!set || !set.items || set.items.length < 3) continue;
        const items = (set.sentence ? set.items : set.items.slice(0, lvlId() === 'facil' ? 4 : lvlId() === 'dificil' ? 6 : 5)).map(String); if (set.sentence && items.length > 10) continue;
        const sentence = !!set.sentence; if (!sentence && new Set(items).size !== items.length) continue;
        const joined = items.join(sentence ? ' ' : ' → ');
        return { kind: 'order', items, sentence, cat: set.lbl || 'Ordena', icon: '🔀', color: 'purple', q: set.title, options: [joined], answer: 0, info: `${T(set.lang, 'right')}: ${joined}`, lang: set.lang || 'ca', lvl: 2 };
      }
    } catch (e) { /* sense conjunts per ordenar */ }
    return null;
  }
  function mix(cards, mode) {
    if (!cards || cards.length < 4 || mode === 'retry') return cards;
    const n = cards.length, C = course(), L = lvlId();
    const nOrd = Math.max(1, Math.round(n * 0.12)), nW = Math.round(n * (L === 'facil' ? 0.15 : 0.25)), nTf = Math.round(n * 0.15);
    const out = cards.slice(), free = sh(out.map((_, i) => i));
    const take = test => { const k = free.findIndex(i => test(out[i])); return k < 0 ? -1 : free.splice(k, 1)[0]; };
    for (let k = 0; k < nW; k++) {
      const useSpell = C <= 3 || Math.random() < 0.3;
      let i = useSpell ? take(spellable) : take(writable); if (i < 0) i = take(useSpell ? writable : spellable); if (i < 0) break;
      out[i] = { ...out[i], kind: C <= 3 && spellable(out[i]) ? 'spell' : (useSpell && spellable(out[i]) ? 'spell' : 'write') };
    }
    for (let k = 0; k < nTf; k++) {
      const i = take(tfable); if (i < 0) break; const c = out[i], truth = Math.random() < 0.5;
      const others = c.options.filter((_, j) => j !== c.answer);
      out[i] = { ...c, kind: 'tf', truth, prop: truth ? c.options[c.answer] : others[Math.random() * others.length | 0] };
    }
    for (let k = 0; k < nOrd; k++) { const oc = orderCard(); if (!oc) break; const i = free.length ? free.splice(0, 1)[0] : -1; if (i < 0) break; out[i] = oc; }
    return out;
  }
  const extraTime = c => (c.kind === 'write' || c.kind === 'spell') ? 10 : c.kind === 'order' ? 15 : 0;

  /* ---------- pintar i respondre ---------- */
  let cur = null;   // { c, done, ... }
  const BTN = 'rounded-2xl border-2 font-display font-black transition';
  function render(c, grid, done) {
    cur = { c, done, picked: [], over: false };
    grid.className = 'kinds-box';
    const lg = c.lang || 'ca';
    if (c.kind === 'tf') {
      grid.innerHTML = `<div class="p-5 sm:p-6 rounded-2xl mj-w border-2 border-blue-200 text-center mb-4" style="color:#0E1B5B"><p class="text-sm font-bold uppercase tracking-wide opacity-60 mb-1">${T(lg, 'prop')}</p><p class="font-display font-black text-3xl sm:text-4xl break-words">${E(c.prop)}</p></div>
        <p class="text-center font-bold text-lg sm:text-xl mb-3 k-muted">${T(lg, 'tf')}</p>
        <div class="grid grid-cols-2 gap-3"><button type="button" data-ktf="1" class="${BTN} py-5 text-xl sm:text-2xl bg-emerald-50 border-emerald-400 text-emerald-700 btn-arcade">✅ ${T(lg, 'yes')}</button><button type="button" data-ktf="0" class="${BTN} py-5 text-xl sm:text-2xl bg-rose-50 border-rose-400 text-rose-700 btn-arcade">❌ ${T(lg, 'no')}</button></div>`;
      grid.querySelectorAll('[data-ktf]').forEach(b => b.onclick = () => {
        if (cur.over) return; const v = b.dataset.ktf === '1', ok = v === c.truth;
        lock(c, ok, b);
        done(ok, ok ? null : (v ? c.prop : `«${c.options[c.answer]}» — ${T(lg, 'no')}`), b);
      });
    } else if (c.kind === 'write') {
      const a = String(c.options[c.answer]), L = lvlId(), hint = L === 'facil' ? `${T(lg, 'first')} «${a[0].toUpperCase()}» · ${a.length} ${T(lg, 'letters')}` : L === 'normal' && !/^-?\d/.test(a) ? `${a.length} ${T(lg, 'letters')}` : '';
      grid.innerHTML = `<form id="k-form" class="flex flex-col sm:flex-row gap-3" autocomplete="off"><input id="k-in" type="text" inputmode="${/^-?\d/.test(a) ? 'decimal' : 'text'}" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${T(lg, 'write')}…" class="flex-1 min-w-0 px-5 py-4 rounded-2xl mj-w border-2 border-blue-300 focus:border-blue-500 outline-none font-display font-black text-2xl sm:text-3xl" style="color:#0E1B5B"><button type="submit" class="${BTN} px-7 py-4 text-xl bg-gradient-to-r from-cyan-500 to-blue-600 border-blue-700 btn-arcade" style="color:#fff">${T(lg, 'check')} ✓</button></form>${hint ? `<p class="mt-2 text-base font-bold k-muted">💡 ${E(hint)}</p>` : ''}<div id="k-res"></div>`;
      const f = grid.querySelector('#k-form'), inp = grid.querySelector('#k-in');
      setTimeout(() => { try { inp.focus(); } catch (e) { /* */ } }, 60);
      f.onsubmit = ev => { ev.preventDefault(); if (cur.over) return; const v = inp.value.trim(); if (!v) { inp.classList.add('grfx-shake'); setTimeout(() => inp.classList.remove('grfx-shake'), 500); return; } const ok = same(c, v); lock(c, ok, inp); done(ok, ok ? null : v, inp); };
    } else if (c.kind === 'spell') {
      const a = String(c.options[c.answer]).trim(); cur.target = [...a.toUpperCase()]; cur.tiles = sh(cur.target.map((ch, i) => ({ ch, id: i }))); if (cur.tiles.map(t => t.ch).join('') === cur.target.join('') && a.length > 2) cur.tiles.reverse();
      spellPaint();
    } else if (c.kind === 'order') {
      cur.pool = sh(c.items.map((t, i) => ({ t, i }))); if (cur.pool.every((p, k) => p.i === k)) cur.pool.reverse();
      orderPaint();
    }
  }
  function spellPaint() {
    const { c, target, tiles, picked } = cur, lg = c.lang || 'ca', grid = document.getElementById('p1-options-grid'), used = new Set(picked.map(t => t.id));
    grid.innerHTML = `<p class="text-center font-bold text-lg mb-3 k-muted">${T(lg, 'spell')}</p>
      <div id="k-slots" class="flex flex-wrap justify-center gap-2 mb-5">${target.map((ch, i) => { const p = picked[i]; return `<button type="button" ${p && !cur.over ? `data-kslot="${i}"` : 'disabled'} class="w-12 h-14 sm:w-16 sm:h-[4.5rem] ${BTN} text-3xl ${cur.over ? (cur.ok ? 'bg-emerald-100 border-emerald-500 text-emerald-700' : 'bg-rose-50 border-rose-400 text-rose-600') : p ? 'mj-w border-blue-400 text-slate-800' : 'bg-white/40 border-dashed border-slate-300'}">${E(cur.over && !cur.ok ? ch : p ? p.ch : '')}</button>`; }).join('')}</div>
      ${cur.over ? '' : `<div class="flex flex-wrap justify-center gap-2.5">${tiles.map(t => `<button type="button" ${used.has(t.id) ? 'disabled' : `data-ktile="${t.id}"`} class="w-14 h-16 sm:w-16 sm:h-[4.5rem] ${BTN} text-3xl ${used.has(t.id) ? 'opacity-20 bg-slate-200 border-slate-300' : 'bg-amber-100 border-amber-400 text-amber-900 shadow-[0_4px_0_#d97706]'}">${E(t.ch)}</button>`).join('')}</div>`}`;
    grid.querySelectorAll('[data-ktile]').forEach(b => b.onclick = () => { const t = tiles.find(x => x.id === +b.dataset.ktile); picked.push(t); window.GRFx && GRFx.sound('tap'); if (picked.length === target.length) { const word = picked.map(x => x.ch).join(''), ok = word === target.join(''); cur.ok = ok; lock(c, ok); spellPaint(); cur.done(ok, ok ? null : word.toLowerCase(), document.getElementById('k-slots')); } else spellPaint(); });
    grid.querySelectorAll('[data-kslot]').forEach(b => b.onclick = () => { picked.splice(+b.dataset.kslot, 1); spellPaint(); });
  }
  function orderPaint() {
    const { c, pool, picked } = cur, lg = c.lang || 'ca', grid = document.getElementById('p1-options-grid'), used = new Set(picked.map(p => p.i)), full = picked.length === c.items.length;
    const chip = (p, k) => `<button type="button" ${!cur.over ? `data-kpick="${k}"` : 'disabled'} class="px-4 py-3 ${BTN} text-lg sm:text-xl flex items-center gap-2 ${cur.over ? (p.t === c.items[k] ? 'bg-emerald-100 border-emerald-500 text-emerald-800' : 'bg-rose-50 border-rose-400 text-rose-700') : 'mj-w border-blue-400 text-slate-800'}"><span class="w-7 h-7 rounded-full bg-blue-600 k-wt text-sm flex items-center justify-center shrink-0">${k + 1}</span>${E(p.t)}</button>`;
    grid.innerHTML = `<p class="text-center font-bold text-lg mb-3 k-muted">${T(lg, 'order')}</p>
      <div id="k-line" class="min-h-[72px] p-3 rounded-2xl border-2 border-dashed border-blue-300 bg-white/50 flex flex-wrap gap-2 mb-4 items-center ${c.sentence ? '' : 'flex-col sm:flex-row'}">${picked.map(chip).join('') || '<span class="text-base k-muted px-2">…</span>'}</div>
      ${cur.over ? (cur.ok ? '' : `<p class="font-bold text-base mb-2 k-muted">${T(lg, 'right')}:</p><div class="flex flex-wrap gap-2 mb-2">${c.items.map((t, k) => `<span class="px-4 py-2.5 rounded-2xl bg-emerald-100 border-2 border-emerald-500 text-emerald-800 font-display font-black text-lg flex items-center gap-2"><span class="w-7 h-7 rounded-full bg-emerald-600 k-wt text-sm flex items-center justify-center">${k + 1}</span>${E(t)}</span>`).join('')}</div>`) :
      `<div class="flex flex-wrap justify-center gap-2.5 mb-4">${pool.map(p => `<button type="button" ${used.has(p.i) ? 'disabled' : `data-kpool="${p.i}"`} class="px-5 py-3.5 ${BTN} text-lg sm:text-xl ${used.has(p.i) ? 'opacity-20 bg-slate-200 border-slate-300' : 'bg-amber-100 border-amber-400 text-amber-900 shadow-[0_4px_0_#d97706]'}">${E(p.t)}</button>`).join('')}</div>
      <div class="flex gap-3"><button type="button" data-kact="clear" class="px-5 py-3.5 ${BTN} text-base mj-w border-slate-300 text-slate-600">⌫ ${T(lg, 'clear')}</button><button type="button" data-kact="check" ${full ? '' : 'disabled'} class="flex-1 py-3.5 ${BTN} text-xl ${full ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-blue-700 btn-arcade k-wt' : 'bg-slate-200 border-slate-300 text-slate-400'}">${T(lg, 'check')} ✓</button></div>`}`;
    grid.querySelectorAll('[data-kpool]').forEach(b => b.onclick = () => { picked.push(pool.find(p => p.i === +b.dataset.kpool)); window.GRFx && GRFx.sound('tap'); orderPaint(); });
    grid.querySelectorAll('[data-kpick]').forEach(b => b.onclick = () => { picked.splice(+b.dataset.kpick, 1); orderPaint(); });
    grid.querySelectorAll('[data-kact]').forEach(b => b.onclick = () => {
      if (b.dataset.kact === 'clear') { picked.length = 0; return orderPaint(); }
      const ok = picked.every((p, k) => p.t === c.items[k]); cur.ok = ok; lock(c, ok); orderPaint();
      cur.done(ok, ok ? null : picked.map(p => p.t).join(c.sentence ? ' ' : ' → '), document.getElementById('k-line'));
    });
  }
  /* bloqueja la pregunta i mostra la solució (també quan s'acaba el temps) */
  function lock(c, ok, el) {
    if (!cur || cur.c !== c) return; cur.over = true; cur.ok = ok;
    const grid = document.getElementById('p1-options-grid'); if (!grid) return; const lg = c.lang || 'ca';
    if (c.kind === 'tf') {
      grid.querySelectorAll('[data-ktf]').forEach(b => { b.disabled = true; const right = (b.dataset.ktf === '1') === c.truth; b.classList.remove('btn-arcade'); b.classList.add(right ? 'ring-4' : 'opacity-40'); if (right) b.classList.add('ring-emerald-400'); });
      if (!c.truth) grid.insertAdjacentHTML('beforeend', `<p class="mt-4 text-center font-display font-black text-xl text-emerald-600">✔ ${E(c.options[c.answer])}</p>`);
    } else if (c.kind === 'write') {
      const inp = grid.querySelector('#k-in'); if (inp) { inp.disabled = true; inp.classList.add(ok ? 'border-emerald-500' : 'border-rose-400'); inp.style.background = ok ? '#E3F8EE' : '#FDE8E9'; }
      grid.querySelectorAll('button').forEach(b => b.disabled = true);
      const r = grid.querySelector('#k-res'); if (r && !ok) r.innerHTML = `<p class="mt-3 font-display font-black text-2xl text-emerald-600">✔ ${E(c.options[c.answer])}</p>`;
    } else if (c.kind === 'spell') spellPaint(); else if (c.kind === 'order') orderPaint();
  }
  function timeout(c) { if (cur && cur.c === c && !cur.over) lock(c, false); }
  return { mix, render, timeout, extraTime, same, writable, _cur: () => cur };
})();

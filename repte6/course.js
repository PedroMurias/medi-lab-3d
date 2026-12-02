/* El Gran Repte · CURSOS (1r de Primària a 2n d'ESO)
   - El curs de l'alumne surt de la seva classe d'Explora; mestres, admin i convidats el poden canviar.
   - 6è fa servir els bancs fets amb els llibres de 6è; la resta de cursos, el banc d'Explora (bank/cN.js) + blocs extra del curs. */
window.Course = (function () {
  const $ = id => document.getElementById(id);
  const E = s => escHTML(s == null ? '' : s);
  const BANK_V = '1';
  const COURSES = { 1: ['1r', '1r de Primària', 'emerald'], 2: ['2n', '2n de Primària', 'emerald'], 3: ['3r', '3r de Primària', 'sky'], 4: ['4t', '4t de Primària', 'sky'], 5: ['5è', '5è de Primària', 'violet'], 6: ['6è', '6è de Primària', 'violet'], 7: ['1r ESO', '1r d\'ESO', 'orange'], 8: ['2n ESO', '2n d\'ESO', 'orange'] };
  const COL = { emerald: ['#E1F5EE', '#085041', '#1D9E75'], sky: ['#E6F1FB', '#0C447C', '#378ADD'], violet: ['#EEEDFE', '#3C3489', '#7F77DD'], orange: ['#FAECE7', '#712B13', '#D85A30'] };
  const SUBJ = { ca: ['Llengua catalana', 'Català', '📚', 'blue'], es: ['Lengua castellana', 'Castellano', '📖', 'orange'], en: ['English', 'English', '🇬🇧', 'purple'], ma: ['Matemàtiques', 'Mates', '🧮', 'rose'], bi: ['Biologia i Geologia', 'Biologia', '🧬', 'emerald'], hi: ['Geografia i Història', 'Història', '🏛️', 'amber'] };
  const SUBJ8 = { bi: ['Física i Química', 'Física i Química', '⚗️', 'emerald'] };
  const LANG = { ca: 'ca', ma: 'ca', bi: 'ca', hi: 'ca', es: 'es', en: 'en' };
  const ORDER = ['ca', 'es', 'en', 'ma', 'bi', 'hi'];
  const CONTS = [['fl-eu', 'Europa'], ['fl-am', 'Amèrica'], ['fl-af', 'Àfrica'], ['fl-as', 'Àsia'], ['fl-oc', 'Oceania']];
  const EU = [['fl-eu', 'Europa']];

  /* ---------- blocs extra de cada curs ---------- */
  const B = () => window.GRBLOCKS;
  const blk = (id, name, icon, color, gens, extra = {}) => ({ id, blk: 1, name, short: extra.short || name, icon, color, topics: extra.topics || [], gens: extra.gensT || (() => gens), rosco: extra.rosco || ['b-' + id], lang: extra.lang, mini: extra.mini });
  const pairsOf = (title, lang, lbl, pairs, col) => () => [{ title, lang, lbl, pairs, col }];
  function blocksFor(c) {
    const b = B(), L = {
      mental: k => blk('mental', 'Càlcul mental', '⚡', 'rose', [k]),
      clock: k => blk('clock', c >= 3 ? 'Rellotge i calendari' : 'El rellotge', '🕐', 'sky', [k]),
      coins: k => blk('coins', 'Monedes i diners', '💶', 'amber', [k]),
      orto: k => blk('orto', 'Ortografia', '✍️', 'blue', [k]),
      fw: () => blk('fw', c === 1 ? 'First words' : 'English vocabulary', '🔤', 'purple', ['fw'], { lang: 'en', rosco: ['b-fw'], mini: { pairs: () => [{ title: 'Match the picture and the word', lang: 'en', lbl: '🇬🇧 English', pairs: b.EN_WORDS.map(([e, w]) => [e, w]) }] } }),
      enbe: () => blk('enbe', 'to be / have got', '🔤', 'purple', ['enbe'], { lang: 'en', rosco: ['b-fw'] }),
      flag: topics => blk('flag', 'Banderes', '🏳️', 'amber', ['flag'], { topics, rosco: ['cap'] }),
      cap: topics => blk('cap', 'Capitals', '🏛️', 'amber', ['cap'], { topics, rosco: ['cap'] }),
      com: () => blk('com', 'Comarques de Catalunya', '🗺️', 'emerald', ['com'], { rosco: ['b-com'], mini: { pairs: () => [{ title: 'Uneix cada comarca amb la seva capital', lang: 'ca', lbl: '🗺️ Comarques', pairs: b.COMARQUES, col: 1 }] } }),
      ccaa: () => blk('ccaa', 'Comunitats autònomes', '🗺️', 'emerald', ['ccaa'], { rosco: ['b-ccaa'], mini: { pairs: () => [{ title: 'Uneix cada comunitat amb la seva capital', lang: 'ca', lbl: '🗺️ Comunitats', pairs: b.CCAA, col: 1 }], cls: () => window.MINI_CLS ? window.MINI_CLS.filter(s => s[0] === 'medi' && s[1] === 'u5').map(s => () => ({ title: s[2], lang: 'ca', lbl: '🗺️ Espanya', boxes: s[3], items: s[4] })) : [] } }),
      acc: () => blk('acc', 'Accentuació', '📝', 'blue', null, { topics: [['ca-acc', 'Català'], ['es-acc', 'Castellano']], gensT: t => [...t] }),
      conj: () => blk('conj', 'Conjugació i diacrítics', '📝', 'blue', null, { topics: [['ca-conj', 'Conjugació (català)'], ['es-conj', 'Conjugación (castellano)'], ['diac', 'Accent diacrític']], gensT: t => [...t] }),
      irr: () => blk('irr', 'Irregular verbs', '🔤', 'purple', ['en-irr'], { lang: 'en', rosco: ['irr'], mini: { pairs: () => [{ title: 'Match each verb with its past simple', lang: 'en', lbl: '🇬🇧 English', pairs: (window.IRREG || []).slice(0, c <= 4 ? 20 : c === 5 ? 35 : 50).map(v => [v[0], v[1]]) }], ord: () => [() => { const L = (window.IRREG || []).slice(0, c <= 4 ? 20 : c === 5 ? 35 : 50).filter(v => !v[1].includes('/') && v[1] !== v[2] && v[0] !== v[2]); const v = L[Math.random() * L.length | 0]; return { title: 'Put the verb forms in order: base → past simple → past participle', lang: 'en', lbl: '🇬🇧 Irregular verbs', items: [v[0], v[1], v[2]] }; }] } }),
      tense: name => blk('tense', name, '✏️', 'purple', ['en-tense'], { lang: 'en' }),
      comp: () => blk('comp', 'Comparatives & superlatives', '✏️', 'purple', ['en-comp'], { lang: 'en', mini: { pairs: () => [{ title: 'Match each adjective with its comparative', lang: 'en', lbl: '🇬🇧 English', pairs: (window.ADJ || []).map(a => [a[0], a[1]]) }] } }),
      tl: k => blk('tl', 'Línia del temps', '📜', 'amber', [k], { rosco: [], mini: { ord: () => [() => { const ev = (k === 'tl7' ? b.TL7 : b.TL8); const n = Math.min(ev.length, [4, 5, 6][Math.max(0, ['facil', 'normal', 'dificil'].indexOf(curLevel().id))]); const pickd = ev.map((e, i) => [e, Math.random()]).sort((x, y) => x[1] - y[1]).slice(0, n).map(x => x[0]).sort((x, y) => x[0] - y[0]); return { title: 'Ordena de més antic a més recent', lang: 'ca', lbl: '📜 Història', items: pickd.map(e => e[1]), extra: pickd.map(e => e[2]) }; }] } }),
      regnes: () => blk('regnes', 'Els cinc regnes', '🧬', 'emerald', ['regnes'], { rosco: [], mini: { cls: () => [() => ({ title: 'A quin regne pertany?', lang: 'ca', lbl: '🧬 Biologia', boxes: b.REGNES.bins, items: b.REGNES.it })] } }),
      catg: () => blk('catg', 'Categories gramaticals', '📝', 'blue', ['catg'], { rosco: [], mini: { cls: () => [() => ({ title: 'Quina categoria és?', lang: 'ca', lbl: '📚 Català', boxes: b.CATG.bins, items: b.CATG.it })] } }),
      elem: () => blk('elem', 'Elements químics', '⚗️', 'emerald', ['elem'], { rosco: ['b-elem'], mini: { pairs: () => [{ title: 'Uneix cada símbol amb el seu element', lang: 'ca', lbl: '⚗️ Química', pairs: b.ELEM }] } }),
      esorto: () => blk('esorto', 'Ortografía (b/v, g/j, h)', '✍️', 'orange', ['esorto'], { lang: 'es', rosco: [] }),
      esirr: () => blk('esirr', 'Verbos irregulares', '📖', 'orange', ['esirr'], { lang: 'es', rosco: [], mini: { pairs: () => [{ title: 'Une cada verbo con su forma «yo» del pretérito', lang: 'es', lbl: '📖 Castellano', pairs: b.ES_IRR }] } }),
      encp: () => blk('encp', 'Conditionals & passive', '✏️', 'purple', ['encp'], { lang: 'en', rosco: [] })
    };
    switch (c) {
      case 1: return [L.mental('mc1'), L.clock('clk1'), L.coins('coin1'), L.fw()];
      case 2: return [L.mental('mc2'), L.clock('clk2'), L.coins('coin2'), L.orto('orto2'), L.fw()];
      case 3: return [L.mental('mc3'), L.clock('clk3'), L.flag(CONTS), L.orto('orto3'), L.enbe()];
      case 4: return [L.mental('mc4'), L.com(), L.flag(EU), L.acc(), L.irr(), L.tense('Present simple')];
      case 5: return [L.mental('mc5'), L.ccaa(), L.flag(EU), L.cap(EU), L.conj(), L.irr(), L.comp()];
      case 7: return [L.mental('mc7'), L.flag(CONTS), L.cap(CONTS), L.tl('tl7'), L.regnes(), L.catg(), L.irr(), L.tense('Verb tenses')];
      case 8: return [L.mental('mc8'), L.tl('tl8'), L.elem(), L.esorto(), L.esirr(), L.irr(), L.encp()];
    }
    return [];
  }

  /* ---------- assignatures a partir del banc d'Explora ---------- */
  function subjectsFor(c) {
    const bank = (window.GRBANK || {})[c] || {};
    return ORDER.filter(id => bank[id]).map(id => {
      const S = bank[id], meta = (c === 8 && SUBJ8[id]) || SUBJ[id];
      const unitOf = u => S.units[u] || ['', '📘'];
      const lvlW = () => curLevel();
      const filt = (arr, t) => arr.filter(x => t.has('u' + x[0]));
      const L3 = (a, b, cc) => [a, b, cc][Math.max(0, ['facil', 'normal', 'dificil'].indexOf(curLevel().id))];
      const byLv = arr => { const want = L3([1, 2], [1, 2, 3], [2, 3]); const f = arr.filter(x => want.includes(x[1])); return f.length >= 3 ? f : arr; };
      return {
        id, name: meta[0], short: meta[1], icon: meta[2], color: meta[3], lang: LANG[id], rosco: [id], bank: 1,
        topics: S.units.map((u, i) => ['u' + i, `${i + 1}. ${u[0]}`]),
        unitName: u => unitOf(u)[0], unitIcon: u => unitOf(u)[1],
        fixed: t => filt(S.q, t),
        mini: {
          pairs: t => { const all = []; byLv(filt(S.pa, t)).forEach(p => p[2].forEach(x => all.push(x))); return all.length >= 4 ? [{ title: LANG[id] === 'en' ? 'Match the pairs' : LANG[id] === 'es' ? 'Une las parejas' : 'Uneix les parelles', lang: LANG[id], lbl: `${meta[2]} ${meta[1]}`, pairs: all }] : []; },
          ord: t => byLv(filt(S.ord, t)).map(o => () => ({ title: o[2] || (LANG[id] === 'en' ? 'Put the words in order' : LANG[id] === 'es' ? 'Ordena las palabras' : 'Ordena les paraules'), lang: LANG[id], lbl: `${meta[2]} ${meta[1]}`, items: o[3], sentence: o[2] ? null : o[3].join(' ') })),
          cls: t => byLv(filt(S.cls, t)).map(s => () => ({ title: s[2], lang: LANG[id], lbl: `${meta[2]} ${meta[1]}`, boxes: s[3], items: s[4] }))
        }
      };
    });
  }

  /* ---------- Rosco del curs ---------- */
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  function roscoFor(c) {
    const out = [], lvl = {}, bank = (window.GRBANK || {})[c] || {}, b = B();
    const add = (key, clue, word, lang, level, startOnly) => {
      const W = strip(word); if (!/^[A-ZÇÑ]+$/.test(W.replace(/[·'’ -]/g, ''))) return;
      const first = W[0];
      if (LETTERS.includes(first)) { out.push([first, 's', key, clue, [word.toLowerCase()], word, lang]); lvl[first + '|' + word] = level; }
      if (c >= 3 && !startOnly) [...new Set(W.slice(1).replace(/[^A-Z]/g, ''))].forEach(L => { out.push([L, 'c', key, clue, [word.toLowerCase()], word, lang]); lvl[L + '|' + word] = Math.min(3, level + 1); });
    };
    // només definicions (tier 1) i paraules amb emoji (tier 3, només «comença per»); les preguntes genèriques sense context no serveixen de pista
    Object.entries(bank).forEach(([sid, S]) => S.rw.forEach(([clue, word, , tier]) => { if (tier === 2) return; add(sid, clue, word, LANG[sid], tier === 3 ? 1 : 2, tier === 3); }));
    if (b) {
      if (c <= 3) b.EN_WORDS.forEach(([e, w]) => /^[a-z]+$/i.test(w) && add('b-fw', `${e} (in English)`, w, 'en', 1));
      if (c === 4) b.COMARQUES.forEach(([cm, cap]) => /^[\p{L}·]+$/u.test(cap) && add('b-com', `Capital de comarca ${/^[AEIOUÀÈÉÍÒÓÚ]/.test(cm) ? 'de l\'' : 'del '}${cm}`, cap, 'ca', 2));
      if (c === 5) b.CCAA.forEach(([cc, cap]) => /^[\p{L}·]+$/u.test(cap) && add('b-ccaa', `Capital de ${cc}`, cap, 'ca', 2));
      if (c === 8) b.ELEM.forEach(([s, n]) => add('b-elem', `Element químic de símbol ${s}`, n, 'ca', 2));
    }
    if (c >= 4) (window.IRREG || []).slice(0, c === 4 ? 20 : c === 5 ? 35 : 50).forEach(v => /^[a-z]+$/.test(v[1]) && add('irr', `Past simple of «${v[0]}»`, v[1], 'en', 2));
    if (c >= 3) (window.COUNTRIES || []).filter(x => c >= 6 || ((window.FLAG_TIER || {})[x[2]] || 2) === 1).forEach(x => { if (x[1] && /^[\p{L}·]+$/u.test(x[1])) add('cap', `Capital de ${x[0]}`, x[1], 'ca', c >= 6 ? 2 : 1); });
    return { bank: out, lvl };
  }

  /* ---------- estat ---------- */
  let cur = 6;
  const SOURCES6 = SOURCES, ROSCO6 = window.ROSCO_BANK, ROSCOLVL6 = window.ROSCO_LVL;
  const acc = () => window.GR && GR.acc;
  const locked = () => !!(acc() && !acc().teacher && acc().course);
  const saved = () => { try { return +localStorage.getItem('egr6_course') || 6; } catch (e) { return 6; } };
  function want() { const a = acc(); if (a && !a.teacher && a.course) return a.course; return saved(); }
  function loadBank(c) {
    if (c === 6 || (window.GRBANK || {})[c]) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = `bank/c${c}.js?v=${BANK_V}`; s.onload = res; s.onerror = () => rej(new Error('No s\'ha pogut carregar el curs.')); document.head.appendChild(s); });
  }
  async function set(c, opts = {}) {
    c = +c; if (!COURSES[c]) c = 6;
    paintChip(c, true);
    try { await loadBank(c); } catch (e) { alert(e.message); paintChip(cur); return; }
    cur = c; window.GENQ.course = c;
    if (c === 6) { SOURCES = SOURCES6; window.ROSCO_BANK = ROSCO6; window.ROSCO_LVL = ROSCOLVL6; }
    else { SOURCES = subjectsFor(c).concat(blocksFor(c)); const r = roscoFor(c); window.ROSCO_BANK = r.bank; window.ROSCO_LVL = r.lvl; }
    const first = SOURCES[0];
    multiOn = false; multiSel = new Map([[first.id, new Set(first.topics.map(t => t[0]))]]);
    if (!locked()) { try { localStorage.setItem('egr6_course', String(c)); } catch (e) { /* */ } }
    if (c <= 2 && localStorage.getItem('egr6_notime') == null) { noTime = true; }
    paintChip(c);
    if (typeof renderModeSelector === 'function') { try { renderModeSelector(); } catch (e) { /* */ } }
    if (typeof renderTopicSelector === 'function') { try { renderTopicSelector(); } catch (e) { /* */ } }
    if (!opts.silent) { try { playSFX('correct'); } catch (e) { /* */ } }
  }
  function sync() { const w = want(); if (w !== cur) return set(w, { silent: true }); paintChip(cur); return Promise.resolve(); }
  setTimeout(() => { try { sync(); } catch (e) { /* */ } }, 0);

  /* ---------- interfície: xip, avís a la portada i selector ---------- */
  function paintChip(c, busy) {
    const [sh, long, col] = COURSES[c]; const [bg, fg, bd] = COL[col]; const can = !locked();
    const chip = $('hdr-course');
    if (chip) { chip.innerHTML = `${busy ? '⏳ ' : ''}${E(long)}${can ? ' <span class="opacity-70">▾</span>' : ''}`; chip.style.cssText = `background:${bg};color:${fg};border:1.5px solid ${bd}`; chip.disabled = !can; chip.classList.toggle('cursor-pointer', can); }
    const logo = $('hdr-logo-txt'); if (logo) logo.textContent = sh.replace(' ESO', '');
    document.querySelectorAll('[data-course-logo]').forEach(x => { x.textContent = sh; x.style.fontSize = sh.length > 3 ? '1rem' : ''; });
    const ban = $('course-banner');
    if (ban) ban.innerHTML = `<div class="flex items-center gap-3 p-3 sm:p-4 rounded-2xl border-2" style="background:${bg};border-color:${bd}"><span class="text-3xl">📚</span><div class="flex-1 min-w-0"><p class="font-display font-black text-base sm:text-lg leading-tight" style="color:${fg}">Estàs jugant a ${E(long)}</p><p class="text-[11px] sm:text-xs" style="color:${fg};opacity:.8">${locked() ? `El curs de la teva classe${acc().clsName ? ' (' + E(acc().clsName) + ')' : ''}` : 'Assignatures, unitats i blocs d\'aquest curs'}</p></div>${can ? `<button type="button" onclick="Course.pick()" class="px-3 py-2 rounded-xl text-xs font-black shrink-0" style="background:#fff;color:${fg};border:1.5px solid ${bd}">Canviar</button>` : ''}</div>`;
  }
  function pick() {
    if (locked()) return;
    let m = $('course-modal');
    if (!m) { m = document.createElement('div'); m.id = 'course-modal'; m.className = 'hidden fixed inset-0 z-[65] flex items-center justify-center p-4'; document.body.appendChild(m); }
    const btn = c => { const [sh, long, col] = COURSES[c]; const [bg, fg, bd] = COL[col]; return `<button type="button" data-course="${c}" class="p-3 rounded-2xl text-center font-display font-black transition hover:scale-105" style="background:${bg};color:${fg};border:2px solid ${c === cur ? bd : 'transparent'}"><span class="block text-xl">${sh}</span><span class="block text-[10px] font-bold opacity-80">${c <= 6 ? 'Primària' : 'ESO'}</span></button>`; };
    m.innerHTML = `<div class="absolute inset-0 bg-slate-950/55 backdrop-blur-sm" onclick="Course.close()"></div><div class="relative w-full max-w-md rounded-3xl p-5 shadow-2xl" style="background:#fff;color:#0E1B5B"><div class="flex items-center justify-between mb-3"><h3 class="font-display font-black text-xl" style="color:#0E1B5B">📚 Tria el curs</h3><button type="button" onclick="Course.close()" class="w-8 h-8 rounded-lg font-bold" style="background:#F1F5FF">✕</button></div>
      <div class="grid grid-cols-4 gap-2">${[1, 2, 3, 4, 5, 6, 7, 8].map(btn).join('')}</div><p class="text-[11px] mt-3" style="color:#3B4B86">Els alumnes amb compte veuen sempre el curs de la seva classe. Aquí poden canviar-lo els mestres i els convidats.</p></div>`;
    m.classList.remove('hidden');
  }
  function close() { const m = $('course-modal'); if (m) m.classList.add('hidden'); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-course]'); if (!b) return; close(); set(+b.dataset.course); });

  window.curCourse = () => cur;
  return { set, sync, pick, close, get cur() { return cur; }, COURSES, label: c => COURSES[c || cur][1], short: c => COURSES[c || cur][0], locked, _subjectsFor: subjectsFor, _blocksFor: blocksFor, _roscoFor: roscoFor };
})();

/* UX comú: pantalla de càrrega amb progrés + mode lleuger (automàtic si l'equip va lent, sempre desactivable a mà) + enllaç a la Ludoteca
   + capa de claredat (panells menys foscos, botons grans de 44px, focus visible) + pastilla d'objectiu en una frase
   + cercador per a les llistes llargues del panell (.leg amb 7+ botons).
   S'injecta a index.html i labs/*.html amb tools/add_ux.py. Preferència manual: localStorage mlLitePref='on'|'off'
   (es respecten les claus antigues mlLite='1' i mlLiteNo='1'). Sense preferència: s'activa sol si el maquinari
   és modest (<=2 nuclis, <=2 GB, estalvi de dades o WebGL per programari) o si dues mesures seguides donen <26 fps. */
(function(){
 var FACTS={
  'energia':["Un llamp té prou energia per tenir encesa una bombeta durant mesos.","El Sol envia a la Terra en una hora més energia de la que gastem en un any.","Una bombeta LED gasta unes 8 vegades menys que una d'antiga."],
  'ecosistem':["Un sol arbre pot donar casa a centenars d'espècies diferents.","Les plantes fabriquen l'oxigen que respirem.","Una formiga pot aixecar 50 vegades el seu pes."],
  'espanya':["L'Aneto, als Pirineus, fa 3.404 metres.","El Tajo és el riu més llarg de la península: 1.007 km.","Les Canàries tenen el cim més alt d'Espanya: el Teide (3.715 m)."],
  'univers':["La llum del Sol triga uns 8 minuts a arribar a la Terra.","A Júpiter hi cabrien més de 1.300 Terres.","A la Lluna, les petjades dels astronautes duraran milions d'anys."],
  'temps':["La Revolució Francesa va començar el 1789.","El primer tren de la península va unir Barcelona i Mataró el 1848.","Les dones van poder votar per primer cop a Espanya el 1933."],
  'ciutadania':["Catalunya té 947 municipis.","La Constitució espanyola és del 1978.","A Espanya es pot votar a partir dels 18 anys."],
  'cos':["El cos humà té 206 ossos.","El cor batega unes 100.000 vegades cada dia.","Si estiréssim tots els vasos sanguinis, farien més de dues voltes a la Terra."],
  'adolesc':["Durant l'adolescència es pot créixer fins a 10 cm en un any.","El cervell no acaba de madurar fins als 25 anys, aproximadament.","Un nadó té uns 300 ossos; després alguns s'uneixen."],
  '':["Toca, gira i explora: cada laboratori amaga descobriments."]};
 var t=(document.title||'').toLowerCase(), F=FACTS[''];
 for(var k in FACTS){ if(k&&t.indexOf(k)>=0){ F=FACTS[k]; break; } }
 var st=document.createElement('style');
 st.textContent='#mlLoad{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:radial-gradient(circle at 50% 40%,#13284a,#050b16 70%);color:#eaf4ff;font-family:"Space Grotesk",system-ui,sans-serif;transition:opacity .6s;padding:20px;box-sizing:border-box}'+
 '#mlLoad .r{width:64px;height:64px;border-radius:50%;border:5px solid rgba(0,229,255,.18);border-top-color:#00e5ff;animation:mlspin 1s linear infinite}'+
 '#mlLoad b{font-size:20px;letter-spacing:.5px;text-align:center}#mlLoad p{max-width:min(520px,86vw);text-align:center;font-size:16px;line-height:1.45;margin:0;opacity:.9}#mlLoad small{opacity:.65;text-align:center}'+
 '#mlBar{width:min(420px,84vw);height:12px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}#mlBar i{display:block;height:100%;width:4%;border-radius:99px;background:linear-gradient(90deg,#00e5ff,#b6ff3b);transition:width .45s ease}'+
 '#mlPct{font:700 15px "Space Grotesk",system-ui,sans-serif;color:#b6ff3b}'+
 '@keyframes mlspin{to{transform:rotate(360deg)}}'+
 '#mlLite{position:fixed;right:10px;bottom:10px;z-index:70;border:1px solid rgba(0,229,255,.4);background:rgba(6,14,28,.82);color:#cfefff;font:600 12px "Space Grotesk",system-ui,sans-serif;padding:6px 11px;border-radius:999px;cursor:pointer;backdrop-filter:blur(4px)}#mlLite.on{background:#1f8a5a;color:#fff;border-color:#7dffb2}'+
 '#mlLudo{position:fixed;left:10px;bottom:10px;z-index:70;border:1px solid rgba(0,229,255,.4);background:rgba(6,14,28,.82);color:#cfefff;font:600 12px "Space Grotesk",system-ui,sans-serif;padding:6px 11px;border-radius:999px;text-decoration:none;backdrop-filter:blur(4px)}#mlLudo:hover{border-color:#00e5ff;color:#fff}'+
 '@media (max-width:1100px){#mlLite{top:14px;bottom:auto;right:8px;width:40px;height:40px;padding:0;font-size:0;border-radius:12px}#mlLite::before{content:"⚡";font-size:18px}#mlLite.on::before{content:"🐢"}#mlLudo{left:8px;bottom:8px;padding:6px 9px}}'+
 /* l'avís de passeig no ha de tapar targetes ni panells: a baix, per sota dels modals i amagat si n'hi ha un d'obert */
 '#walkLock{top:auto!important;bottom:104px!important;z-index:14!important;max-width:92vw;box-sizing:border-box}'+
 'body:has(#menu.show) #walkLock,body:has(#help.show) #walkLock,body:has(#intro) #walkLock{display:none!important}'+
 '#mlToast{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:9998;background:rgba(6,14,28,.94);color:#fff;border:1px solid rgba(255,210,63,.5);border-radius:14px;padding:10px 14px;font:500 14px "Space Grotesk",system-ui,sans-serif;display:flex;gap:10px;align-items:center;max-width:92vw;box-sizing:border-box}#mlToast button{border:0;border-radius:9px;padding:6px 12px;font:700 13px inherit;cursor:pointer;flex:none}'+/* ===== Capa de claredat: pantalles menys fosques i planes ===== */+':root{--mu:#b9cde6}'+'#mlLoad{background:radial-gradient(circle at 50% 38%,#1e3d6e,#0a1729 72%)}'+'.glass{background:linear-gradient(165deg,rgba(27,50,88,.97),rgba(15,30,56,.97));border-color:rgba(125,222,255,.42);box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.1)}'+'.sbox,.hud div,#card .facts div,.st,.hc,.hpage details{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.13)}'+'#modes{background:rgba(18,36,64,.97);border-color:rgba(125,222,255,.42)}'+'.pin span{font-size:13px;padding:3px 9px;background:rgba(8,20,40,.94)}'+'#panel .lead{font-size:15px}'+'#panel p.t,#card p{color:#e8f2ff}'+/* ===== Botons grans i clars: 44px tàctils, premsa visible, focus groc ===== */+'#modes button{min-height:54px;font-size:13px}'+'.pill{min-height:44px;display:inline-flex;align-items:center;gap:6px;font-size:15px}'+'.mini{min-height:38px;font-size:13px;padding:8px 12px;color:#d7e6fa}'+'.sub button{min-height:50px;font-size:13px}'+'.q button{min-height:46px;font-size:15px;padding:11px 12px}'+'#rOpts button{min-height:50px;font-size:16px}'+'.htabs button{min-height:42px;font-size:14px}'+'.big{min-height:48px;font-size:16px}'+'.leg button{min-height:40px;font-size:15px}'+'#helpBtn{width:44px;height:44px;font-size:20px}'+'.hgo{min-height:52px}'+'button{transition:transform .08s ease,background-color .15s ease,border-color .15s ease}'+'button:active{transform:scale(.96)}'+'button:focus-visible,a:focus-visible,input:focus-visible,[tabindex]:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}'+'#mlLite,#mlLudo{min-height:38px;font-size:13px;align-items:center}'+/* ===== Pastilla d'objectiu ===== */+'#mlObj{position:fixed;top:78px;left:50%;transform:translateX(-50%);z-index:64;max-width:min(680px,94vw);display:flex;gap:10px;align-items:center;background:linear-gradient(135deg,rgba(24,52,92,.97),rgba(14,32,60,.97));border:1px solid rgba(255,210,63,.65);border-radius:16px;padding:11px 12px 11px 16px;color:#fff;font:600 16px/1.4 "Space Grotesk",system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.5)}'+'#mlObj button{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);color:#fff;font-size:17px;cursor:pointer}'+'body:has(#help.show) #mlObj,body.walking #mlObj{display:none}'+'@media (max-width:860px){#mlObj{top:64px;font-size:15px}}'+/* ===== Cercador de llistes llargues ===== */+'.mlSearch{width:100%;min-height:44px;border-radius:12px;border:1px solid rgba(125,222,255,.5);background:rgba(255,255,255,.08);color:#fff;font:500 15px "Space Grotesk",system-ui,sans-serif;padding:9px 12px;margin:0 0 8px;box-sizing:border-box}'+'.mlSearch::placeholder{color:#b9cde6}'+'.mlNone{font-size:14px;color:#ffd23f;margin:2px 0 6px}';
 document.head.appendChild(st);
 /* --- pantalla de càrrega amb progrés per fites reals (DOM, load, primers fotogrames) --- */
 var L=document.createElement('div'); L.id='mlLoad'; L.setAttribute('role','status'); L.setAttribute('aria-label','Carregant el laboratori');
 L.innerHTML='<div class="r" aria-hidden="true"></div><b>Carregant el laboratori…</b><div id="mlBar" aria-hidden="true"><i></i></div><span id="mlPct">4%</span><p>💡 <i>Saps que…?</i> '+F[Math.floor(Math.random()*F.length)]+'</p><small id="mlStage">Preparant l\'escena 3D… La primera vegada pot trigar una mica.</small>';
 var pct=4, stage=function(p,txt){ if(p>pct) pct=Math.min(100,p); var bar=L.querySelector('#mlBar i'), pc=L.querySelector('#mlPct'), sg=L.querySelector('#mlStage'); if(bar) bar.style.width=pct+'%'; if(pc) pc.textContent=Math.round(pct)+'%'; if(sg&&txt) sg.textContent=txt; };
 var add=function(){ if(document.body&&!document.getElementById('mlLoad')) document.body.insertBefore(L,document.body.firstChild); stage(pct); };
 if(document.body) add(); else document.addEventListener('DOMContentLoaded',function(){ add(); stage(35,'Muntant el laboratori…'); });
 if(document.readyState!=='loading') stage(35,'Muntant el laboratori…');
 var creep=setInterval(function(){ if(pct<88) stage(pct+2); },900);
 var hide=function(){ clearInterval(creep); stage(100,'A punt!'); if(!L.parentNode) return; setTimeout(function(){ L.style.opacity='0'; setTimeout(function(){ L.remove(); },650); },250); };
 setTimeout(function(){ stage(92,'Encara carregant… si l\'ordinador és modest, el mode lleuger s\'activarà sol.'); },12000);
 setTimeout(hide,30000); /* mai deixar l'alumne atrapat a la pantalla de càrrega */
 /* enllaç de tornada a la Ludoteca (tots els labs i el hub) */
 var addLudo=function(){ if(!document.body||document.getElementById('mlLudo')) return; if(document.querySelector('#hbtns a[href*="Ludoteca-de-Pedro"]')) return; /* el hub ja el porta a la capçalera */ var a=document.createElement('a'); a.id='mlLudo'; a.href='https://pedromurias.github.io/Ludoteca-de-Pedro/'; a.textContent='🏠 Ludoteca'; a.title='Torna a la Ludoteca de Pedro'; a.setAttribute('aria-label','Torna a la Ludoteca de Pedro'); document.body.appendChild(a); };
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',addLudo); else addLudo();
 /* --- pastilla d'objectiu: una frase, sense necessitar explicació del mestre --- */
 var OBJ=[['gran repte','Respon bé les preguntes de totes les unitats i puja l\'escala de punts fins al cim.'],
 ['ecosistem','Explora cada ecosistema i descobreix qui menja qui a les cadenes alimentàries.'],
 ['adolesc','Mou l\'edat i descobreix com canvia el cos durant l\'adolescència.'],
 ['ciutadania','Descobreix com ens governem: les institucions i la Unió Europea.'],
 ['contempor','Viatja de 1789 fins avui i posa en ordre els grans fets de la història.'],
 ['energia','Descobreix què és l\'energia, com es transforma i d\'on surt.'],
 ['espanya','Recorre Espanya i Europa: comunitats, rius, climes i paisatges.'],
 ['univers','Explora la Via Làctia, les estrelles, els planetes i la Lluna.'],
 ['cos','Descobreix les 56 peces del cos humà: ossos, músculs, òrgans i sentits.']];
 var objTxt='Tria un tema i explora el laboratori tocant tot el que vegis.';
 for(var oi=0;oi<OBJ.length;oi++){ if(t.indexOf(OBJ[oi][0])>=0){ objTxt=OBJ[oi][1]; break; } }
 var addObj=function(){ if(!document.body||document.getElementById('mlObj')) return; var d=document.createElement('div'); d.id='mlObj'; d.setAttribute('role','status');
  var sp=document.createElement('span'); sp.innerHTML='🎯 <b>Objectiu:</b> '; sp.appendChild(document.createTextNode(objTxt)); d.appendChild(sp);
  var x=document.createElement('button'); x.type='button'; x.textContent='✕'; x.title='Amaga l\'objectiu'; x.setAttribute('aria-label','Amaga l\'objectiu'); x.onclick=function(){ d.remove(); }; d.appendChild(x);
  document.body.appendChild(d);
  setTimeout(function(){ if(d.isConnected){ d.style.transition='opacity .6s'; d.style.opacity='0'; setTimeout(function(){ d.remove(); },700); } },20000); };
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',addObj); else addObj();
 /* --- cercador per a llistes llargues del panell (.leg amb 7+ botons): només filtra la vista, no toca l'estat del lab --- */
 var wireSearch=function(leg){ if(leg.__mlS) return; if(leg.querySelectorAll('button').length<7) return; leg.__mlS=1;
  var inp=document.createElement('input'); inp.type='search'; inp.className='mlSearch'; inp.placeholder='🔍 Cerca a la llista…'; inp.setAttribute('aria-label','Cerca a la llista');
  var none=document.createElement('p'); none.className='mlNone'; none.textContent='Cap resultat: prova amb una altra paraula.'; none.style.display='none';
  leg.parentNode.insertBefore(inp,leg); leg.parentNode.insertBefore(none,leg);
  inp.addEventListener('input',function(){ var q=inp.value.trim().toLowerCase(), vis=0; leg.querySelectorAll('button').forEach(function(b){ var ok=!q||b.textContent.toLowerCase().indexOf(q)>=0; b.style.display=ok?'':'none'; if(ok) vis++; }); none.style.display=vis?'none':''; });
  inp.addEventListener('keydown',function(e){ e.stopPropagation(); }); };
 var scanLegs=function(){ document.querySelectorAll('.leg').forEach(wireSearch); };
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',scanLegs); else scanLegs();
 var mo=new MutationObserver(function(){ scanLegs(); });
 var startObs=function(){ if(document.body) mo.observe(document.body,{childList:true,subtree:true}); };
 if(document.body) startObs(); else document.addEventListener('DOMContentLoaded',startObs);
 /* --- mode lleuger --- */
 var pref=null; try{ pref=localStorage.getItem('mlLitePref'); if(!pref&&localStorage.getItem('mlLite')==='1') pref='on'; if(!pref&&localStorage.getItem('mlLiteNo')==='1') pref='off'; }catch(e){}
 var lite=pref==='on', auto=false;
 var R=null,S=null,rendered=0;
 function applyLite(on,manual){ lite=on; if(manual){ pref=on?'on':'off'; try{ localStorage.setItem('mlLitePref',pref); localStorage.setItem('mlLite',on?'1':'0'); if(on) localStorage.removeItem('mlLiteNo'); }catch(e){} }
  var b=document.getElementById('mlLite'); if(b){ b.classList.toggle('on',on); b.textContent=on?'🐢 Mode lleuger: sí':'⚡ Mode lleuger'; b.setAttribute('aria-pressed',on?'true':'false'); }
  if(!R) return; R.__ppr=R.__ppr||R.getPixelRatio(); try{ R.setPixelRatio(on?Math.min(1,R.__ppr)*0.75:R.__ppr); }catch(e){} R.shadowMap.enabled=!on; try{ var c=R.domElement; if(c.clientWidth>0&&c.clientHeight>0) R.setSize(c.clientWidth,c.clientHeight,false); }catch(e){}
  if(S) S.traverse(function(o){ if(o.isLight&&o.castShadow!==undefined){ if(on){ if(o.userData.__cs===undefined) o.userData.__cs=o.castShadow; o.castShadow=false; } else if(o.userData.__cs!=null) o.castShadow=o.userData.__cs; } if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){ m.needsUpdate=true; }); } }); }
 function toastAuto(why){ var old=document.getElementById('mlToast'); if(old) old.remove(); var T=document.createElement('div'); T.id='mlToast'; T.setAttribute('role','status');
  T.innerHTML='<span>🐢 <b>Mode lleuger activat automàticament</b> '+why+'. Es veurà una mica menys nítid, però anirà fluid.</span><button style="background:#24405a;color:#fff">Desfés</button>';
  document.body.appendChild(T); T.querySelector('button').onclick=function(){ applyLite(false,true); T.remove(); }; setTimeout(function(){ if(T.isConnected) T.remove(); },14000); }
 function modestHardware(){ try{
   if(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2) return 'perquè aquest ordinador té poca potència';
   if(navigator.deviceMemory&&navigator.deviceMemory<=2) return 'perquè aquest ordinador té poca memòria';
   if(navigator.connection&&navigator.connection.saveData) return 'perquè tens activat l\'estalvi de dades';
   var gl=R&&(R.getContext?R.getContext():null); if(gl){ var ext=gl.getExtension('WEBGL_debug_renderer_info'); var name=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||''):''; if(/swiftshader|llvmpipe|software|basic render/i.test(name)) return 'perquè aquest ordinador dibuixa el 3D per programari'; }
  }catch(e){} return null; }
 window.__LITE=function(renderer,scene){ R=renderer; S=scene;
  var orig=R.render.bind(R); R.render=function(a,b){ orig(a,b); rendered++; if(rendered===1) stage(82,'Dibuixant la primera escena…'); if(rendered===2) setTimeout(hide,400); };
  var b=document.createElement('button'); b.id='mlLite'; b.type='button'; b.title='Mode lleuger: menys resolució i sense ombres perquè vagi fluid en ordinadors modestos'; b.setAttribute('aria-label','Activa o desactiva el mode lleuger'); b.onclick=function(){ applyLite(!lite,true); }; document.body.appendChild(b);
  if(lite){ applyLite(true); return; }
  if(pref==='off'){ applyLite(false); return; } /* l'usuari ja ha dit que no: no insistir */
  applyLite(false);
  var modest=modestHardware();
  if(modest){ auto=true; applyLite(true); toastAuto(modest); return; }
  /* detecció per fps: dues mesures seguides per sota de 26 fps, amb el lab carregat i sense finestres obertes.
     En equips ràpids (60 fps) no s'activa mai; si s'activa, l'avís permet desfer-ho i la tria queda guardada. */
  var busy=function(){ if(document.hidden) return true; if(document.getElementById('vIntro')||document.getElementById('mlLoad')) return true; var els=document.querySelectorAll('div,section,dialog'); for(var k=0;k<els.length;k++){ var e=els[k]; if(e.offsetParent===null&&getComputedStyle(e).position!=='fixed') continue; var tx=e.firstElementChild&&e.textContent||''; if(tx.length<400&&/Qui ets\?/.test(tx)&&e.getBoundingClientRect().width>200&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden') return true; } return false; };
  var measure=function(cb){ var n=0,t0=performance.now(); (function f(){ n++; if(performance.now()-t0<2500) requestAnimationFrame(f); else cb(n/2.5); })(); };
  var tries=0; var check=function(){ if(lite||pref) return; if(busy()){ if(++tries<24) setTimeout(check,2500); return; }
   measure(function(a){ if(a>=26) return; setTimeout(function(){ if(busy()){ setTimeout(check,2500); return; } measure(function(b2){ if(b2<26&&!lite&&!pref){ auto=true; applyLite(true); toastAuto('perquè anava lent ('+Math.round((a+b2)/2)+' fps)'); } }); },1200); }); };
  setTimeout(check,4000); };
 window.__MLITE_STATE=function(){ return {lite:lite,auto:auto,pref:pref,rendered:rendered}; };
 window.addEventListener('load',function(){ stage(70,'Gairebé a punt…'); setTimeout(function(){ if(!R) hide(); },1500); });
})();

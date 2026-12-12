/* UX comú: pantalla de càrrega amb progrés + mode lleuger (automàtic si l'equip va lent, sempre desactivable a mà) + enllaç a la Ludoteca.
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
 '#mlToast{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:9998;background:rgba(6,14,28,.94);color:#fff;border:1px solid rgba(255,210,63,.5);border-radius:14px;padding:10px 14px;font:500 14px "Space Grotesk",system-ui,sans-serif;display:flex;gap:10px;align-items:center;max-width:92vw;box-sizing:border-box}#mlToast button{border:0;border-radius:9px;padding:6px 12px;font:700 13px inherit;cursor:pointer;flex:none}';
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

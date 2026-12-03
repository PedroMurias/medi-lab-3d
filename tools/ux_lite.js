/* UX comú: pantalla de càrrega + mode lleuger */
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
 st.textContent='#mlLoad{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:radial-gradient(circle at 50% 40%,#13284a,#050b16 70%);color:#eaf4ff;font-family:"Space Grotesk",system-ui,sans-serif;transition:opacity .6s}'+
 '#mlLoad .r{width:64px;height:64px;border-radius:50%;border:5px solid rgba(0,229,255,.18);border-top-color:#00e5ff;animation:mlspin 1s linear infinite}'+
 '#mlLoad b{font-size:20px;letter-spacing:.5px}#mlLoad p{max-width:min(520px,86vw);text-align:center;font-size:16px;line-height:1.45;margin:0;opacity:.9}#mlLoad small{opacity:.6}'+
 '@keyframes mlspin{to{transform:rotate(360deg)}}'+
 '#mlLite{position:fixed;right:10px;bottom:10px;z-index:70;border:1px solid rgba(0,229,255,.4);background:rgba(6,14,28,.82);color:#cfefff;font:600 12px "Space Grotesk",system-ui,sans-serif;padding:6px 11px;border-radius:999px;cursor:pointer;backdrop-filter:blur(4px)}#mlLite.on{background:#1f8a5a;color:#fff;border-color:#7dffb2}'+
 '@media (max-width:1100px){#mlLite{top:14px;bottom:auto;right:8px;width:40px;height:40px;padding:0;font-size:0;border-radius:12px}#mlLite::before{content:"⚡";font-size:18px}#mlLite.on::before{content:"🐢"}}'+
 '#mlToast{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:9998;background:rgba(6,14,28,.94);color:#fff;border:1px solid rgba(255,210,63,.5);border-radius:14px;padding:10px 14px;font:500 14px "Space Grotesk",system-ui;display:flex;gap:10px;align-items:center;max-width:92vw}#mlToast button{border:0;border-radius:9px;padding:6px 12px;font:700 13px inherit;cursor:pointer}';
 document.head.appendChild(st);
 var L=document.createElement('div'); L.id='mlLoad'; L.innerHTML='<div class="r"></div><b>Carregant el laboratori…</b><p>💡 <i>Saps que…?</i> '+F[Math.floor(Math.random()*F.length)]+'</p><small>La primera vegada pot trigar una mica.</small>';
 var add=function(){ if(document.body&&!document.getElementById('mlLoad')) document.body.insertBefore(L,document.body.firstChild); };
 if(document.body) add(); else document.addEventListener('DOMContentLoaded',add);
 var hide=function(){ if(!L.parentNode) return; L.style.opacity='0'; setTimeout(function(){ L.remove(); },650); };
 setTimeout(hide,25000);
 var lite=false; try{ lite=localStorage.getItem('mlLite')==='1'; }catch(e){}
 var R=null,S=null,rendered=0;
 function applyLite(on){ lite=on; try{ localStorage.setItem('mlLite',on?'1':'0'); }catch(e){} var b=document.getElementById('mlLite'); if(b){ b.classList.toggle('on',on); b.textContent=on?'🐢 Mode lleuger: sí':'⚡ Mode lleuger'; }
  if(!R) return; R.__ppr=R.__ppr||R.getPixelRatio(); R.setPixelRatio(on?Math.min(1,R.__ppr)*0.75:R.__ppr); R.shadowMap.enabled=!on; try{ var c=R.domElement; if(c.clientWidth>0&&c.clientHeight>0) R.setSize(c.clientWidth,c.clientHeight,false); }catch(e){}
  if(S) S.traverse(function(o){ if(o.isLight&&o.castShadow!==undefined){ if(on){ o.userData.__cs=o.castShadow; o.castShadow=false; } else if(o.userData.__cs!=null) o.castShadow=o.userData.__cs; } if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){ m.needsUpdate=true; }); } }); }
 window.__LITE=function(renderer,scene){ R=renderer; S=scene;
  var orig=R.render.bind(R); R.render=function(a,b){ orig(a,b); if(++rendered===2) setTimeout(hide,400); };
  var b=document.createElement('button'); b.id='mlLite'; b.type='button'; b.onclick=function(){ applyLite(!lite); }; document.body.appendChild(b);
  if(lite) setTimeout(function(){ applyLite(true); },1500); else applyLite(false);
  /* detecció automàtica: només si va lent de veritat (dues mesures seguides, amb el lab ja carregat i sense finestres obertes) */
  var busy=function(){ if(document.hidden) return true; if(document.getElementById('vIntro')) return true; var els=document.querySelectorAll('div,section,dialog'); for(var k=0;k<els.length;k++){ var e=els[k]; if(e.offsetParent===null&&getComputedStyle(e).position!=='fixed') continue; var t=e.firstElementChild&&e.textContent||''; if(t.length<400&&/Qui ets\?/.test(t)&&e.getBoundingClientRect().width>200&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden') return true; } return false; };
  var measure=function(cb){ var n=0,t0=performance.now(); (function f(){ n++; if(performance.now()-t0<3000) requestAnimationFrame(f); else cb(n/3); })(); };
  var ask=function(fps){ var T=document.createElement('div'); T.id='mlToast'; T.innerHTML='🐢 Sembla que va lent ('+Math.round(fps)+' fps). <button style="background:#1f8a5a;color:#fff">Activa el mode lleuger</button><button style="background:#24405a;color:#fff">No</button>'; document.body.appendChild(T); var bs=T.querySelectorAll('button'); bs[0].onclick=function(){ applyLite(true); T.remove(); }; bs[1].onclick=function(){ try{localStorage.setItem('mlLiteNo','1');}catch(e){} T.remove(); }; setTimeout(function(){ T.isConnected&&T.remove(); },12000); };
  var tries=0; var check=function(){ if(lite) return; try{ if(localStorage.getItem('mlLiteNo')) return; }catch(e){} if(busy()){ if(++tries<20) setTimeout(check,3000); return; } measure(function(a){ if(a>=20) return; setTimeout(function(){ if(busy()){ setTimeout(check,3000); return; } measure(function(b){ if(b<18) ask((a+b)/2); }); },1500); }); };
  setTimeout(check,10000); };
 window.addEventListener('load',function(){ setTimeout(function(){ if(!R) hide(); },1500); });
})();

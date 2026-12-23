/* Chitrakarm: quick-edit mode for phones.
   Tap a text block on the poster, type the new words, press Download: three taps.
   Turn it off with the "Quick edit" button in the top bar if you prefer the full panels. Loaded after editor.js. */
(function(){
const PW=window.PW,E=PW&&PW.E;if(!E)return;
const mobile=()=>matchMedia('(max-width:1000px)').matches;
const $=s=>document.querySelector(s);
const on=()=>{const p=PW.prefs();return p.quick!==false;};
let sheet=null,cur=null,t=0,down=null;
const BASE=['#FFFFFF','#111111','#FFC107','#E8590C','#D7263D','#1F7A6A'];
const texts=()=>E.D.layers.filter(L=>L.type==='text'&&L.name!=='Brand logo'&&String(L.text||'').trim()).sort((a,b)=>a.y-b.y||a.x-b.x);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function lay(){if(!sheet)return;const v=window.visualViewport;const b=v?Math.max(0,window.innerHeight-(v.height+v.offsetTop)):0;sheet.style.bottom=b+'px';document.documentElement.style.setProperty('--qe-h',(sheet.offsetHeight+b)+'px');}
function close(){if(!sheet)return;sheet.remove();sheet=null;cur=null;document.body.classList.remove('qe-open');}
function commitSoon(){clearTimeout(t);t=setTimeout(()=>{E.commit();PW.ensureFonts(E.D).then(()=>E.draw());},450);}
function open(id){
  const L=E.D.layers.find(l=>l.id===id);if(!L)return;cur=id;
  if(!sheet){sheet=document.createElement('div');sheet.className='qe';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Quick edit');document.body.appendChild(sheet);document.body.classList.add('qe-open');}
  const list=texts(),kit=PW.brand&&PW.brand.has()?PW.brand.get().colors:[],cols=kit.concat(BASE).filter((c,i,a)=>a.indexOf(c)===i).slice(0,9);
  sheet.innerHTML='<div class="qe-top"><div class="qe-chips" role="tablist">'+list.map((x,i)=>'<button type="button" role="tab" class="qe-chip'+(x.id===id?' on':'')+'" data-id="'+x.id+'" aria-selected="'+(x.id===id)+'">'+esc(String(x.text).replace(/\s+/g,' ').slice(0,18))+'</button>').join('')+'</div><button type="button" class="qe-x" aria-label="Close quick edit">\u2715</button></div>'+
   '<textarea class="qe-ta" rows="2" aria-label="Edit this text"></textarea>'+
   '<div class="qe-row"><button type="button" class="qe-b" data-a="-" aria-label="Smaller text">A\u2212</button><button type="button" class="qe-b" data-a="+" aria-label="Bigger text">A+</button><div class="qe-sw">'+cols.map(c=>'<button type="button" class="qe-c'+(L.color&&L.color.toLowerCase()===c.toLowerCase()?' on':'')+'" style="background:'+c+'" data-c="'+c+'" aria-label="Text colour '+c+'"></button>').join('')+'<input type="color" class="qe-pick" value="'+(/^#[0-9a-f]{6}$/i.test(L.color)?L.color:'#ffffff')+'" aria-label="Pick another colour"></div></div>'+
   '<div class="qe-row qe-go"><button type="button" class="btn sec" id="qeDone">Done</button><button type="button" class="btn pri" id="qeDl">Download</button></div>';
  const ta=sheet.querySelector('.qe-ta');ta.value=L.text;
  ta.oninput=()=>{L.text=ta.value;E.refresh();commitSoon();};
  sheet.querySelectorAll('.qe-chip').forEach(b=>b.onclick=()=>{E.setSel([b.dataset.id]);open(b.dataset.id);});
  sheet.querySelectorAll('.qe-b').forEach(b=>b.onclick=()=>{L.size=Math.max(8,Math.round(L.size*(b.dataset.a==='+'?1.08:1/1.08)));E.refresh();E.commit();});
  sheet.querySelectorAll('.qe-c').forEach(b=>b.onclick=()=>{L.color=b.dataset.c;sheet.querySelectorAll('.qe-c').forEach(x=>x.classList.toggle('on',x===b));E.refresh();E.commit();});
  sheet.querySelector('.qe-pick').oninput=e=>{L.color=e.target.value;E.refresh();commitSoon();};
  sheet.querySelector('.qe-x').onclick=sheet.querySelector('#qeDone').onclick=()=>{clearTimeout(t);E.commit();close();};
  sheet.querySelector('#qeDl').onclick=()=>{clearTimeout(t);E.commit();close();$('#dlBtn').click();};
  lay();setTimeout(()=>{ta.focus({preventScroll:true});ta.select();lay();},60);
}
PW.quickEdit={open,close,isOn:on};
/* tap (not drag) on a text block opens the sheet */
function wire(){
  const ov=$('#ov');if(!ov)return;
  ov.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:Date.now()};});
  ov.addEventListener('pointerup',e=>{
    if(!down||!mobile()||!on()||E.tool!=='move'){down=null;return;}
    const d=Math.hypot(e.clientX-down.x,e.clientY-down.y),dt=Date.now()-down.t;down=null;
    if(d>8||dt>600)return;
    setTimeout(()=>{const L=E.getSel();if(L&&L.type==='text'&&!L.locked&&L.name!=='Brand logo')open(L.id);else if(!L)close();},0);});
  const btn=document.createElement('button');btn.type='button';btn.id='qeBtn';btn.className='btn sec sm qe-tg';
  const paint=()=>{btn.textContent=on()?'\u270E Quick edit: on':'\u270E Quick edit: off';btn.setAttribute('aria-pressed',on());};paint();
  btn.onclick=()=>{PW.setPref('quick',!on());paint();if(!on())close();if(PW.toast)PW.toast(on()?'Tap any text on the poster to change it.':'Quick edit is off.',2200);};
  const ref=$('#expBtn');if(ref&&ref.parentNode)ref.parentNode.insertBefore(btn,ref);
  if(window.visualViewport){visualViewport.addEventListener('resize',lay);visualViewport.addEventListener('scroll',lay);}
  window.addEventListener('resize',()=>{if(!mobile())close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet)close();});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
})();

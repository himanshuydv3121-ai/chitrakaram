/* Chitrakarm: version history and safety net.
   - History dialog: this session's undo steps (click to jump) and saved versions (restore any).
   - Saved versions: kept on this device in the browser, about every 2 minutes of work, before exports, before a restore, or when you press "Save version".
   - Warns before leaving the page only when changes are not safely stored.
   - Logged-in users who already saved a design to My designs get it re-saved quietly every 30 seconds after a change. Loaded after editor.js and project.js. */
(function(){
const PW=window.PW,E=PW&&PW.E;if(!E)return;
const $=s=>document.querySelector(s);
const MAX=20,GAP=120000;
const hhmm=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
const ago=t=>{const s=Math.max(0,Math.round((Date.now()-t)/1000));return s<10?'just now':s<60?s+' s ago':s<3600?Math.round(s/60)+' min ago':new Date(t).toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- storage (same browser database as autosave) ---------- */
const DB='chitrakaram',ST='kv';
const idb=()=>new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('no idb'));const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
const run=(mode,fn)=>idb().then(db=>new Promise((res,rej)=>{const q=fn(db.transaction(ST,mode).objectStore(ST));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);}));
const range=id=>IDBKeyRange.bound('snap:'+id+':','snap:'+id+':\uffff');
async function list(id){const[keys,vals]=await Promise.all([run('readonly',s=>s.getAllKeys(range(id))),run('readonly',s=>s.getAll(range(id)))]);return keys.map((k,i)=>({key:k,v:vals[i]})).sort((a,b)=>b.v.t-a.v.t);}

let lastStr='',lastT=0,idleT=0,busy=false,storeOk=true;
async function snapshot(label){
  if(busy||!E.D)return false;const cur=E.hist()[E.hpos];if(!cur)return false;
  if(cur===lastStr&&label==='Auto')return false;
  busy=true;
  try{
    const d=E.clone(E.D);let thumb='';
    try{const c=await E.renderOut(Math.min(1,240/E.D.w));thumb=c.toDataURL('image/jpeg',.6);}catch(e){}
    const t=Date.now();await run('readwrite',s=>s.put({t:t,label:label,name:d.name||'Untitled',w:d.w,h:d.h,layers:d.layers.length,thumb:thumb,design:d},'snap:'+d.id+':'+t));
    lastStr=cur;lastT=t;storeOk=true;
    const all=await list(d.id);for(const old of all.slice(MAX))await run('readwrite',s=>s.delete(old.key));
    return true;
  }catch(e){storeOk=false;return false;}finally{busy=false;}
}
PW.history={snapshot:snapshot,list:()=>list(E.D.id)};

/* ---------- when to snapshot / save ---------- */
let cloud=new URLSearchParams(location.search).has('d'),cloudT=0;
document.addEventListener('pw-saved',()=>{cloud=true;});
document.addEventListener('pw-change',()=>{
  clearTimeout(idleT);idleT=setTimeout(()=>{if(Date.now()-lastT>=GAP)snapshot('Auto');},6000);
  if(cloud&&PW.auth&&PW.auth.current()){clearTimeout(cloudT);cloudT=setTimeout(async()=>{const ok=await E.saveQuiet();if(ok){const st=$('#svst');if(st)st.textContent='Saved to My designs '+hhmm(Date.now());}},30000);}
  track();
});
const dl=$('#dlBtn');if(dl)dl.addEventListener('click',()=>{snapshot('Before download');},true);

/* ---------- warn only when something could be lost ---------- */
addEventListener('beforeunload',e=>{
  const st=$('#svst'),txt=st?st.textContent:'';
  if(/Unsaved changes|unavailable|Saving/.test(txt)&&E.D&&E.D.layers.length){e.preventDefault();e.returnValue='';}
});

/* ---------- session steps with times ---------- */
const stamp=new Map();
function track(){const h=E.hist();h.forEach(x=>{if(!stamp.has(x))stamp.set(x,Date.now());});for(const k of [...stamp.keys()])if(h.indexOf(k)<0)stamp.delete(k);}
setTimeout(track,0);

/* ---------- dialog ---------- */
let dlg=null;
function ensure(){
  if(dlg)return dlg;dlg=document.createElement('dialog');dlg.className='dlg hs';dlg.setAttribute('aria-label','Version history');
  dlg.innerHTML='<div class="hs-h"><h2>Version history</h2><button type="button" class="hs-x" aria-label="Close">\u2715</button></div>'+
   '<p class="hs-note">Everything here stays on this device. Restoring never deletes anything: your current work is saved as a version first.</p>'+
   '<div class="hs-tabs" role="tablist"><button type="button" role="tab" data-t="ses" class="on">This session</button><button type="button" role="tab" data-t="saved">Saved versions</button></div>'+
   '<div class="hs-body" id="hsBody" tabindex="0"></div><div class="hs-f"><button type="button" class="btn sec" id="hsSave">Save version now</button></div>';
  document.body.appendChild(dlg);
  dlg.querySelector('.hs-x').onclick=()=>dlg.close();
  dlg.querySelectorAll('.hs-tabs button').forEach(b=>b.onclick=()=>{dlg.querySelectorAll('.hs-tabs button').forEach(x=>x.classList.toggle('on',x===b));paint(b.dataset.t);});
  dlg.querySelector('#hsSave').onclick=async()=>{const ok=await snapshot('Saved by you');PW.toast(ok?'Version saved on this device.':'Could not save a version (browser storage unavailable).',2500);paint('saved',true);};
  return dlg;
}
async function paint(tab,switchTab){
  const body=$('#hsBody');if(!body)return;
  if(switchTab)dlg.querySelectorAll('.hs-tabs button').forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
  if(tab==='ses'){
    track();const h=E.hist(),cur=E.hpos;body.innerHTML='';
    if(h.length<2){body.innerHTML='<p class="hs-empty">No changes yet in this session.</p>';return;}
    for(let i=h.length-1;i>=0;i--){
      let n='';try{const d=JSON.parse(h[i].replace(/"src":"§\d+"/g,'"src":""'));n=d.layers.length+' layers';}catch(e){}
      const b=document.createElement('button');b.type='button';b.className='hs-row'+(i===cur?' on':'');
      b.innerHTML='<b>'+(i===0?'Start':'Step '+i)+'</b><span>'+esc(n)+'</span><em>'+(i===cur?'You are here':ago(stamp.get(h[i])||Date.now()))+'</em>';
      b.onclick=()=>{E.go(i);paint('ses');};body.appendChild(b);}
    return;}
  body.innerHTML='<p class="hs-empty">Loading\u2026</p>';
  let items=[];try{items=await list(E.D.id);}catch(e){body.innerHTML='<p class="hs-empty">Saved versions are not available in this browser (private window or blocked storage).</p>';return;}
  if(!items.length){body.innerHTML='<p class="hs-empty">No saved versions yet. They are created while you work, or press \u201cSave version now\u201d.</p>';return;}
  body.innerHTML='';
  items.forEach(it=>{const v=it.v,r=document.createElement('div');r.className='hs-snap';
    r.innerHTML='<img alt="" src="'+esc(v.thumb||'')+'"><div><b>'+esc(v.label)+'</b><span>'+esc(ago(v.t))+' \u00b7 '+v.layers+' layers</span></div><button type="button" class="btn sec sm">Restore</button>';
    r.querySelector('button').onclick=async()=>{await snapshot('Before restore');E.setDoc(E.clone(v.design));lastStr='';dlg.close();PW.toast('Restored the version from '+hhmm(v.t)+'. Use Undo to go back.',3500);};
    body.appendChild(r);});
}
function open(){ensure();dlg.showModal();paint('ses',true);}
PW.history.open=open;
/* button in the top bar + File menu entry */
function wire(){
  const ref=$('#expBtn')||$('#saveBtn');
  if(ref&&ref.parentNode&&!$('#histBtn')){const b=document.createElement('button');b.type='button';b.id='histBtn';b.className='btn sec sm';b.textContent='History';b.title='Version history';b.onclick=open;ref.parentNode.insertBefore(b,ref);}
  if(E.menus&&E.menus[0]&&!E.menus[0][1].some(x=>x[0]==='Version history\u2026')){const f=E.menus[0][1],i=f.findIndex(x=>x[0]==='Save');f.splice(i+1,0,['Version history\u2026',open]);if(E.renderMenus)E.renderMenus();}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
})();

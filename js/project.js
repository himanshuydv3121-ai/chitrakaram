/* Projects and output: export dialog, reopenable project files (.chitra.json), autosave to IndexedDB, save status. */
(function(){
const PW=window.PW,$=PW.$;
const P=new URLSearchParams(location.search);
function boot(){
const E=PW.E;if(!E||!E.D){setTimeout(boot,60);return;}
const st=$('#svst');
const hhmm=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
const say=(m,err)=>{st.textContent=m;st.classList.toggle('err',!!err);};

/* ---------- IndexedDB (autosave) ---------- */
const DB='chitrakaram',ST='kv';
const idb=()=>new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('no idb'));const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
const idbRun=(mode,fn)=>idb().then(db=>new Promise((res,rej)=>{const q=fn(db.transaction(ST,mode).objectStore(ST));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);}));
const idbGet=k=>idbRun('readonly',s=>s.get(k)),idbSet=(k,v)=>idbRun('readwrite',s=>s.put(v,k)),idbDel=k=>idbRun('readwrite',s=>s.delete(k));

let ready=false,timer=null,lastSaved=0;
async function autosave(){
  try{say('Saving…');await idbSet('autosave',{t:Date.now(),design:E.clone(E.D)});lastSaved=Date.now();say('Autosaved '+hhmm(lastSaved));}
  catch(e){say('Autosave unavailable',true);}
}
E.onChange=()=>{if(!ready)return;say('Unsaved changes');clearTimeout(timer);timer=setTimeout(autosave,1500);};
E.onSaved=()=>{say('Saved to My designs '+hhmm(Date.now()));};
addEventListener('pagehide',()=>{if(ready&&timer){clearTimeout(timer);autosave();}});

/* restore prompt */
function startMaybe(){setTimeout(()=>{if(E.needStart&&PW.showStart)PW.showStart();},300);}
(async function(){
  const fresh=!(P.get('d')||P.get('draft')||P.get('t')||P.get('tpl'));
  let rec=null;try{rec=await idbGet('autosave');}catch(e){}
  const ok=rec&&rec.design&&Array.isArray(rec.design.layers)&&rec.design.layers.length&&Date.now()-rec.t<7*864e5;
  if(!(fresh&&ok)){ready=true;say('Not saved yet');startMaybe();return;}
  const dlg=$('#rsDlg');$('#rsMsg').textContent='We found unsaved work from '+new Date(rec.t).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})+': “'+(rec.design.name||'Untitled')+'” with '+rec.design.layers.length+' layers. Restore it?';
  $('#rsYes').onclick=()=>{dlg.close();try{E.setDoc(rec.design);E.needStart=false;}catch(e){PW.toast('Could not restore that work.');}ready=true;say('Restored · autosave on');autosave();};
  $('#rsNo').onclick=async()=>{dlg.close();try{await idbDel('autosave');}catch(e){}ready=true;say('Not saved yet');startMaybe();};
  dlg.addEventListener('cancel',e=>e.preventDefault());dlg.showModal();
})();

/* ---------- project file ---------- */
const FMT='chitrakaram-project';
function saveProject(){
  const d=E.clone(E.D),blob=new Blob([JSON.stringify({format:FMT,version:1,savedAt:new Date().toISOString(),design:d})],{type:'application/json'});
  E.dl(blob,E.fname('chitra.json').replace(/\.chitra\.json$/,'')+'.chitra.json');PW.toast('Project file saved. Open it later from File → Open project file.',4000);
}
const TYPES=['text','rect','circle','image','slot'];
function validate(o){
  const d=o&&o.format===FMT?o.design:(o&&Array.isArray(o.layers)?o:null);
  if(!d||!Array.isArray(d.layers))throw new Error('This is not a Chitrakaram project file.');
  const w=+d.w,h=+d.h;if(!(w>=50&&w<=6000&&h>=50&&h<=6000))throw new Error('The project has an invalid canvas size.');
  d.w=Math.round(w);d.h=Math.round(h);d.layers=d.layers.filter(l=>l&&TYPES.indexOf(l.type)>-1&&isFinite(+l.x)&&isFinite(+l.y));
  d.bg=Object.assign({c1:'#ffffff',c2:'#ffffff',angle:160,pattern:{kind:'none',color:'#000000',alpha:.15,scale:1}},d.bg||{});
  if(!d.bg.pattern)d.bg.pattern={kind:'none',color:'#000000',alpha:.15,scale:1};
  d.layers.forEach(l=>{Object.keys(l).forEach(k=>{if(k[0]==='_')delete l[k];});if(!l.id)l.id=PW.uid();});
  d.guides=Array.isArray(d.guides)?d.guides.filter(g=>g&&(g.o==='h'||g.o==='v')&&isFinite(+g.p)):[];
  d.name=String(d.name||'Untitled').slice(0,100);return d;
}
function openProject(){
  const i=document.createElement('input');i.type='file';i.accept='.json,application/json,.chitra';
  i.onchange=()=>{const f=i.files[0];if(!f)return;if(f.size>150e6)return PW.toast('That file is too large to open.');
    const r=new FileReader();r.onerror=()=>PW.toast('Could not read that file.');
    r.onload=()=>{try{const d=validate(JSON.parse(r.result));if(E.D.layers.length&&!confirm('Open this project? Your current canvas will be replaced (you can undo only inside the new project).'))return;E.setDoc(d);PW.toast('Opened “'+d.name+'”');}catch(e){PW.toast(e.message&&e.message.length<120?e.message:'That file could not be opened.',4500);}};
    r.readAsText(f);};i.click();
}

/* ---------- export dialog ---------- */
const dlg=$('#expDlg'),F={fmt:$('#exFmt2'),scope:$('#exScope'),scale:$('#exScale2'),q:$('#exQ2'),tr:$('#exTr'),info:$('#exInfo'),go:$('#exGo')};
const MAXPX=16e6;let est=null,estT=null,job=0;
const bboxOf=L=>{const b=PW.layerBox(L),r=(L.rot||0)*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));let hw=(Math.abs(b.w)*c+Math.abs(b.h)*s)/2,hh=(Math.abs(b.w)*s+Math.abs(b.h)*c)/2;
  hw+=Math.abs(Math.tan((L.skx||0)*Math.PI/180))*hh;hh+=Math.abs(Math.tan((L.sky||0)*Math.PI/180))*hw;
  const f=L.fx||{};let pad=4+((L.stroke&&L.stroke.on)?L.stroke.width:0);if(f.dshadow&&f.dshadow.on)pad+=f.dshadow.blur*1.5+Math.max(Math.abs(f.dshadow.x||0),Math.abs(f.dshadow.y||0));if(f.blur)pad+=f.blur*3;if(f.glow)pad+=Math.min(b.w,b.h)*.08+30;if(L.shadow&&L.shadow.on)pad+=L.shadow.blur*1.5+Math.max(Math.abs(L.shadow.x||0),Math.abs(L.shadow.y||0));
  return{w:Math.ceil((hw+pad)*2),h:Math.ceil((hh+pad)*2)};};
function target(){
  const o={fmt:F.fmt.value,scope:F.scope.value,scale:+F.scale.value,q:+F.q.value/100,tr:F.tr.checked};
  if(o.fmt==='yt'){o.scale=1;o.scope='all';}
  if(o.fmt==='jpg'||o.fmt==='pdf'||o.fmt==='yt')o.tr=false;
  let d,L=null;
  if(o.scope==='sel'){L=E.getSel();if(!L)return null;const b=bboxOf(L);d={v:1,id:'x',name:L.name||'layer',w:Math.max(8,Math.min(6000,b.w)),h:Math.max(8,Math.min(6000,b.h)),bg:{c1:'#fff',c2:'#fff',angle:0,none:true,pattern:{kind:'none'}},layers:[Object.assign(E.clone(L),{x:Math.max(8,Math.min(6000,b.w))/2,y:Math.max(8,Math.min(6000,b.h))/2,hidden:false})]};o.tr=o.fmt==='png'||o.fmt==='webp'?true:false;}
  else{d=E.clone(E.D);delete d.guides;if(o.tr)d.bg.none=true;}
  o.d=d;o.s=Math.min(o.scale,Math.sqrt(MAXPX/(d.w*d.h)));o.clipped=o.s<o.scale-.001;o.W=Math.round(d.w*o.s);o.H=Math.round(d.h*o.s);return o;
}
async function render(o){
  await PW.ensureFonts(o.d);const c=document.createElement('canvas');c.width=o.W;c.height=o.H;PW.renderDesign(c,o.d,{exp:true});
  if(o.fmt==='jpg'||o.fmt==='pdf'||o.fmt==='yt'||(!o.tr&&o.d.bg.none)){const f=document.createElement('canvas');f.width=c.width;f.height=c.height;const x=f.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,f.width,f.height);x.drawImage(c,0,0);c.width=0;return f;}
  return c;
}
async function encode(c,o){
  const type=o.fmt==='png'?'image/png':o.fmt==='webp'?'image/webp':'image/jpeg';
  if(o.fmt==='pdf'||o.fmt==='jpg'||o.fmt==='yt'){let q=o.q,b=await E.blobOf(c,'image/jpeg',q);if(o.fmt==='yt')while(b.size>1.95e6&&q>.4){q-=.07;b=await E.blobOf(c,'image/jpeg',q);}return{blob:b,ext:'jpg',q};}
  const b=await E.blobOf(c,type,o.fmt==='webp'?o.q:undefined);return{blob:b,ext:b&&b.type==='image/webp'?'webp':'png'};
}
const mb=n=>n>=1e6?(n/1e6).toFixed(2)+' MB':Math.max(1,Math.round(n/1e3))+' KB';
function sync(){
  const yt=E.D.w===1280&&E.D.h===720;$('#exYt').hidden=!yt;if(!yt&&F.fmt.value==='yt')F.fmt.value='png';
  const f=F.fmt.value;$('#exQrow').style.display=f==='png'?'none':'';$('#exTrow').style.display=(f==='png'||f==='webp')&&F.scope.value==='all'?'':'none';
  F.scale.disabled=f==='yt';F.scope.disabled=f==='yt';$('#exQo').textContent=F.q.value;
  F.scope.querySelector('[value=sel]').disabled=!E.getSel();if(!E.getSel()&&F.scope.value==='sel')F.scope.value='all';
  const o=target();if(!o){F.info.textContent='Select a layer first.';return;}
  F.info.innerHTML=o.W+' × '+o.H+' px'+(o.clipped?' <span style="color:var(--danger,#ff6b81)">(reduced to stay under 16 megapixels)</span>':'')+' · <span id="exEst">estimating size…</span>'+(f==='pdf'?'<br>PDF has one page (multi-page designs arrive in a later phase).':'');
  clearTimeout(estT);const my=++job;estT=setTimeout(async()=>{try{const c=await render(o),r=await encode(c,o);c.width=0;if(my!==job)return;const e=$('#exEst');if(e)e.textContent='about '+mb(r.blob.size);}catch(err){const e=$('#exEst');if(e)e.textContent='size unavailable';}},450);
}
function openExport(){
  if(E.needLogin&&false)return;
  const q=+(PW.prefs().quality||2);F.scale.value=String(Math.min(4,Math.max(1,q)));F.tr.checked=!!E.D.bg.none;sync();dlg.showModal();
}
[F.fmt,F.scope,F.scale,F.q,F.tr].forEach(el=>el.addEventListener('input',sync));
$('#exCancel').onclick=()=>{job++;dlg.close();};
dlg.addEventListener('close',()=>{job++;});
F.go.onclick=async()=>{
  if(E.needLogin('download'))return;const o=target();if(!o)return PW.toast('Select a layer first.');
  F.go.disabled=true;F.go.textContent='Preparing…';
  try{
    const c=await render(o);let name=E.fname('x').replace(/\.x$/,'');if(o.scope==='sel')name=(o.d.name||'layer').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')||'layer';
    if(o.fmt==='pdf'){await E.loadJsPdf();const{jsPDF}=window.jspdf,pdf=new jsPDF({orientation:o.d.w>o.d.h?'l':'p',unit:'px',format:[o.d.w,o.d.h],compress:true});pdf.addImage(c.toDataURL('image/jpeg',o.q),'JPEG',0,0,o.d.w,o.d.h);pdf.save(name+'.pdf');}
    else{const r=await encode(c,o);if(!r.blob)throw new Error('The browser could not create that file.');E.dl(r.blob,name+'.'+r.ext);if(o.fmt==='yt')PW.toast('YouTube-ready JPG: '+(r.blob.size/1e6).toFixed(2)+' MB (limit 2 MB)',4000);}
    c.width=0;dlg.close();PW.toast('Downloaded ✓');
  }catch(e){PW.toast('Export failed: '+(e&&e.message||'please try a smaller size'),4500);}
  F.go.disabled=false;F.go.textContent='Download';
};
$('#expBtn').onclick=openExport;
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='e'){e.preventDefault();openExport();}});
E.openExport=openExport;E.saveProject=saveProject;E.openProject=openProject;

/* ---------- File menu ---------- */
const file=E.menus.find(m=>m[0]==='File')[1],si=file.findIndex(x=>x[0]==='Save');
file.splice(si,0,['Open project file…',openProject],['Save project file',saveProject],'-');
const ei=file.findIndex(x=>x[0]==='Export PNG');file.splice(ei,0,['Export…',openExport,'Ctrl ⇧ E']);
E.renderMenus();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

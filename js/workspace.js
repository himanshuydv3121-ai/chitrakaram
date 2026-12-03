/* Workspace extras: asset libraries (shapes, stickers, frames), drag and drop, context menu,
   clipboard, align/distribute, canvas size, trim, rename, ruler guides, Select + Filters menus. */
(function(){
const PW=window.PW,$=PW.$,$$=PW.$$;
function boot(){
const E=PW.E;if(!E||!E.D){setTimeout(boot,60);return;}
const D=()=>E.D;
const ic=d=>`<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/* ---------- vector shape library (100×100 paths) ---------- */
const star=(n,ro,ri)=>{let d='';for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=i%2?ri:ro;d+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1);}return d+'Z';};
const SHAPES=[
 ['star','Star','star favourite rating',star(5,46,19)],['star6','6-point star','star david',star(6,46,26)],['burst','Burst','sale badge sticker starburst',star(12,48,38)],['burst2','Spike burst','explosion pop comic',star(16,49,32)],
 ['heart','Heart','love valentine','M50 90C10 60 2 38 12 22C22 8 42 8 50 26C58 8 78 8 88 22C98 38 90 60 50 90Z'],
 ['triangle','Triangle','triangle warning','M50 6L96 92L4 92Z'],['diamond','Diamond','diamond rhombus','M50 4L96 50L50 96L4 50Z'],
 ['pentagon','Pentagon','pentagon','M50 4L96 38L78 94L22 94L4 38Z'],['hexagon','Hexagon','hexagon honeycomb','M25 6L75 6L98 50L75 94L25 94L2 50Z'],['octagon','Octagon','octagon stop','M30 4L70 4L96 30L96 70L70 96L30 96L4 70L4 30Z'],
 ['squircle','Rounded square','square rounded card app','M24 4H76Q96 4 96 24V76Q96 96 76 96H24Q4 96 4 76V24Q4 4 24 4Z'],
 ['para','Parallelogram','slant parallelogram','M24 20H96L76 80H4Z',1],['trap','Trapezoid','trapezoid','M20 20H80L98 80H2Z',1],
 ['arrowR','Arrow right','arrow right next','M4 36L56 36L56 12L96 50L56 88L56 64L4 64Z'],['arrowL','Arrow left','arrow left back','M96 36L44 36L44 12L4 50L44 88L44 64L96 64Z'],['arrowU','Arrow up','arrow up','M36 96L36 44L12 44L50 4L88 44L64 44L64 96Z'],['arrowD','Arrow down','arrow down','M36 4L36 56L12 56L50 96L88 56L64 56L64 4Z'],
 ['chevron','Chevron','chevron arrow next','M4 14L50 14L96 50L50 86L4 86L50 50Z'],
 ['plus','Plus','plus cross add medical','M36 4H64V36H96V64H64V96H36V64H4V36H36Z'],['check','Tick','check tick done right','M6 54L20 40L40 60L80 14L94 28L40 88Z'],['cross','Cross','close cross x','M20 6L50 36L80 6L94 20L64 50L94 80L80 94L50 64L20 94L6 80L36 50L6 20Z'],
 ['bubble','Speech bubble','speech bubble chat talk quote','M10 8H90Q96 8 96 14V62Q96 68 90 68H44L22 92L26 68H10Q4 68 4 62V14Q4 8 10 8Z'],
 ['ribbon','Banner ribbon','ribbon banner label','M2 24H98L86 50L98 76H2L14 50Z',.5],['shield','Shield badge','shield badge crest','M50 4L90 18V50C90 74 72 90 50 98C28 90 10 74 10 50V18Z'],
 ['moon','Crescent moon','moon crescent eid night','M62 6C30 8 10 30 10 54C10 80 32 96 58 94C72 93 84 86 90 76C60 80 36 62 36 42C36 28 46 14 62 6Z'],
 ['cloud','Cloud','cloud weather','M26 78C8 78 4 54 22 48C20 30 42 20 54 34C62 22 86 28 84 48C100 50 98 78 78 78Z',.7],
 ['bolt','Lightning','lightning bolt power energy','M58 4L20 56H46L38 96L80 40H54Z'],['drop','Drop','drop water blood','M50 4C50 4 14 46 14 64C14 84 30 96 50 96C70 96 86 84 86 64C86 46 50 4 50 4Z'],
 ['half','Half circle','half circle semicircle','M4 70A46 46 0 0 1 96 70Z',.5],['leaf','Leaf','leaf nature green','M10 90C10 40 40 10 92 8C92 60 62 90 10 90Z'],
 ['flower','Flower','flower petals lotus',(()=>{let d='';for(let i=0;i<6;i++){const a=i*Math.PI/3,x=50+26*Math.cos(a),y=50+26*Math.sin(a);d+=`M${(x+20).toFixed(1)} ${y.toFixed(1)}A20 20 0 1 0 ${(x-20).toFixed(1)} ${y.toFixed(1)}A20 20 0 1 0 ${(x+20).toFixed(1)} ${y.toFixed(1)}Z`;}return d;})()],
 ['ring','Ring','ring donut circle outline','M50 4A46 46 0 1 0 50 96A46 46 0 1 0 50 4ZM50 26A24 24 0 1 1 50 74A24 24 0 1 1 50 26Z']
];
const STICKERS=[['🎉','party celebrate'],['🎊','confetti party'],['🥳','party face'],['🎂','cake birthday'],['🎁','gift present'],['🪔','diya diwali lamp'],['🎆','fireworks diwali'],['🎇','sparkler fireworks'],['🌸','flower blossom'],['🌼','flower daisy'],['🌺','hibiscus flower'],['🪷','lotus'],['❤️','love heart'],['💖','love heart sparkle'],['⭐','star'],['🌟','glowing star'],['✨','sparkle'],['💫','dizzy star'],['🔥','fire hot'],['🏏','cricket bat'],['⚽','football soccer'],['🏀','basketball'],['🥁','drum dhol'],['🎤','mic singing'],['🎶','music notes'],['🎵','music note'],['🕉️','om hindu'],['☪️','islam eid'],['✝️','christian cross'],['🕌','mosque eid'],['🛕','temple mandir'],['⛪','church'],['🙏','namaste pray thanks'],['🙌','celebrate hands'],['👏','clap'],['🇮🇳','india flag'],['🚩','saffron flag'],['🌙','moon night'],['☀️','sun summer'],['🌈','rainbow'],['🎈','balloon'],['🏆','trophy winner'],['🏅','medal'],['💐','bouquet flowers'],['🍰','cake slice'],['🍕','pizza food'],['🍔','burger food'],['☕','tea coffee chai'],['🍪','cookie'],['📣','announce megaphone'],['📢','loudspeaker sale'],['💰','money cash'],['🏷️','tag price sale'],['🛍️','shopping bags'],['🎓','graduation'],['🧘','yoga meditation'],['🪁','kite makar sankranti'],['🌾','harvest wheat'],['🐘','elephant'],['🦚','peacock'],['💍','ring wedding'],['👶','baby'],['🏠','home house'],['🌳','tree'],['💧','water drop'],['🩸','blood donate'],['📸','camera photo'],['📅','calendar date'],['📍','location pin'],['📞','phone call'],['✉️','mail email'],['🌐','web website'],['🚀','rocket launch'],['💡','idea bulb'],['🎯','target goal'],['⚡','lightning power'],['💯','hundred perfect'],['👍','thumbs up like'],['😊','smile happy']];

/* shapes grid */
const shG=$('#shGrid');
shG.innerHTML=SHAPES.map(s=>`<button type="button" draggable="true" data-k="${s[1]} ${s[2]}" data-id="${s[0]}" title="${s[1]}" aria-label="Add ${s[1]}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${s[3]}" fill="currentColor" fill-rule="evenodd"/></svg></button>`).join('');
/* stickers grid */
const emo=$('#emo');
emo.innerHTML=STICKERS.map(s=>`<button type="button" draggable="true" data-k="${s[1]}" data-id="${s[0]}" title="${s[1]}" aria-label="Add sticker ${s[1]}">${s[0]}</button>`).join('');
/* search */
$$('.asq').forEach(q=>q.addEventListener('input',()=>{const t=q.value.toLowerCase().trim(),box=document.getElementById(q.dataset.for);$$('[data-k]',box).forEach(b=>{b.style.display=!t||b.dataset.k.toLowerCase().includes(t)?'':'none';});}));
/* border frames */
const BFR=[['Thin border',{w:.92,h:.94,stroke:6,radius:0}],['Thick border',{w:.92,h:.94,stroke:26,radius:0}],['Rounded border',{w:.9,h:.92,stroke:10,radius:60}],['Gold frame',{w:.92,h:.94,stroke:12,radius:0,color:'#FFC107'}],['Double border',{w:.92,h:.94,stroke:4,radius:0,dbl:true}]];
$('#bframes').innerHTML=BFR.map((f,i)=>`<button class="btn sec sm" data-bf="${i}">${f[0]}</button>`).join('');
$$('#bframes button').forEach(b=>b.onclick=()=>addBorder(BFR[+b.dataset.bf][1]));
function addBorder(f,pos){
  const d=D(),mk=(k,s)=>{const L=PW.newShape('rect',{x:pos?pos.x:d.w/2,y:pos?pos.y:d.h/2,w:d.w*f.w*k,h:d.h*f.h*k,radius:(f.radius||0)*k,fill:'none',stroke:{on:true,color:f.color||'#ffffff',width:s},name:'Border'});return L;};
  const a=mk(1,f.stroke);
  if(f.dbl){const b=mk(.95,f.stroke);const g=PW.uid();a.gid=g;b.gid=g;d.layers.push(b);}
  E.addLayer(a,false);
}

/* ---------- adding assets (click + drag) ---------- */
function addShape(id,pos){
  const s=SHAPES.find(x=>x[0]===id);if(!s)return;const d=D(),base=Math.min(d.w,d.h)*.32,asp=s[4]||1;
  const L=PW.newShape('rect',{x:pos?pos.x:d.w/2,y:pos?pos.y:d.h/2,w:base,h:base*asp,fill:'#FFC107',path:s[3],name:s[1]});
  E.addLayer(L,false);
}
function addSticker(ch,pos){const d=D(),t=E.addText({text:ch,size:Math.round(d.w*.14),w:d.w*.4,font:'Poppins',shadow:{on:false,color:'#000',blur:10,x:0,y:4}});if(pos){t.x=pos.x;t.y=pos.y;E.draw();E.commit();}}
shG.addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b)addShape(b.dataset.id);});
emo.addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b)addSticker(b.dataset.id);});
[[shG,'shape'],[emo,'sticker']].forEach(([el,k])=>el.addEventListener('dragstart',e=>{const b=e.target.closest('button[data-id]');if(!b)return;e.dataTransfer.setData('text/plain','ck:'+k+':'+b.dataset.id);e.dataTransfer.effectAllowed='copy';}));
function fileToImage(f,max,cb){if(!/^image\//.test(f.type))return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL(f.type==='image/png'?'image/png':'image/jpeg',.9),c.width,c.height);};im.src=r.result;};r.readAsDataURL(f);}
E.fileToImage=fileToImage;
function placeSel(pos){const L=E.getSel();if(L&&pos){L.x=pos.x;L.y=pos.y;E.draw();E.commit();E.buildProps(true);}}
const wrap=$('.cvwrap'),stageEl=$('#stage');
[wrap,stageEl].forEach(el=>{el.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';});
 el.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();const pos=E.toDesign(e),t=e.dataTransfer.getData('text/plain')||'';
  if(t.indexOf('ck:')===0){const[,k,id]=t.split(':');
    if(k==='shape')addShape(id,pos);else if(k==='sticker')addSticker(id,pos);
    else if(k==='stock'&&E.stockAdd){Promise.resolve(E.stockAdd(id)).then(()=>placeSel(pos));}
    else if(k==='upload'){const u=E.uploads&&E.uploads[+id];if(u){E.addImage(u.src,u.w,u.h,false);placeSel(pos);}}
    return;}
  [...(e.dataTransfer.files||[])].forEach(f=>fileToImage(f,1600,(s,w,h)=>{E.addImage(s,w,h,false);placeSel(pos);}));});});

/* ---------- selection helpers ---------- */
const sels=()=>D().layers.filter(l=>E.selIds.has(l.id));
const ids=a=>a.map(l=>l.id);
function selectAll(){E.setSel(ids(D().layers.filter(l=>!l.hidden&&!l.locked)));}
function deselect(){E.sel=null;E.setSel([]);}
function invertSel(){E.setSel(ids(D().layers.filter(l=>!l.hidden&&!l.locked&&!E.selIds.has(l.id))));}
function selType(t){E.setSel(ids(D().layers.filter(l=>!l.hidden&&!l.locked&&(t==='shape'?(l.type==='rect'||l.type==='circle'):t==='image'?(l.type==='image'||l.type==='slot'):l.type===t))));}
const need=()=>{if(!E.selIds.size){PW.toast('Select a layer first');return false;}return true;};

/* ---------- z-order, lock, hide, rename ---------- */
function reorder(mode){if(!need())return;const d=D(),s=sels(),rest=d.layers.filter(l=>!E.selIds.has(l.id));
  if(mode==='front')d.layers=rest.concat(s);else if(mode==='back')d.layers=s.concat(rest);
  else{const a=d.layers.slice();if(mode==='fwd'){for(let i=a.length-2;i>=0;i--)if(E.selIds.has(a[i].id)&&!E.selIds.has(a[i+1].id)){const t=a[i];a[i]=a[i+1];a[i+1]=t;}}
    else{for(let i=1;i<a.length;i++)if(E.selIds.has(a[i].id)&&!E.selIds.has(a[i-1].id)){const t=a[i];a[i]=a[i-1];a[i-1]=t;}}d.layers=a;}
  E.commit();E.draw();E.renderLayers();}
function toggle(k){if(!need())return;const s=sels(),on=!s.every(l=>l[k]);s.forEach(l=>{if(on)l[k]=true;else delete l[k];});E.commit();E.draw();E.renderLayers();}
function rename(id){const r=$('#lyrs .lyr[data-id="'+id+'"]');if(!r)return;const L=D().layers.find(l=>l.id===id),lt=r.querySelector('.lt');if(!L||!lt)return;
  const i=document.createElement('input');i.type='text';i.value=L.name||lt.textContent.replace(/^⛓ /,'');i.maxLength=60;i.setAttribute('aria-label','Layer name');lt.textContent='';lt.appendChild(i);i.focus();i.select();
  let done=false;const fin=ok=>{if(done)return;done=true;if(ok){const v=i.value.trim();if(v)L.name=v;else delete L.name;E.commit();}E.renderLayers();};
  i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')fin(true);else if(e.key==='Escape')fin(false);};i.onblur=()=>fin(true);i.onclick=e=>e.stopPropagation();}
document.addEventListener('dblclick',e=>{const lt=e.target.closest('#lyrs .lyr .lt');if(!lt||e.target.tagName==='INPUT')return;rename(lt.closest('.lyr').dataset.id);});

/* ---------- clipboard ---------- */
let clip=[],pasteN=0;
function copy(quiet){if(!need())return false;const m=new Set();sels().forEach(l=>{(l.gid?D().layers.filter(x=>x.gid===l.gid):[l]).forEach(x=>m.add(x));});
  clip=D().layers.filter(l=>m.has(l)).map(l=>E.clone(l));pasteN=0;
  try{navigator.clipboard.writeText('chitrakaram:layers:'+Date.now()).catch(()=>{});}catch(e){}
  if(!quiet)PW.toast(clip.length+' layer'+(clip.length>1?'s':'')+' copied');return true;}
function cut(){if(copy(true))E.delSel();}
function pasteLayers(){if(!clip.length){PW.toast('Nothing copied yet');return;}pasteN++;const gmap={},d=D(),made=[];
  clip.forEach(c=>{const n=JSON.parse(JSON.stringify(c));n.id=PW.uid();n.x+=24*pasteN;n.y+=24*pasteN;if(n.gid){gmap[n.gid]=gmap[n.gid]||PW.uid();n.gid=gmap[n.gid];}d.layers.push(n);made.push(n.id);});
  E.commit();E.refresh();E.setSel(made);}
async function pasteMenu(){
  if(clip.length)return pasteLayers();
  try{const items=await navigator.clipboard.read();for(const it of items){const t=it.types.find(x=>x.indexOf('image/')===0);if(t){const b=await it.getType(t);fileToImage(new File([b],'paste.png',{type:b.type}),1600,(s,w,h)=>E.addImage(s,w,h,false));return;}}}catch(e){}
  PW.toast('Nothing to paste. Copy a layer first, or press Ctrl+V after copying a picture.');}
document.addEventListener('paste',e=>{
  const t=(e.target.tagName||'').toLowerCase();if(t==='input'||t==='textarea'||e.target.isContentEditable)return;
  const cd=e.clipboardData;if(!cd)return;
  const f=[...(cd.files||[])].find(x=>/^image\//.test(x.type));
  if(f){e.preventDefault();fileToImage(f,1600,(s,w,h)=>E.addImage(s,w,h,false));return;}
  const tx=cd.getData('text/plain')||'';
  if(tx.indexOf('chitrakaram:layers:')===0||(!tx&&clip.length)){e.preventDefault();pasteLayers();return;}
  if(tx.trim()){e.preventDefault();E.addText({text:tx.trim().slice(0,400),size:Math.round(D().w*.06)});}
});
document.addEventListener('keydown',e=>{
  const t=(e.target.tagName||'').toLowerCase();if(t==='input'||t==='textarea'||t==='select'||e.target.isContentEditable)return;
  const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();if(!m)return;
  if(k==='c'){e.preventDefault();copy();}else if(k==='x'){e.preventDefault();cut();}else if(k==='a'){e.preventDefault();selectAll();}
  else if(k===']'){e.preventDefault();reorder(e.shiftKey?'front':'fwd');}else if(k==='['){e.preventDefault();reorder(e.shiftKey?'back':'bwd');}
});

/* ---------- align + distribute + multi-select panel ---------- */
const AL=[['l','Align left',ic('<path d="M2.5 2v12M5.5 4h8v3h-8zM5.5 9h5v3h-5z"/>')],['ch','Centre horizontally',ic('<path d="M8 2v12M3 4h10v3H3zM5 9h6v3H5z"/>')],['r','Align right',ic('<path d="M13.5 2v12M2.5 4h8v3h-8zM5.5 9h5v3h-5z"/>')],['t','Align top',ic('<path d="M2 2.5h12M4 5.5v8h3v-8zM9 5.5v5h3v-5z"/>')],['cv','Centre vertically',ic('<path d="M2 8h12M4 3v10h3V3zM9 5v6h3V5z"/>')],['b','Align bottom',ic('<path d="M2 13.5h12M4 2.5v8h3v-8zM9 5.5v5h3v-5z"/>')],['dh','Distribute horizontally',ic('<path d="M2.5 2v12M13.5 2v12M6 4.5h4v7H6z"/>')],['dv','Distribute vertically',ic('<path d="M2 2.5h12M2 13.5h12M4.5 6h7v4h-7z"/>')]];
E.alignHtml=()=>{const n=E.selIds.size;if(!n)return'';
  let h='';if(n>1)h+=`<p class="hint" style="margin:0 0 6px"><b>${n} layers selected.</b> Align and distribute use the group's edges. Opacity below changes all of them.</p>`;
  h+=`<div class="alignrow" role="group" aria-label="Align and distribute">`+AL.map(a=>`<button type="button" data-al="${a[0]}" title="${a[1]}${n===1&&a[0][0]!=='d'?' to canvas':''}" aria-label="${a[1]}"${a[0][0]==='d'&&n<3?' disabled':''}>${a[2]}</button>`).join('')+`</div>`;
  if(n>1)h+=`<div class="row"><label>Opacity (all)</label><div><input type="range" data-multi="opacity" min="0" max="1" step=".05" value="${(E.getSel()||{}).opacity==null?1:E.getSel().opacity}"></div></div>`;
  return h;};
function bbox(L){const b=PW.layerBox(L),r=(L.rot||0)*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r)),hw=(Math.abs(b.w)*c+Math.abs(b.h)*s)/2,hh=(Math.abs(b.w)*s+Math.abs(b.h)*c)/2;return{l:L.x-hw,r:L.x+hw,t:L.y-hh,b:L.y+hh};}
function align(mode){
  const ls=sels().filter(l=>!l.locked);if(!ls.length)return;const d=D();
  const bb=ls.map(L=>({L,o:bbox(L)}));
  const ref=ls.length>1?{l:Math.min(...bb.map(x=>x.o.l)),r:Math.max(...bb.map(x=>x.o.r)),t:Math.min(...bb.map(x=>x.o.t)),b:Math.max(...bb.map(x=>x.o.b))}:{l:0,r:d.w,t:0,b:d.h};
  if(mode==='dh'||mode==='dv'){if(ls.length<3)return;const h=mode==='dh',k0=h?'l':'t',k1=h?'r':'b',srt=bb.slice().sort((a,b)=>a.o[k0]-b.o[k0]),span=ref[k1]-ref[k0],tot=srt.reduce((s,x)=>s+(x.o[k1]-x.o[k0]),0),gap=(span-tot)/(srt.length-1);let pos=ref[k0];
    srt.forEach(x=>{const dd=pos-x.o[k0];if(h)x.L.x+=dd;else x.L.y+=dd;pos+=(x.o[k1]-x.o[k0])+gap;});}
  else bb.forEach(x=>{const o=x.o;
    if(mode==='l')x.L.x+=ref.l-o.l;else if(mode==='r')x.L.x+=ref.r-o.r;else if(mode==='ch')x.L.x+=(ref.l+ref.r)/2-(o.l+o.r)/2;
    else if(mode==='t')x.L.y+=ref.t-o.t;else if(mode==='b')x.L.y+=ref.b-o.b;else if(mode==='cv')x.L.y+=(ref.t+ref.b)/2-(o.t+o.b)/2;});
  E.commit();E.draw();E.buildProps(true);}
const props=$('#props');
props.addEventListener('click',e=>{const b=e.target.closest('[data-al]');if(b&&!b.disabled)align(b.dataset.al);});
props.addEventListener('input',e=>{const m=e.target.dataset&&e.target.dataset.multi;if(!m)return;const v=parseFloat(e.target.value);sels().forEach(l=>{l[m]=v;});E.draw();});
props.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.multi)E.commit();});

/* ---------- context menu ---------- */
const cm=$('#ctxm');
function openCtx(x,y){
  const n=E.selIds.size,has=n>0,L=E.getSel(),grouped=sels().some(l=>l.gid);
  const it=[['Cut',cut,'Ctrl X',has],['Copy',()=>copy(),'Ctrl C',has],['Paste',pasteMenu,'Ctrl V',true],'-',
   ['Duplicate',E.dupSel,'Ctrl D',has],['Delete',E.delSel,'Del',has],'-',
   ['Bring to front',()=>reorder('front'),'Ctrl ⇧ ]',has],['Bring forward',()=>reorder('fwd'),'Ctrl ]',has],['Send backward',()=>reorder('bwd'),'Ctrl [',has],['Send to back',()=>reorder('back'),'Ctrl ⇧ [',has],'-',
   [grouped?'Ungroup':'Group',()=>{if(grouped)$('[data-do=ungroup]').click();else $('[data-do=group]').click();},'Ctrl G',has&&(grouped||n>1)],
   [L&&L.locked?'Unlock':'Lock',()=>toggle('locked'),'',has],[L&&L.hidden?'Show':'Hide',()=>toggle('hidden'),'',has],['Rename…',()=>L&&rename(L.id),'Dbl-click',n===1],'-',
   ['Select all',selectAll,'Ctrl A',true]];
  cm.innerHTML='';
  it.forEach(x=>{if(x==='-'){cm.appendChild(document.createElement('hr'));return;}const b=document.createElement('button');b.type='button';b.disabled=x[3]===false;b.setAttribute('role','menuitem');b.innerHTML='<span></span><kbd></kbd>';b.firstChild.textContent=x[0];b.lastChild.textContent=x[2]||'';b.onclick=()=>{closeCtx();x[1]();};cm.appendChild(b);});
  cm.classList.add('open');const w=cm.offsetWidth,h=cm.offsetHeight;cm.style.left=Math.max(4,Math.min(x,innerWidth-w-4))+'px';cm.style.top=Math.max(4,Math.min(y,innerHeight-h-4))+'px';
}
function closeCtx(){cm.classList.remove('open');}
$('#ov').addEventListener('contextmenu',e=>{e.preventDefault();const p=E.toDesign(e),h=PW.hitLayer(D(),p.x,p.y,4/E.cssScale);
  if(h){if(!E.selIds.has(h.id))E.select(h.id);}else E.select(null);openCtx(e.clientX,e.clientY);});
document.addEventListener('contextmenu',e=>{const r=e.target.closest&&e.target.closest('#lyrs .lyr');if(!r)return;e.preventDefault();if(!E.selIds.has(r.dataset.id))E.select(r.dataset.id);openCtx(e.clientX,e.clientY);});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#ctxm'))closeCtx();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCtx();});
addEventListener('resize',closeCtx);addEventListener('blur',closeCtx);

/* ---------- canvas size (with anchor) and trim ---------- */
const csDlg=$('#csDlg');let anchor=[.5,.5];
$('#csAnch').innerHTML=[0,1,2].map(r=>[0,1,2].map(c=>`<button type="button" data-a="${c/2},${r/2}" aria-label="Anchor ${['top','middle','bottom'][r]} ${['left','centre','right'][c]}"></button>`).join('')).join('');
function markAnchor(){$$('#csAnch button').forEach(b=>b.classList.toggle('on',b.dataset.a===anchor[0]+','+anchor[1]));}
$('#csAnch').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;anchor=b.dataset.a.split(',').map(Number);markAnchor();});
$('#csMode').onchange=()=>{$('#csAnchRow').style.display=$('#csMode').value==='canvas'?'':'none';};
function openCs(){const d=D();$('#csW').value=d.w;$('#csH').value=d.h;anchor=[.5,.5];markAnchor();$('#csMode').value='canvas';$('#csMode').onchange();csDlg.showModal();}
$('#csCancel').onclick=()=>csDlg.close();
$('#csGo').onclick=()=>{const w=Math.round(+$('#csW').value),h=Math.round(+$('#csH').value);
  if(!(w>=50&&w<=6000&&h>=50&&h<=6000)){PW.toast('Width and height must be between 50 and 6000 px.');return;}
  const d=D();csDlg.close();
  if($('#csMode').value==='scale'){E.resizeTo(w,h);E.setSizeSel();return;}
  const dx=(w-d.w)*anchor[0],dy=(h-d.h)*anchor[1];d.layers.forEach(l=>{l.x+=dx;l.y+=dy;});(d.guides||[]).forEach(g=>{g.p+=g.o==='v'?dx:dy;});
  d.w=w;d.h=h;E.setSizeSel();E.commit();E.fit();E.refresh();};
async function trim(){
  const d=D();if(!d.layers.length)return PW.toast('Nothing to trim. The canvas is empty.');
  await PW.ensureFonts(d);const t=E.clone(d);t.bg.none=true;delete t.guides;const k=Math.min(1,2400/Math.max(d.w,d.h)),c=document.createElement('canvas');c.width=Math.round(d.w*k);c.height=Math.round(d.h*k);
  PW.renderDesign(c,t,{exp:true});const px=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(px[(y*c.width+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0)return PW.toast('Nothing to trim. All layers are empty or hidden.');
  const ox=Math.floor(x0/k),oy=Math.floor(y0/k),nw=Math.min(d.w-ox,Math.ceil((x1+1)/k)-ox),nh=Math.min(d.h-oy,Math.ceil((y1+1)/k)-oy);
  if(nw<10||nh<10)return PW.toast('The result would be too small to trim.');
  if(nw>=d.w-1&&nh>=d.h-1)return PW.toast('Nothing to trim. Content already fills the canvas.');
  d.layers.forEach(l=>{l.x-=ox;l.y-=oy;});(d.guides||[]).forEach(g=>{g.p-=g.o==='v'?ox:oy;});d.w=nw;d.h=nh;E.setSizeSel();E.commit();E.fit();E.refresh();PW.toast('Trimmed to '+nw+' × '+nh+' px');}

/* ---------- ruler guides (drag from a ruler onto the canvas) ---------- */
function guideDrag(ruler,o){ruler.style.cursor=o==='h'?'row-resize':'col-resize';
  ruler.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();const d=D();d.guides=d.guides||[];const r=$('#ov').getBoundingClientRect(),g={o,p:0};d.guides.push(g);
    const mv=ev=>{g.p=Math.round(o==='h'?(ev.clientY-r.top)/E.cssScale:(ev.clientX-r.left)/E.cssScale);E.overlay();};
    const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);const lim=o==='h'?d.h:d.w;if(!(g.p>=0&&g.p<=lim)){d.guides=d.guides.filter(x=>x!==g);}else E.commit();E.overlay();};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);mv(e);});}
guideDrag($('#rulerH'),'h');guideDrag($('#rulerV'),'v');
function clearGuides(){const d=D();if(!d.guides||!d.guides.length)return PW.toast('No guides to clear');d.guides=[];E.commit();E.overlay();}

/* ---------- menus ---------- */
const M=n=>E.menus.find(m=>m[0]===n);
M('Edit')[1]=[['Undo',E.undo,'Ctrl Z'],['Redo',E.redo,'Ctrl Y'],'-',['Cut',cut,'Ctrl X'],['Copy',()=>copy(),'Ctrl C'],['Paste',pasteMenu,'Ctrl V'],['Duplicate layer',E.dupSel,'Ctrl D'],['Delete layer',E.delSel,'Del'],'-',['Select all',selectAll,'Ctrl A'],['Deselect',deselect,'Esc']];
const im=M('Image')[1],ri=im.findIndex(x=>x[0]==='Resize canvas…');im.splice(ri,1,['Canvas size…',openCs],['Trim empty space',trim]);
const lay=M('Layer')[1],bi=lay.findIndex(x=>x[0]==='Bring forward');
lay.splice(bi,2,['Bring to front',()=>reorder('front'),'Ctrl ⇧ ]'],['Bring forward',()=>reorder('fwd'),'Ctrl ]'],['Send backward',()=>reorder('bwd'),'Ctrl ['],['Send to back',()=>reorder('back'),'Ctrl ⇧ [']);
const vw=M('View')[1];vw.push('-',['Snap to layers and guides',()=>PW.toast(E.toggle('snap')?'Snapping on':'Snapping off')],['Show guides',()=>PW.toast(E.toggle('guides')?'Guides shown':'Guides hidden')],['Clear all guides',clearGuides]);
const fl=M('File')[1],sv=fl.findIndex(x=>x[0]==='Save');fl.splice(sv+1,0,['Copy share link',E.shareLink]);
const sel=['Select',[['Select all',selectAll,'Ctrl A'],['Deselect',deselect,'Esc'],['Invert selection',invertSel],'-',['All text',()=>selType('text')],['All pictures',()=>selType('image')],['All shapes',()=>selType('shape')]]];
const flt=['Filters',PW.FILTERS.map(f=>[f[1],()=>E.applyPreset(f[0])])];
E.menus.splice(E.menus.findIndex(m=>m[0]==='View'),0,sel,flt);
E.renderMenus();
/* Auto enhance: histogram-based levels + gentle colour boost, stored as non-destructive adjustments */
function autoEnhance(){
  const L=E.getSel();if(!L)return PW.toast('Select a picture first');
  if(L.type!=='image'&&L.type!=='slot')return PW.toast('Auto enhance works on pictures.');
  const bm=L.type==='image'?E.bm(L):null;if(!bm){if(L.type==='slot')PW.toast('Fill the frame with a photo first.');return;}
  const k=Math.min(1,256/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));
  const g=c.getContext('2d');g.drawImage(bm,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height).data,h=new Array(256).fill(0);let n=0,sum=0;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const l=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]);h[l]++;n++;sum+=l;}
  if(n<50)return PW.toast('Not enough picture to analyse.');
  let a=0,lo=0,hi=255;for(let i=0;i<256;i++){a+=h[i];if(a>=n*.005){lo=i;break;}}a=0;for(let i=255;i>=0;i--){a+=h[i];if(a>=n*.005){hi=i;break;}}
  if(hi-lo<20){lo=0;hi=255;}
  const mean=(sum/n-lo)/Math.max(1,hi-lo),gm=Math.max(.75,Math.min(1.6,Math.log(Math.max(.05,Math.min(.95,mean)))/Math.log(.5)));
  const f=PW.fxOf(L);f.levels={b:Math.min(80,lo),w:Math.max(175,hi),g:Math.round(gm*100)/100};f.vibrance=Math.max(f.vibrance||0,14);delete f.preset;
  E.commit();E.draw();E.buildProps(true);PW.toast('Auto enhanced. Fine-tune in Levels, or undo.');
}
E.autoEnhance=autoEnhance;
E.align=align;E.reorder=reorder;E.openCanvasSize=openCs;E.trim=trim;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

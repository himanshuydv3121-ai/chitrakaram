(function(){
const PW=window.PW,$=PW.$,$$=PW.$$;
const P=new URLSearchParams(location.search);
const cv=$('#cv'),ov=$('#ov'),stage=$('#stage'),vp=$('#vp'),props=$('#props'),edEl=$('#ed'),cvwrap=$('.cvwrap');
let D,selId=null,selIds=new Set(),hist=[],hpos=-1,cssScale=1,fitScale=1,zoomPct=null,drag=null,guides={x:false,y:false},tool='move',tact=null,spaceDown=false,pan=null;
const dpr=Math.min(window.devicePixelRatio||1,2);
const SIZES=[['Instagram post 1080×1350',1080,1350],['Square 1080×1080',1080,1080],['Story / WhatsApp status 1080×1920',1080,1920],['Landscape banner 1920×1080',1920,1080],['A4 print 1240×1754',1240,1754],['A3 print 1754×2480',1754,2480],['YouTube thumbnail 1280×720',1280,720],['Business card 1050×600',1050,600],['Flashcard 1200×800',1200,800],['Facebook cover 1640×624',1640,624],['Wallpaper 1080×2340',1080,2340]];
const EMOJI=['🎉','🎂','🎁','🪔','🌸','🌼','❤️','⭐','✨','🔥','🏏','⚽','🥁','🕉️','☪️','✝️','🙏','🇮🇳','🌙','☀️','🌈','🎈','🎶','🏆','💐','🍰','🍕','🍔','📣','💰','📢','🎓','🧘','🚩','🪁','🌾','💍','👶','🏠','🌳','💧','🩸','🎵','📸','🛍️','🏷️','⚡','💯','👍','😊'];

const clone=o=>JSON.parse(JSON.stringify(o,(k,v)=>k[0]==='_'?undefined:v));
const getSel=()=>D&&D.layers.find(l=>l.id===selId);
const rad=d=>d*Math.PI/180;
const mobile=()=>matchMedia('(max-width:1000px)').matches;

/* ---------- public API for js/tools.js ---------- */
const E=PW.E={tools:{},opt:{},sel:null,
  get D(){return D;},get selId(){return selId;},get cssScale(){return cssScale;},get tool(){return tool;},
  getSel,commit:()=>commit(),draw:()=>draw(),refresh:()=>refresh(),overlay:()=>drawOverlay(),toDesign:e=>toDesign(e),local:(L,p)=>local(L,p),
  select:id=>selectLayer(id),addLayer:(L,c)=>addLayer(L,c),setTool:t=>setTool(t),status:m=>status(m),buildProps:k=>buildProps(k),renderLayers:()=>renderLayers(),
  resizeDoc:(w,h)=>{D.w=w;D.h=h;setSizeSel();fit();},
  bm(L){if(L._bm)return L._bm;const im=PW.getImage(L.src);if(!im){PW.toast('Picture is still loading. Try again in a second.');return null;}const c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;c.getContext('2d').drawImage(im,0,0);L._bm=c;return c;},
  flush(L){const c=L._bm;if(!c)return;let u=c.toDataURL('image/webp',.92);if(u.indexOf('data:image/webp')!==0)u=c.toDataURL('image/png');L.src=u;commit();},
  newPaintLayer(){const m=Math.min(1,2000/Math.max(D.w,D.h)),c=document.createElement('canvas');c.width=Math.round(D.w*m);c.height=Math.round(D.h*m);const L={id:PW.uid(),type:'image',src:c.toDataURL('image/png'),x:D.w/2,y:D.h/2,w:D.w,h:D.h,rot:0,opacity:1,radius:0,name:'Paint layer'};L._bm=c;D.layers.push(L);selId=L.id;selIds=new Set([L.id]);return L;},
  pickFile:(cb,multi,max)=>pickFile(cb,multi,max)};

/* ---------- history (large picture data stored once) ---------- */
const SRC={arr:[],ids:new Map()};
const ser=o=>JSON.stringify(o,(k,v)=>{if(k[0]==='_')return undefined;if(k==='src'&&typeof v==='string'&&v.length>2000){let i=SRC.ids.get(v);if(i==null){i=SRC.arr.length;SRC.arr.push(v);SRC.ids.set(v,i);}return '§'+i;}return v;});
const deser=s=>JSON.parse(s,(k,v)=>k==='src'&&typeof v==='string'&&v[0]==='§'?SRC.arr[+v.slice(1)]:v);
function commit(){const s=ser(D);if(hist[hpos]===s)return;hist=hist.slice(0,hpos+1);hist.push(s);if(hist.length>50)hist.shift();hpos=hist.length-1;updUndo();renderLayers();status();}
function updUndo(){$('#undo').disabled=hpos<=0;$('#redo').disabled=hpos>=hist.length-1;}
function go(n){if(n<0||n>=hist.length)return;hpos=n;D=deser(hist[n]);if(!getSel())selId=null;selIds=new Set([...selIds].filter(i=>D.layers.some(l=>l.id===i)));setSizeSel();$('#dname').value=D.name||'';fit();refresh();buildProps();updUndo();}

/* ---------- canvas, zoom, rulers ---------- */
function fit(){
  const aw=Math.max(120,vp.clientWidth-56),ah=Math.max(120,vp.clientHeight-56);
  fitScale=Math.min(aw/D.w,ah/D.h);cssScale=zoomPct?zoomPct/100:fitScale;
  const cw=Math.round(D.w*cssScale),ch=Math.round(D.h*cssScale),bs=Math.min(dpr,4096/Math.max(cw,ch));
  cv.style.width=ov.style.width=cw+'px';cv.style.height=ov.style.height=ch+'px';
  cv.width=ov.width=Math.max(1,Math.round(cw*bs));cv.height=ov.height=Math.max(1,Math.round(ch*bs));
  draw();rulers();zoomUI();status();
}
function setZoom(p){zoomPct=p?Math.max(5,Math.min(400,p)):null;fit();if(zoomPct){vp.scrollLeft=(vp.scrollWidth-vp.clientWidth)/2;vp.scrollTop=(vp.scrollHeight-vp.clientHeight)/2;rulers();}}
function zoomUI(){const p=Math.round(cssScale*100);$('#zPct').textContent=p+'%';$('#zRange').value=Math.max(5,Math.min(400,p));}
$('#zRange').oninput=e=>setZoom(+e.target.value);$('#zIn').onclick=()=>setZoom(Math.round(cssScale*100*1.25));$('#zOut').onclick=()=>setZoom(Math.round(cssScale*100/1.25));$('#zFit').onclick=()=>setZoom(null);$('#z100').onclick=()=>setZoom(100);
vp.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();setZoom(Math.round(cssScale*100*(e.deltaY<0?1.1:1/1.1)));}},{passive:false});
vp.addEventListener('scroll',rulers);
function rulers(){
  if(stage.classList.contains('noruler'))return;
  const H=$('#rulerH'),V=$('#rulerV'),r=window.devicePixelRatio||1,vr=vp.getBoundingClientRect(),cr=cvwrap.getBoundingClientRect();
  const col=getComputedStyle(document.documentElement).getPropertyValue('--muted').trim()||'#888',line=getComputedStyle(document.documentElement).getPropertyValue('--line').trim()||'#444';
  H.width=Math.round(vr.width*r);H.height=Math.round(22*r);V.width=Math.round(22*r);V.height=Math.round(vr.height*r);
  const steps=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000];let st=steps.find(s=>s*cssScale>=62)||5000;
  for(const[c,len,o,vert]of[[H,vr.width,cr.left-vr.left,false],[V,vr.height,cr.top-vr.top,true]]){
    const g=c.getContext('2d');g.scale(r,r);g.fillStyle=col;g.strokeStyle=col;g.font='600 9px sans-serif';g.lineWidth=1;g.textBaseline='top';
    const i0=Math.floor(-o/(st*cssScale))-1,i1=Math.ceil((len-o)/(st*cssScale))+1;
    for(let i=i0;i<=i1;i++){for(let k=0;k<5;k++){const v=i*st+k*st/5,x=o+v*cssScale;if(x<0||x>len)continue;const m=k===0?22:k===0?14:6;g.beginPath();
      if(!vert){g.moveTo(x+.5,22);g.lineTo(x+.5,22-(k?5:13));}else{g.moveTo(22,x+.5);g.lineTo(22-(k?5:13),x+.5);}g.stroke();}
      const x=o+i*st*cssScale;if(x<0||x>len)continue;
      if(!vert)g.fillText(String(i*st),x+3,2);else{g.save();g.translate(2,x+3);g.rotate(Math.PI/2);g.fillText(String(i*st),0,-2);g.restore();}}
  }
}
function draw(){PW.renderDesign(cv,D);cvwrap.classList.toggle('checker',!!(D.bg&&D.bg.none));drawOverlay();}
function refresh(){draw();PW.ensureFonts(D).then(draw);renderLayers();}
PW.onImage=()=>{if(D)draw();};
let safeOn=false;
function updSafe(){const b=$('#safeBtn');if(!b)return;const yt=D&&D.w===1280&&D.h===720;b.hidden=!yt;if(!yt)safeOn=false;b.classList.toggle('on',safeOn);const e=$('#ytExp');if(e)e.hidden=!yt;}
function boxOf(c,L,u){const b=PW.layerBox(L);c.save();c.translate(L.x,L.y);c.rotate(rad(L.rot||0));c.strokeStyle='#1E90FF';c.lineWidth=2*u;c.strokeRect(-b.w/2,-b.h/2,b.w,b.h);c.restore();return b;}
function drawOverlay(){
  const c=ov.getContext('2d'),s=ov.width/D.w;
  const U=1/cssScale;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,ov.width,ov.height);c.setTransform(s,0,0,s,0,0);
  if(safeOn&&D.w===1280&&D.h===720){c.fillStyle='rgba(255,45,149,.28)';c.fillRect(1280-260,720-86,260,86);c.strokeStyle='#FF2D95';c.lineWidth=2*U;c.setLineDash([10*U,8*U]);c.strokeRect(40,40,1200,640);c.setLineDash([]);c.fillStyle='#fff';c.font='600 '+(18*U)+'px sans-serif';c.fillText('Time badge',1280-200,720-36);c.fillText('Keep text inside the dashed box',54,66);}
  if(gridOn){c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1*U;const g=Math.round(Math.max(D.w,D.h)/12);for(let x=g;x<D.w;x+=g){c.beginPath();c.moveTo(x,0);c.lineTo(x,D.h);c.stroke();}for(let y=g;y<D.h;y+=g){c.beginPath();c.moveTo(0,y);c.lineTo(D.w,y);c.stroke();}}
  if(guidesOn&&D.guides&&D.guides.length){c.strokeStyle='#22D3EE';c.lineWidth=1*U;D.guides.forEach(q=>{c.beginPath();if(q.o==='v'){c.moveTo(q.p,0);c.lineTo(q.p,D.h);}else{c.moveTo(0,q.p);c.lineTo(D.w,q.p);}c.stroke();});}
  if(drag&&guides.lines&&guides.lines.length){c.strokeStyle='#FF2D95';c.lineWidth=1.2*U;c.setLineDash([8*U,6*U]);
    guides.lines.forEach(q=>{c.beginPath();if(q.o==='v'){c.moveTo(q.p,0);c.lineTo(q.p,D.h);}else{c.moveTo(0,q.p);c.lineTo(D.w,q.p);}c.stroke();});c.setLineDash([]);}
  if(E.sel){const q=E.sel;c.save();c.lineWidth=1.5*U;c.fillStyle='rgba(30,144,255,.12)';c.fillRect(q.x,q.y,q.w,q.h);c.strokeStyle='#fff';c.setLineDash([6*U,5*U]);c.strokeRect(q.x,q.y,q.w,q.h);c.strokeStyle='#000';c.lineDashOffset=6*U;c.strokeRect(q.x,q.y,q.w,q.h);c.restore();}
  if(tool==='move'||tool==='select'){
    selIds.forEach(id=>{if(id!==selId){const L=D.layers.find(l=>l.id===id);if(L)boxOf(c,L,U);}});
    const L=getSel();
    if(L&&tool==='move'){const b=PW.layerBox(L);c.save();c.translate(L.x,L.y);c.rotate(rad(L.rot||0));
      c.strokeStyle='#1E90FF';c.lineWidth=2*U;c.strokeRect(-b.w/2,-b.h/2,b.w,b.h);c.fillStyle='#fff';const hs=14*U;
      c.beginPath();c.moveTo(0,-b.h/2);c.lineTo(0,-b.h/2-34*U);c.stroke();
      c.beginPath();c.arc(0,-b.h/2-34*U,hs*.6,0,7);c.fill();c.stroke();
      c.fillRect(b.w/2-hs/2,b.h/2-hs/2,hs,hs);c.strokeRect(b.w/2-hs/2,b.h/2-hs/2,hs,hs);c.restore();}}
  const TH=E.tools[tool];if(TH&&TH.draw)TH.draw(c,U);
}
let gridOn=false,snapOn=true,guidesOn=true;
function aabb(L){const b=PW.layerBox(L),r=rad(L.rot||0),c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));return{hw:(Math.abs(b.w)*c+Math.abs(b.h)*s)/2,hh:(Math.abs(b.w)*s+Math.abs(b.h)*c)/2};}
function snapPos(L,x,y,moving){
  const g={x:false,y:false,lines:[]};if(!snapOn)return{x,y,g};
  const th=8/cssScale,a=aabb(L),tx=[0,D.w/2,D.w],ty=[0,D.h/2,D.h];
  (D.guides||[]).forEach(q=>(q.o==='v'?tx:ty).push(q.p));
  D.layers.forEach(o=>{if(o.hidden||moving.indexOf(o)>-1)return;const q=aabb(o);tx.push(o.x-q.hw,o.x,o.x+q.hw);ty.push(o.y-q.hh,o.y,o.y+q.hh);});
  let bx=th,by=th,nx=x,ny=y,lx=null,ly=null;
  for(const t of tx)for(const off of[-a.hw,0,a.hw]){const d=t-(x+off);if(Math.abs(d)<bx){bx=Math.abs(d);nx=x+d;lx=t;}}
  for(const t of ty)for(const off of[-a.hh,0,a.hh]){const d=t-(y+off);if(Math.abs(d)<by){by=Math.abs(d);ny=y+d;ly=t;}}
  if(lx!=null)g.lines.push({o:'v',p:lx});if(ly!=null)g.lines.push({o:'h',p:ly});g.x=lx!=null;g.y=ly!=null;
  return{x:nx,y:ny,g};
}
function toDesign(e){const r=ov.getBoundingClientRect();return{x:(e.clientX-r.left)/cssScale,y:(e.clientY-r.top)/cssScale};}
function local(L,p){const a=-rad(L.rot||0),dx=p.x-L.x,dy=p.y-L.y;return{x:dx*Math.cos(a)-dy*Math.sin(a),y:dx*Math.sin(a)+dy*Math.cos(a)};}
const peers=L=>L.gid?D.layers.filter(l=>l.gid===L.gid):[L];
function movers(){const m=new Set();selIds.forEach(id=>{const L=D.layers.find(l=>l.id===id);if(L&&!L.locked)peers(L).forEach(x=>{if(!x.locked)m.add(x);});});return[...m];}
ov.addEventListener('pointerdown',e=>{
  if(spaceDown||e.button===1){pan={x:e.clientX,y:e.clientY,sl:vp.scrollLeft,st:vp.scrollTop};vp.classList.add('pan');ov.setPointerCapture(e.pointerId);return;}
  if(e.button!==0)return;
  const p=toDesign(e),u=1/cssScale,TH=E.tools[tool];
  if(tool!=='move'&&TH&&TH.down&&TH.down(e,p)!==false){tact=TH;ov.setPointerCapture(e.pointerId);drawOverlay();return;}
  if(tool!=='move'&&tool!=='select')return;
  const L=getSel();
  if(L&&tool==='move'&&!L.locked){const q=local(L,p),b=PW.layerBox(L),t=22*u;
    if(Math.hypot(q.x-b.w/2,q.y-b.h/2)<t){drag={m:'size',L};ov.setPointerCapture(e.pointerId);return;}
    if(Math.hypot(q.x,q.y+b.h/2+34*u)<t){drag={m:'rot',L};ov.setPointerCapture(e.pointerId);return;}}
  const h=PW.hitLayer(D,p.x,p.y,4*u);
  if(h){
    if(e.shiftKey||e.ctrlKey||e.metaKey){selIds.has(h.id)&&selIds.size>1?selIds.delete(h.id):selIds.add(h.id);selId=h.id;drawOverlay();buildProps();return;}
    if(!selIds.has(h.id)){selectLayer(h.id,true);}else{selId=h.id;buildProps();}
    const mv=movers().map(x=>({L:x,dx:x.x-p.x,dy:x.y-p.y}));
    drag={m:'move',L:h,mv,ox:p.x-h.x,oy:p.y-h.y,moved:false};ov.setPointerCapture(e.pointerId);}
  else{selectLayer(null);}
});
ov.addEventListener('pointermove',e=>{
  if(pan){vp.scrollLeft=pan.sl-(e.clientX-pan.x);vp.scrollTop=pan.st-(e.clientY-pan.y);return;}
  const TH=E.tools[tool];
  if(tact){tact.move&&tact.move(e,toDesign(e));drawOverlay();return;}
  if(!drag){if(TH&&TH.hover){TH.hover(toDesign(e));drawOverlay();}return;}
  const p=toDesign(e),L=drag.L;
  if(drag.m==='move'){let x=p.x-drag.ox,y=p.y-drag.oy;const sn=snapPos(L,x,y,drag.mv.map(m=>m.L));x=sn.x;y=sn.y;guides=sn.g;
    const ddx=x-(drag.mv.find(m=>m.L===L).dx+p.x),ddy=y-(drag.mv.find(m=>m.L===L).dy+p.y);
    drag.mv.forEach(m=>{m.L.x=p.x+m.dx+ddx;m.L.y=p.y+m.dy+ddy;});drag.moved=true;}
  else if(drag.m==='size'){const q=local(L,p);
    if(L.type==='text')L.w=Math.max(60,q.x*2);
    else if(L.type==='image'){const ar=L.h/L.w;L.w=Math.max(30,q.x*2);L.h=L.w*ar;}
    else{L.w=Math.max(10,q.x*2);L.h=Math.max(10,q.y*2);}drag.moved=true;}
  else if(drag.m==='rot'){let a=Math.atan2(p.x-L.x,-(p.y-L.y))*180/Math.PI;if(!e.altKey)for(const s of[0,45,90,135,180,-45,-90,-135,-180])if(Math.abs(a-s)<3)a=s;L.rot=Math.round(a*10)/10;drag.moved=true;}
  draw();
});
function endDrag(e){
  if(pan){pan=null;vp.classList.remove('pan');return;}
  if(tact){const t=tact;tact=null;t.up&&t.up(e,toDesign(e));drawOverlay();return;}
  if(!drag)return;const m=drag.moved,dl=drag.L,dm=drag.m;drag=null;
  if(!m&&dm==='move'&&dl&&dl.type==='slot'&&!dl.src){guides={x:false,y:false};drawOverlay();fillSlot(dl);return;}
  guides={x:false,y:false};if(m){commit();buildProps(true);}drawOverlay();}
ov.addEventListener('pointerup',endDrag);ov.addEventListener('pointercancel',endDrag);
ov.addEventListener('pointerleave',()=>{const TH=E.tools[tool];if(TH&&TH.leave&&!tact){TH.leave();drawOverlay();}});

function selectLayer(id,fromCanvas){
  const changed=selId!==id||selIds.size!==(id?1:0);selId=id;selIds=new Set(id?[id]:[]);drawOverlay();if(changed){buildProps();renderLayers();}status();
}
function setTab(t){edEl.dataset.tab=t;$$('.ed-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));if(t==='projects')loadProjects();}
$$('.ed-tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));

/* ---------- tools ---------- */
const TOOLS=[['move','✥','Move / Select layer (V)'],['crop','⛶','Crop canvas (C)'],['select','⬚','Rectangle select (M)'],['brush','✎','Brush (B)'],['eraser','⌫','Eraser (E)'],['text','T','Text (T)'],['shape','◇','Shapes (U)'],['retouch','✚','Retouch: heal, clone, dodge, burn, smudge… (R)'],['pencil','✏','Pencil (N)'],['airbrush','☁','Airbrush (A)'],['bucket','⛾','Paint bucket (K)'],['gradient','◐','Gradient (G)'],['picker','⌖','Colour picker (I)']];
$('#tools').innerHTML=TOOLS.map(t=>`<button type="button" class="tb" data-tool="${t[0]}" data-tip="${t[2]}" aria-label="${t[2]}">${t[1]}</button>`).join('');
$$('#tools .tb').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
const HINT={move:'Click a layer to select. Drag to move. Shift-click for several.',crop:'Drag to choose the crop area, then press Apply or Enter.',select:'Drag to select a rectangle. Delete clears it on the selected picture.',brush:'Paint on the selected picture (or a new paint layer).',eraser:'Erase parts of the selected picture.',text:'Click on the canvas to add text.',shape:'Drag on the canvas to draw a shape.',retouch:'Choose a retouch mode, then paint on the picture.',pencil:'Draw hard-edged lines on the selected picture.',airbrush:'Spray soft colour. Low flow builds up.',bucket:'Click an area of the picture to fill it with colour.',gradient:'Drag to paint a gradient.',picker:'Click the design to pick a colour.'};
function setTool(t){
  const old=E.tools[tool];if(old&&old.stop&&tool!==t)old.stop();
  tool=t;$$('#tools .tb').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));
  ov.style.cursor=t==='move'?'default':(t==='text'?'text':'crosshair');
  const TH=E.tools[t],box=$('#topts');
  if(TH&&TH.opts){box.hidden=false;box.innerHTML=TH.opts();syncOpts();TH.bind&&TH.bind(box);}else{box.hidden=true;box.innerHTML='';}
  if(t!=='move'){box.hidden=false;box.insertAdjacentHTML('beforeend','<button type="button" class="btn pri sm" id="toolOff" style="width:100%;margin-top:8px">✓ Done · turn off this tool (Esc)</button>');const off=$('#toolOff');if(off)off.onclick=()=>setTool('move');}
  if(TH&&TH.start)TH.start();
  status(HINT[t]);drawOverlay();
}
function syncOpts(){$$('[data-o]',$('#topts')).forEach(i=>{const v=E.opt[i.dataset.o];if(v!=null)i.value=v;});}
$('#topts').addEventListener('input',e=>{const k=e.target.dataset.o;if(!k)return;E.opt[k]=e.target.type==='range'||e.target.type==='number'?parseFloat(e.target.value):e.target.value;const TH=E.tools[tool];TH&&TH.onopt&&TH.onopt(k);drawOverlay();});
$('#topts').addEventListener('change',e=>{const k=e.target.dataset.o;if(!k)return;const TH=E.tools[tool];TH&&TH.onopt&&TH.onopt(k,true);});
function status(m){
  if(m!=null)$('#stMsg').textContent=m;
  if(!D)return;$('#stDim').textContent=D.w+' × '+D.h+' px';
  const L=getSel(),n=D.layers.length;let t=n+' layer'+(n===1?'':'s');
  if(L){const b=PW.layerBox(L);t='Selected: '+(L.type==='slot'?'photo frame':L.type)+' '+Math.round(b.w)+'×'+Math.round(b.h);if(L.type==='image'){const im=L._bm||PW.getImage(L.src);if(im)t+=' · source '+(im.naturalWidth||im.width)+'×'+(im.naturalHeight||im.height);}t+=' · '+n+' layers';}
  $('#stSel').textContent=t;
}

/* ---------- layers ---------- */
function addLayer(L,centre){if(centre!==false){L.x=L.x==null?D.w/2:L.x;L.y=L.y==null?D.h/2:L.y;}D.layers.push(L);selId=L.id;selIds=new Set([L.id]);commit();refresh();buildProps();if(mobile())setTab('edit');}
function addText(o){const t=PW.newText(Object.assign({x:D.w/2,y:D.h/2,w:D.w*.8,size:Math.round(D.w*.075),color:'#ffffff',shadow:{on:true,color:'#00000066',blur:10,x:0,y:4}},o));PW.loadFont(t.font,t.text).then(draw);addLayer(t);return t;}
E.addText=addText;
function pickFile(cb,multi,max){const i=document.createElement('input');i.type='file';i.accept='image/*';if(multi)i.multiple=true;max=max||1600;
  i.onchange=()=>{[...i.files].forEach(f=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL(f.type==='image/png'?'image/png':'image/jpeg',.9),c.width,c.height);};im.src=r.result;};r.readAsDataURL(f);});};i.click();}
function fillSlot(L){pickFile((src)=>{L.src=src;delete L._bm;L.zoom=1;L.px=0;L.py=0;commit();refresh();buildProps(true);});}
function addImage(src,w,h,asBg){const k=asBg?Math.max(D.w/w,D.h/h):Math.min(D.w*.6/w,D.h*.5/h);const L={id:PW.uid(),type:'image',src,x:D.w/2,y:D.h/2,w:w*k,h:h*k,rot:0,opacity:1,radius:0};if(asBg){D.layers.unshift(L);selId=L.id;selIds=new Set([L.id]);commit();refresh();buildProps();}else addLayer(L);}
const LIC={text:'T',rect:'▭',circle:'◯',image:'▣',slot:'🖼'};
function lname(L){if(L.name)return L.name;if(L.type==='text')return (L.text||'Empty text').replace(/\s+/g,' ').slice(0,28);if(L.type==='slot')return L.src?'Photo':'Photo frame';if(L.type==='image')return 'Picture';return L.type==='circle'?'Circle':'Shape';}
function renderLayers(){const el=$('#lyrs');if(!el||!D)return;el.innerHTML='';
  if(!D.layers.length){el.innerHTML='<p class="lyrs-empty">No layers yet. Use Add to insert text, shapes or photos.</p>';return;}
  for(let i=D.layers.length-1;i>=0;i--){const L=D.layers[i];
    const r=document.createElement('div');r.className='lyr'+(selIds.has(L.id)?' on':'')+(L.hidden?' off':'');r.dataset.id=L.id;
    r.innerHTML='<span class="ic">'+(LIC[L.type]||'•')+'</span><span class="lt"></span><span class="la"><button type="button" data-a="vis" title="Show / hide" aria-label="Show or hide layer">'+(L.hidden?'🚫':'👁')+'</button><button type="button" data-a="lock" title="Lock / unlock" aria-label="Lock or unlock layer" class="'+(L.locked?'act':'')+'">'+(L.locked?'🔒':'🔓')+'</button><button type="button" data-a="up" title="Bring forward" aria-label="Bring forward">▲</button><button type="button" data-a="dn" title="Send back" aria-label="Send back">▼</button></span>';
    r.querySelector('.lt').textContent=(L.gid?'⛓ ':'')+(L.clip?'↳ ':'')+lname(L);el.appendChild(r);}
}
document.addEventListener('click',e=>{
  const box=e.target.closest('#lyrs');if(!box)return;
  const r=e.target.closest('.lyr');if(!r)return;const L=D.layers.find(x=>x.id===r.dataset.id);if(!L)return;
  const b=e.target.closest('button[data-a]');
  if(!b){if(e.shiftKey||e.ctrlKey||e.metaKey){selIds.has(L.id)&&selIds.size>1?selIds.delete(L.id):selIds.add(L.id);selId=L.id;drawOverlay();buildProps();renderLayers();}else selectLayer(L.id);return;}
  const a=b.dataset.a,i=D.layers.indexOf(L);
  if(a==='vis'){L.hidden=!L.hidden;}
  else if(a==='lock'){L.locked=!L.locked;}
  else if(a==='up'&&i<D.layers.length-1){[D.layers[i],D.layers[i+1]]=[D.layers[i+1],D.layers[i]];}
  else if(a==='dn'&&i>0){[D.layers[i],D.layers[i-1]]=[D.layers[i-1],D.layers[i]];}
  commit();draw();renderLayers();
});
function dupSel(){const L=getSel();if(!L)return PW.toast('Select a layer first');const c=JSON.parse(JSON.stringify(clone(L)));c.id=PW.uid();c.x+=30;c.y+=30;delete c.gid;if(L.type==='image'&&L._bm){c._bm=null;}D.layers.push(c);selId=c.id;selIds=new Set([c.id]);commit();refresh();buildProps();}
function delSel(){if(!selIds.size)return PW.toast('Select a layer first');D.layers=D.layers.filter(x=>!selIds.has(x.id));selId=null;selIds=new Set();commit();refresh();buildProps();}
function groupSel(on){if(selIds.size<2&&on)return PW.toast('Shift-click two or more layers in the Layers list first');const g=on?PW.uid():null;D.layers.forEach(l=>{if(selIds.has(l.id)){if(g)l.gid=g;else delete l.gid;}});commit();renderLayers();PW.toast(on?'Grouped. They now move together.':'Ungrouped.');}
E.dupSel=dupSel;E.delSel=delSel;

/* ---------- canvas-level image actions ---------- */
function rotateCanvas(dir){const W=D.w,H=D.h;D.layers.forEach(L=>{const x=L.x,y=L.y;if(dir>0){L.x=H-y;L.y=x;}else{L.x=y;L.y=W-x;}L.rot=((L.rot||0)+90*dir)%360;});D.w=H;D.h=W;D.bg.angle=((D.bg.angle||0)+90*dir+360)%360;setSizeSel();commit();fit();refresh();}
function flipCanvas(axis){D.layers.forEach(L=>{if(axis==='h'){L.x=D.w-L.x;L.rot=-(L.rot||0);if(L.type==='image'||L.type==='slot')L.flipX=!L.flipX;}else{L.y=D.h-L.y;L.rot=-(L.rot||0);if(L.type==='image'||L.type==='slot')L.flipY=!L.flipY;}});commit();refresh();}
function flipLayer(axis){const L=getSel();if(!L)return PW.toast('Select a picture first');if(L.type!=='image'&&L.type!=='slot')return PW.toast('Flip works on pictures and photo frames');if(axis==='h')L.flipX=!L.flipX;else L.flipY=!L.flipY;commit();draw();}
function rotLayer(d){const L=getSel();if(!L)return PW.toast('Select a layer first');L.rot=(((L.rot||0)+d+180)%360+360)%360-180;commit();draw();buildProps(true);syncGroups();}
function newBlank(){if(D.layers.length&&!confirm('Start a blank canvas? Unsaved changes will be lost.'))return;D={v:1,id:PW.uid(),name:'Untitled',w:D.w,h:D.h,bg:{c1:'#ffffff',c2:'#ffffff',angle:160,pattern:{kind:'none',color:'#000000',alpha:.15,scale:1}},layers:[]};selId=null;selIds=new Set();hist=[];hpos=-1;$('#dname').value=D.name;syncBg();commit();fit();refresh();buildProps();}
function openImage(){pickFile((src,w,h)=>{const m=Math.min(1,2400/Math.max(w,h));D={v:1,id:PW.uid(),name:'Photo',w:Math.round(w*m),h:Math.round(h*m),bg:{c1:'#ffffff',c2:'#ffffff',angle:160,pattern:{kind:'none',color:'#000000',alpha:.15,scale:1}},layers:[]};
  D.layers.push({id:PW.uid(),type:'image',src,x:D.w/2,y:D.h/2,w:D.w,h:D.h,rot:0,opacity:1,radius:0,name:'Photo'});selId=D.layers[0].id;selIds=new Set([selId]);hist=[];hpos=-1;$('#dname').value=D.name;setSizeSel();syncBg();commit();setZoom(null);refresh();buildProps();},false,2400);}
E.rotateCanvas=rotateCanvas;

/* ---------- left panels ---------- */
function swatches(){const el=$('#bgSw');el.innerHTML='';
  PW.PALETTES.forEach(p=>{const b=document.createElement('button');b.style.background=`linear-gradient(160deg,${p.c1},${p.c2})`;b.title=p.n;b.setAttribute('aria-label',p.n);b.onclick=()=>{D.bg.c1=p.c1;D.bg.c2=p.c2;D.bg.pattern.color=p.pc;syncBg();commit();draw();};el.appendChild(b);});
  [['#FFFFFF','#F1F1F1'],['#000000','#222222'],['#FF512F','#DD2476'],['#11998E','#38EF7D'],['#FDC830','#F37335']].forEach(c=>{const b=document.createElement('button');b.style.background=`linear-gradient(160deg,${c[0]},${c[1]})`;b.setAttribute('aria-label','Gradient '+c.join(' to '));b.onclick=()=>{D.bg.c1=c[0];D.bg.c2=c[1];syncBg();commit();draw();};el.appendChild(b);});}
function syncBg(){$$('[data-bg]').forEach(i=>{const v=D.bg.pattern&&i.dataset.bg.startsWith('pattern.')?D.bg.pattern[i.dataset.bg.slice(8)]:D.bg[i.dataset.bg];if(i.type==='checkbox')i.checked=!!v;else i.value=v;});}
$$('[data-bg]').forEach(i=>{const f=()=>{const k=i.dataset.bg,v=i.type==='range'?parseFloat(i.value):i.type==='checkbox'?i.checked:i.value;if(k.startsWith('pattern.'))D.bg.pattern[k.slice(8)]=v;else D.bg[k]=v;draw();};i.addEventListener('input',f);i.addEventListener('change',()=>{f();commit();});});
$('#patSel').innerHTML=PW.PATTERNS.map(p=>`<option>${p}</option>`).join('');
$('#addHead').onclick=()=>addText({text:'Your Heading',size:Math.round(D.w*.11),font:'Poppins'});
$('#addSub').onclick=()=>addText({text:'Add a short subheading here',size:Math.round(D.w*.05),bold:false,font:'Poppins'});
$('#addScript').onclick=()=>addText({text:'Elegant Script',size:Math.round(D.w*.12),font:'Great Vibes',bold:false});
$('#addHindi').onclick=()=>addText({text:'आपका शीर्षक',size:Math.round(D.w*.11),font:'Yatra One',bold:false,lh:1.4});
$('#addRect').onclick=()=>addLayer(PW.newShape('rect',{x:D.w/2,y:D.h/2,w:D.w*.6,h:D.h*.12,radius:0,fill:'#FFC107'}));
$('#addRound').onclick=()=>addLayer(PW.newShape('rect',{x:D.w/2,y:D.h/2,w:D.w*.6,h:D.h*.12,radius:40,fill:'#FFC107'}));
$('#addCircle').onclick=()=>addLayer(PW.newShape('circle',{x:D.w/2,y:D.h/2,w:D.w*.35,h:D.w*.35,fill:'#FFC107'}));
$('#addRing').onclick=()=>addLayer(PW.newShape('circle',{x:D.w/2,y:D.h/2,w:D.w*.5,h:D.w*.5,fill:'none',stroke:{on:true,color:'#FFC107',width:10}}));
$('#addLine').onclick=()=>addLayer(PW.newShape('rect',{x:D.w/2,y:D.h/2,w:D.w*.5,h:8,radius:4,fill:'#FFC107'}));
$('#addImg').onclick=()=>pickFile((s,w,h)=>addImage(s,w,h,false));
$('#addBgImg').onclick=()=>pickFile((s,w,h)=>addImage(s,w,h,true));
if($('#bgLocal'))$('#bgLocal').onclick=()=>$('#addBgImg').click();
const TSTY=[['Neon glow',{text:'NEON',color:'#ffffff',shadow:{on:true,color:'#ff2d95',blur:40,x:0,y:0},font:'Poppins'}],['Outline',{text:'OUTLINE',color:'#ffffff',stroke:{on:true,color:'#111111',width:10},shadow:{on:false,color:'#000',blur:0,x:0,y:0}}],['Gradient',{text:'Gradient',grad:{on:true,c1:'#FFD76A',c2:'#FF2D95',angle:90},shadow:{on:false,color:'#000',blur:0,x:0,y:0}}],['Retro',{text:'RETRO',color:'#ffd166',shadow:{on:true,color:'#d62828',blur:0,x:8,y:8}}],['Elegant',{text:'Elegant',font:'Great Vibes',bold:false,color:'#fff4d6'}],['Bold Hindi',{text:'शुभ अवसर',font:'Yatra One',bold:false,lh:1.4,color:'#ffe08a'}]];
$('#tstyles').innerHTML=TSTY.map((t,i)=>`<button class="btn sec sm" data-ts="${i}">${t[0]}</button>`).join('');
$$('#tstyles button').forEach(b=>b.onclick=()=>{const o=TSTY[+b.dataset.ts][1];addText(Object.assign({size:Math.round(D.w*.12)},JSON.parse(JSON.stringify(o))));});
const FRAMES=[['Rectangle',{shape:'rect',radius:0,w:.6,h:.4}],['Rounded',{shape:'rect',radius:60,w:.6,h:.4}],['Circle',{shape:'circle',w:.45,h:0}],['Portrait',{shape:'rect',radius:30,w:.45,h:.45*1.4}],['Landscape',{shape:'rect',radius:30,w:.7,h:.7*.6}],['Full page',{shape:'rect',radius:0,w:1,h:1}]];
$('#frames').innerHTML=FRAMES.map((f,i)=>`<button class="btn sec sm" data-fr="${i}">${f[0]}</button>`).join('');
$$('#frames button').forEach(b=>b.onclick=()=>{const f=FRAMES[+b.dataset.fr][1],w=D.w*f.w,h=f.h?(f.h<=1&&f.w<=1&&f.w!==1?D.w*f.h:D.h*f.h):w;addLayer({id:PW.uid(),type:'slot',x:D.w/2,y:D.h/2,w,h,radius:f.radius||0,shape:f.shape,src:'',zoom:1,px:0,py:0,tone:'#7b7f99',rot:0,opacity:1,stroke:{on:false,color:'#ffffff',width:8}});});
/* uploads library */
const uploads=[];
E.uploads=uploads;
function upRender(){$('#upGrid').innerHTML='';uploads.forEach((u,ix)=>{const b=document.createElement('button');b.type='button';b.draggable=true;b.ondragstart=ev=>{ev.dataTransfer.setData('text/plain','ck:upload:'+ix);};b.setAttribute('aria-label','Add this upload');const i=document.createElement('img');i.src=u.src;i.alt='';b.appendChild(i);b.onclick=()=>addImage(u.src,u.w,u.h,false);$('#upGrid').appendChild(b);});}
$('#upBtn').onclick=()=>pickFile((s,w,h)=>{uploads.unshift({src:s,w,h});upRender();addImage(s,w,h,false);},true);
/* projects */
async function loadProjects(){const g=$('#projGrid'),m=$('#projMsg'),u=PW.auth.current();g.innerHTML='';if(!u){m.innerHTML='<a href="login.html?next=editor.html">Log in</a> to see your saved designs.';return;}
  m.textContent='Loading…';try{const rows=(await PW.db.byOwner(u.email)).sort((a,b)=>b.updated-a.updated);m.textContent=rows.length?'':'No saved designs yet. Press Save in the top bar.';
    rows.forEach(r=>{const b=document.createElement('button');b.type='button';b.title=r.name;const i=document.createElement('img');i.src=r.thumb||'';i.alt=r.name;b.appendChild(i);b.onclick=()=>{location.href='editor.html?d='+encodeURIComponent(r.id);};g.appendChild(b);});}catch(e){m.textContent='Could not load: '+(e.message||'try again');}}
/* templates tab */
let tf={cat:'',lang:'',q:'',occ:'',size:'',color:'',view:'',pack:''},tList=[],tShown=0,tDx=null;
$('#tCat').innerHTML='<option value="">All categories</option>'+PW.CATEGORIES.map(c=>`<option>${c[0]}</option>`).join('');
$('#tLang').innerHTML='<option value="">All languages</option>'+Object.keys(PW.LANGS).map(k=>`<option value="${k}">${PW.LANGS[k].label}</option>`).join('');
function tRender(reset){const g=$('#tGrid');if(reset){g.innerHTML='';tList=PW.filterTemplates(tf);tShown=0;}
  tList.slice(tShown,tShown+18).forEach(m=>g.appendChild(PW.thumb(m,loadTemplate)));tShown+=18;$('#tMore').style.display=tShown<tList.length?'block':'none';$('#tCount').textContent=tList.length.toLocaleString()+' templates';}
$('#tCat').onchange=e=>{tf.cat=e.target.value;tf.occ='';if(tDx)tDx.refresh();tRender(true);};$('#tLang').onchange=e=>{tf.lang=e.target.value;tRender(true);};
if(PW.discover&&$('#tDx'))tDx=PW.discover.mount($('#tDx'),tf,{compact:true,onChange:()=>{$('#tCat').value=tf.cat;$('#tLang').value=tf.lang;$('#tQ').value=tf.q;tRender(true);},onReset:()=>{}});
$('#tQ').oninput=e=>{tf.q=e.target.value;tRender(true);};$('#tMore').onclick=()=>tRender(false);
function setSizeSel(){const v=D.w+'x'+D.h;if(![...$('#sizeSel').options].some(o=>o.value===v)){const o=document.createElement('option');o.value=v;o.textContent=D.w+'×'+D.h;$('#sizeSel').appendChild(o);}$('#sizeSel').value=v;updSafe();}
function loadTemplate(id){const d=PW.buildTemplate(id);const keep=D.id;const own=id.indexOf('m:')===0||id.indexOf('c:')===0||id.indexOf('li:')===0;D=d;D.id=keep||D.id;selId=null;selIds=new Set();if(own)setSizeSel();else resizeTo(+$('#sizeSel').value.split('x')[0],+$('#sizeSel').value.split('x')[1],true);$('#dname').value=D.name;syncBg();commit();fit();refresh();buildProps();if(PW.templateLoaded)PW.templateLoaded(id);if(mobile())window.scrollTo({top:0,behavior:'smooth'});}
$('#sizeSel').innerHTML=SIZES.map(s=>`<option value="${s[1]}x${s[2]}">${s[0]}</option>`).join('');
function resizeTo(w,h,silent){if(w===D.w&&h===D.h)return;const fx=w/D.w,fy=h/D.h,fs=Math.min(fx,fy);
  D.layers.forEach(L=>{L.x*=fx;L.y*=fy;L.w*=fx;if(L.type==='text'){L.size*=fs;if(L.stroke)L.stroke.width*=fs;if(L.shadow){L.shadow.blur*=fs;L.shadow.x*=fs;L.shadow.y*=fs;}}else{L.h*=fy;if(L.radius)L.radius*=fs;if(L.stroke)L.stroke.width*=fs;}});
  D.w=w;D.h=h;if(!silent){commit();fit();refresh();}}
E.resizeTo=resizeTo;
$('#sizeSel').onchange=e=>{const[w,h]=e.target.value.split('x').map(Number);resizeTo(w,h);updSafe();};

/* ---------- right panel: properties + groups ---------- */
const R=(l,h)=>`<div class="row"><label>${l}</label><div>${h}</div></div>`;
const rng=(p,a,b,s,d)=>`<input type="range" data-p="${p}" data-t="num" data-def="${d==null?(a<=0&&b>=0?0:a):d}" min="${a}" max="${b}" step="${s||1}"><output></output>`;
const col=p=>`<input type="color" data-p="${p}" data-t="col">`;
const chk=p=>`<input type="checkbox" data-p="${p}" data-t="chk" style="width:20px;height:20px;accent-color:var(--brand)">`;
function getP(o,p){return p.split('.').reduce((a,k)=>a==null?a:a[k],o);}
function setP(o,p,v){const ks=p.split('.');let t=o;for(let i=0;i<ks.length-1;i++){t[ks[i]]=t[ks[i]]||{};t=t[ks[i]];}t[ks[ks.length-1]]=v;}
let fgroup='bold';
function buildProps(keepScroll){
  renderLayers();const L=getSel(),sc=props.scrollTop;
  if(!L){props.innerHTML='<p style="color:var(--muted)">Tap or click any text, shape or picture on the poster to edit it.</p><p style="color:var(--muted)">Use <b>Add</b> to insert text, shapes, stickers and photos.</p>';return;}
  let h=(E.alignHtml?E.alignHtml():'')+`<div class="seg" style="margin-bottom:6px"><button data-act="dup">Duplicate</button><button data-act="up">Forward</button><button data-act="down">Back</button><button data-act="cx">Centre</button><button data-act="del" style="color:var(--danger)">Delete</button></div>`;
  if(L.type==='text'){
    h+=`<h4>Text</h4><textarea data-p="text" data-t="txt" aria-label="Poster text"></textarea>`;
    h+=`<h4>Font</h4><select id="fgSel" aria-label="Font style and language">${PW.FONT_GROUPS.map(g=>`<option value="${g.id}">${g.label}</option>`).join('')}</select><div class="fgrid" id="fgrid"></div>`;
    h+=R('Size',rng('size',10,500))+R('Box width',rng('w',60,2400,10));
    h+=`<div class="row"><label>Style</label><div class="seg"><button data-act="bold">Bold</button><button data-act="italic">Italic</button><button data-act="al-left">Left</button><button data-act="al-center">Centre</button><button data-act="al-right">Right</button></div></div>`;
    h+=R('Colour',col('color'))+R('Line height',rng('lh',.8,2.2,.05))+R('Letter space',rng('ls',-10,60,1))+R('Curve',rng('curve',-100,100,1))+R('Rotate',rng('rot',-180,180,1))+R('Opacity',rng('opacity',0,1,.05));
    h+=`<h4>Shadow</h4>`+R('On',chk('shadow.on'))+R('Colour',col('shadow.color'))+R('Blur',rng('shadow.blur',0,80))+R('Offset X',rng('shadow.x',-60,60))+R('Offset Y',rng('shadow.y',-60,60));
    h+=`<h4>Outline</h4>`+R('On',chk('stroke.on'))+R('Colour',col('stroke.color'))+R('Width',rng('stroke.width',1,30));
    h+=`<h4>Gradient fill</h4>`+R('On',chk('grad.on'))+R('Colour 1',col('grad.c1'))+R('Colour 2',col('grad.c2'))+R('Angle',rng('grad.angle',0,360));
  }else if(L.type==='slot'){
    h+=`<h4>Photo frame</h4><div class="seg" style="margin-bottom:6px"><button data-act="slotpick">${L.src?'Replace photo':'Upload photo'}</button>${L.src?'<button data-act="slotclear">Remove photo</button>':''}</div>`;
    if(L.src)h+=R('Zoom',rng('zoom',1,4,.05))+R('Move left/right',rng('px',-1,1,.02))+R('Move up/down',rng('py',-1,1,.02));
    h+=R('Width',rng('w',20,3000,5))+R('Height',rng('h',20,3000,5))+(L.shape!=='circle'?R('Corners',rng('radius',0,600)):'')+R('Rotate',rng('rot',-180,180))+R('Opacity',rng('opacity',0,1,.05));
    h+=`<h4>Border</h4>`+R('On',chk('stroke.on'))+R('Colour',col('stroke.color'))+R('Width',rng('stroke.width',1,60));
  }else if(L.type==='image'){
    h+=`<h4>Picture</h4>`+R('Width',rng('w',20,3000,5))+R('Corner radius',rng('radius',0,600))+R('Rotate',rng('rot',-180,180))+R('Opacity',rng('opacity',0,1,.05));
  }else{
    h+=`<h4>Shape</h4>`+R('Fill',col('fill'))+R('Width',rng('w',10,3000,5))+R('Height',rng('h',4,3000,5))+(L.type==='rect'&&!L.path?R('Corners',rng('radius',0,500)):'')+R('Rotate',rng('rot',-180,180))+R('Opacity',rng('opacity',0,1,.05));
    h+=`<div class="row"><label>No fill</label><div><button class="minibtn" data-act="nofill">Outline only</button></div></div>`;
    h+=`<h4>Outline</h4>`+R('On',chk('stroke.on'))+R('Colour',col('stroke.color'))+R('Width',rng('stroke.width',1,60));
    h+=`<h4>Gradient fill</h4>`+R('On',chk('grad.on'))+R('Colour 1',col('grad.c1'))+R('Colour 2',col('grad.c2'))+R('Angle',rng('grad.angle',0,360));
  }
  props.innerHTML=h;
  $$('[data-p]',props).forEach(i=>{const v=getP(L,i.dataset.p);if(i.type==='checkbox')i.checked=!!v;else i.value=v==null?'':v;});
  $$('.seg button',props).forEach(b=>{const a=b.dataset.act;b.classList.toggle('on',(a==='bold'&&L.bold)||(a==='italic'&&L.italic)||(a==='al-'+L.align));});
  if(L.type==='text'){fgroup=PW.detectScript(L.text)||PW.groupOfFont(L.font);$('#fgSel',props).value=fgroup;fillFonts();}
  if(keepScroll)props.scrollTop=sc;
}
function fillFonts(){
  const L=getSel(),g=PW.FONT_GROUPS.find(x=>x.id===fgroup),el=$('#fgrid',props);if(!el||!g)return;
  PW.preloadGroup(g.id);
  el.innerHTML=g.fonts.map(f=>`<button type="button" data-font="${f}" class="${L.font===f?'on':''}" style="font-family:'${f}',sans-serif">${g.sample}<small>${f}</small></button>`).join('');
}

props.addEventListener('click',e=>{
  const fb=e.target.closest('[data-font]');const L=getSel();
  if(fb&&L){L.font=fb.dataset.font;$$('[data-font]',props).forEach(b=>b.classList.toggle('on',b===fb));PW.loadFont(L.font,L.text).then(draw);commit();draw();return;}
  const b=e.target.closest('[data-act]');if(!b||!L)return;const a=b.dataset.act;
  if(a==='del'){D.layers=D.layers.filter(x=>x!==L);selId=null;selIds=new Set();}
  else if(a==='dup'){const c=JSON.parse(JSON.stringify(clone(L)));c.id=PW.uid();c.x+=30;c.y+=30;D.layers.push(c);selId=c.id;selIds=new Set([c.id]);}
  else if(a==='up'||a==='down'){const i=D.layers.indexOf(L),j=a==='up'?i+1:i-1;if(j<0||j>=D.layers.length)return;[D.layers[i],D.layers[j]]=[D.layers[j],D.layers[i]];}
  else if(a==='cx'){L.x=D.w/2;}
  else if(a==='slotpick'){fillSlot(L);return;}
  else if(a==='slotclear'){L.src='';}
  else if(a==='bold')L.bold=!L.bold;else if(a==='italic')L.italic=!L.italic;
  else if(a.startsWith('al-'))L.align=a.slice(3);
  else if(a==='nofill'){L.fill='none';L.stroke.on=true;}
  commit();refresh();buildProps(true);
});


const groupsEl=$('#groups');
const BLENDS=[['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['darken','Darken'],['lighten','Lighten'],['color-dodge','Colour dodge'],['color-burn','Colour burn'],['hard-light','Hard light'],['soft-light','Soft light'],['difference','Difference'],['exclusion','Exclusion'],['hue','Hue'],['saturation','Saturation'],['color','Colour'],['luminosity','Luminosity']];
const OPT=(k,l,a,b,s,d)=>`<div class="row"><label>${l}</label><input type="range" data-o="${k}" min="${a}" max="${b}" step="${s||1}" value="${d}"></div>`;
E.opt.bgtol=32;E.opt.mtol=32;
function GROUP(id,title,body,cls){return `<details class="grp ${cls||''}" data-g="${id}"><summary>${title}</summary><div><div class="gin">${body}</div></div></details>`;}
function buildGroups(){
  const F=(k,l,a,b,st,d)=>R(l,rng('fx.'+k,a==null?-100:a,b==null?100:b,st||1,d==null?0:d));
  const sub=t=>`<div class="panel-h">${t}</div>`;
  const adj=sub('Light')+F('brightness','Brightness')+F('contrast','Contrast')+F('exposure','Exposure')+F('highlights','Highlights')+F('shadows','Shadows')+F('whites','Whites')+F('blacks','Blacks')
   +sub('Colour')+F('saturation','Saturation')+F('vibrance','Vibrance')+F('hue','Hue',-180,180)+F('temperature','Temperature')+F('tint','Tint')
   +sub('Colour balance')+F('cbR','Cyan ↔ Red')+F('cbG','Magenta ↔ Green')+F('cbB','Yellow ↔ Blue')
   +sub('Colour grading')+F('gsh','Shadow hue',0,360,1,0)+F('gss','Shadow tint',0,100,1,0)+F('ghh','Highlight hue',0,360,1,40)+F('ghs','Highlight tint',0,100,1,0)
   +sub('Detail')+F('sharpen','Sharpen',0,100)
   +sub('Levels')+F('levels.b','Black point',0,254,1,0)+F('levels.g','Midtones',.3,3,.05,1)+F('levels.w','White point',1,255,1,255)
   +sub('Curves')+F('curve.s','Shadows',-50,50)+F('curve.m','Midtones',-50,50)+F('curve.h','Highlights',-50,50)
   +sub('Colour mixer (HSL)')+`<div class="row"><label>Colour</label><select id="hslBand">${PW.FX_BANDS.map(b=>`<option value="${b[0]}">${b[0][0].toUpperCase()+b[0].slice(1)}</option>`).join('')}</select></div>`
   +PW.FX_BANDS.map((b,i)=>`<div class="hslb" data-b="${b[0]}"${i?' hidden':''}>${F('hsl.'+b[0]+'.h','Hue')}${F('hsl.'+b[0]+'.s','Saturation')}${F('hsl.'+b[0]+'.l','Lightness')}</div>`).join('');
  let h='';
  h+=GROUP('essentials','Essentials',`
   <div class="seg" style="margin-bottom:8px"><button type="button" data-do="crop">Crop canvas</button><button type="button" data-do="rotL">↺ 90° layer</button><button type="button" data-do="rotR">↻ 90° layer</button><button type="button" data-do="flipH">Flip ↔</button><button type="button" data-do="flipV">Flip ↕</button></div>
   ${R('Straighten',rng('rot',-45,45,.5,0))}${R('Skew X',rng('skx',-60,60,1,0))}${R('Skew Y',rng('sky',-60,60,1,0))}
   <div class="row"><label>Canvas size</label><div style="display:flex;gap:6px"><input type="number" id="rsW" min="50" max="6000"><input type="number" id="rsH" min="50" max="6000"></div></div>
   <div class="seg"><button type="button" data-do="resize">Apply size</button><button type="button" data-do="rotCL">↺ Canvas</button><button type="button" data-do="rotCR">↻ Canvas</button></div>
   <p class="hint">Straighten tilts the selected layer. Resize scales everything to the new size.</p>`);
  h+=GROUP('adjust','Adjust',`<div class="seg" style="margin-bottom:8px"><button type="button" data-do="autoEnhance" title="Stretches tones and boosts colour using the picture's own histogram">✦ Auto enhance</button></div>`+adj+`<div class="seg"><button type="button" data-do="resetAdj">Reset adjustments</button></div><p class="hint">Applies to the selected layer.</p>`);
  h+=GROUP('filters','Filters',`<div class="fxchips" id="fxchips">${PW.FILTERS.map(f=>`<button type="button" data-fl="${f[0]}">${f[1]}</button>`).join('')}</div><p class="hint">Presets set the adjustments, vignette and grain on the selected layer.</p>`);
  h+=GROUP('retouch','Retouch',`<div class="seg"><button type="button" data-mode="heal">Spot heal</button><button type="button" data-mode="clone">Clone</button><button type="button" data-mode="smooth">Skin smoothing</button><button type="button" data-mode="redeye">Red eye</button><button type="button" data-mode="liquify">Liquify</button><button type="button" data-mode="dodge">Dodge</button><button type="button" data-mode="burn">Burn</button><button type="button" data-mode="sponge">Sponge</button><button type="button" data-mode="smudge">Smudge</button><button type="button" data-mode="whiten">Teeth whitening</button><button type="button" data-mode="eyes">Eye enhance</button></div><p class="hint">Pick a mode, then paint on the selected picture. Clone: Alt-click to set the source.</p>`,'nofx');
  h+=GROUP('remove','Remove',`<div class="seg"><button type="button" data-do="bgremove">Background remover</button><button type="button" data-mode="magic">Magic eraser</button><button type="button" data-mode="objrem">Object remover</button></div>${OPT('bgtol','BG tolerance',2,120,1,32)}<p class="hint">Works best on plain backgrounds. Colour-based, so rougher than AI tools. Magic eraser: click an area. Object remover: paint over the object.</p>`,'nofx');
  h+=GROUP('layers','Layers',`<div class="lyrs" id="lyrs"></div>
   <div class="seg" style="margin:10px 0"><button type="button" data-do="addLayer">Add</button><button type="button" data-do="delLayer">Delete</button><button type="button" data-do="dupLayer">Duplicate</button><button type="button" data-do="group">Group</button><button type="button" data-do="ungroup">Ungroup</button></div>
   ${R('Opacity',rng('opacity',0,1,.05,1))}
   <div class="row"><label>Blend</label><select data-p="blend" data-t="txt">${BLENDS.map(b=>`<option value="${b[0]}">${b[1]}</option>`).join('')}</select></div>
   <div class="row"><label>Mask</label><select data-p="mask.shape" data-t="txt"><option value="off">None</option><option value="circle">Circle</option><option value="round">Rounded</option><option value="rect">Rectangle</option></select></div>
   ${R('Mask edge',rng('mask.feather',0,60,1,0))}
   <p class="hint">Shift-click layers to select several, then Group.</p>`);
  h+=GROUP('effects','Effects',`${R('Blur',rng('fx.blur',0,40,1,0))}${R('Glow',rng('fx.glow',0,100,1,0))}${R('Grain',rng('fx.grain',0,100,1,0))}${R('Vignette',rng('fx.vignette',0,100,1,0))}${R('Noise',rng('fx.noise',0,100,1,0))}
   <div class="panel-h" style="margin-top:12px">Blur and motion</div>${R('Motion blur',rng('fx.motion',0,100,1,0))}${R('Motion angle',rng('fx.motionAngle',0,180,1,0))}${R('Radial blur',rng('fx.radial',0,100,1,0))}${R('Bokeh',rng('fx.bokeh',0,100,1,0))}
   <div class="panel-h" style="margin-top:12px">Lens and film</div>${R('Chromatic aberration',rng('fx.chroma',0,20,1,0))}${R('Glitch',rng('fx.glitch',0,100,1,0))}${R('Light leak',rng('fx.leak',0,100,1,0))}${R('Leak colour',rng('fx.leakHue',0,360,1,20))}${R('Lens flare',rng('fx.flare',0,100,1,0))}${R('Flare X',rng('fx.flareX',0,100,1,70))}${R('Flare Y',rng('fx.flareY',0,100,1,30))}
   <div class="panel-h" style="margin-top:12px">Texture</div>${R('Amount',rng('fx.texture',0,100,1,0))}${R('Kind',`<select data-p="fx.textureKind" data-t="txt" data-def="paper"><option value="paper">Paper</option><option value="canvas">Canvas</option><option value="grunge">Grunge</option></select>`)}
   <div class="panel-h" style="margin-top:12px">Shadow</div>${R('On',chk('fx.dshadow.on'))}${R('Colour',col('fx.dshadow.color'))}${R('Blur',rng('fx.dshadow.blur',0,80,1,20))}${R('Offset X',rng('fx.dshadow.x',-80,80,1,0))}${R('Offset Y',rng('fx.dshadow.y',-80,80,1,10))}
   <div class="panel-h" style="margin-top:12px">Duotone</div>${R('On',chk('fx.duo.on'))}${R('Shadows',col('fx.duo.c1'))}${R('Highlights',col('fx.duo.c2'))}
   <div class="seg" style="margin-top:8px"><button type="button" data-do="resetFx">Reset effects</button></div>`);
  h+=GROUP('export','Export',`<div class="row"><label>Format</label><select id="exFmt"><option value="png">PNG</option><option value="jpg">JPG</option><option value="webp">WebP</option><option value="pdf">PDF</option></select></div><div class="row"><label>Quality</label><select id="exQ"><option value="1">Standard</option><option value="2" selected>High (2×)</option><option value="3">Print (3×)</option></select></div><div class="seg"><button type="button" data-do="export">Download</button></div>`);
  groupsEl.innerHTML=h;
  try{const st=JSON.parse(PW.ls.get('pw_groups','{}'));$$('.grp[data-g]',groupsEl).forEach(g=>{if(st[g.dataset.g])g.open=true;});}catch(e){}
  groupsEl.addEventListener('toggle',()=>{const st={};$$('.grp[data-g]',groupsEl).forEach(g=>{st[g.dataset.g]=g.open;});PW.ls.set('pw_groups',JSON.stringify(st));},true);
}
const NEEDS_SEL=['adjust','filters','effects','layers','essentials'];
function syncGroups(){
  const L=getSel();
  $$('.grp[data-g]',groupsEl).forEach(g=>{if(NEEDS_SEL.includes(g.dataset.g)||g.classList.contains('nofx'))g.classList.toggle('dis',!L);});
  $$('[data-p]',groupsEl).forEach(i=>{if(!L)return;const p=i.dataset.p;let v=getP(L,p);
    if(p==='mask.shape')v=L.mask&&L.mask.on?L.mask.shape:'off';
    if(p==='blend')v=v||'source-over';
    if(i.type==='checkbox')i.checked=!!v;
    else if(i.type==='range')i.value=v==null?i.dataset.def:v;
    else if(i.type==='color')i.value=v||(p.indexOf('duo.c1')>-1?'#1b1464':p.indexOf('duo.c2')>-1?'#ffd76a':'#000000');
    else i.value=v==null?'':v;});
  if(D){const w=$('#rsW',groupsEl),h=$('#rsH',groupsEl);if(w&&document.activeElement!==w)w.value=D.w;if(h&&document.activeElement!==h)h.value=D.h;}
  const fl=L&&L.fx&&L.fx.preset;$$('#fxchips button').forEach(b=>b.classList.toggle('on',b.dataset.fl===(fl||'none')));
}
const _bp=buildProps;buildProps=function(k){_bp(k);syncGroups();};
function onIn(e){
  const t=e.target,L=getSel();if(!L||!t.dataset.p)return;
  const k=t.dataset.t,v=k==='chk'?t.checked:k==='num'?parseFloat(t.value):t.value;
  if(t.dataset.p==='mask.shape'){L.mask=L.mask||{shape:'circle',feather:0};L.mask.on=v!=='off';if(v!=='off')L.mask.shape=v;draw();return;}
  if(t.dataset.p==='blend'){L.blend=v;draw();return;}
  setP(L,t.dataset.p,v);
  if(t.dataset.p.indexOf('fx.')===0&&t.dataset.p!=='fx.preset'&&L.fx&&L.fx.preset&&PW.FX_FLT.indexOf(t.dataset.p.split('.')[1])>-1)delete L.fx.preset;
  if(t.dataset.p==='text'){const sc=PW.detectScript(v);if(sc&&sc!==PW.groupOfFont(L.font)){const g=PW.FONT_GROUPS.find(x=>x.id===sc);if(g){L.font=g.fonts[0];fgroup=sc;$('#fgSel',props).value=sc;fillFonts();}}refresh();return;}
  draw();
}
function onCh(e){if(e.target.id==='hslBand'){$$('.hslb',groupsEl).forEach(x=>x.hidden=x.dataset.b!==e.target.value);return;}if(e.target.dataset.p){commit();}if(e.target.id==='fgSel'){fgroup=e.target.value;fillFonts();}}
props.addEventListener('input',onIn);props.addEventListener('change',onCh);
groupsEl.addEventListener('input',onIn);groupsEl.addEventListener('change',onCh);
function applyPreset(id){const L=getSel();if(!L)return PW.toast('Select a picture or layer first');const f=PW.fxOf(L),p=PW.FILTERS.find(x=>x[0]===id);PW.FX_FLT.forEach(k=>{if(k==='duo')return;delete f[k];});if(f.duo)f.duo.on=false;Object.assign(f,p[2]);f.preset=id;commit();draw();syncGroups();}
groupsEl.addEventListener('click',e=>{
  const fb=e.target.closest('[data-fl]');if(fb)return applyPreset(fb.dataset.fl);
  const mb=e.target.closest('[data-mode]');if(mb){const T=E.tools.retouch;if(T){E.opt.rmode=mb.dataset.mode;if(!getSel()||getSel().type!=='image')PW.toast('Select a picture layer first');setTool('retouch');}return;}
  const b=e.target.closest('[data-do]');if(!b)return;const a=b.dataset.do,L=getSel();
  if(a==='crop')setTool('crop');
  else if(a==='rotL')rotLayer(-90);else if(a==='rotR')rotLayer(90);
  else if(a==='flipH')flipLayer('h');else if(a==='flipV')flipLayer('v');
  else if(a==='rotCL')rotateCanvas(-1);else if(a==='rotCR')rotateCanvas(1);
  else if(a==='resize'){const w=Math.max(50,Math.min(6000,+$('#rsW',groupsEl).value||D.w)),h=Math.max(50,Math.min(6000,+$('#rsH',groupsEl).value||D.h));resizeTo(w,h);setSizeSel();syncGroups();}
  else if(a==='resetAdj'){if(!L)return;const f=PW.fxOf(L);PW.FX_ADJ.forEach(k=>delete f[k]);delete f.preset;commit();draw();syncGroups();}
  else if(a==='autoEnhance'){if(E.autoEnhance)E.autoEnhance();}
  else if(a==='resetFx'){if(!L)return;L.fx={};delete L.blend;delete L.mask;commit();draw();syncGroups();}
  else if(a==='bgremove'){if(E.removeBg)E.removeBg();}
  else if(a==='addLayer'){const n=E.newPaintLayer();commit();refresh();buildProps();PW.toast('Paint layer added. Use the Brush to draw on it.');}
  else if(a==='delLayer')delSel();else if(a==='dupLayer')dupSel();
  else if(a==='group')groupSel(true);else if(a==='ungroup')groupSel(false);
  else if(a==='export')exportAs($('#exFmt').value,+$('#exQ').value);
});

/* ---------- undo / keyboard ---------- */
$('#undo').onclick=()=>go(hpos-1);$('#redo').onclick=()=>go(hpos+1);
const DEFKEYS={move:'v',crop:'c',select:'m',brush:'b',eraser:'e',text:'t',shape:'u',retouch:'r',pencil:'n',airbrush:'a',bucket:'k',gradient:'g',picker:'i'};
function toolKeys(){const k=PW.prefs().keys||{},o={};Object.keys(DEFKEYS).forEach(t=>{const c=String(k[t]||DEFKEYS[t]).toLowerCase().slice(0,1);o[c]=t;});return o;}
document.addEventListener('keydown',e=>{
  const tag=(e.target.tagName||'').toLowerCase();if(tag==='input'||tag==='textarea'||tag==='select'||e.target.isContentEditable)return;
  const L=getSel(),k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
  if(e.code==='Space'){spaceDown=true;vp.classList.add('pan');e.preventDefault();return;}
  if(mod&&k==='z'){e.preventDefault();go(e.shiftKey?hpos+1:hpos-1);}
  else if(mod&&k==='y'){e.preventDefault();go(hpos+1);}
  else if(mod&&k==='s'){e.preventDefault();$('#saveBtn').click();}
  else if(mod&&k==='d'){e.preventDefault();dupSel();}
  else if(mod&&k==='g'){e.preventDefault();groupSel(!e.shiftKey);}
  else if(mod&&(k==='0')){e.preventDefault();setZoom(null);}
  else if(mod&&(k==='1')){e.preventDefault();setZoom(100);}
  else if(mod&&(k==='='||k==='+')){e.preventDefault();$('#zIn').click();}
  else if(mod&&k==='-'){e.preventDefault();$('#zOut').click();}
  else if(!mod&&toolKeys()[k]){setTool(toolKeys()[k]);}
  else if(e.key==='Escape'){const T=E.tools[tool];if(T&&T.cancel)T.cancel();else if(tool!=='move')setTool('move');else{E.sel=null;selectLayer(null);}drawOverlay();}
  else if(e.key==='Enter'){const T=E.tools[tool];if(T&&T.apply){e.preventDefault();T.apply();}}
  else if(e.key==='['||e.key===']'){const o=E.opt;const key={eraser:'esize',pencil:'psize',airbrush:'asize',retouch:'rsize'}[tool]||'size';o[key]=Math.max(2,(o[key]||40)+(e.key===']'?8:-8));syncOpts();drawOverlay();}
  else if(L&&!L.locked&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();if(E.sel&&L.type==='image'&&E.tools.select&&E.tools.select.clearSel){E.tools.select.clearSel();}else delSel();}
  else if(L&&!L.locked&&e.key.startsWith('Arrow')){e.preventDefault();const s=e.shiftKey?20:2;movers().forEach(L=>{if(e.key==='ArrowLeft')L.x-=s;if(e.key==='ArrowRight')L.x+=s;if(e.key==='ArrowUp')L.y-=s;if(e.key==='ArrowDown')L.y+=s;});draw();clearTimeout(go._t);go._t=setTimeout(commit,400);}
});
document.addEventListener('keyup',e=>{if(e.code==='Space'){spaceDown=false;if(!pan)vp.classList.remove('pan');}});
$('#dname').oninput=e=>{D.name=e.target.value;};

/* ---------- login gate, export, save, share ---------- */
function needLogin(why){
  if(PW.auth.current())return false;
  try{sessionStorage.setItem('pw_draft',JSON.stringify(clone(D)));}catch(e){}
  location.href='login.html?why='+why+'&next='+encodeURIComponent('editor.html?draft=1');return true;
}
async function renderOut(scale){await PW.ensureFonts(D);const mp=Math.sqrt(16e6/(D.w*D.h));scale=Math.min(scale,mp);const c=document.createElement('canvas');c.width=Math.round(D.w*scale);c.height=Math.round(D.h*scale);PW.renderDesign(c,D,{exp:true});return c;}
const fname=ext=>(D.name||'poster').replace(/[^\wऀ-෿\- ]+/g,'').trim().replace(/\s+/g,'-')+'.'+ext;
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
const blobOf=(c,type,q)=>new Promise(r=>c.toBlob(r,type,q));
async function exportAs(kind,scale){
  if(needLogin('download'))return;
  const isYt=kind==='yt';if(isYt)kind='jpg';
  const sc=isYt?1:(scale||+(PW.prefs().quality||2));selectLayer(null);PW.toast('Preparing your image…',1500);
  const c=await renderOut(sc);
  if(kind==='png')dl(await blobOf(c,'image/png'),fname('png'));
  else if(kind==='webp'){const b=await blobOf(c,'image/webp',.92);dl(b,fname(b&&b.type==='image/webp'?'webp':'png'));}
  else if(kind==='jpg'){const f=document.createElement('canvas');f.width=c.width;f.height=c.height;const x=f.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,f.width,f.height);x.drawImage(c,0,0);let q=.93,bl=await blobOf(f,'image/jpeg',q);if(isYt)while(bl.size>1.95e6&&q>.4){q-=.07;bl=await blobOf(f,'image/jpeg',q);}dl(bl,fname('jpg'));if(isYt)PW.toast('YouTube-ready JPG: '+(bl.size/1e6).toFixed(2)+' MB (limit 2 MB)',4000);}
  else{await loadJsPdf();const{jsPDF}=window.jspdf;const pdf=new jsPDF({orientation:D.w>D.h?'l':'p',unit:'px',format:[D.w,D.h],compress:true});pdf.addImage(c.toDataURL('image/jpeg',.93),'JPEG',0,0,D.w,D.h);pdf.save(fname('pdf'));}
  if(!isYt)PW.toast('Downloaded ✓');
}
function loadJsPdf(){return new Promise((res,rej)=>{if(window.jspdf)return res();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=res;s.onerror=()=>{PW.toast('Could not load the PDF tool. Check your internet and retry.');rej();};document.head.appendChild(s);});}
$('#dlBtn').onclick=()=>exportAs('png');
document.addEventListener('click',e=>{if(!e.target.closest('.mn'))$$('.mn.open').forEach(m=>m.classList.remove('open'));});
if($('#safeBtn'))$('#safeBtn').onclick=()=>{safeOn=!safeOn;updSafe();drawOverlay();};
async function shareLink(){
  if(needLogin('share'))return;if(!PW.db.share)return PW.toast('Share links need an online account. Try again when you are connected.',4000);
  try{PW.toast('Creating link…');selectLayer(null);const c=await renderOut(.3),t=document.createElement('canvas');t.width=360;t.height=Math.round(360*D.h/D.w);t.getContext('2d').drawImage(c,0,0,t.width,t.height);
    const tok=await PW.db.share({id:D.id,name:D.name||'Untitled poster',design:clone(D),thumb:t.toDataURL('image/jpeg',.75)}),url=location.origin+location.pathname.replace(/[^/]*$/,'')+'share.html?s='+tok;
    try{await navigator.clipboard.writeText(url);PW.toast('Link copied. Anyone with it can view a snapshot and make their own copy.',5000);}catch(x){prompt('Copy this link:',url);}
    if(navigator.share){try{await navigator.share({title:D.name,text:'See my design on Chitrakaram',url});}catch(x){}}
  }catch(x){PW.toast('Could not create the link: '+(x.message||'please try again'),4500);}
}
async function doShare(){
  if(needLogin('share'))return;selectLayer(null);const c=await renderOut(1),b=await blobOf(c,'image/png'),f=new File([b],fname('png'),{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:D.name,text:'Made with Chitrakaram'});return;}catch(e){if(e.name==='AbortError')return;}}
  dl(b,fname('png'));window.open('https://wa.me/?text='+encodeURIComponent('Check out my design, made with Chitrakaram! '+PW.CONFIG.url),'_blank');
  PW.toast('Image downloaded. Attach it in WhatsApp.');
}
$('#shareBtn').onclick=doShare;
async function doSave(q){
  const quiet=q===true;if(quiet){if(!PW.auth.current())return;}else if(needLogin('save'))return;const u=PW.auth.current();
  if(!quiet)selectLayer(null);const c=await renderOut(.3),t=document.createElement('canvas');t.width=360;t.height=Math.round(360*D.h/D.w);t.getContext('2d').drawImage(c,0,0,t.width,t.height);
  try{await PW.db.put({id:D.id,owner:u.email,name:D.name||'Untitled poster',design:clone(D),thumb:t.toDataURL('image/jpeg',.75),updated:Date.now()});if(!quiet)PW.toast('Saved to My designs ✓');if(E.onSaved)E.onSaved();document.dispatchEvent(new Event('pw-saved'));return true;}
  catch(e){if(!quiet)PW.toast('Could not save: '+(e.message||'please try again'),4000);return false;}
}
$('#saveBtn').onclick=()=>doSave();
window.addEventListener('resize',()=>{if(D)fit();});
if('ResizeObserver' in window)new ResizeObserver(()=>{if(D)fit();}).observe(vp);

/* ---------- menus ---------- */
const gOpen=id=>{const g=$('.grp[data-g="'+id+'"]',groupsEl);if(g){g.open=true;g.scrollIntoView({block:'nearest'});}};
const MENUS=[
 ['File',[['New blank canvas',newBlank],['Start screen…',()=>PW.showStart&&PW.showStart()],['Open image…',openImage],['Add image as layer…',()=>$('#addImg').click()],'-',['Save',doSave,'Ctrl S'],['Share',doShare],'-',['Export PNG',()=>exportAs('png')],['Export JPG',()=>exportAs('jpg')],['Export WebP',()=>exportAs('webp')],['Export PDF',()=>exportAs('pdf')]]],
 ['Edit',[['Undo',()=>go(hpos-1),'Ctrl Z'],['Redo',()=>go(hpos+1),'Ctrl Y'],'-',['Duplicate layer',dupSel,'Ctrl D'],['Delete layer',delSel,'Del'],['Deselect',()=>{E.sel=null;selectLayer(null);},'Esc']]],
 ['Image',[['Crop canvas',()=>setTool('crop'),'C'],['Resize canvas…',()=>{gOpen('essentials');$('#rsW',groupsEl).focus();}],'-',['Rotate canvas 90° ↻',()=>rotateCanvas(1)],['Rotate canvas 90° ↺',()=>rotateCanvas(-1)],['Flip canvas horizontally',()=>flipCanvas('h')],['Flip canvas vertically',()=>flipCanvas('v')],'-',['Adjustments',()=>gOpen('adjust')],['Filters',()=>gOpen('filters')]]],
 ['Layer',[['New paint layer',()=>{E.newPaintLayer();commit();refresh();buildProps();}],['Add heading',()=>$('#addHead').click()],['Add rectangle',()=>$('#addRect').click()],['Add photo frame',()=>{setTab('frames');}],'-',['Group selected',()=>groupSel(true),'Ctrl G'],['Ungroup',()=>groupSel(false)],['Bring forward',()=>{const L=getSel();if(!L)return;const i=D.layers.indexOf(L);if(i<D.layers.length-1){[D.layers[i],D.layers[i+1]]=[D.layers[i+1],D.layers[i]];commit();draw();renderLayers();}}],['Send backward',()=>{const L=getSel();if(!L)return;const i=D.layers.indexOf(L);if(i>0){[D.layers[i],D.layers[i-1]]=[D.layers[i-1],D.layers[i]];commit();draw();renderLayers();}}],['Show / hide layer',()=>{const L=getSel();if(L){L.hidden=!L.hidden;commit();draw();renderLayers();}}],['Lock / unlock layer',()=>{const L=getSel();if(L){L.locked=!L.locked;commit();renderLayers();}}]]],
 ['View',[['Zoom in',()=>$('#zIn').click(),'Ctrl +'],['Zoom out',()=>$('#zOut').click(),'Ctrl −'],['Fit to screen',()=>setZoom(null),'Ctrl 0'],['Actual size (100%)',()=>setZoom(100),'Ctrl 1'],'-',['Toggle rulers',()=>{stage.classList.toggle('noruler');setTimeout(()=>{fit();},0);}],['Toggle grid',()=>{gridOn=!gridOn;drawOverlay();}]]],
 ['Help',[['User manual\u2026',()=>window.open('about.html#manual','_blank')],['Find a tool (Ctrl+K)',()=>{const b=document.getElementById('cmdOpen');b&&b.click();}],['Keyboard shortcuts',()=>PW.toast('V Move · C Crop · M Select · B Brush · E Eraser · T Text · U Shape · R Retouch · [ ] brush size · Space+drag pan · Ctrl+K commands',7000)],['About the effects',()=>PW.toast('Adjust, Filters and Effects apply to the selected layer and can be undone.',5000)]]]
];
function renderMenus(){$('#menubar').innerHTML=MENUS.map((m,i)=>`<div class="mn" data-m="${i}"><button type="button">${m[0]}</button><div class="mnpop">${m[1].map((x,j)=>x==='-'?'<hr>':`<button type="button" data-i="${j}">${x[0]}${x[2]?'<kbd>'+x[2]+'</kbd>':''}</button>`).join('')}</div></div>`).join('');}
renderMenus();
$('#menubar').addEventListener('click',e=>{const mn=e.target.closest('.mn');if(!mn)return;const it=e.target.closest('.mnpop button');
  if(it){mn.classList.remove('open');MENUS[+mn.dataset.m][1][+it.dataset.i][1]();return;}
  const was=mn.classList.contains('open');$$('.mn.open').forEach(m=>m.classList.remove('open'));if(!was)mn.classList.add('open');e.stopPropagation();});
$('#menubar').addEventListener('mouseover',e=>{const mn=e.target.closest('.mn');if(mn&&!mn.classList.contains('open')&&$('.mn.open')){$$('.mn.open').forEach(m=>m.classList.remove('open'));mn.classList.add('open');}});

/* owner: publish as template */
let tplEditId=null;
(function(){
  const u=PW.auth.current();if(!(u&&PW.backend&&PW.backend.on))return;
  const btn=$('#pubBtn'),dlg=$('#pubDlg');btn.hidden=false;
  $('#pubCat').innerHTML=PW.CATEGORIES.map(c=>`<option>${c[0]}</option>`).join('');
  $('#pubLang').innerHTML=Object.keys(PW.LANGS).map(k=>`<option value="${k}">${PW.LANGS[k].label}</option>`).join('');
  btn.onclick=()=>{
    selectLayer(null);$('#pubName').value=(D.name||'').replace(/ poster$/,'');$('#pubErr').textContent='';
    const r=tplEditId&&PW.CUSTOM['c:'+tplEditId];if(r){$('#pubCat').value=r.category;$('#pubLang').value=r.lang;$('#pubName').value=r.name;}
    $('#pubGo').textContent=tplEditId?'Update template':'Publish';dlg.showModal();
  };
  $('#pubCancel').onclick=()=>dlg.close();
  $('#pubGo').onclick=async()=>{
    const name=$('#pubName').value.trim();if(!name){$('#pubErr').textContent='Give the template a name.';return;}
    const row={name,category:$('#pubCat').value,lang:$('#pubLang').value,design:clone(D),published:true,author:(u.name||'').slice(0,80)},sb=PW.backend.client;
    $('#pubGo').disabled=true;
    let r=tplEditId?await sb.from('templates').update(row).eq('id',tplEditId).select('id').single():await sb.from('templates').insert(row).select('id').single();
    $('#pubGo').disabled=false;
    if(r.error){$('#pubErr').textContent=r.error.message;return;}
    tplEditId=r.data.id;dlg.close();await PW.reloadCustom();tRender(true);PW.toast('Published. Everyone can now find it in Templates.');
  };
})();


/* command bar (Ctrl K) */
const cmdk=$('#cmdk'),cmdQ=$('#cmdQ'),cmdList=$('#cmdList');let cmds=[],cmdSel=0;
function buildCmds(){
  const c=[];const A=(t,k,f)=>c.push({t,k:k||'',f});
  A('Add heading','add text title',()=>$('#addHead').click());A('Add subheading','add text',()=>$('#addSub').click());A('Add script text','add font',()=>$('#addScript').click());A('Add Hindi text','add हिन्दी',()=>$('#addHindi').click());
  A('Add rectangle','add shape box',()=>$('#addRect').click());A('Add circle','add shape',()=>$('#addCircle').click());A('Add ring','add shape outline',()=>$('#addRing').click());A('Add line','add shape divider',()=>$('#addLine').click());
  A('Upload photo or logo','add image picture',()=>$('#addImg').click());A('Photo as background','add image',()=>$('#addBgImg').click());
  A('Undo','back',()=>$('#undo').click());A('Redo','forward',()=>$('#redo').click());
  A('Duplicate selected layer','copy',dupSel);A('Delete selected layer','remove',delSel);
  A('Centre selected layer','align middle',()=>{const L=getSel();if(!L)return PW.toast('Select a layer first');L.x=D.w/2;commit();draw();buildProps(true);});
  A('Show / hide selected layer','visibility',()=>{const L=getSel();if(!L)return PW.toast('Select a layer first');L.hidden=!L.hidden;commit();draw();renderLayers();});
  A('Lock / unlock selected layer','lock',()=>{const L=getSel();if(!L)return PW.toast('Select a layer first');L.locked=!L.locked;commit();renderLayers();});
  SIZES.forEach(s=>A('Resize: '+s[0],'size canvas '+s[1]+'x'+s[2],()=>{$('#sizeSel').value=s[1]+'x'+s[2];resizeTo(s[1],s[2]);updSafe();setSizeSel();}));
  [['uploads','Uploads'],['templates','Templates'],['text','Text'],['elements','Elements'],['shapes','Shapes'],['stickers','Stickers'],['frames','Frames'],['bg','Backgrounds'],['projects','Projects']].forEach(x=>A('Open panel: '+x[1],'tab go',()=>setTab(x[0])));[['move','Move'],['crop','Crop'],['select','Select'],['brush','Brush'],['eraser','Eraser'],['text','Text tool'],['shape','Shape tool'],['retouch','Retouch']].forEach(x=>A('Tool: '+x[1],'tool',()=>setTool(x[0])));[['adjust','Adjust'],['filters','Filters'],['effects','Effects'],['layers','Layers'],['remove','Remove'],['export','Export']].forEach(x=>A('Open group: '+x[1],'panel right',()=>gOpen(x[0])));
  PW.THEMES.forEach(t=>A('Theme: '+t[1],'colour dark light',()=>PW.setTheme(t[0])));
  A('Download PNG','export save image',()=>{if(!needLogin('download'))exportAs('png');});A('Download JPG','export',()=>{if(!needLogin('download'))exportAs('jpg');});A('Download PDF','export print',()=>{if(!needLogin('download'))exportAs('pdf');});
  A('Save to My designs','store',()=>$('#saveBtn').click());A('Share on WhatsApp','send',()=>$('#shareBtn').click());A('Copy share link','link cloud',shareLink);
  if(D&&D.w===1280&&D.h===720)A('Toggle YouTube safe zone','youtube guide',()=>$('#safeBtn').click());
  return c;
}
function cmdRender(){const q=cmdQ.value.toLowerCase().trim();
  let list=cmds.filter(x=>!q||(x.t+' '+x.k).toLowerCase().includes(q));cmdList.innerHTML='';
  const tl=PW.toolSearch&&q.length>1?PW.toolSearch.query(q):[];if(tl.length)list=tl.concat(list.filter(c=>!tl.some(t=>t.norm===c.t.toLowerCase())));list=list.slice(0,40);
  if(q.length>1)list.push({t:'Search templates for “'+cmdQ.value.trim()+'”',k:'',f:()=>{$('#tQ').value=cmdQ.value.trim();tf.q=cmdQ.value.trim();tRender(true);setTab('templates');},hint:'templates'});
  cmdSel=Math.min(cmdSel,Math.max(0,list.length-1));cmdList._items=list;
  if(!list.length){cmdList.innerHTML='<li class="none">No match</li>';return;}
  list.forEach((x,i)=>{const li=document.createElement('li');li.setAttribute('role','option');li.className=i===cmdSel?'on':'';li.innerHTML='<span></span><small></small>';li.firstChild.textContent=x.t;if(x.path){const pp=document.createElement('i');pp.className='cmdp';pp.textContent=x.path;li.firstChild.appendChild(pp);}li.lastChild.textContent=x.hint||'';li.onclick=()=>cmdRun(x);cmdList.appendChild(li);});
}
function cmdRun(x){cmdClose();x.f();}
function cmdOpen(){cmds=buildCmds();cmdQ.value='';cmdSel=0;cmdk.classList.add('open');cmdRender();setTimeout(()=>cmdQ.focus(),0);}
function cmdClose(){cmdk.classList.remove('open');}
$('#cmdOpen').onclick=cmdOpen;
cmdk.addEventListener('mousedown',e=>{if(e.target===cmdk)cmdClose();});
cmdQ.addEventListener('input',()=>{cmdSel=0;cmdRender();});
cmdQ.addEventListener('keydown',e=>{const n=(cmdList._items||[]).length;
  if(e.key==='ArrowDown'){e.preventDefault();cmdSel=(cmdSel+1)%Math.max(1,n);cmdRender();}
  else if(e.key==='ArrowUp'){e.preventDefault();cmdSel=(cmdSel-1+n)%Math.max(1,n);cmdRender();}
  else if(e.key==='Enter'){e.preventDefault();const x=(cmdList._items||[])[cmdSel];if(x)cmdRun(x);}
  else if(e.key==='Escape'){e.preventDefault();cmdClose();}
});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();cmdk.classList.contains('open')?cmdClose():cmdOpen();}});



/* ---------- extended API for js/workspace.js and js/project.js ---------- */
Object.defineProperties(E,{selIds:{get:()=>selIds},hpos:{get:()=>hpos},snapOn:{get:()=>snapOn}});
Object.assign(E,{
  shareLink:()=>shareLink(),
  setSel(ids){selIds=new Set(ids);selId=ids.length?ids[ids.length-1]:null;drawOverlay();buildProps();renderLayers();status();},
  setTab:t=>setTab(t),gOpen:id=>gOpen(id),fit:()=>fit(),zoom:p=>setZoom(p),setSizeSel:()=>setSizeSel(),syncBg:()=>syncBg(),
  addImage:(s,w,h,bg)=>addImage(s,w,h,bg),clone:o=>clone(o),movers:()=>movers(),
  undo:()=>go(hpos-1),redo:()=>go(hpos+1),hist:()=>hist,go:n=>go(n),saveQuiet:()=>doSave(true),applyPreset:id=>applyPreset(id),
  menus:MENUS,renderMenus:()=>renderMenus(),
  renderOut:s=>renderOut(s),fname:e=>fname(e),dl:(b,n)=>dl(b,n),blobOf:(c,t,q)=>blobOf(c,t,q),loadJsPdf:()=>loadJsPdf(),needLogin:w=>needLogin(w),exportAs:(k,s)=>exportAs(k,s),
  toggle(k){if(k==='grid')gridOn=!gridOn;else if(k==='snap')snapOn=!snapOn;else if(k==='guides')guidesOn=!guidesOn;drawOverlay();return k==='grid'?gridOn:k==='snap'?snapOn:guidesOn;},
  /* replace the whole design (opening a project file, restoring an autosave) */
  setDoc(d,name){d.layers.forEach(l=>{if(!l.id)l.id=PW.uid();});if(!d.id)d.id=PW.uid();D=d;selId=null;selIds=new Set();hist=[];hpos=-1;$('#dname').value=D.name||'';setSizeSel();syncBg();commit();setZoom(null);refresh();buildProps();PW.ensureFonts(D).then(draw);},
  /* anything that changes the document calls this so autosave can follow */
  onChange:null
});
const _commit=commit;commit=function(){_commit();if(E.onChange)E.onChange();document.dispatchEvent(new Event('pw-change'));};

/* ---------- init ---------- */
async function init(){
  await PW.customReady;
  let d=null,fromDraft=false,pendingAct='';
  try{
    if(P.get('d')){const r=await PW.db.get(P.get('d')),u=PW.auth.current();if(r&&u&&r.owner===u.email)d=r.design;}
    else if(P.get('open')&&PW.takeStash){const o=await PW.takeStash();if(o&&o.design){d=o.design;pendingAct=o.action||'';}}
    else if(P.get('draft')){d=JSON.parse(sessionStorage.getItem('pw_draft'));sessionStorage.removeItem('pw_draft');fromDraft=!!d;}
    else if(P.get('tpl')&&PW.CUSTOM['c:'+P.get('tpl')]){const rr=PW.CUSTOM['c:'+P.get('tpl')],uu=PW.auth.current();if(uu&&(rr.created_by===uu.id||uu.admin))tplEditId=P.get('tpl');d=PW.buildTemplate('c:'+P.get('tpl'));}
    else if(P.get('t'))d=PW.buildTemplate(P.get('t'));
  }catch(e){}
  if(!d){d={v:1,id:PW.uid(),name:'Untitled',w:1080,h:1350,bg:{c1:'#ffffff',c2:'#ffffff',angle:160,pattern:{kind:'none',color:'#000000',alpha:.15,scale:1}},layers:[]};E.needStart=true;}
  d.layers.forEach(l=>{if(!l.id)l.id=PW.uid();});if(!d.id)d.id=PW.uid();
  D=d;
  const pr=PW.prefs();if(!P.get('d')&&!P.get('draft')&&!P.get('open')&&!P.get('t')&&!P.get('tpl')){const z=String(pr.size||'').split('x').map(Number);if(z[0]>=50&&z[1]>=50&&(z[0]!==D.w||z[1]!==D.h))resizeTo(z[0],z[1],true);}
  if(pr.quality&&$('#expScale'))$('#expScale').value=pr.quality;if(pr.rulers===false)stage.classList.add('noruler');if(pr.grid)gridOn=true;
  setSizeSel();
  $('#dname').value=D.name||'';swatches();syncBg();buildGroups();tRender(true);setTab('templates');commit();fit();refresh();buildProps();setTool('move');if(P.get('t')&&PW.templateLoaded)PW.templateLoaded(P.get('t'),true);
  if(fromDraft)PW.toast('Welcome! Your design is ready. Press Export.',4000);
  if(pendingAct)setTimeout(()=>{const im=D.layers.find(l=>l.type==='image'||l.type==='slot');if(im){selId=im.id;selIds=new Set([im.id]);refresh();buildProps();}
    const A={enhance:()=>E.autoEnhance&&E.autoEnhance(),filters:()=>{setTab('templates');gOpen('filters');},adjust:()=>gOpen('adjust'),retouch:()=>{setTool('retouch');gOpen('retouch');},crop:()=>setTool('crop'),remove:()=>gOpen('remove'),resize:()=>E.openCanvasSize&&E.openCanvasSize()};
    if(A[pendingAct])A[pendingAct]();},350);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

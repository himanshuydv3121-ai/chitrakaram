(function(){
const PW=window.PW,$=PW.$,$$=PW.$$;
const P=new URLSearchParams(location.search);
const cv=$('#cv'),ov=$('#ov'),stage=$('#stage'),props=$('#props'),edEl=$('#ed');
let D,selId=null,hist=[],hpos=-1,cssScale=1,drag=null,guides={x:false,y:false};
const dpr=Math.min(window.devicePixelRatio||1,2);
const SIZES=[['Instagram post 1080×1350',1080,1350],['Square 1080×1080',1080,1080],['Story / WhatsApp status 1080×1920',1080,1920],['Landscape banner 1920×1080',1920,1080],['A4 print 1240×1754',1240,1754],['A3 print 1754×2480',1754,2480],['YouTube thumbnail 1280×720',1280,720],['Business card 1050×600',1050,600],['Flashcard 1200×800',1200,800],['Facebook cover 1640×624',1640,624],['Wallpaper 1080×2340',1080,2340]];
const EMOJI=['🎉','🎂','🎁','🪔','🌸','🌼','❤️','⭐','✨','🔥','🏏','⚽','🥁','🕉️','☪️','✝️','🙏','🇮🇳','🌙','☀️','🌈','🎈','🎶','🏆','💐','🍰','🍕','🍔','📣','💰','📢','🎓','🧘','🚩','🪁','🌾','💍','👶','🏠','🌳','💧','🩸','🎵','📸','🛍️','🏷️','⚡','💯','👍','😊'];
const clone=o=>JSON.parse(JSON.stringify(o,(k,v)=>k[0]==='_'?undefined:v));
const getSel=()=>D&&D.layers.find(l=>l.id===selId);
const rad=d=>d*Math.PI/180;

/* history */
function commit(){const s=JSON.stringify(clone(D));if(hist[hpos]===s)return;hist=hist.slice(0,hpos+1);hist.push(s);if(hist.length>80)hist.shift();hpos=hist.length-1;updUndo();}
function updUndo(){$('#undo').disabled=hpos<=0;$('#redo').disabled=hpos>=hist.length-1;}
function go(n){if(n<0||n>=hist.length)return;hpos=n;D=JSON.parse(hist[n]);if(!getSel())selId=null;setSizeSel();$('#dname').value=D.name||'';fit();refresh();buildProps();updUndo();}

/* canvas */
function fit(){
  const aw=Math.max(120,stage.clientWidth-32),ah=Math.max(120,stage.clientHeight-32);
  cssScale=Math.min(aw/D.w,ah/D.h);
  const cw=Math.round(D.w*cssScale),ch=Math.round(D.h*cssScale);
  cv.style.width=ov.style.width=cw+'px';cv.style.height=ov.style.height=ch+'px';
  cv.width=ov.width=Math.round(cw*dpr);cv.height=ov.height=Math.round(ch*dpr);
  draw();
}
function draw(){PW.renderDesign(cv,D);drawOverlay();}
function refresh(){draw();PW.ensureFonts(D).then(draw);renderLayers();}
PW.onImage=()=>{if(D)draw();};
let safeOn=false;
function updSafe(){const b=$('#safeBtn');if(!b)return;const yt=D&&D.w===1280&&D.h===720;b.hidden=!yt;if(!yt)safeOn=false;b.classList.toggle('on',safeOn);const e=$('#ytExp');if(e)e.hidden=!yt;}
function drawOverlay(){
  const c=ov.getContext('2d'),s=ov.width/D.w,u=1/cssScale;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,ov.width,ov.height);c.setTransform(s,0,0,s,0,0);
  if(safeOn&&D.w===1280&&D.h===720){c.fillStyle='rgba(255,45,149,.28)';c.fillRect(1280-260,720-86,260,86);c.strokeStyle='#FF2D95';c.lineWidth=2*u;c.setLineDash([10*u,8*u]);c.strokeRect(40,40,1200,640);c.setLineDash([]);c.fillStyle='#fff';c.font='600 '+(18*u)+'px sans-serif';c.fillText('Time badge',1280-200,720-36);c.fillText('Keep text inside the dashed box',54,66);}
  if(drag&&(guides.x||guides.y)){c.strokeStyle='#FF2D95';c.lineWidth=1.5*u;c.setLineDash([8*u,6*u]);
    if(guides.x){c.beginPath();c.moveTo(D.w/2,0);c.lineTo(D.w/2,D.h);c.stroke();}
    if(guides.y){c.beginPath();c.moveTo(0,D.h/2);c.lineTo(D.w,D.h/2);c.stroke();}c.setLineDash([]);}
  const L=getSel();if(!L)return;
  const b=PW.layerBox(L);c.save();c.translate(L.x,L.y);c.rotate(rad(L.rot||0));
  c.strokeStyle='#1E90FF';c.lineWidth=2*u;c.strokeRect(-b.w/2,-b.h/2,b.w,b.h);
  c.fillStyle='#fff';const hs=14*u;
  c.beginPath();c.moveTo(0,-b.h/2);c.lineTo(0,-b.h/2-34*u);c.stroke();
  c.beginPath();c.arc(0,-b.h/2-34*u,hs*.6,0,7);c.fill();c.stroke();
  c.fillRect(b.w/2-hs/2,b.h/2-hs/2,hs,hs);c.strokeRect(b.w/2-hs/2,b.h/2-hs/2,hs,hs);
  c.restore();
}
function toDesign(e){const r=ov.getBoundingClientRect();return{x:(e.clientX-r.left)/cssScale,y:(e.clientY-r.top)/cssScale};}
function local(L,p){const a=-rad(L.rot||0),dx=p.x-L.x,dy=p.y-L.y;return{x:dx*Math.cos(a)-dy*Math.sin(a),y:dx*Math.sin(a)+dy*Math.cos(a)};}
ov.addEventListener('pointerdown',e=>{
  const p=toDesign(e),u=1/cssScale,L=getSel();
  if(L){const q=local(L,p),b=PW.layerBox(L),t=22*u;
    if(Math.hypot(q.x-b.w/2,q.y-b.h/2)<t){drag={m:'size',L};ov.setPointerCapture(e.pointerId);return;}
    if(Math.hypot(q.x,q.y+b.h/2+34*u)<t){drag={m:'rot',L};ov.setPointerCapture(e.pointerId);return;}}
  const h=PW.hitLayer(D,p.x,p.y,4*u);
  if(h){selectLayer(h.id,true);drag={m:'move',L:h,ox:p.x-h.x,oy:p.y-h.y,moved:false};ov.setPointerCapture(e.pointerId);}
  else{selectLayer(null);}
});
ov.addEventListener('pointermove',e=>{
  if(!drag)return;const p=toDesign(e),L=drag.L;
  if(drag.m==='move'){let x=p.x-drag.ox,y=p.y-drag.oy;guides.x=Math.abs(x-D.w/2)<10;guides.y=Math.abs(y-D.h/2)<10;if(guides.x)x=D.w/2;if(guides.y)y=D.h/2;L.x=x;L.y=y;drag.moved=true;}
  else if(drag.m==='size'){const q=local(L,p);
    if(L.type==='text')L.w=Math.max(60,q.x*2);
    else if(L.type==='image'){const ar=L.h/L.w;L.w=Math.max(30,q.x*2);L.h=L.w*ar;}
    else{L.w=Math.max(10,q.x*2);L.h=Math.max(10,q.y*2);}drag.moved=true;}
  else if(drag.m==='rot'){let a=Math.atan2(p.x-L.x,-(p.y-L.y))*180/Math.PI;if(!e.altKey)for(const s of[0,45,90,135,180,-45,-90,-135,-180])if(Math.abs(a-s)<3)a=s;L.rot=Math.round(a*10)/10;drag.moved=true;}
  draw();
});
function endDrag(){if(!drag)return;const m=drag.moved,dl=drag.L,dm=drag.m;drag=null;if(!m&&dm==='move'&&dl&&dl.type==='slot'&&!dl.src){guides={x:false,y:false};drawOverlay();fillSlot(dl);return;}guides={x:false,y:false};if(m){commit();buildProps(true);}drawOverlay();}
ov.addEventListener('pointerup',endDrag);ov.addEventListener('pointercancel',endDrag);

function selectLayer(id,fromCanvas){
  const changed=selId!==id;selId=id;drawOverlay();if(changed){buildProps();renderLayers();}
  if(id&&fromCanvas&&matchMedia('(max-width:1000px)').matches&&false)setTab('edit');
}
function setTab(t){edEl.dataset.tab=t;$$('.ed-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));}
$$('.ed-tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));

/* layers */
function addLayer(L,centre){if(centre!==false){L.x=L.x==null?D.w/2:L.x;L.y=L.y==null?D.h/2:L.y;}D.layers.push(L);selId=L.id;commit();refresh();buildProps();if(matchMedia('(max-width:1000px)').matches)setTab('edit');}
function addText(o){const t=PW.newText(Object.assign({x:D.w/2,y:D.h/2,w:D.w*.8,size:Math.round(D.w*.075),color:'#ffffff',shadow:{on:true,color:'#00000066',blur:10,x:0,y:4}},o));PW.loadFont(t.font,t.text).then(draw);addLayer(t);}
function pickFile(cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const m=1600,k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL(f.type==='image/png'?'image/png':'image/jpeg',.88),c.width,c.height);};im.src=r.result;};r.readAsDataURL(f);};i.click();}
function fillSlot(L){pickFile((src)=>{L.src=src;L.zoom=1;L.px=0;L.py=0;commit();refresh();buildProps(true);});}
function addImage(src,w,h,asBg){const k=asBg?Math.max(D.w/w,D.h/h):Math.min(D.w*.6/w,D.h*.5/h);const L={id:PW.uid(),type:'image',src,x:D.w/2,y:D.h/2,w:w*k,h:h*k,rot:0,opacity:1,radius:0};if(asBg){D.layers.unshift(L);selId=L.id;commit();refresh();buildProps();}else addLayer(L);}


/* layers panel */
const LIC={text:'T',rect:'▭',circle:'◯',image:'▣',slot:'🖼'};
function lname(L){if(L.type==='text')return (L.text||'Empty text').replace(/\s+/g,' ').slice(0,28);if(L.type==='slot')return L.src?'Photo':'Photo frame';if(L.type==='image')return 'Picture';return L.type==='circle'?'Circle':'Shape';}
function renderLayers(){const el=$('#lyrs');if(!el||!D)return;el.innerHTML='';
  if(!D.layers.length){el.innerHTML='<p class="lyrs-empty">No layers yet. Use Add to insert text, shapes or photos.</p>';return;}
  for(let i=D.layers.length-1;i>=0;i--){const L=D.layers[i];
    const r=document.createElement('div');r.className='lyr'+(L.id===selId?' on':'')+(L.hidden?' off':'');r.dataset.id=L.id;
    r.innerHTML='<span class="ic">'+(LIC[L.type]||'•')+'</span><span class="lt"></span><span class="la"><button type="button" data-a="vis" title="Show / hide" aria-label="Show or hide layer">'+(L.hidden?'🚫':'👁')+'</button><button type="button" data-a="lock" title="Lock / unlock" aria-label="Lock or unlock layer" class="'+(L.locked?'act':'')+'">'+(L.locked?'🔒':'🔓')+'</button><button type="button" data-a="up" title="Bring forward" aria-label="Bring forward">▲</button><button type="button" data-a="dn" title="Send back" aria-label="Send back">▼</button></span>';
    r.querySelector('.lt').textContent=lname(L);el.appendChild(r);}
}
$('#lyrs').addEventListener('click',e=>{
  const r=e.target.closest('.lyr');if(!r)return;const L=D.layers.find(x=>x.id===r.dataset.id);if(!L)return;
  const b=e.target.closest('button[data-a]');
  if(!b){selectLayer(L.id);if(matchMedia('(max-width:1000px)').matches)setTab('edit');return;}
  const a=b.dataset.a,i=D.layers.indexOf(L);
  if(a==='vis'){L.hidden=!L.hidden;}
  else if(a==='lock'){L.locked=!L.locked;}
  else if(a==='up'&&i<D.layers.length-1){[D.layers[i],D.layers[i+1]]=[D.layers[i+1],D.layers[i]];}
  else if(a==='dn'&&i>0){[D.layers[i],D.layers[i-1]]=[D.layers[i-1],D.layers[i]];}
  commit();draw();renderLayers();
});

/* panels */
function swatches(){const el=$('#bgSw');el.innerHTML='';
  PW.PALETTES.forEach(p=>{const b=document.createElement('button');b.style.background=`linear-gradient(160deg,${p.c1},${p.c2})`;b.title=p.n;b.setAttribute('aria-label',p.n);b.onclick=()=>{D.bg.c1=p.c1;D.bg.c2=p.c2;D.bg.pattern.color=p.pc;syncBg();commit();draw();};el.appendChild(b);});
  [['#FFFFFF','#F1F1F1'],['#000000','#222222'],['#FF512F','#DD2476'],['#11998E','#38EF7D'],['#FDC830','#F37335']].forEach(c=>{const b=document.createElement('button');b.style.background=`linear-gradient(160deg,${c[0]},${c[1]})`;b.setAttribute('aria-label','Gradient '+c.join(' to '));b.onclick=()=>{D.bg.c1=c[0];D.bg.c2=c[1];syncBg();commit();draw();};el.appendChild(b);});}
function syncBg(){$$('[data-bg]').forEach(i=>{const v=D.bg.pattern&&i.dataset.bg.startsWith('pattern.')?D.bg.pattern[i.dataset.bg.slice(8)]:D.bg[i.dataset.bg];if(i.type==='checkbox')i.checked=!!v;else i.value=v;});}
$$('[data-bg]').forEach(i=>{const f=()=>{const k=i.dataset.bg,v=i.type==='range'?parseFloat(i.value):i.value;if(k.startsWith('pattern.'))D.bg.pattern[k.slice(8)]=v;else D.bg[k]=v;draw();};i.addEventListener('input',f);i.addEventListener('change',()=>{f();commit();});});
$('#patSel').innerHTML=PW.PATTERNS.map(p=>`<option>${p}</option>`).join('');

$('#addHead').onclick=()=>addText({text:'Your Heading',size:Math.round(D.w*.11),font:'Poppins'});
$('#addSub').onclick=()=>addText({text:'Add a short subheading here',size:Math.round(D.w*.05),bold:false,font:'Poppins'});
$('#addScript').onclick=()=>addText({text:'Elegant Script',size:Math.round(D.w*.12),font:'Great Vibes',bold:false});
$('#addHindi').onclick=()=>addText({text:'आपका शीर्षक',size:Math.round(D.w*.11),font:'Yatra One',bold:false,lh:1.4});
$('#addRect').onclick=()=>addLayer(PW.newShape('rect',{x:D.w/2,y:D.h/2,w:D.w*.6,h:D.h*.12,radius:20,fill:'#FFC107'}));
$('#addCircle').onclick=()=>addLayer(PW.newShape('circle',{x:D.w/2,y:D.h/2,w:D.w*.35,h:D.w*.35,fill:'#FFC107'}));
$('#addRing').onclick=()=>addLayer(PW.newShape('circle',{x:D.w/2,y:D.h/2,w:D.w*.5,h:D.w*.5,fill:'none',stroke:{on:true,color:'#FFC107',width:10}}));
$('#addLine').onclick=()=>addLayer(PW.newShape('rect',{x:D.w/2,y:D.h/2,w:D.w*.5,h:8,radius:4,fill:'#FFC107'}));
$('#addImg').onclick=()=>pickFile((s,w,h)=>addImage(s,w,h,false));
$('#addBgImg').onclick=()=>pickFile((s,w,h)=>addImage(s,w,h,true));
$('#emo').innerHTML=EMOJI.map(e=>`<button type="button" aria-label="Add ${e}">${e}</button>`).join('');
$$('#emo button').forEach(b=>b.onclick=()=>addText({text:b.textContent,size:Math.round(D.w*.14),w:D.w*.4,font:'Poppins',shadow:{on:false,color:'#000',blur:10,x:0,y:4}}));

/* templates tab */
let tf={cat:'',lang:'',q:''},tList=[],tShown=0;
$('#tCat').innerHTML='<option value="">All categories</option>'+PW.CATEGORIES.map(c=>`<option>${c[0]}</option>`).join('');
$('#tLang').innerHTML='<option value="">All languages</option>'+Object.keys(PW.LANGS).map(k=>`<option value="${k}">${PW.LANGS[k].label}</option>`).join('');
function tRender(reset){const g=$('#tGrid');if(reset){g.innerHTML='';tList=PW.filterTemplates(tf);tShown=0;}
  tList.slice(tShown,tShown+18).forEach(m=>g.appendChild(PW.thumb(m,loadTemplate)));tShown+=18;$('#tMore').style.display=tShown<tList.length?'block':'none';$('#tCount').textContent=tList.length.toLocaleString()+' templates';}
$('#tCat').onchange=e=>{tf.cat=e.target.value;tRender(true);};$('#tLang').onchange=e=>{tf.lang=e.target.value;tRender(true);};
$('#tQ').oninput=e=>{tf.q=e.target.value;tRender(true);};$('#tMore').onclick=()=>tRender(false);
function setSizeSel(){const v=D.w+'x'+D.h;if(![...$('#sizeSel').options].some(o=>o.value===v)){const o=document.createElement('option');o.value=v;o.textContent=D.w+'×'+D.h;$('#sizeSel').appendChild(o);}$('#sizeSel').value=v;updSafe();}
function loadTemplate(id){const d=PW.buildTemplate(id);const keep=D.id;const own=id.indexOf('m:')===0||id.indexOf('c:')===0;D=d;D.id=keep||D.id;selId=null;if(own)setSizeSel();else resizeTo(+$('#sizeSel').value.split('x')[0],+$('#sizeSel').value.split('x')[1],true);$('#dname').value=D.name;commit();fit();refresh();buildProps();if(matchMedia('(max-width:1000px)').matches)window.scrollTo({top:0,behavior:'smooth'});}

/* size */
$('#sizeSel').innerHTML=SIZES.map(s=>`<option value="${s[1]}x${s[2]}">${s[0]}</option>`).join('');
function resizeTo(w,h,silent){if(w===D.w&&h===D.h)return;const fx=w/D.w,fy=h/D.h,fs=Math.min(fx,fy);
  D.layers.forEach(L=>{L.x*=fx;L.y*=fy;L.w*=fx;if(L.type==='text'){L.size*=fs;if(L.stroke)L.stroke.width*=fs;if(L.shadow){L.shadow.blur*=fs;L.shadow.x*=fs;L.shadow.y*=fs;}}else{L.h*=fy;if(L.radius)L.radius*=fs;if(L.stroke)L.stroke.width*=fs;}});
  D.w=w;D.h=h;if(!silent){commit();fit();refresh();}}
$('#sizeSel').onchange=e=>{const[w,h]=e.target.value.split('x').map(Number);resizeTo(w,h);updSafe();};

/* properties panel */
const R=(l,h)=>`<div class="row"><label>${l}</label><div>${h}</div></div>`;
const rng=(p,a,b,s)=>`<input type="range" data-p="${p}" data-t="num" min="${a}" max="${b}" step="${s||1}"><output></output>`;
const col=p=>`<input type="color" data-p="${p}" data-t="col">`;
const chk=p=>`<input type="checkbox" data-p="${p}" data-t="chk" style="width:20px;height:20px;accent-color:var(--brand)">`;
function getP(o,p){return p.split('.').reduce((a,k)=>a==null?a:a[k],o);}
function setP(o,p,v){const ks=p.split('.');let t=o;for(let i=0;i<ks.length-1;i++){t[ks[i]]=t[ks[i]]||{};t=t[ks[i]];}t[ks[ks.length-1]]=v;}
let fgroup='bold';
function buildProps(keepScroll){
  renderLayers();const L=getSel(),sc=props.scrollTop;
  if(!L){props.innerHTML='<p style="color:var(--muted)">Tap or click any text, shape or picture on the poster to edit it.</p><p style="color:var(--muted)">Use <b>Add</b> to insert text, shapes, stickers and photos.</p>';return;}
  let h=`<div class="seg" style="margin-bottom:6px"><button data-act="dup">Duplicate</button><button data-act="up">Forward</button><button data-act="down">Back</button><button data-act="cx">Centre</button><button data-act="del" style="color:var(--danger)">Delete</button></div>`;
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
    h+=`<h4>Shape</h4>`+R('Fill',col('fill'))+R('Width',rng('w',10,3000,5))+R('Height',rng('h',4,3000,5))+(L.type==='rect'?R('Corners',rng('radius',0,500)):'')+R('Rotate',rng('rot',-180,180))+R('Opacity',rng('opacity',0,1,.05));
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
props.addEventListener('input',e=>{
  const t=e.target,L=getSel();if(!L||!t.dataset.p)return;
  const k=t.dataset.t,v=k==='chk'?t.checked:k==='num'?parseFloat(t.value):t.value;setP(L,t.dataset.p,v);
  if(t.dataset.p==='text'){const sc=PW.detectScript(v);if(sc&&sc!==PW.groupOfFont(L.font)){const g=PW.FONT_GROUPS.find(x=>x.id===sc);if(g){L.font=g.fonts[0];fgroup=sc;$('#fgSel',props).value=sc;fillFonts();}}refresh();return;}
  draw();
});
props.addEventListener('change',e=>{if(e.target.dataset.p){commit();}if(e.target.id==='fgSel'){fgroup=e.target.value;fillFonts();}});
props.addEventListener('click',e=>{
  const fb=e.target.closest('[data-font]');const L=getSel();
  if(fb&&L){L.font=fb.dataset.font;$$('[data-font]',props).forEach(b=>b.classList.toggle('on',b===fb));PW.loadFont(L.font,L.text).then(draw);commit();draw();return;}
  const b=e.target.closest('[data-act]');if(!b||!L)return;const a=b.dataset.act;
  if(a==='del'){D.layers=D.layers.filter(x=>x!==L);selId=null;}
  else if(a==='dup'){const c=JSON.parse(JSON.stringify(clone(L)));c.id=PW.uid();c.x+=30;c.y+=30;D.layers.push(c);selId=c.id;}
  else if(a==='up'||a==='down'){const i=D.layers.indexOf(L),j=a==='up'?i+1:i-1;if(j<0||j>=D.layers.length)return;[D.layers[i],D.layers[j]]=[D.layers[j],D.layers[i]];}
  else if(a==='cx'){L.x=D.w/2;}
  else if(a==='slotpick'){fillSlot(L);return;}
  else if(a==='slotclear'){L.src='';}
  else if(a==='bold')L.bold=!L.bold;else if(a==='italic')L.italic=!L.italic;
  else if(a.startsWith('al-'))L.align=a.slice(3);
  else if(a==='nofill'){L.fill='none';L.stroke.on=true;}
  commit();refresh();buildProps(true);
});

/* undo / keyboard */
$('#undo').onclick=()=>go(hpos-1);$('#redo').onclick=()=>go(hpos+1);
document.addEventListener('keydown',e=>{
  const tag=(e.target.tagName||'').toLowerCase();if(tag==='input'||tag==='textarea'||tag==='select')return;
  const L=getSel();
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();go(e.shiftKey?hpos+1:hpos-1);}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();go(hpos+1);}
  else if(L&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();D.layers=D.layers.filter(x=>x!==L);selId=null;commit();draw();buildProps();}
  else if(L&&!L.locked&&e.key.startsWith('Arrow')){e.preventDefault();const s=e.shiftKey?20:2;if(e.key==='ArrowLeft')L.x-=s;if(e.key==='ArrowRight')L.x+=s;if(e.key==='ArrowUp')L.y-=s;if(e.key==='ArrowDown')L.y+=s;draw();clearTimeout(go._t);go._t=setTimeout(commit,400);}
});
$('#dname').oninput=e=>{D.name=e.target.value;};

/* login gate: nothing is saved or downloaded without an account */
function needLogin(why){
  if(PW.auth.current())return false;
  try{sessionStorage.setItem('pw_draft',JSON.stringify(clone(D)));}catch(e){}
  location.href='login.html?why='+why+'&next='+encodeURIComponent('editor.html?draft=1');return true;
}
/* export / save / share */
async function renderOut(scale){await PW.ensureFonts(D);const mp=Math.sqrt(16e6/(D.w*D.h));scale=Math.min(scale,mp);const c=document.createElement('canvas');c.width=Math.round(D.w*scale);c.height=Math.round(D.h*scale);PW.renderDesign(c,D,{exp:true});return c;}
const fname=ext=>(D.name||'poster').replace(/[^\wऀ-෿\- ]+/g,'').trim().replace(/\s+/g,'-')+'.'+ext;
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
const blobOf=(c,type,q)=>new Promise(r=>c.toBlob(r,type,q));
async function exportAs(kind){
  const isYt=kind==='yt';if(isYt)kind='jpg';
  const sc=isYt?1:+$('#expScale').value;selectLayer(null);PW.toast('Preparing your poster…',1500);
  const c=await renderOut(sc);
  if(kind==='png')dl(await blobOf(c,'image/png'),fname('png'));
  else if(kind==='jpg'){const f=document.createElement('canvas');f.width=c.width;f.height=c.height;const x=f.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,f.width,f.height);x.drawImage(c,0,0);let q=.93,bl=await blobOf(f,'image/jpeg',q);if(isYt)while(bl.size>1.95e6&&q>.4){q-=.07;bl=await blobOf(f,'image/jpeg',q);}dl(bl,fname('jpg'));if(isYt)PW.toast('YouTube-ready JPG: '+(bl.size/1e6).toFixed(2)+' MB (limit 2 MB)',4000);}
  else{await loadJsPdf();const{jsPDF}=window.jspdf;const pdf=new jsPDF({orientation:D.w>D.h?'l':'p',unit:'px',format:[D.w,D.h],compress:true});pdf.addImage(c.toDataURL('image/jpeg',.93),'JPEG',0,0,D.w,D.h);pdf.save(fname('pdf'));}
  $('#expMenu').classList.remove('open');if(!isYt)PW.toast('Downloaded ✓');
}
function loadJsPdf(){return new Promise((res,rej)=>{if(window.jspdf)return res();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=res;s.onerror=()=>{PW.toast('Could not load the PDF tool. Check your internet and retry.');rej();};document.head.appendChild(s);});}
$('#expBtn').onclick=e=>{e.stopPropagation();if(needLogin('download'))return;$('#expMenu').classList.toggle('open');};
document.addEventListener('click',e=>{if(!e.target.closest('#expMenu'))$('#expMenu').classList.remove('open');});
$$('[data-exp]').forEach(b=>b.onclick=()=>exportAs(b.dataset.exp));
if($('#safeBtn'))$('#safeBtn').onclick=()=>{safeOn=!safeOn;updSafe();drawOverlay();};
$('#shareBtn').onclick=async()=>{
  if(needLogin('share'))return;selectLayer(null);const c=await renderOut(1),b=await blobOf(c,'image/png'),f=new File([b],fname('png'),{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:D.name,text:'Made with Chitrakarm'});return;}catch(e){if(e.name==='AbortError')return;}}
  dl(b,fname('png'));window.open('https://wa.me/?text='+encodeURIComponent('Check out my poster, made with Chitrakarm! '+PW.CONFIG.url),'_blank');
  PW.toast('Poster downloaded. Attach it in WhatsApp.');
};
$('#saveBtn').onclick=async()=>{
  if(needLogin('save'))return;const u=PW.auth.current();
  selectLayer(null);const c=await renderOut(.3),t=document.createElement('canvas');t.width=360;t.height=Math.round(360*D.h/D.w);t.getContext('2d').drawImage(c,0,0,t.width,t.height);
  try{await PW.db.put({id:D.id,owner:u.email,name:D.name||'Untitled poster',design:clone(D),thumb:t.toDataURL('image/jpeg',.75),updated:Date.now()});PW.toast('Saved to My designs ✓');}
  catch(e){PW.toast('Could not save: '+(e.message||'please try again'),4000);}
};
window.addEventListener('resize',()=>{if(D)fit();});
if('ResizeObserver' in window)new ResizeObserver(()=>{if(D)fit();}).observe(stage);

/* owner: publish as template */
let tplEditId=null;
(function(){
  const u=PW.auth.current();if(!(u&&u.admin&&PW.backend&&PW.backend.on))return;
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
    const row={name,category:$('#pubCat').value,lang:$('#pubLang').value,design:clone(D),published:true},sb=PW.backend.client;
    $('#pubGo').disabled=true;
    let r=tplEditId?await sb.from('templates').update(row).eq('id',tplEditId).select('id').single():await sb.from('templates').insert(row).select('id').single();
    $('#pubGo').disabled=false;
    if(r.error){$('#pubErr').textContent=r.error.message;return;}
    tplEditId=r.data.id;dlg.close();await PW.reloadCustom();tRender(true);PW.toast('Published. It now appears first in the gallery.');
  };
})();


/* command bar (Ctrl K) */
const cmdk=$('#cmdk'),cmdQ=$('#cmdQ'),cmdList=$('#cmdList');let cmds=[],cmdSel=0;
function dupSel(){const L=getSel();if(!L)return PW.toast('Select a layer first');const c=JSON.parse(JSON.stringify(clone(L)));c.id=PW.uid();c.x+=30;c.y+=30;D.layers.push(c);selId=c.id;commit();refresh();buildProps();}
function delSel(){const L=getSel();if(!L)return PW.toast('Select a layer first');D.layers=D.layers.filter(x=>x!==L);selId=null;commit();refresh();buildProps();}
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
  [['templates','Templates'],['add','Add'],['layers','Layers'],['bg','Background']].forEach(x=>A('Open panel: '+x[1],'tab go',()=>setTab(x[0])));
  PW.THEMES.forEach(t=>A('Theme: '+t[1],'colour dark light',()=>PW.setTheme(t[0])));
  A('Download PNG','export save image',()=>{if(!needLogin('download'))exportAs('png');});A('Download JPG','export',()=>{if(!needLogin('download'))exportAs('jpg');});A('Download PDF','export print',()=>{if(!needLogin('download'))exportAs('pdf');});
  A('Save to My designs','store',()=>$('#saveBtn').click());A('Share on WhatsApp','send',()=>$('#shareBtn').click());
  if(D&&D.w===1280&&D.h===720)A('Toggle YouTube safe zone','youtube guide',()=>$('#safeBtn').click());
  return c;
}
function cmdRender(){const q=cmdQ.value.toLowerCase().trim();
  const list=cmds.filter(x=>!q||(x.t+' '+x.k).toLowerCase().includes(q)).slice(0,40);cmdList.innerHTML='';
  if(q.length>1)list.push({t:'Search templates for “'+cmdQ.value.trim()+'”',k:'',f:()=>{$('#tQ').value=cmdQ.value.trim();tf.q=cmdQ.value.trim();tRender(true);setTab('templates');},hint:'templates'});
  cmdSel=Math.min(cmdSel,Math.max(0,list.length-1));cmdList._items=list;
  if(!list.length){cmdList.innerHTML='<li class="none">No match</li>';return;}
  list.forEach((x,i)=>{const li=document.createElement('li');li.setAttribute('role','option');li.className=i===cmdSel?'on':'';li.innerHTML='<span></span><small></small>';li.firstChild.textContent=x.t;li.lastChild.textContent=x.hint||'';li.onclick=()=>cmdRun(x);cmdList.appendChild(li);});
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

/* init */
(async function init(){
  await PW.customReady;
  let d=null,fromDraft=false;
  try{
    if(P.get('d')){const r=await PW.db.get(P.get('d')),u=PW.auth.current();if(r&&u&&r.owner===u.email)d=r.design;}
    else if(P.get('draft')){d=JSON.parse(sessionStorage.getItem('pw_draft'));sessionStorage.removeItem('pw_draft');fromDraft=!!d;}
    else if(P.get('tpl')&&PW.CUSTOM['c:'+P.get('tpl')]){tplEditId=P.get('tpl');d=PW.buildTemplate('c:'+tplEditId);}
    else if(P.get('t'))d=PW.buildTemplate(P.get('t'));
  }catch(e){}
  if(!d)d=PW.buildTemplate('birthday:en:0:0');
  d.layers.forEach(l=>{if(!l.id)l.id=PW.uid();});if(!d.id)d.id=PW.uid();
  D=d;setSizeSel();
  $('#dname').value=D.name||'';swatches();syncBg();tRender(true);setTab('templates');commit();fit();refresh();buildProps();
  if(fromDraft)PW.toast('Welcome! Your poster is ready. Press Download.',4000);
})();
})();

/* Collage maker: grid layouts of photos on a canvas; fine-tune in the editor or download. */
(function(){
const $=id=>document.getElementById(id);
const photos=[];let lay=0,size=0,cells=[],imgs=[];
/* layouts as lists of [x,y,w,h] in 0..1 */
const row=n=>Array.from({length:n},(_,i)=>[i/n,0,1/n,1]),col=n=>Array.from({length:n},(_,i)=>[0,i/n,1,1/n]);
const grid=(c,r)=>{const a=[];for(let y=0;y<r;y++)for(let x=0;x<c;x++)a.push([x/c,y/r,1/c,1/r]);return a;};
const LAY=[
 {n:'1',c:[[0,0,1,1]]},{n:'2 side',c:row(2)},{n:'2 stack',c:col(2)},{n:'3 side',c:row(3)},{n:'3 stack',c:col(3)},
 {n:'1+2',c:[[0,0,.6,1],[.6,0,.4,.5],[.6,.5,.4,.5]]},{n:'2+1',c:[[0,0,.4,.5],[0,.5,.4,.5],[.4,0,.6,1]]},
 {n:'Top+2',c:[[0,0,1,.6],[0,.6,.5,.4],[.5,.6,.5,.4]]},{n:'2+bottom',c:[[0,0,.5,.4],[.5,0,.5,.4],[0,.4,1,.6]]},
 {n:'2×2',c:grid(2,2)},{n:'1+3',c:[[0,0,1,.6],[0,.6,1/3,.4],[1/3,.6,1/3,.4],[2/3,.6,1/3,.4]]},
 {n:'3×2',c:grid(3,2)},{n:'2×3',c:grid(2,3)},{n:'Big+4',c:[[0,0,.5,1],[.5,0,.25,.5],[.75,0,.25,.5],[.5,.5,.25,.5],[.75,.5,.25,.5]]},
 {n:'3×3',c:grid(3,3)},{n:'4×4',c:grid(4,4)}
];
const SIZES=[['Portrait 4:5',1080,1350],['Square',1080,1080],['Story 9:16',1080,1920],['Landscape 3:2',1620,1080]];
const cv=$('cv'),ctx=cv.getContext('2d');
const lg=$('lays');LAY.forEach((l,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Layout '+l.n);
  b.innerHTML='<svg viewBox="0 0 100 100">'+l.c.map(r=>'<rect x="'+(r[0]*100+2)+'" y="'+(r[1]*100+2)+'" width="'+(r[2]*100-4)+'" height="'+(r[3]*100-4)+'" rx="4"/>').join('')+'</svg>';
  b.onclick=()=>{lay=i;sync();};lg.appendChild(b);});
const sg=$('sizes');SIZES.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=s[0];b.onclick=()=>{size=i;sync();};sg.appendChild(b);});
const err=m=>{const e=$('cErr');e.textContent=m||'';e.hidden=!m;};
function sync(){[...lg.children].forEach((b,i)=>b.classList.toggle('on',i===lay));[...sg.children].forEach((b,i)=>b.classList.toggle('on',i===size));
  $('gapv').textContent=$('gap').value;$('radv').textContent=$('rad').value;
  const pl=$('plist');pl.innerHTML='';photos.forEach(p=>{const i=document.createElement('img');i.src=p.src;i.alt='';pl.appendChild(i);});render();}
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
/* draw collage onto canvas c at width W,H; the gap and radius are in design pixels (1080 wide) */
function paint(c,W,H){
  const sc=W/1080,gap=+$('gap').value*sc,rad=+$('rad').value*sc;c.clearRect(0,0,W,H);c.fillStyle=$('bgc').value;c.fillRect(0,0,W,H);
  const out=[];LAY[lay].c.forEach((r,i)=>{
    const x=r[0]*W+(r[0]===0?gap:gap/2),y=r[1]*H+(r[1]===0?gap:gap/2),x2=(r[0]+r[2])*W-(r[0]+r[2]>=.999?gap:gap/2),y2=(r[1]+r[3])*H-(r[1]+r[3]>=.999?gap:gap/2),w=x2-x,h=y2-y;
    out.push([x,y,w,h]);if(w<=0||h<=0)return;
    const p=photos.length?photos[i%photos.length]:null,im=p&&imgs[photos.indexOf(p)];
    c.save();rr(c,x,y,w,h,rad);c.clip();
    if(im){const k=Math.max(w/im.width,h/im.height),dw=im.width*k,dh=im.height*k;c.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
    else{c.fillStyle='#8883';c.fillRect(x,y,w,h);}
    c.restore();});
  return out;
}
function render(){const s=SIZES[size];cv.width=Math.round(s[1]/2);cv.height=Math.round(s[2]/2);cells=paint(ctx,cv.width,cv.height);}
function load(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;});}
async function add(fs){
  err('');const bad=[];
  for(const f of fs){if(photos.length>=16){bad.push('Up to 16 photos.');break;}
    try{const p=await PW.readPhoto(f,1800);photos.push(p);imgs.push(await load(p.src));}catch(e){bad.push(f.name+': '+e.message);}}
  if(bad.length)err(bad.slice(0,2).join(' '));
  if(photos.length){const n=photos.length,pick=LAY.findIndex(l=>l.c.length===Math.min(n,4)&&l.n!=='1');if(lay===0||LAY[lay].c.length>n+1)lay=Math.max(0,pick<0?0:pick);}
  sync();
}
PW.dropZone($('dz'),$('fi'),add,true);
['gap','rad','bgc'].forEach(id=>$(id).addEventListener('input',sync));
/* click a cell to replace its photo, drop a photo on a cell */
const hit=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*cv.width,y=(e.clientY-r.top)/r.height*cv.height;return cells.findIndex(c=>x>=c[0]&&x<=c[0]+c[2]&&y>=c[1]&&y<=c[1]+c[3]);};
async function setCell(i,f){err('');try{const p=await PW.readPhoto(f,1800),im=await load(p.src);if(i<0)return;const L=LAY[lay].c.length;
  while(photos.length<L){if(!photos.length)break;photos.push(photos[photos.length%Math.max(1,photos.length)]);imgs.push(imgs[imgs.length%Math.max(1,imgs.length)]);}
  if(!photos.length){photos.push(p);imgs.push(im);}else{photos[i%photos.length]=p;imgs[i%photos.length]=im;}sync();}catch(e){err(e.message);}}
const pick=document.createElement('input');pick.type='file';pick.accept='image/*';pick.hidden=true;document.body.appendChild(pick);let target=-1;
pick.onchange=()=>{if(pick.files[0])setCell(target,pick.files[0]);pick.value='';};
cv.addEventListener('click',e=>{target=hit(e);if(target>=0)pick.click();});
cv.addEventListener('dragover',e=>e.preventDefault());
cv.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)setCell(hit(e),f);});
function needPhotos(){if(!photos.length){err('Add at least one photo first.');return true;}return false;}
$('dl').onclick=()=>{if(needPhotos())return;const s=SIZES[size],c=document.createElement('canvas');c.width=s[1];c.height=s[2];paint(c.getContext('2d'),c.width,c.height);
  c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='chitrakaram-collage.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);},'image/png');};
/* open in editor: each cell becomes an editable photo frame (slot layer) */
$('toEd').onclick=async()=>{if(needPhotos())return;const s=SIZES[size],W=s[1],H=s[2],gap=+$('gap').value,rad=+$('rad').value;
  const lays=[];LAY[lay].c.forEach((r,i)=>{
    const x=r[0]*W+(r[0]===0?gap:gap/2),y=r[1]*H+(r[1]===0?gap:gap/2),x2=(r[0]+r[2])*W-(r[0]+r[2]>=.999?gap:gap/2),y2=(r[1]+r[3])*H-(r[1]+r[3]>=.999?gap:gap/2),w=x2-x,h=y2-y,p=photos[i%photos.length];
    lays.push({id:PW.uid(),type:'slot',name:'Photo '+(i+1),x:x+w/2,y:y+h/2,w:w,h:h,radius:rad,shape:'rect',src:p.src,zoom:1,px:.5,py:.5,rot:0,opacity:1});});
  const d={v:1,id:PW.uid(),name:'Collage',w:W,h:H,bg:{c1:$('bgc').value,c2:$('bgc').value,angle:180,pattern:{kind:'none',color:'#ffffff',alpha:.1,scale:1}},guides:[],layers:lays};
  try{await PW.stash(d,'');location.href='editor.html?open=1';}catch(e){err('Could not open the editor. Please try again.');}};
sync();
})();

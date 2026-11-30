/* Per-layer effects pipeline: adjustments, filters, effects, blend, mask. Runs only for layers that use them. */
(function(){
const PW=window.PW=window.PW||{};
const ADJ=['brightness','contrast','exposure','saturation','hue','temperature'];
const FLT=ADJ.concat(['gray','sepia','vignette','grain','glow','duo']);
PW.FX_ADJ=ADJ;PW.FX_FLT=FLT;
PW.FILTERS=[
 ['none','Original',{}],
 ['vivid','Vivid',{saturation:38,contrast:12}],
 ['vintage','Vintage',{contrast:-10,saturation:-25,sepia:35,temperature:22,vignette:35,grain:22}],
 ['fade','Faded',{contrast:-25,brightness:8,saturation:-18}],
 ['cinematic','Cinematic',{contrast:22,saturation:-8,temperature:-18,brightness:-5,vignette:48}],
 ['teal','Teal & Orange',{contrast:18,saturation:20,temperature:-10,hue:-8,vignette:25}],
 ['portrait','Portrait',{brightness:6,contrast:-6,saturation:8,temperature:10,glow:12}],
 ['warm','Warm',{temperature:42,saturation:8}],
 ['cool','Cool',{temperature:-42,saturation:6}],
 ['bw','Black & White',{gray:100,contrast:14}],
 ['noir','Noir',{gray:100,contrast:42,brightness:-8,vignette:55,grain:18}],
 ['dream','Dreamy',{glow:45,brightness:6,saturation:12,contrast:-8}]
];
PW.fxOf=L=>L.fx||(L.fx={});
function nz(v){return v!=null&&v!==0&&v!==false&&v!=='';}
PW.fxNeeds=function(L){
  if(L.blend&&L.blend!=='source-over')return true;
  if(L.mask&&L.mask.on)return true;
  const f=L.fx;if(!f)return false;
  if(f.dshadow&&f.dshadow.on)return true;
  if(f.duo&&f.duo.on)return true;
  for(const k of ['brightness','contrast','exposure','saturation','hue','temperature','gray','sepia','vignette','grain','glow','blur'])if(nz(f[k]))return true;
  return false;
};
let A=null,B=null,G=null;
function cv(c,w,h){if(!c||c.width!==w||c.height!==h){c=document.createElement('canvas');c.width=w;c.height=h;}return c;}
function filterStr(f,s){
  const parts=[],br=(1+(f.brightness||0)/100)*Math.pow(2,(f.exposure||0)/60);
  if(Math.abs(br-1)>.001)parts.push('brightness('+br.toFixed(3)+')');
  if(f.contrast)parts.push('contrast('+(1+f.contrast/100).toFixed(3)+')');
  if(f.saturation)parts.push('saturate('+Math.max(0,1+f.saturation/100).toFixed(3)+')');
  if(f.hue)parts.push('hue-rotate('+f.hue+'deg)');
  if(f.gray)parts.push('grayscale('+f.gray/100+')');
  if(f.sepia)parts.push('sepia('+f.sepia/100+')');
  if(f.blur)parts.push('blur('+(f.blur*s).toFixed(2)+'px)');
  return parts.join(' ');
}
function hex(c){c=(c||'#000').replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16);return[n>>16&255,n>>8&255,n&255];}
function rect(L,s,W,H){
  const b=PW.layerBox(L),r=(L.rot||0)*Math.PI/180,c=Math.abs(Math.cos(r)),sn=Math.abs(Math.sin(r));
  const hw=(Math.abs(b.w)*c+Math.abs(b.h)*sn)/2*s+4,hh=(Math.abs(b.w)*sn+Math.abs(b.h)*c)/2*s+4;
  const x0=Math.max(0,Math.floor(L.x*s-hw)),y0=Math.max(0,Math.floor(L.y*s-hh)),x1=Math.min(W,Math.ceil(L.x*s+hw)),y1=Math.min(H,Math.ceil(L.y*s+hh));
  return{x0,y0,w:Math.max(0,x1-x0),h:Math.max(0,y1-y0)};
}
function pixels(ctx,f,L,s,W,H){
  const need=f.temperature||f.grain||f.vignette||(f.duo&&f.duo.on);if(!need)return;
  const q=rect(L,s,W,H);if(q.w<1||q.h<1)return;
  const im=ctx.getImageData(q.x0,q.y0,q.w,q.h),d=im.data,b=PW.layerBox(L),cx=L.x*s-q.x0,cy=L.y*s-q.y0,R=Math.max(1,Math.hypot(b.w,b.h)/2*s);
  const t=(f.temperature||0)*.6,gr=(f.grain||0)*1.1,vg=(f.vignette||0)/100,du=f.duo&&f.duo.on,c1=du?hex(f.duo.c1):0,c2=du?hex(f.duo.c2):0;
  let seed=1234567;
  for(let y=0,i=0;y<q.h;y++)for(let x=0;x<q.w;x++,i+=4){
    const a=d[i+3];if(!a)continue;let r=d[i],g=d[i+1],bl=d[i+2];
    if(du){const l=(.299*r+.587*g+.114*bl)/255;r=c1[0]+(c2[0]-c1[0])*l;g=c1[1]+(c2[1]-c1[1])*l;bl=c1[2]+(c2[2]-c1[2])*l;}
    if(t){r+=t;bl-=t;g+=t*.12;}
    if(gr){seed=(Math.imul(seed,1664525)+1013904223)|0;const n=((seed>>>9)/8388608-.5)*gr;r+=n;g+=n;bl+=n;}
    if(vg){const dd=Math.hypot(x-cx,y-cy)/R,k=Math.min(1,Math.max(0,(dd-.35)/.75));r*=1-vg*k*k;g*=1-vg*k*k;bl*=1-vg*k*k;}
    d[i]=r<0?0:r>255?255:r;d[i+1]=g<0?0:g>255?255:g;d[i+2]=bl<0?0:bl>255?255:bl;
  }
  ctx.putImageData(im,q.x0,q.y0);
}
function maskIt(ctx,L,s,W,H){
  const m=L.mask,b=PW.layerBox(L);G=cv(G,W,H);const g=G.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
  g.setTransform(s,0,0,s,0,0);g.translate(L.x,L.y);g.rotate((L.rot||0)*Math.PI/180);g.fillStyle='#000';
  const f=Math.max(0,m.feather||0)*Math.min(Math.abs(b.w),Math.abs(b.h))/100;
  g.filter=f>.5?'blur('+(f*s/2).toFixed(1)+'px)':'none';
  const inset=f/2;g.beginPath();
  if(m.shape==='circle')g.ellipse(0,0,Math.max(1,Math.abs(b.w)/2-inset),Math.max(1,Math.abs(b.h)/2-inset),0,0,7);
  else{const w=Math.abs(b.w)-inset*2,h=Math.abs(b.h)-inset*2,r=Math.min(w,h)*(m.shape==='round'?.22:0)/1;g.roundRect?g.roundRect(-w/2,-h/2,w,h,r):g.rect(-w/2,-h/2,w,h);}
  g.fill();g.filter='none';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='destination-in';ctx.drawImage(G,0,0);ctx.restore();
}
PW.fxWrap=function(ctx,canvas,d,L,o,drawOne){
  const W=canvas.width,H=canvas.height,s=W/d.w,f=L.fx||{};
  A=cv(A,W,H);const a=A.getContext('2d');a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,W,H);a.setTransform(s,0,0,s,0,0);
  drawOne(a,L,o);
  let src=A;const fs=filterStr(f,s);
  if(fs&&'filter' in a){B=cv(B,W,H);const b=B.getContext('2d');b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,W,H);b.filter=fs;b.drawImage(A,0,0);b.filter='none';src=B;}
  const sc=src.getContext('2d');
  pixels(sc,f,L,s,W,H);
  if(L.mask&&L.mask.on)maskIt(sc,L,s,W,H);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  if(f.glow){const q=rect(L,s,W,H);G=cv(G,W,H);const g=G.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.filter='blur('+(Math.max(4,Math.min(W,H)*.012*(1+f.glow/40))).toFixed(1)+'px) brightness(1.35)';g.drawImage(src,0,0);g.filter='none';
    ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.min(1,f.glow/70);ctx.drawImage(G,0,0);ctx.globalAlpha=1;}
  ctx.globalCompositeOperation=L.blend||'source-over';
  const sh=f.dshadow;if(sh&&sh.on){ctx.shadowColor=sh.color||'#000000aa';ctx.shadowBlur=(sh.blur||0)*s;ctx.shadowOffsetX=(sh.x||0)*s;ctx.shadowOffsetY=(sh.y||0)*s;}
  ctx.drawImage(src,0,0);ctx.restore();
};
})();

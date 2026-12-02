/* Per-layer effects pipeline: adjustments, filters, effects, blend, mask. Runs only for layers that use them. */
(function(){
const PW=window.PW=window.PW||{};
const ADJ=['brightness','contrast','exposure','saturation','hue','temperature','vibrance','tint','highlights','shadows','whites','blacks','sharpen','levels','curve','hsl'];
const FLT=ADJ.concat(['gray','sepia','vignette','grain','glow','duo']);
const BANDS=[['red',0],['orange',30],['yellow',60],['green',120],['aqua',180],['blue',240],['purple',275],['magenta',320]];
PW.FX_BANDS=BANDS;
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
  for(const k of ['brightness','contrast','exposure','saturation','hue','temperature','vibrance','tint','highlights','shadows','whites','blacks','sharpen','gray','sepia','vignette','grain','glow','blur'])if(nz(f[k]))return true;
  if(levelsOn(f)||curveOn(f)||hslOn(f))return true;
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
  const kx=Math.abs(Math.tan((L.skx||0)*Math.PI/180))*Math.abs(b.h)/2,ky=Math.abs(Math.tan((L.sky||0)*Math.PI/180))*Math.abs(b.w)/2;
  const hw=(Math.abs(b.w)*c+Math.abs(b.h)*sn)/2*s+4+(kx+ky)*s,hh=(Math.abs(b.w)*sn+Math.abs(b.h)*c)/2*s+4+(kx+ky)*s;
  const x0=Math.max(0,Math.floor(L.x*s-hw)),y0=Math.max(0,Math.floor(L.y*s-hh)),x1=Math.min(W,Math.ceil(L.x*s+hw)),y1=Math.min(H,Math.ceil(L.y*s+hh));
  return{x0,y0,w:Math.max(0,x1-x0),h:Math.max(0,y1-y0)};
}
function levelsOn(f){const l=f.levels;return !!l&&((l.b||0)>0||(l.w!=null&&l.w<255)||(l.g!=null&&Math.abs(l.g-1)>.01));}
function curveOn(f){const c=f.curve;return !!c&&(c.s||c.m||c.h);}
function hslOn(f){const h=f.hsl;if(!h)return false;for(const k in h){const b=h[k];if(b&&(b.h||b.s||b.l))return true;}return false;}
/* monotone cubic through (0,0),(64,64+s),(128,128+m),(192,192+h),(255,255) */
function curveLut(c){
  const X=[0,64,128,192,255],Y=[0,64+(c.s||0)*.9,128+(c.m||0)*.9,192+(c.h||0)*.9,255],n=5,d=[],m=[];
  for(let i=0;i<n-1;i++)d.push((Y[i+1]-Y[i])/(X[i+1]-X[i]));
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
  for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0;continue;}const a=m[i]/d[i],b=m[i+1]/d[i],h=Math.hypot(a,b);if(h>3){m[i]=3*a/h*d[i];m[i+1]=3*b/h*d[i];}}
  const out=new Float32Array(256);let k=0;
  for(let x=0;x<256;x++){while(k<n-2&&x>X[k+1])k++;const h=X[k+1]-X[k],t=(x-X[k])/h,t2=t*t,t3=t2*t;
    out[x]=(2*t3-3*t2+1)*Y[k]+(t3-2*t2+t)*h*m[k]+(-2*t3+3*t2)*Y[k+1]+(t3-t2)*h*m[k+1];}
  return out;
}
function tonalLut(f){
  const L=f.levels||{},b=L.b||0,w=L.w==null?255:L.w,g=L.g||1,cv2=curveOn(f)?curveLut(f.curve):null,o=new Uint8ClampedArray(256);
  for(let i=0;i<256;i++){let v=(i-b)/Math.max(1,w-b);v=v<0?0:v>1?1:v;if(g!==1)v=Math.pow(v,1/g);v*=255;if(cv2){const j=Math.max(0,Math.min(255,Math.round(v)));v=cv2[j];}o[i]=v;}
  return o;
}
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dd=mx-mn;let h=0,s=0;
  if(dd>1e-6){s=l>.5?dd/(2-mx-mn):dd/(mx+mn);h=mx===r?((g-b)/dd+(g<b?6:0)):mx===g?(b-r)/dd+2:(r-g)/dd+4;h*=60;}return[h,s,l];}
function hue2(p,q,t){if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;}
function hsl2rgb(h,s,l){h/=360;if(s<1e-6)return[l*255,l*255,l*255];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return[hue2(p,q,h+1/3)*255,hue2(p,q,h)*255,hue2(p,q,h-1/3)*255];}
let Tm=null;
function pixels(ctx,f,L,s,W,H){
  const lv=levelsOn(f),cu=curveOn(f),hs=hslOn(f),tn=f.highlights||f.shadows||f.whites||f.blacks,vb=f.vibrance,ti=f.tint,sh=f.sharpen;
  const need=f.temperature||f.grain||f.vignette||(f.duo&&f.duo.on)||lv||cu||hs||tn||vb||ti||sh;if(!need)return;
  const q=rect(L,s,W,H);if(q.w<1||q.h<1)return;
  const im=ctx.getImageData(q.x0,q.y0,q.w,q.h),d=im.data,b=PW.layerBox(L),cx=L.x*s-q.x0,cy=L.y*s-q.y0,R=Math.max(1,Math.hypot(b.w,b.h)/2*s);
  const t=(f.temperature||0)*.6,gr=(f.grain||0)*1.1,vg=(f.vignette||0)/100,du=f.duo&&f.duo.on,c1=du?hex(f.duo.c1):0,c2=du?hex(f.duo.c2):0;
  const lut=(lv||cu)?tonalLut(f):null,hi=(f.highlights||0)/100*70,sd=(f.shadows||0)/100*70,wh=(f.whites||0)/100*50,bk=(f.blacks||0)/100*50,vbA=(vb||0)/100,tiA=(ti||0)*.45;
  let bl=null;
  if(sh&&'filter' in ctx){Tm=cv(Tm,q.w,q.h);const tc=Tm.getContext('2d');tc.setTransform(1,0,0,1,0,0);tc.clearRect(0,0,q.w,q.h);tc.filter='blur('+Math.max(1,1.5*s).toFixed(2)+'px)';tc.drawImage(ctx.canvas,q.x0,q.y0,q.w,q.h,0,0,q.w,q.h);tc.filter='none';bl=tc.getImageData(0,0,q.w,q.h).data;}
  const shA=(sh||0)/100*1.6;
  let hb=null;if(hs){hb=BANDS.map(x=>{const v=f.hsl&&f.hsl[x[0]]||{};return[x[1],(v.h||0)*.5,(v.s||0)/100,(v.l||0)/100];});}
  let seed=1234567;
  for(let y=0,i=0;y<q.h;y++)for(let x=0;x<q.w;x++,i+=4){
    const a=d[i+3];if(!a)continue;let r=d[i],g=d[i+1],bb=d[i+2];
    if(bl){r+=(r-bl[i])*shA;g+=(g-bl[i+1])*shA;bb+=(bb-bl[i+2])*shA;r=r<0?0:r>255?255:r;g=g<0?0:g>255?255:g;bb=bb<0?0:bb>255?255:bb;}
    if(lut){r=lut[r|0];g=lut[g|0];bb=lut[bb|0];}
    if(tn){const l=(.299*r+.587*g+.114*bb)/255,k=hi*l*l*(1-l*.4)+sd*(1-l)*(1-l)*(1-(1-l)*.4)+wh*l*l*l*l+bk*(1-l)*(1-l)*(1-l)*(1-l);r+=k;g+=k;bb+=k;}
    if(vbA){const mx=Math.max(r,g,bb),mn=Math.min(r,g,bb),sat=mx>0?(mx-mn)/mx:0,k=1+vbA*(1-sat)*(vbA>0?1:.6),l=(r+g+bb)/3;r=l+(r-l)*k;g=l+(g-l)*k;bb=l+(bb-l)*k;}
    if(hb){const c=rgb2hsl(r<0?0:r>255?255:r,g<0?0:g>255?255:g,bb<0?0:bb>255?255:bb);let dh=0,ds=0,dl=0;
      for(let j=0;j<8;j++){let dd=Math.abs(c[0]-hb[j][0]);if(dd>180)dd=360-dd;const w=Math.max(0,1-dd/45);if(w){dh+=hb[j][1]*w;ds+=hb[j][2]*w;dl+=hb[j][3]*w;}}
      if(dh||ds||dl){const sw=Math.min(1,c[1]*2);let H2=(c[0]+dh*sw+360)%360,S2=Math.max(0,Math.min(1,c[1]*(1+ds))),L2=Math.max(0,Math.min(1,c[2]+dl*.5*sw));const o=hsl2rgb(H2,S2,L2);r=o[0];g=o[1];bb=o[2];}}
    if(du){const l=(.299*r+.587*g+.114*bb)/255;r=c1[0]+(c2[0]-c1[0])*l;g=c1[1]+(c2[1]-c1[1])*l;bb=c1[2]+(c2[2]-c1[2])*l;}
    if(t){r+=t;bb-=t;g+=t*.12;}
    if(tiA){g-=tiA;r+=tiA*.5;bb+=tiA*.5;}
    if(gr){seed=(Math.imul(seed,1664525)+1013904223)|0;const n=((seed>>>9)/8388608-.5)*gr;r+=n;g+=n;bb+=n;}
    if(vg){const dd=Math.hypot(x-cx,y-cy)/R,k=Math.min(1,Math.max(0,(dd-.35)/.75));r*=1-vg*k*k;g*=1-vg*k*k;bb*=1-vg*k*k;}
    d[i]=r<0?0:r>255?255:r;d[i+1]=g<0?0:g>255?255:g;d[i+2]=bb<0?0:bb>255?255:bb;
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

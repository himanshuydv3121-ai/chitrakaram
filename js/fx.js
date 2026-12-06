/* Per-layer effects pipeline: adjustments, filters, effects, blend, mask. Runs only for layers that use them. */
(function(){
const PW=window.PW=window.PW||{};
const ADJ=['brightness','contrast','exposure','saturation','hue','temperature','vibrance','tint','highlights','shadows','whites','blacks','sharpen','levels','curve','hsl','cbR','cbG','cbB','gsh','gss','ghh','ghs'];
const FLT=ADJ.concat(['gray','sepia','vignette','grain','glow','duo','motion','motionAngle','radial','chroma','glitch','noise','leak','leakHue','flare','flareX','flareY','bokeh','texture','textureKind']);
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
 ['dream','Dreamy',{glow:45,brightness:6,saturation:12,contrast:-8}],
 ['landscape','Landscape',{vibrance:32,contrast:12,saturation:8,highlights:-15,shadows:18,sharpen:25}],
 ['matte','Matte',{contrast:-14,blacks:35,saturation:-10,brightness:4}],
 ['glitch','Glitch',{glitch:45,chroma:4,contrast:10}],
 ['leak','Light leak',{leak:55,saturation:8,glow:10}],
 ['flare','Lens flare',{flare:60,flareX:72,flareY:26}],
 ['bokeh','Bokeh',{bokeh:55,glow:14}],
 ['filmgrain','Film grain',{noise:28,grain:26,contrast:8,vignette:20}]
];
PW.fxOf=L=>L.fx||(L.fx={});
function nz(v){return v!=null&&v!==0&&v!==false&&v!=='';}
PW.fxNeeds=function(L){
  if(L.blend&&L.blend!=='source-over')return true;
  if(L.mask&&L.mask.on)return true;
  const f=L.fx;if(!f)return false;
  if(f.dshadow&&f.dshadow.on)return true;
  if(f.duo&&f.duo.on)return true;
  for(const k of ['brightness','contrast','exposure','saturation','hue','temperature','vibrance','tint','highlights','shadows','whites','blacks','sharpen','gray','sepia','vignette','grain','glow','blur','motion','radial','chroma','glitch','noise','leak','flare','bokeh','texture','cbR','cbG','cbB','gss','ghs'])if(nz(f[k]))return true;
  if(levelsOn(f)||curveOn(f)||hslOn(f))return true;
  if(f.lut&&f.lut.d)return true;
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
/* 3D colour look-up tables (.cube): f.lut={n,d:base64 bytes,name}, f.lutAmt 0..100 */
const LUTC={},LO=[0,0,0];
function lut3(f){const l=f.lut;if(!l||!l.d||!l.n)return null;let e=LUTC[l.d];if(!e){const bin=atob(l.d),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const ks=Object.keys(LUTC);if(ks.length>5)delete LUTC[ks[0]];e=LUTC[l.d]={n:l.n,u:u};}return e;}
function lutApply(e,r,g,b){const n=e.n,m=n-1,u=e.u,nn=n*n;let x=r/255*m,y=g/255*m,z=b/255*m;
  const x0=x|0,y0=y|0,z0=z|0,x1=x0<m?x0+1:m,y1=y0<m?y0+1:m,z1=z0<m?z0+1:m,fx=x-x0,fy=y-y0,fz=z-z0;
  for(let c=0;c<3;c++){const v=(i,j,k)=>u[(i+j*n+k*nn)*3+c];
    const c00=v(x0,y0,z0)*(1-fx)+v(x1,y0,z0)*fx,c10=v(x0,y1,z0)*(1-fx)+v(x1,y1,z0)*fx,c01=v(x0,y0,z1)*(1-fx)+v(x1,y0,z1)*fx,c11=v(x0,y1,z1)*(1-fx)+v(x1,y1,z1)*fx;
    LO[c]=(c00*(1-fy)+c10*fy)*(1-fz)+(c01*(1-fy)+c11*fy)*fz;}}
function pixels(ctx,f,L,s,W,H){
  const lv=levelsOn(f),cu=curveOn(f),hs=hslOn(f),tn=f.highlights||f.shadows||f.whites||f.blacks,vb=f.vibrance,ti=f.tint,sh=f.sharpen;
  const nsz=f.noise,cbx=f.cbR||f.cbG||f.cbB,gdx=f.gss||f.ghs,L3=lut3(f),lA=(f.lutAmt==null?100:f.lutAmt)/100;
  const need=L3||nsz||cbx||gdx||f.temperature||f.grain||f.vignette||(f.duo&&f.duo.on)||lv||cu||hs||tn||vb||ti||sh;if(!need)return;
  const q=rect(L,s,W,H);if(q.w<1||q.h<1)return;
  const im=ctx.getImageData(q.x0,q.y0,q.w,q.h),d=im.data,b=PW.layerBox(L),cx=L.x*s-q.x0,cy=L.y*s-q.y0,R=Math.max(1,Math.hypot(b.w,b.h)/2*s);
  const t=(f.temperature||0)*.6,gr=(f.grain||0)*1.1,vg=(f.vignette||0)/100,du=f.duo&&f.duo.on,c1=du?hex(f.duo.c1):0,c2=du?hex(f.duo.c2):0;
  const lut=(lv||cu)?tonalLut(f):null,hi=(f.highlights||0)/100*70,sd=(f.shadows||0)/100*70,wh=(f.whites||0)/100*50,bk=(f.blacks||0)/100*50,vbA=(vb||0)/100,tiA=(ti||0)*.45;
  let bl=null;
  if(sh&&'filter' in ctx){Tm=cv(Tm,q.w,q.h);const tc=Tm.getContext('2d');tc.setTransform(1,0,0,1,0,0);tc.clearRect(0,0,q.w,q.h);tc.filter='blur('+Math.max(1,1.5*s).toFixed(2)+'px)';tc.drawImage(ctx.canvas,q.x0,q.y0,q.w,q.h,0,0,q.w,q.h);tc.filter='none';bl=tc.getImageData(0,0,q.w,q.h).data;}
  const shA=(sh||0)/100*1.6;
  let hb=null;if(hs){hb=BANDS.map(x=>{const v=f.hsl&&f.hsl[x[0]]||{};return[x[1],(v.h||0)*.5,(v.s||0)/100,(v.l||0)/100];});}
  const cbr=(f.cbR||0)*.5,cbg=(f.cbG||0)*.5,cbb=(f.cbB||0)*.5,nA=(nsz||0)*1.4;
  const gs=gdx?hsl2rgb(f.gsh||0,1,.5):null,gh=gdx?hsl2rgb(f.ghh==null?40:f.ghh,1,.5):null,gsA=(f.gss||0)/100,ghA=(f.ghs||0)/100;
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
    if(cbx){const l=(.299*r+.587*g+.114*bb)/255,w=4*l*(1-l);r+=cbr*w;g+=cbg*w;bb+=cbb*w;}
    if(gdx){const l=(.299*r+.587*g+.114*bb)/255,ws=(1-l)*(1-l)*gsA*.6,wh=l*l*ghA*.6;r+=(gs[0]-r)*ws+(gh[0]-r)*wh;g+=(gs[1]-g)*ws+(gh[1]-g)*wh;bb+=(gs[2]-bb)*ws+(gh[2]-bb)*wh;}
    if(L3){lutApply(L3,r<0?0:r>255?255:r,g<0?0:g>255?255:g,bb<0?0:bb>255?255:bb);r+=(LO[0]-r)*lA;g+=(LO[1]-g)*lA;bb+=(LO[2]-bb)*lA;}
    if(t){r+=t;bb-=t;g+=t*.12;}
    if(tiA){g-=tiA;r+=tiA*.5;bb+=tiA*.5;}
    if(nA){seed=(Math.imul(seed,1664525)+1013904223)|0;r+=((seed>>>9)/8388608-.5)*nA;seed=(Math.imul(seed,1664525)+1013904223)|0;g+=((seed>>>9)/8388608-.5)*nA;seed=(Math.imul(seed,1664525)+1013904223)|0;bb+=((seed>>>9)/8388608-.5)*nA;}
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
let T1=null,TX=null;
function over(sc,q,W,H,paint,alpha,mode){G=cv(G,W,H);const g=G.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1;paint(g);g.globalCompositeOperation='destination-in';g.drawImage(sc.canvas,0,0);g.globalCompositeOperation='source-over';
  sc.save();sc.setTransform(1,0,0,1,0,0);sc.globalCompositeOperation=mode;sc.globalAlpha=alpha;sc.drawImage(G,0,0);sc.restore();}
function chromaShift(sc,q,d){if(d<1)return;const im=sc.getImageData(q.x0,q.y0,q.w,q.h),src=new Uint8ClampedArray(im.data),o=im.data,w=q.w;
  for(let y=0;y<q.h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,l=(y*w+Math.max(0,x-d))*4,r=(y*w+Math.min(w-1,x+d))*4;o[i]=src[l];o[i+2]=src[r+2];o[i+3]=Math.max(src[i+3],src[l+3],src[r+3]);}
  sc.putImageData(im,q.x0,q.y0);}
function rnd(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>8)/16777216;};}
function texPattern(sc,kind){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256),r=rnd(9);
  if(kind==='canvas'){for(let y=0;y<256;y++)for(let x=0;x<256;x++){const v=128+((x%4<2)?14:-14)+((y%4<2)?14:-14)+(r()-.5)*40,i=(y*256+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}g.putImageData(im,0,0);}
  else{const sm=document.createElement('canvas');sm.width=sm.height=kind==='grunge'?32:96;const sg=sm.getContext('2d'),si=sg.createImageData(sm.width,sm.width);for(let i=0;i<si.data.length;i+=4){const v=r()*255;si.data[i]=si.data[i+1]=si.data[i+2]=v;si.data[i+3]=255;}sg.putImageData(si,0,0);g.imageSmoothingEnabled=true;g.drawImage(sm,0,0,256,256);
    const f2=g.getImageData(0,0,256,256);for(let i=0;i<f2.data.length;i+=4){const v=f2.data[i]*.7+r()*76;f2.data[i]=f2.data[i+1]=f2.data[i+2]=v;}g.putImageData(f2,0,0);}
  return sc.createPattern(c,'repeat');}
function spatial(sc,f,L,s,W,H){
  const q=rect(L,s,W,H);if(q.w<2||q.h<2)return;const cx=L.x*s,cy=L.y*s,m=Math.min(q.w,q.h);
  if(f.motion||f.radial){T1=cv(T1,W,H);const t=T1.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,W,H);t.drawImage(sc.canvas,0,0);const n=14;
    if(f.motion){const len=f.motion/100*m*.35,an=(f.motionAngle||0)*Math.PI/180,dx=Math.cos(an),dy=Math.sin(an);sc.save();sc.setTransform(1,0,0,1,0,0);sc.clearRect(q.x0,q.y0,q.w,q.h);for(let i=0;i<n;i++){const k=(i/(n-1)-.5)*len;sc.globalAlpha=1/(i+1);sc.drawImage(T1,q.x0,q.y0,q.w,q.h,q.x0+dx*k,q.y0+dy*k,q.w,q.h);}sc.restore();}
    if(f.radial){const amt=f.radial/100*.3;sc.save();sc.setTransform(1,0,0,1,0,0);sc.clearRect(q.x0,q.y0,q.w,q.h);for(let i=0;i<n;i++){const k=1+(i/(n-1)-.5)*amt;sc.globalAlpha=1/(i+1);sc.setTransform(k,0,0,k,cx-cx*k,cy-cy*k);sc.drawImage(T1,q.x0,q.y0,q.w,q.h,q.x0,q.y0,q.w,q.h);}sc.restore();}}
  if(f.chroma)chromaShift(sc,q,Math.max(1,Math.round(f.chroma*s)));
  if(f.glitch){T1=cv(T1,W,H);const t=T1.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,W,H);t.drawImage(sc.canvas,0,0);const r=rnd(77),n=3+Math.round(f.glitch/8);sc.save();sc.setTransform(1,0,0,1,0,0);
    for(let i=0;i<n;i++){const sy=q.y0+Math.floor(r()*q.h*.9),sh=Math.max(2,Math.floor(r()*q.h*.1)),dx=(r()-.5)*f.glitch/100*q.w*.25;sc.clearRect(q.x0,sy,q.w,sh);sc.drawImage(T1,q.x0,sy,q.w,sh,q.x0+dx,sy,q.w,sh);}sc.restore();chromaShift(sc,q,Math.max(1,Math.round(f.glitch/100*7*s)));}
  if(f.texture){const pat=texPattern(sc,f.textureKind||'paper');over(sc,q,W,H,g=>{g.fillStyle=pat;g.fillRect(q.x0,q.y0,q.w,q.h);},f.texture/100*.85,'overlay');}
  if(f.leak){const hue=f.leakHue==null?20:f.leakHue,a=f.leak/100;over(sc,q,W,H,g=>{let gr=g.createLinearGradient(q.x0,q.y0,q.x0+q.w*.55,q.y0+q.h*.35);gr.addColorStop(0,'hsla('+hue+',100%,58%,.95)');gr.addColorStop(.5,'hsla('+(hue+28)+',100%,60%,.45)');gr.addColorStop(1,'hsla('+(hue+50)+',100%,60%,0)');g.fillStyle=gr;g.fillRect(q.x0,q.y0,q.w,q.h);
    gr=g.createRadialGradient(q.x0+q.w,q.y0+q.h,0,q.x0+q.w,q.y0+q.h,m*.8);gr.addColorStop(0,'hsla('+(hue+300)+',100%,60%,.6)');gr.addColorStop(1,'hsla('+(hue+300)+',100%,60%,0)');g.fillStyle=gr;g.fillRect(q.x0,q.y0,q.w,q.h);},a,'screen');}
  if(f.flare){const fx=q.x0+q.w*((f.flareX==null?70:f.flareX)/100),fy=q.y0+q.h*((f.flareY==null?30:f.flareY)/100),a=f.flare/100,mx=q.x0+q.w/2,my=q.y0+q.h/2;
    over(sc,q,W,H,g=>{let gr=g.createRadialGradient(fx,fy,0,fx,fy,m*.32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,'rgba(255,236,190,.7)');gr.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=gr;g.fillRect(q.x0,q.y0,q.w,q.h);
      g.save();g.translate(fx,fy);g.scale(1,.05);gr=g.createRadialGradient(0,0,0,0,0,q.w*.7);gr.addColorStop(0,'rgba(255,240,210,.9)');gr.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,q.w*.7,0,7);g.fill();g.restore();
      [[.35,.05,'rgba(255,120,80,.35)'],[.6,.08,'rgba(120,200,255,.3)'],[.9,.04,'rgba(255,255,160,.35)'],[1.25,.11,'rgba(180,120,255,.25)']].forEach(c=>{const x=fx+(mx-fx)*c[0]*2,y=fy+(my-fy)*c[0]*2,rr=m*c[1];g.fillStyle=c[2];g.beginPath();g.arc(x,y,rr,0,7);g.fill();});},Math.min(1,a*1.1),'screen');}
  if(f.bokeh){const im=sc.getImageData(q.x0,q.y0,q.w,q.h),d=im.data,st=Math.max(6,Math.round(q.w/36)),rr=f.bokeh/100*m*.05+4;const pts=[];
    for(let y=0;y<q.h;y+=st)for(let x=0;x<q.w;x+=st){const i=(y*q.w+x)*4;if(d[i+3]>200&&(d[i]*.299+d[i+1]*.587+d[i+2]*.114)>190)pts.push([x+q.x0,y+q.y0,d[i],d[i+1],d[i+2]]);}
    over(sc,q,W,H,g=>{pts.slice(0,260).forEach(p=>{g.fillStyle='rgba('+p[2]+','+p[3]+','+p[4]+',.38)';g.beginPath();g.arc(p[0],p[1],rr,0,7);g.fill();g.strokeStyle='rgba('+p[2]+','+p[3]+','+p[4]+',.5)';g.lineWidth=1;g.stroke();});},.9,'screen');}
}
PW.fxWrap=function(ctx,canvas,d,L,o,drawOne){
  const W=canvas.width,H=canvas.height,s=W/d.w,f=L.fx||{};
  A=cv(A,W,H);const a=A.getContext('2d');a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,W,H);a.setTransform(s,0,0,s,0,0);
  drawOne(a,L,o);
  let src=A;const fs=filterStr(f,s);
  if(fs&&'filter' in a){B=cv(B,W,H);const b=B.getContext('2d');b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,W,H);b.filter=fs;b.drawImage(A,0,0);b.filter='none';src=B;}
  const sc=src.getContext('2d');
  pixels(sc,f,L,s,W,H);
  spatial(sc,f,L,s,W,H);
  if(L.mask&&L.mask.on)maskIt(sc,L,s,W,H);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  if(f.glow){const q=rect(L,s,W,H);G=cv(G,W,H);const g=G.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.filter='blur('+(Math.max(4,Math.min(W,H)*.012*(1+f.glow/40))).toFixed(1)+'px) brightness(1.35)';g.drawImage(src,0,0);g.filter='none';
    ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.min(1,f.glow/70);ctx.drawImage(G,0,0);ctx.globalAlpha=1;}
  ctx.globalCompositeOperation=L.blend||'source-over';
  const sh=f.dshadow;if(sh&&sh.on){ctx.shadowColor=sh.color||'#000000aa';ctx.shadowBlur=(sh.blur||0)*s;ctx.shadowOffsetX=(sh.x||0)*s;ctx.shadowOffsetY=(sh.y||0)*s;}
  ctx.drawImage(src,0,0);ctx.restore();
};

/* Adjustment layers (type 'adjust'): its fx change everything painted below it.
   Clipping: a layer with clip:true only shows where the layer below it (its base) has pixels. */
let SN=null,CT=null,CM=null;
PW.drawAdjust=function(ctx,canvas,d,L,o){
  if(!PW.fxNeeds(L))return;
  const W=canvas.width,H=canvas.height;SN=cv(SN,W,H);const g=SN.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.drawImage(canvas,0,0);
  const AL=Object.assign({},L,{x:d.w/2,y:d.h/2,w:d.w,h:d.h,rot:0,mask:null});
  PW.fxWrap(ctx,canvas,d,AL,o,function(a){a.save();a.setTransform(1,0,0,1,0,0);a.globalAlpha=L.opacity==null?1:L.opacity;a.drawImage(SN,0,0);a.restore();});
};
PW.drawClipped=function(ctx,canvas,d,L,base,o,one){
  const W=canvas.width,H=canvas.height,s=W/d.w;
  CT=cv(CT,W,H);const t=CT.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,W,H);t.setTransform(s,0,0,s,0,0);
  const L2=Object.assign({},L,{blend:null});
  if(PW.fxNeeds(L2))PW.fxWrap(t,CT,d,L2,o,one);else one(t,L2,o);
  CM=cv(CM,W,H);const m=CM.getContext('2d');m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,W,H);m.setTransform(s,0,0,s,0,0);one(m,base,o);
  t.save();t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='destination-in';t.drawImage(CM,0,0);t.restore();
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation=L.blend||'source-over';ctx.drawImage(CT,0,0);ctx.restore();
};
})();

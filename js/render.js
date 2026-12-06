(function(){
const PW=window.PW=window.PW||{};
const imgs={};
PW.getImage=function(src){let e=imgs[src];if(!e){e=imgs[src]={img:new Image(),ready:false};e.img.onload=()=>{e.ready=true;PW.onImage&&PW.onImage();};e.img.src=src;}return e.ready?e.img:null;};

PW.newText=function(o){return Object.assign({id:PW.uid(),type:'text',text:'Your text',x:540,y:600,w:800,size:80,font:'Poppins',bold:true,italic:false,color:'#ffffff',align:'center',lh:1.2,ls:0,curve:0,rot:0,opacity:1,
  shadow:{on:false,color:'#000000',blur:12,x:0,y:6},stroke:{on:false,color:'#000000',width:3},grad:{on:false,c1:'#FFD76A',c2:'#FF7A00',angle:90}},o||{});};
PW.newShape=function(type,o){return Object.assign({id:PW.uid(),type:type,x:540,y:600,w:400,h:400,fill:'#FFC107',rot:0,opacity:1,radius:0,stroke:{on:false,color:'#ffffff',width:6},grad:{on:false,c1:'#FFD76A',c2:'#FF7A00',angle:90}},o||{});};

const rtlRe=/[֐-׿؀-ۿݐ-ݿ]/;
const rad=d=>d*Math.PI/180;
const fontStr=L=>`${L.italic?'italic ':''}${L.bold?'700':'400'} ${L.size}px "${L.font}", "Noto Sans", sans-serif`;
const hasLS=ctx=>'letterSpacing' in ctx;
const setLS=(ctx,v)=>{if(hasLS(ctx))ctx.letterSpacing=v+'px';};
const measure=(ctx,t,ls)=>{const w=ctx.measureText(t).width;return hasLS(ctx)?w:w+ls*[...t].length;};
function gradLine(w,h,deg){const a=rad(deg),dx=Math.sin(a),dy=-Math.cos(a);const r=(Math.abs(w*dx)+Math.abs(h*dy))/2;return[-dx*r,-dy*r,dx*r,dy*r];}
function lerpHex(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');}
function rr(ctx,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function setShadow(ctx,s){const k=PW._s||1;ctx.shadowColor=s.color;ctx.shadowBlur=s.blur*k;ctx.shadowOffsetX=s.x*k;ctx.shadowOffsetY=s.y*k;}

function wrap(ctx,L){
  const out=[];
  for(const para of String(L.text).split('\n')){
    const sp=para.includes(' '),toks=sp?para.split(' '):[...para],j=sp?' ':'';let cur='';
    for(const tk of toks){const test=cur?cur+j+tk:tk;if(cur&&measure(ctx,test,L.ls||0)>L.w){out.push(cur);cur=tk;}else cur=test;}
    out.push(cur);
  }
  return out;
}
function paintLine(ctx,L,t,x,y,fill){
  const sh=L.shadow,st=L.stroke;
  if(st&&st.on){
    ctx.save();ctx.lineJoin='round';ctx.miterLimit=2;ctx.lineWidth=st.width*2;ctx.strokeStyle=st.color;
    if(sh&&sh.on)setShadow(ctx,sh);ctx.strokeText(t,x,y);ctx.restore();
    ctx.fillStyle=fill;ctx.fillText(t,x,y);
  }else{
    ctx.save();if(sh&&sh.on)setShadow(ctx,sh);ctx.fillStyle=fill;ctx.fillText(t,x,y);ctx.restore();
  }
}
function drawCurved(ctx,L,t,y){
  ctx.save();ctx.textAlign='center';setLS(ctx,0);
  const chars=(window.Intl&&Intl.Segmenter)?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(t)].map(x=>x.segment):[...t],ls=L.ls||0,ws=chars.map(c=>ctx.measureText(c).width+ls),W=ws.reduce((a,b)=>a+b,0)||1;
  const th=Math.max(-1,Math.min(1,L.curve/100))*Math.PI,R=W/Math.abs(th),dir=th>0?1:-1;let cum=0;
  chars.forEach((c,i)=>{
    const mid=cum+ws[i]/2;cum+=ws[i];const ang=mid/R-Math.abs(th)/2;
    let fill=L.color;if(L.grad&&L.grad.on)fill=lerpHex(L.grad.c1,L.grad.c2,mid/W);
    ctx.save();
    if(dir>0)ctx.translate(R*Math.sin(ang),y+R-R*Math.cos(ang));else ctx.translate(R*Math.sin(ang),y-R+R*Math.cos(ang));
    ctx.rotate(dir*ang);paintLine(ctx,L,c,0,0,fill);ctx.restore();
  });
  ctx.restore();
}
function drawText(ctx,L){
  ctx.save();ctx.translate(L.x,L.y);ctx.rotate(rad(L.rot||0));ctx.globalAlpha=L.opacity==null?1:L.opacity;
  ctx.font=fontStr(L);setLS(ctx,L.ls||0);ctx.textBaseline='middle';
  ctx.direction=rtlRe.test(L.text)?'rtl':'ltr';
  const lines=wrap(ctx,L),lh=L.size*(L.lh||1.2),H=lines.length*lh;L._h=Math.max(H,lh);
  const al=L.align||'center';ctx.textAlign=al;const ax=al==='left'?-L.w/2:al==='right'?L.w/2:0;
  let fill=L.color;
  if(L.grad&&L.grad.on&&!L.curve){const[a,b,c,d]=gradLine(L.w,H,L.grad.angle||0);const g=ctx.createLinearGradient(a,b,c,d);g.addColorStop(0,L.grad.c1);g.addColorStop(1,L.grad.c2);fill=g;}
  lines.forEach((ln,i)=>{const y=(i-(lines.length-1)/2)*lh;if(L.curve)drawCurved(ctx,L,ln,y);else paintLine(ctx,L,ln,ax,y,fill);});
  ctx.restore();
}
const _pc=new Map();function pathOf(d){let p=_pc.get(d);if(!p){p=new Path2D(d);_pc.set(d,p);}return p;}
function drawShape(ctx,L){
  ctx.save();ctx.translate(L.x,L.y);ctx.rotate(rad(L.rot||0));ctx.globalAlpha=L.opacity==null?1:L.opacity;
  if(L.path){
    const P=pathOf(L.path);ctx.translate(-L.w/2,-L.h/2);ctx.scale(L.w/100,L.h/100);
    if(L.fill&&L.fill!=='none'){if(L.grad&&L.grad.on){const[a,b,c,d]=gradLine(100,100,L.grad.angle||0);const g=ctx.createLinearGradient(50+a,50+b,50+c,50+d);g.addColorStop(0,L.grad.c1);g.addColorStop(1,L.grad.c2);ctx.fillStyle=g;}else ctx.fillStyle=L.fill;ctx.fill(P);}
    if(L.stroke&&L.stroke.on){ctx.lineWidth=L.stroke.width/((Math.abs(L.w)+Math.abs(L.h))/200);ctx.lineJoin='round';ctx.strokeStyle=L.stroke.color;ctx.stroke(P);}
    ctx.restore();return;
  }
  ctx.beginPath();
  if(L.type==='circle')ctx.ellipse(0,0,Math.abs(L.w/2),Math.abs(L.h/2),0,0,Math.PI*2);else rr(ctx,-L.w/2,-L.h/2,L.w,L.h,L.radius||0);
  if(L.fill&&L.fill!=='none'){
    if(L.grad&&L.grad.on){const[a,b,c,d]=gradLine(L.w,L.h,L.grad.angle||0);const g=ctx.createLinearGradient(a,b,c,d);g.addColorStop(0,L.grad.c1);g.addColorStop(1,L.grad.c2);ctx.fillStyle=g;}else ctx.fillStyle=L.fill;
    ctx.fill();
  }
  if(L.stroke&&L.stroke.on){ctx.lineWidth=L.stroke.width;ctx.strokeStyle=L.stroke.color;ctx.stroke();}
  ctx.restore();
}
function drawImage(ctx,L){
  const im=L._bm||PW.getImage(L.src);if(!im)return;
  ctx.save();ctx.translate(L.x,L.y);ctx.rotate(rad(L.rot||0));ctx.scale(L.flipX?-1:1,L.flipY?-1:1);ctx.globalAlpha=L.opacity==null?1:L.opacity;
  if(L.radius){ctx.beginPath();rr(ctx,-L.w/2,-L.h/2,L.w,L.h,L.radius);ctx.clip();}
  ctx.drawImage(im,-L.w/2,-L.h/2,L.w,L.h);ctx.restore();
}
function drawSlot(ctx,L,o){
  const im=L.src?PW.getImage(L.src):null;
  if(!im&&(o.exp||L.src))return;
  const w=L.w,h=L.h,m=Math.min(w,h);
  ctx.save();ctx.translate(L.x,L.y);ctx.rotate(rad(L.rot||0));ctx.scale(L.flipX?-1:1,L.flipY?-1:1);ctx.globalAlpha=L.opacity==null?1:L.opacity;
  const path=()=>{ctx.beginPath();if(L.shape==='circle')ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);else rr(ctx,-w/2,-h/2,w,h,L.radius||0);};
  path();ctx.save();ctx.clip();
  if(im){const k=Math.max(w/im.width,h/im.height)*(L.zoom||1),dw=im.width*k,dh=im.height*k;
    ctx.drawImage(im,-dw/2-(L.px||0)*(dw-w)/2,-dh/2-(L.py||0)*(dh-h)/2,dw,dh);}
  else{
    const t=L.tone||'#7b7f99',g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,t);g.addColorStop(1,'#00000066');ctx.fillStyle=t;ctx.fillRect(-w/2,-h/2,w,h);ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);
    ctx.fillStyle='rgba(255,255,255,.30)';
    ctx.beginPath();ctx.arc(0,-h*.12,m*.15,0,7);ctx.fill();
    ctx.beginPath();ctx.ellipse(0,h*.30,m*.34,m*.30,0,0,7);ctx.fill();
    const fs=Math.max(16,Math.min(44,m*.062)),tx='＋  Tap to add your photo';
    ctx.font='600 '+fs+'px "Poppins","Noto Sans",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    const tw=Math.min(w*.92,ctx.measureText(tx).width+fs*1.6),cy=h>900?-h*.30:h*.30+m*.04;
    if(tw>fs*4){ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();rr(ctx,-tw/2,cy-fs,tw,fs*2,fs);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(tx,0,cy+1,tw-fs*.6);}
  }
  ctx.restore();
  if(L.stroke&&L.stroke.on){path();ctx.lineWidth=L.stroke.width;ctx.strokeStyle=L.stroke.color;ctx.stroke();}
  ctx.restore();
}
function rnd(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
PW.PATTERNS=['none','dots','rays','mandala','diamonds','waves','confetti','stripes','petals','grid','halftone','speed','hatch','grain','scan'];
function drawPattern(ctx,w,h,p){
  if(!p||p.kind==='none')return;
  ctx.save();ctx.globalAlpha=p.alpha==null?.15:p.alpha;ctx.fillStyle=p.color;ctx.strokeStyle=p.color;const s=p.scale||1;
  switch(p.kind){
    case'dots':{const g=70*s;for(let r=0;r*g<h+g;r++)for(let c=0;c*g<w+g;c++){ctx.beginPath();ctx.arc(c*g+(r%2?g/2:0),r*g,g*.12,0,7);ctx.fill();}break;}
    case'rays':{const cx=w/2,cy=h*.42,n=24,R=Math.hypot(w,h);for(let i=0;i<n;i+=2){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+R*Math.cos(a),cy+R*Math.sin(a));ctx.lineTo(cx+R*Math.cos(b),cy+R*Math.sin(b));ctx.closePath();ctx.fill();}break;}
    case'mandala':{const cx=w/2,cy=h/2;ctx.lineWidth=3;for(let r=140*s;r<Math.hypot(w,h)/2;r+=130*s){ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();}
      for(const R of[260*s,420*s,580*s]){for(let k=0;k<24;k++){ctx.save();ctx.translate(cx,cy);ctx.rotate(k/24*Math.PI*2);ctx.beginPath();ctx.ellipse(0,-R,R*.11,R*.2,0,0,7);ctx.stroke();ctx.restore();}}break;}
    case'diamonds':{const g=110*s;ctx.lineWidth=2;for(let y=0;y<h+g;y+=g)for(let x=0;x<w+g;x+=g){ctx.beginPath();ctx.moveTo(x,y-g/2);ctx.lineTo(x+g/2,y);ctx.lineTo(x,y+g/2);ctx.lineTo(x-g/2,y);ctx.closePath();ctx.stroke();}break;}
    case'waves':{ctx.lineWidth=4;for(let y=30;y<h+60;y+=60*s){ctx.beginPath();for(let x=0;x<=w;x+=10){const yy=y+Math.sin(x/90+y/50)*18*s;x?ctx.lineTo(x,yy):ctx.moveTo(x,yy);}ctx.stroke();}break;}
    case'confetti':{const r=rnd(7);for(let i=0;i<Math.round(110*s);i++){ctx.save();ctx.translate(r()*w,r()*h);ctx.rotate(r()*6);const q=8+r()*16;if(i%3===0){ctx.beginPath();ctx.arc(0,0,q/2,0,7);ctx.fill();}else ctx.fillRect(-q/2,-q/4,q,q/2);ctx.restore();}break;}
    case'stripes':{ctx.lineWidth=18*s;const g=70*s;for(let x=-h;x<w+h;x+=g){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+h,h);ctx.stroke();}break;}
    case'petals':{for(const[cx,cy]of[[0,0],[w,0],[0,h],[w,h]]){for(let k=0;k<16;k++){ctx.save();ctx.translate(cx,cy);ctx.rotate(k/16*Math.PI*2);ctx.beginPath();ctx.ellipse(0,-250*s,50*s,150*s,0,0,7);ctx.fill();ctx.restore();}}break;}
    case'halftone':{const g=34*s;for(let y=0;y<h+g;y+=g)for(let x=0;x<w+g;x+=g){const r=g*.42*Math.max(.05,y/h);ctx.beginPath();ctx.arc(x+((y/g)%2?g/2:0),y,r,0,7);ctx.fill();}break;}
    case'speed':{const cx=w/2,cy=h/2,R=Math.hypot(w,h),r=rnd(11);ctx.lineWidth=2.5*s;for(let i=0;i<120;i++){const a=r()*6.283,r0=Math.min(w,h)*(.28+r()*.2);ctx.beginPath();ctx.moveTo(cx+r0*Math.cos(a),cy+r0*Math.sin(a));ctx.lineTo(cx+R*Math.cos(a),cy+R*Math.sin(a));ctx.stroke();}break;}
    case'hatch':{ctx.lineWidth=2*s;const g=16*s;for(let x=-h;x<w;x+=g){ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x+h,0);ctx.stroke();}break;}
    case'grain':{const r=rnd(5);for(let i=0;i<Math.round(w*h/900*s);i++){ctx.fillRect(r()*w,r()*h,2.2,2.2);}break;}
    case'scan':{const g=8*s;for(let y=0;y<h;y+=g*2)ctx.fillRect(0,y,w,g);break;}
    case'grid':{const g=80*s;ctx.lineWidth=2;for(let x=0;x<w;x+=g){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}for(let y=0;y<h;y+=g){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}break;}
  }
  ctx.restore();
}
PW.renderDesign=function(canvas,d,o){
  o=o||{};const ctx=canvas.getContext('2d'),s=canvas.width/d.w;PW._s=s;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.setTransform(s,0,0,s,0,0);
  const b=d.bg,[x0,y0,x1,y1]=gradLine(d.w,d.h,b.angle==null?160:b.angle),g=ctx.createLinearGradient(d.w/2+x0,d.h/2+y0,d.w/2+x1,d.h/2+y1);
  g.addColorStop(0,b.c1);g.addColorStop(1,b.c2);
  if(!b.none){ctx.fillStyle=g;ctx.fillRect(0,0,d.w,d.h);drawPattern(ctx,d.w,d.h,b.pattern);}
  const one=(c,L,o)=>{
    const sk=L.skx||L.sky;if(sk){c.save();c.translate(L.x,L.y);c.transform(1,Math.tan(rad(L.sky||0)),Math.tan(rad(L.skx||0)),1,0,0);c.translate(-L.x,-L.y);}
    one2(c,L,o);if(sk)c.restore();};
  const one2=(c,L,o)=>{
    if(L.type==='text'){if(L.text!=='')drawText(c,L);else{c.save();c.font=fontStr(L);L._h=L.size*(L.lh||1.2);c.restore();}}
    else if(L.type==='image')drawImage(c,L);else if(L.type==='slot')drawSlot(c,L,o);else drawShape(c,L);};
  let base=null;
  for(const L of d.layers){if(L.hidden)continue;
    if(L.type==='adjust'){if(PW.drawAdjust)PW.drawAdjust(ctx,canvas,d,L,o);continue;}
    if(L.clip&&base&&PW.drawClipped){PW.drawClipped(ctx,canvas,d,L,base,o,one);continue;}
    if(PW.fxNeeds&&PW.fxNeeds(L))PW.fxWrap(ctx,canvas,d,L,o,one);else one(ctx,L,o);
    base=L;}
};
PW.layerBox=function(L){return{w:L.w,h:L.type==='text'?(L._h||L.size*1.2):L.h};};
PW.hitLayer=function(d,px,py,pad){
  pad=pad||0;
  for(let i=d.layers.length-1;i>=0;i--){const L=d.layers[i];if(L.hidden||L.locked||L.type==='adjust')continue;
    const dx=px-L.x,dy=py-L.y,a=-rad(L.rot||0),lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a),bx=PW.layerBox(L);
    if(Math.abs(lx)<=bx.w/2+pad&&Math.abs(ly)<=bx.h/2+pad)return L;}
  return null;
};
PW.designFonts=function(d){const m={};d.layers.forEach(L=>{if(L.type==='text')m[L.font]=(m[L.font]||'')+L.text;});return m;};
PW.ensureFonts=function(d){const m=PW.designFonts(d);return Promise.all(Object.keys(m).map(f=>PW.loadFont(f,m[f])));};
})();

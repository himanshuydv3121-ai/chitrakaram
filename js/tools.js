/* Editing tools: crop, select, brush, eraser, text, shapes, retouch and remove. Uses the PW.E API from editor.js */
(function(){
const PW=window.PW,E=PW.E,T=E.tools,O=E.opt,$=PW.$;
Object.assign(O,{size:40,hard:60,alpha:100,color:'#ff3b6b',esize:60,ehard:60,ealpha:100,rmode:'heal',rsize:50,rstr:60,spm:'sat',psize:4,phard:100,palpha:100,asize:80,ahard:0,aalpha:25,btol:32,bop:100,gkind:'linear',gcol2:'#1E90FF',gop:100,gfade:'0',ar:'free',shape:'rect',sfill:'#FFC107'});
const rgb=h=>{h=(h||'#000').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255];};
const row=(l,h)=>`<div class="row" style="display:grid;grid-template-columns:86px 1fr;gap:8px;align-items:center;margin:6px 0"><label style="font-size:.78rem;font-weight:600;color:var(--muted)">${l}</label><div>${h}</div></div>`;
const sl=(k,l,a,b,s)=>row(l,`<input type="range" data-o="${k}" min="${a}" max="${b}" step="${s||1}" style="width:100%;accent-color:var(--brand)">`);
let hv=null;
function imgTarget(create){const L=E.getSel();if(L&&L.type==='image'&&!L.locked&&!L.hidden)return L;if(create){const n=E.newPaintLayer();E.renderLayers();E.buildProps();return n;}PW.toast('Select a picture layer first (click it with the Move tool)');return null;}
function toBm(L,p){const q=E.local(L,p),bm=L._bm;let lx=q.x,ly=q.y;if(L.flipX)lx=-lx;if(L.flipY)ly=-ly;return{x:(lx+L.w/2)*bm.width/L.w,y:(ly+L.h/2)*bm.height/L.h,k:bm.width/L.w};}
function clipSel(ctx,L){const s=E.sel;if(!s)return;ctx.beginPath();[[s.x,s.y],[s.x+s.w,s.y],[s.x+s.w,s.y+s.h],[s.x,s.y+s.h]].forEach(([x,y],i)=>{const q=toBm(L,{x,y});i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);});ctx.closePath();ctx.clip();}
function stamp(ctx,x,y,r,color,hard,a,erase){
  ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation=erase?'destination-out':'source-over';
  const c=rgb(color);
  if(hard>=.98){ctx.fillStyle=erase?'#000':color;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
  else{const g=ctx.createRadialGradient(x,y,Math.max(0,r*hard),x,y,r);g.addColorStop(0,erase?'rgba(0,0,0,1)':`rgba(${c[0]},${c[1]},${c[2]},1)`);g.addColorStop(1,erase?'rgba(0,0,0,0)':`rgba(${c[0]},${c[1]},${c[2]},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
  ctx.restore();
}
function along(a,b,step,fn){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),n=Math.max(1,Math.floor(d/step));for(let i=1;i<=n;i++)fn(a.x+dx*i/n,a.y+dy*i/n);}
const cursor=(c,U,r,col)=>{if(!hv)return;c.save();c.lineWidth=1.5*U;c.strokeStyle='#fff';c.beginPath();c.arc(hv.x,hv.y,r,0,7);c.stroke();c.strokeStyle='#000';c.lineWidth=.8*U;c.beginPath();c.arc(hv.x,hv.y,r+1.5*U,0,7);c.stroke();c.restore();};

/* ---------- brush & eraser ---------- */
function paintTool(erase,KK,title,hint,noHard){
  let st=null;const K=KK||(erase?{s:'esize',h:'ehard',a:'ealpha'}:{s:'size',h:'hard',a:'alpha'});title=title||(erase?'Eraser':'Brush');
  return{
    opts:()=>`<h4>${title}</h4>${sl(K.s,'Size',1,400)}${noHard?'':sl(K.h,'Hardness',0,100)}${sl(K.a,K.a==='aalpha'?'Flow':'Opacity',2,100)}${erase?'':row('Colour','<input type="color" data-o="color" style="width:100%;height:32px;border:1px solid var(--line);border-radius:8px;background:none;padding:2px">')}<p class="hint">[ and ] change the size. ${hint||(erase?'Erases pixels of the selected picture.':'Paints on the selected picture, or a new paint layer.')}</p>`,
    down(e,p){const L=erase?imgTarget(false):imgTarget(true);if(!L)return true;const bm=E.bm(L);if(!bm)return true;
      const c=bm.getContext('2d');c.save();clipSel(c,L);st={L,bm,c,last:null};this.paint(p);return true;},
    paint(p){const{L,c}=st,q=toBm(L,p),r=O[K.s]/2*q.k,a=O[K.a]/100,pa=1-Math.pow(1-a,.25);
      if(st.last)along(st.last,q,Math.max(1,r*.18),(x,y)=>stamp(c,x,y,r,O.color,O[K.h]/100,pa,erase));else stamp(c,q.x,q.y,r,O.color,O[K.h]/100,pa,erase);
      st.last=q;E.draw();},
    move(e,p){hv=p;if(st)this.paint(p);},
    up(){if(!st)return;st.c.restore();const L=st.L;st=null;E.flush(L);E.renderLayers();},
    hover(p){hv=p;},leave(){hv=null;},stop(){hv=null;},
    draw(c,U){cursor(c,U,O[K.s]/2);}
  };
}
T.brush=paintTool(false);T.eraser=paintTool(true);
T.pencil=paintTool(false,{s:'psize',h:'phard',a:'palpha'},'Pencil','Hard-edged lines for pixel-precise drawing.',true);
T.airbrush=paintTool(false,{s:'asize',h:'ahard',a:'aalpha'},'Airbrush','Soft spray. Low flow builds up gradually, so paint over the same area again for more colour.');

/* ---------- retouch / remove ---------- */
const RM={heal:'Spot heal',clone:'Clone',smooth:'Skin smoothing',redeye:'Red eye',liquify:'Liquify',magic:'Magic eraser',objrem:'Object remover',dodge:'Dodge',burn:'Burn',sponge:'Sponge',smudge:'Smudge',whiten:'Teeth whitening',eyes:'Eye enhance'};
const PX={dodge:1,burn:1,sponge:1,whiten:1,eyes:1,smudge:1};
const RH={heal:'Paint over a blemish or spot, then release.',clone:'Alt-click to set the source, then paint over the area to copy.',smooth:'Paint over skin to soften it.',redeye:'Click on a red eye.',liquify:'Drag to push pixels around.',magic:'Click an area to erase similar colours.',objrem:'Paint over the object, then release.',dodge:'Paint to lighten shadows and midtones.',burn:'Paint to darken and add depth.',sponge:'Paint to make colours stronger or duller. Choose below.',smudge:'Drag to smear colours along your stroke.',whiten:'Paint over teeth to remove yellow and brighten them.',eyes:'Paint over eyes to add sparkle, contrast and colour.'};
function flood(img,sx,sy,tol){const w=img.width,h=img.height,d=img.data,vis=new Uint8Array(w*h),i0=(sy*w+sx)*4,r0=d[i0],g0=d[i0+1],b0=d[i0+2],t=d[i0+3]===0,st=[sy*w+sx];vis[st[0]]=1;
  while(st.length){const p=st.pop(),x=p%w,y=(p/w)|0;
    for(let n=0;n<4;n++){const q=n===0?(x>0?p-1:-1):n===1?(x<w-1?p+1:-1):n===2?(y>0?p-w:-1):(y<h-1?p+w:-1);if(q<0||vis[q])continue;const k=q*4;
      if(Math.abs(d[k]-r0)<=tol&&Math.abs(d[k+1]-g0)<=tol&&Math.abs(d[k+2]-b0)<=tol&&(d[k+3]===0)===t){vis[q]=1;st.push(q);}}}
  return vis;}
function inpaint(bm,pts,r){
  const W=bm.width,H=bm.height,pad=10;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p.x-r);y0=Math.min(y0,p.y-r);x1=Math.max(x1,p.x+r);y1=Math.max(y1,p.y+r);});
  x0=Math.max(0,Math.floor(x0-pad));y0=Math.max(0,Math.floor(y0-pad));x1=Math.min(W,Math.ceil(x1+pad));y1=Math.min(H,Math.ceil(y1+pad));const w=x1-x0,h=y1-y0;if(w<3||h<3)return;
  const c=bm.getContext('2d'),im=c.getImageData(x0,y0,w,h),d=im.data,m=new Uint8Array(w*h);
  pts.forEach(p=>{const cx=p.x-x0,cy=p.y-y0,rr=Math.ceil(r);for(let y=Math.max(0,Math.floor(cy-rr));y<=Math.min(h-1,cy+rr);y++)for(let x=Math.max(0,Math.floor(cx-rr));x<=Math.min(w-1,cx+rr);x++)if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r)m[y*w+x]=1;});
  const known=new Uint8Array(w*h);let rem=0;for(let i=0;i<w*h;i++){if(m[i])rem++;else known[i]=1;}
  let guard=0;
  while(rem>0&&guard++<600){const upd=[];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(known[i])continue;let R=0,G=0,B=0,A=0,n=0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;const j=yy*w+xx;if(known[j]){R+=d[j*4];G+=d[j*4+1];B+=d[j*4+2];A+=d[j*4+3];n++;}}
      if(n)upd.push([i,R/n,G/n,B/n,A/n]);}
    if(!upd.length)break;upd.forEach(u=>{const k=u[0]*4;d[k]=u[1];d[k+1]=u[2];d[k+2]=u[3];d[k+3]=u[4];known[u[0]]=1;});rem-=upd.length;}
  for(let it=0;it<28;it++)for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!m[i])continue;for(let ch=0;ch<4;ch++)d[i*4+ch]=(d[(i-1)*4+ch]+d[(i+1)*4+ch]+d[(i-w)*4+ch]+d[(i+w)*4+ch])/4;}
  let s=987654321;for(let i=0;i<w*h;i++){if(!m[i])continue;s=(Math.imul(s,1664525)+1013904223)|0;const n=((s>>>9)/8388608-.5)*7;for(let ch=0;ch<3;ch++)d[i*4+ch]=Math.max(0,Math.min(255,d[i*4+ch]+n));}
  c.putImageData(im,x0,y0);
}
function liquify(bm,q,dx,dy,R,str){
  const W=bm.width,H=bm.height,c=bm.getContext('2d'),x0=Math.max(0,Math.floor(q.x-R)),y0=Math.max(0,Math.floor(q.y-R)),x1=Math.min(W,Math.ceil(q.x+R)),y1=Math.min(H,Math.ceil(q.y+R)),w=x1-x0,h=y1-y0;if(w<2||h<2)return;
  const src=c.getImageData(x0,y0,w,h),dst=c.createImageData(w,h);dst.data.set(src.data);const s=src.data,o=dst.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const d=Math.hypot(x0+i-q.x,y0+j-q.y);if(d>=R)continue;let f=1-d/R;f=f*f*(3-2*f)*str;
    const sx=Math.max(0,Math.min(w-1.001,i-dx*f)),sy=Math.max(0,Math.min(h-1.001,j-dy*f)),ix=sx|0,iy=sy|0,fx=sx-ix,fy=sy-iy,k=(j*w+i)*4;
    for(let ch=0;ch<4;ch++){const a=s[(iy*w+ix)*4+ch],b=s[(iy*w+ix+1)*4+ch],cc=s[((iy+1)*w+ix)*4+ch],dd=s[((iy+1)*w+ix+1)*4+ch];o[k+ch]=a*(1-fx)*(1-fy)+b*fx*(1-fy)+cc*(1-fx)*fy+dd*fx*fy;}}
  c.putImageData(dst,x0,y0);
}
let tmp=null;
function patch(dst,srcC,x,y,sx,sy,r,a,hard){const d=Math.ceil(r*2);if(!tmp||tmp.width<d){tmp=document.createElement('canvas');tmp.width=tmp.height=Math.max(d,64);}
  const t=tmp.getContext('2d');t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='source-over';t.clearRect(0,0,tmp.width,tmp.height);t.drawImage(srcC,sx-r,sy-r,d,d,0,0,d,d);
  t.globalCompositeOperation='destination-in';const g=t.createRadialGradient(r,r,r*hard,r,r,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');t.fillStyle=g;t.fillRect(0,0,d,d);
  dst.save();dst.globalAlpha=a;dst.drawImage(tmp,0,0,d,d,x-r,y-r,d,d);dst.restore();}
let pxc=null;
function pixOp(c,q,r,m,str,spm){
  const W=c.canvas.width,H=c.canvas.height,x0=Math.max(0,Math.floor(q.x-r)),y0=Math.max(0,Math.floor(q.y-r)),x1=Math.min(W,Math.ceil(q.x+r)),y1=Math.min(H,Math.ceil(q.y+r)),w=x1-x0,h=y1-y0;if(w<1||h<1)return;
  const im=c.getImageData(x0,y0,w,h),d=im.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dd=Math.hypot(x0+i-q.x,y0+j-q.y);if(dd>=r)continue;const k=(j*w+i)*4;if(!d[k+3])continue;const f=Math.pow(1-dd/r,1.5)*str;let R=d[k],G=d[k+1],B=d[k+2];const g=.299*R+.587*G+.114*B;
    if(m==='dodge'){const t=f*.5;R+=(255-R)*t;G+=(255-G)*t;B+=(255-B)*t;}
    else if(m==='burn'){const t=1-f*.5;R*=t;G*=t;B*=t;}
    else if(m==='sponge'){const t=1+(spm==='desat'?-1:1)*f*.8;R=g+(R-g)*t;G=g+(G-g)*t;B=g+(B-g)*t;}
    else if(m==='whiten'){if(g>90&&R>=B+10){const t=1-f*.8;R=g+(R-g)*t;G=g+(G-g)*t;B=g+(B-g)*t;const b=f*28;R+=b;G+=b;B+=b;}}
    else if(m==='eyes'){const t=1+f*.5;R=g+(R-g)*t;G=g+(G-g)*t;B=g+(B-g)*t;const c2=1+f*.35;R=(R-128)*c2+128+f*12;G=(G-128)*c2+128+f*12;B=(B-128)*c2+128+f*12;}
    d[k]=R<0?0:R>255?255:R;d[k+1]=G<0?0:G>255?255:G;d[k+2]=B<0?0:B>255?255:B;}
  if(!pxc)pxc=document.createElement('canvas');pxc.width=w;pxc.height=h;pxc.getContext('2d').putImageData(im,0,0);
  c.clearRect(x0,y0,w,h);c.drawImage(pxc,x0,y0);
}
T.retouch={
  st:null,
  opts(){const m=O.rmode,btn=Object.keys(RM).map(k=>`<button type="button" data-mode="${k}" class="${k===m?'on':''}">${RM[k]}</button>`).join('');
    return `<h4>Retouch</h4><div class="seg" style="margin-bottom:6px">${btn}</div>${m==='magic'?sl('mtol','Tolerance',2,120):sl('rsize','Size',6,300)}${m==='smooth'||m==='clone'||m==='liquify'||PX[m]?sl('rstr','Strength',5,100):''}${m==='sponge'?row('Mode','<select data-o="spm" style="width:100%;padding:7px;border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--ink)"><option value="sat">Saturate</option><option value="desat">Desaturate</option></select>'):''}<p class="hint">${RH[m]}</p>`;},
  bind(root){root.onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;O.rmode=b.dataset.mode;E.setTool('retouch');};},
  start(){const L=E.getSel();if(!L||L.type!=='image')E.status('Select a picture layer, then paint on it.');},
  down(e,p){
    const m=O.rmode,L=imgTarget(false);if(!L)return true;const bm=E.bm(L);if(!bm)return true;const q=toBm(L,p),c=bm.getContext('2d'),r=O.rsize/2*q.k;
    if(m==='magic'){const x=Math.round(q.x),y=Math.round(q.y);if(x<0||y<0||x>=bm.width||y>=bm.height)return true;const im=c.getImageData(0,0,bm.width,bm.height),v=flood(im,x,y,O.mtol);for(let i=0;i<v.length;i++)if(v[i])im.data[i*4+3]=0;c.putImageData(im,0,0);E.flush(L);E.draw();return true;}
    if(m==='redeye'){const x0=Math.max(0,Math.floor(q.x-r)),y0=Math.max(0,Math.floor(q.y-r)),w=Math.min(bm.width,Math.ceil(q.x+r))-x0,h=Math.min(bm.height,Math.ceil(q.y+r))-y0;if(w<1||h<1)return true;const im=c.getImageData(x0,y0,w,h),d=im.data;
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(Math.hypot(x0+i-q.x,y0+j-q.y)<=r){const k=(j*w+i)*4,R=d[k],G=d[k+1],B=d[k+2];if(R>70&&R>G*1.35&&R>B*1.35){const t=(G+B)/2*.8;d[k]=t;}}
      c.putImageData(im,x0,y0);E.flush(L);E.draw();return true;}
    if(m==='clone'&&(e.altKey||!O.cloneSrc||O.cloneSrc.id!==L.id)){O.cloneSrc={x:p.x,y:p.y,id:L.id};PW.toast('Source set. Now paint where you want to copy to.');return true;}
    if(PX[m]){this.st={L,bm,c,m,last:q,r,pix:true};c.save();clipSel(c,L);
      if(m==='smudge'){const d=Math.max(4,Math.ceil(r*2)),cv=document.createElement('canvas');cv.width=cv.height=d;cv.getContext('2d').drawImage(bm,q.x-r,q.y-r,d,d,0,0,d,d);this.st.carry=cv;}
      else this.px(q);return true;}
    this.st={L,bm,c,m,last:q,pts:[q],snap:null,off:null,r};
    if(m==='clone'||m==='smooth'){const s=document.createElement('canvas');s.width=bm.width;s.height=bm.height;const sc=s.getContext('2d');
      if(m==='smooth'){sc.filter='blur('+Math.max(2,r*.3).toFixed(1)+'px)';}sc.drawImage(bm,0,0);sc.filter='none';this.st.snap=s;
      if(m==='clone'){const qs=toBm(L,O.cloneSrc);this.st.off={x:qs.x-q.x,y:qs.y-q.y};}
      c.save();clipSel(c,L);this.stampSt(q);}
    return true;},
  px(q){const s=this.st;pixOp(s.c,q,s.r,s.m,Math.min(1,O.rstr/100*.45),O.spm);E.draw();},
  smudgeAt(q){const s=this.st,cv=s.carry,d=cv.width,a=Math.min(.95,.25+O.rstr/100*.7);patch(s.c,cv,q.x,q.y,d/2,d/2,s.r,a,.2);const cc=cv.getContext('2d');cc.globalAlpha=1-Math.min(.9,O.rstr/100*.8);cc.drawImage(s.bm,q.x-s.r,q.y-s.r,d,d,0,0,d,d);cc.globalAlpha=1;E.draw();},
  stampSt(q){const s=this.st,a=O.rstr/100,pa=1-Math.pow(1-a,.3);patch(s.c,s.snap,q.x,q.y,q.x+(s.off?s.off.x:0),q.y+(s.off?s.off.y:0),s.r,pa,.35);E.draw();},
  move(e,p){hv=p;const s=this.st;if(!s)return;const q=toBm(s.L,p);
    if(s.pix){along(s.last,q,Math.max(1,s.r*.25),(x,y)=>s.m==='smudge'?this.smudgeAt({x,y}):this.px({x,y}));s.last=q;return;}
    if(s.m==='liquify'){liquify(s.bm,q,q.x-s.last.x,q.y-s.last.y,s.r,Math.min(1.4,O.rstr/60));s.last=q;E.draw();return;}
    if(s.m==='clone'||s.m==='smooth'){along(s.last,q,Math.max(1,s.r*.2),(x,y)=>this.stampSt({x,y}));s.last=q;return;}
    along(s.last,q,Math.max(1,s.r*.3),(x,y)=>s.pts.push({x,y}));s.last=q;this.pv=p;},
  up(){const s=this.st;this.st=null;if(!s)return;
    if(s.pix||s.m==='clone'||s.m==='smooth')s.c.restore();
    else if(s.m==='heal'||s.m==='objrem'){inpaint(s.bm,s.pts,s.r);}
    E.flush(s.L);E.draw();E.renderLayers();},
  hover(p){hv=p;},leave(){hv=null;},stop(){hv=null;this.st=null;},
  draw(c,U){
    const s=this.st;if(s&&(s.m==='heal'||s.m==='objrem')){c.save();c.fillStyle='rgba(255,40,80,.45)';s.pts.forEach(pt=>{const k=s.L.w/s.bm.width,l=s.L,x=(pt.x*k-l.w/2),y=(pt.y*k-l.h/2),a=(l.rot||0)*Math.PI/180;const X=l.x+x*Math.cos(a)*(l.flipX?-1:1)-y*Math.sin(a)*(l.flipY?-1:1),Y=l.y+x*Math.sin(a)*(l.flipX?-1:1)+y*Math.cos(a)*(l.flipY?-1:1);c.beginPath();c.arc(X,Y,s.r*k,0,7);c.fill();});c.restore();}
    if(O.rmode==='clone'&&O.cloneSrc){c.save();c.strokeStyle='#4dd0e1';c.lineWidth=2*U;c.beginPath();c.arc(O.cloneSrc.x,O.cloneSrc.y,10*U,0,7);c.moveTo(O.cloneSrc.x-16*U,O.cloneSrc.y);c.lineTo(O.cloneSrc.x+16*U,O.cloneSrc.y);c.moveTo(O.cloneSrc.x,O.cloneSrc.y-16*U);c.lineTo(O.cloneSrc.x,O.cloneSrc.y+16*U);c.stroke();c.restore();}
    if(O.rmode!=='magic')cursor(c,U,O.rsize/2);}
};
E.removeBg=function(){const L=imgTarget(false);if(!L)return;const bm=E.bm(L);if(!bm)return;const c=bm.getContext('2d'),W=bm.width,H=bm.height,im=c.getImageData(0,0,W,H),d=im.data,tol=O.bgtol;
  const del=new Uint8Array(W*H);[[0,0],[W-1,0],[0,H-1],[W-1,H-1]].forEach(([x,y])=>{if(del[y*W+x])return;const v=flood(im,x,y,tol);for(let i=0;i<v.length;i++)if(v[i])del[i]=1;});
  let n=0;for(let i=0;i<W*H;i++)if(del[i]){d[i*4+3]=0;n++;}
  if(n<W*H*.01){PW.toast('Could not find a plain background. Try a higher tolerance.');return;}
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(del[i])continue;if(del[i-1]||del[i+1]||del[i-W]||del[i+W])d[i*4+3]=Math.min(d[i*4+3],150);}
  c.putImageData(im,0,0);E.flush(L);E.draw();PW.toast('Background removed. Undo (Ctrl Z) if it cut too much.');};

/* ---------- crop ---------- */
let cr=null,ch=null,cs=null;
const AR={'free':0,'1:1':1,'4:5':4/5,'16:9':16/9,'9:16':9/16,'3:2':3/2};
function cropApply(rect){const D=E.D,nw=Math.round(rect.w),nh=Math.round(rect.h);if(nw<20||nh<20)return PW.toast('Crop area is too small');
  D.layers.forEach(L=>{L.x-=rect.x;L.y-=rect.y;});E.resizeDoc(nw,nh);E.commit();E.refresh();cr=null;E.sel=null;E.setTool('move');}
T.crop={
  opts:()=>`<h4>Crop canvas</h4>${row('Shape','<select data-o="ar" style="width:100%;padding:7px;border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--ink)">'+Object.keys(AR).map(k=>`<option value="${k}">${k==='free'?'Free':k}</option>`).join('')+'</select>')}<div class="seg"><button type="button" id="cropGo">Apply crop</button><button type="button" id="cropNo">Cancel</button></div><p class="hint">Drag the edges or corners. Enter applies, Esc cancels.</p>`,
  bind(root){$('#cropGo',root).onclick=()=>T.crop.apply();$('#cropNo',root).onclick=()=>T.crop.cancel();},
  start(){const D=E.D;cr=E.sel?{x:E.sel.x,y:E.sel.y,w:E.sel.w,h:E.sel.h}:{x:D.w*.05,y:D.h*.05,w:D.w*.9,h:D.h*.9};E.sel=null;},
  onopt(k){if(k==='ar'&&cr&&AR[O.ar]){cr.h=cr.w/AR[O.ar];const D=E.D;if(cr.y+cr.h>D.h){cr.h=D.h-cr.y;cr.w=cr.h*AR[O.ar];}}},
  down(e,p){if(!cr)return true;const t=24/E.cssScale,l=Math.abs(p.x-cr.x)<t,r=Math.abs(p.x-(cr.x+cr.w))<t,tp=Math.abs(p.y-cr.y)<t,b=Math.abs(p.y-(cr.y+cr.h))<t,inside=p.x>cr.x&&p.x<cr.x+cr.w&&p.y>cr.y&&p.y<cr.y+cr.h;
    ch=(l||r||tp||b)?{l,r,t:tp,b}:inside?{mv:true}:null;
    if(!ch){cr={x:p.x,y:p.y,w:1,h:1};ch={r:true,b:true};}
    cs={p,cr:Object.assign({},cr)};return true;},
  move(e,p){if(!cr||!ch)return;const D=E.D,s=cs.cr,dx=p.x-cs.p.x,dy=p.y-cs.p.y;
    if(ch.mv){cr.x=Math.max(0,Math.min(D.w-s.w,s.x+dx));cr.y=Math.max(0,Math.min(D.h-s.h,s.y+dy));return;}
    let x0=s.x,y0=s.y,x1=s.x+s.w,y1=s.y+s.h;if(ch.l)x0+=dx;if(ch.r)x1+=dx;if(ch.t)y0+=dy;if(ch.b)y1+=dy;
    x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(D.w,x1);y1=Math.min(D.h,y1);
    let nx=Math.min(x0,x1),ny=Math.min(y0,y1),nw=Math.abs(x1-x0),nh=Math.abs(y1-y0);
    const a=AR[O.ar];if(a){if(ch.l||ch.r)nh=nw/a;else nw=nh*a;if(ch.t&&!ch.b)ny=s.y+s.h-nh;if(ch.l&&!ch.r)nx=s.x+s.w-nw;if(ny+nh>D.h){nh=D.h-ny;nw=nh*a;}if(nx+nw>D.w){nw=D.w-nx;nh=nw/a;}}
    cr={x:nx,y:ny,w:nw,h:nh};},
  up(){ch=null;},
  apply(){if(cr)cropApply(cr);},cancel(){cr=null;E.setTool('move');},stop(){cr=null;},
  draw(c,U){if(!cr)return;const D=E.D;c.save();c.fillStyle='rgba(0,0,0,.58)';c.fillRect(0,0,D.w,cr.y);c.fillRect(0,cr.y+cr.h,D.w,D.h-cr.y-cr.h);c.fillRect(0,cr.y,cr.x,cr.h);c.fillRect(cr.x+cr.w,cr.y,D.w-cr.x-cr.w,cr.h);
    c.strokeStyle='#fff';c.lineWidth=2*U;c.strokeRect(cr.x,cr.y,cr.w,cr.h);c.lineWidth=1*U;c.globalAlpha=.55;for(let i=1;i<3;i++){c.beginPath();c.moveTo(cr.x+cr.w*i/3,cr.y);c.lineTo(cr.x+cr.w*i/3,cr.y+cr.h);c.moveTo(cr.x,cr.y+cr.h*i/3);c.lineTo(cr.x+cr.w,cr.y+cr.h*i/3);c.stroke();}
    c.globalAlpha=1;c.fillStyle='#fff';const h=12*U;[[cr.x,cr.y],[cr.x+cr.w,cr.y],[cr.x,cr.y+cr.h],[cr.x+cr.w,cr.y+cr.h]].forEach(([x,y])=>c.fillRect(x-h/2,y-h/2,h,h));
    c.font='600 '+(14*U)+'px sans-serif';c.fillText(Math.round(cr.w)+' × '+Math.round(cr.h),cr.x+8*U,cr.y+cr.h-10*U);c.restore();}
};

/* ---------- rectangle select ---------- */
let ss=null;
T.select={
  opts:()=>`<h4>Rectangle select</h4><div class="seg"><button type="button" id="selDel">Delete area</button><button type="button" id="selCrop">Crop to selection</button><button type="button" id="selNone">Deselect</button></div><p class="hint">Drag on the canvas. Brush, Eraser and Clone only paint inside the selection. Delete clears it on the selected picture.</p>`,
  bind(r){$('#selDel',r).onclick=()=>T.select.clearSel();$('#selCrop',r).onclick=()=>{if(E.sel)cropApply(Object.assign({},E.sel));else PW.toast('Draw a selection first');};$('#selNone',r).onclick=()=>{E.sel=null;E.overlay();};},
  down(e,p){ss={x:p.x,y:p.y};E.sel=null;return true;},
  move(e,p){if(!ss)return;E.sel={x:Math.min(ss.x,p.x),y:Math.min(ss.y,p.y),w:Math.abs(p.x-ss.x),h:Math.abs(p.y-ss.y)};},
  up(){ss=null;if(E.sel&&(E.sel.w<4||E.sel.h<4))E.sel=null;},
  clearSel(){const L=imgTarget(false);if(!L)return;if(!E.sel)return PW.toast('Draw a selection first');const bm=E.bm(L);if(!bm)return;const c=bm.getContext('2d');c.save();c.globalCompositeOperation='destination-out';clipSel(c,L);c.fillStyle='#000';c.fillRect(0,0,bm.width,bm.height);c.restore();E.flush(L);E.draw();}
};

/* ---------- text & shapes ---------- */
T.text={opts:()=>`<h4>Text</h4><p class="hint">Click anywhere on the canvas to add text there.</p>`,down(e,p){const D=E.D;E.addText({x:p.x,y:p.y,w:D.w*.6,size:Math.round(D.w*.07),text:'Your text'});E.setTool('move');return true;}};
let sh=null;
T.shape={
  opts:()=>`<h4>Shapes</h4>${row('Shape','<select data-o="shape" style="width:100%;padding:7px;border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--ink)"><option value="rect">Rectangle</option><option value="round">Rounded box</option><option value="circle">Circle</option><option value="line">Line</option></select>')}${row('Fill','<input type="color" data-o="sfill" style="width:100%;height:32px;border:1px solid var(--line);border-radius:8px;background:none;padding:2px">')}<p class="hint">Drag on the canvas to draw.</p>`,
  down(e,p){sh={a:p,b:p};return true;},move(e,p){if(sh)sh.b=p;},
  up(){if(!sh)return;const a=sh.a,b=sh.b;sh=null;const dx=b.x-a.x,dy=b.y-a.y;if(Math.hypot(dx,dy)<8)return;let L;
    if(O.shape==='line'){L=PW.newShape('rect',{x:(a.x+b.x)/2,y:(a.y+b.y)/2,w:Math.hypot(dx,dy),h:8,radius:4,rot:Math.atan2(dy,dx)*180/Math.PI,fill:O.sfill});}
    else{const w=Math.abs(dx),h=Math.abs(dy),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;L=PW.newShape(O.shape==='circle'?'circle':'rect',{x:cx,y:cy,w,h,radius:O.shape==='round'?Math.min(w,h)*.2:0,fill:O.sfill});}
    E.addLayer(L,false);E.setTool('move');},
  draw(c,U){if(!sh)return;c.save();c.strokeStyle='#1E90FF';c.lineWidth=2*U;c.setLineDash([8*U,6*U]);if(O.shape==='line'){c.beginPath();c.moveTo(sh.a.x,sh.a.y);c.lineTo(sh.b.x,sh.b.y);c.stroke();}else if(O.shape==='circle'){c.beginPath();c.ellipse((sh.a.x+sh.b.x)/2,(sh.a.y+sh.b.y)/2,Math.abs(sh.b.x-sh.a.x)/2,Math.abs(sh.b.y-sh.a.y)/2,0,0,7);c.stroke();}else c.strokeRect(Math.min(sh.a.x,sh.b.x),Math.min(sh.a.y,sh.b.y),Math.abs(sh.b.x-sh.a.x),Math.abs(sh.b.y-sh.a.y));c.restore();}
};

/* ---------- paint bucket ---------- */
T.bucket={
  opts:()=>`<h4>Paint bucket</h4>${row('Colour','<input type="color" data-o="color" style="width:100%;height:32px;border:1px solid var(--line);border-radius:8px;background:none;padding:2px">')}${sl('btol','Tolerance',0,120)}${sl('bop','Opacity',5,100)}<p class="hint">Click an area of the selected picture to fill similar colours with your colour.</p>`,
  down(e,p){const L=imgTarget(false);if(!L)return true;const bm=E.bm(L);if(!bm)return true;const q=toBm(L,p),x=Math.round(q.x),y=Math.round(q.y);if(x<0||y<0||x>=bm.width||y>=bm.height)return true;
    const c=bm.getContext('2d'),im=c.getImageData(0,0,bm.width,bm.height),v=flood(im,x,y,O.btol),d=im.data,col=rgb(O.color),a=O.bop/100,W=bm.width,H=bm.height;let n=0;
    const mask=document.createElement('canvas');mask.width=W;mask.height=H;const mc=mask.getContext('2d'),mi=mc.createImageData(W,H);
    for(let i=0;i<v.length;i++)if(v[i]){const k=i*4;mi.data[k]=col[0];mi.data[k+1]=col[1];mi.data[k+2]=col[2];mi.data[k+3]=255;n++;}
    if(!n)return true;mc.putImageData(mi,0,0);
    /* grow by one pixel so anti-aliased edges are covered */
    const g=document.createElement('canvas');g.width=W;g.height=H;const gc=g.getContext('2d');for(const[dx,dy]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])gc.drawImage(mask,dx,dy);
    c.save();clipSel(c,L);c.globalAlpha=a;c.drawImage(g,0,0);c.restore();E.flush(L);E.draw();return true;}
};

/* ---------- gradient ---------- */
let gr=null;
T.gradient={
  opts:()=>`<h4>Gradient</h4>${row('Start','<input type="color" data-o="color" style="width:100%;height:32px;border:1px solid var(--line);border-radius:8px;background:none;padding:2px">')}${row('End','<input type="color" data-o="gcol2" style="width:100%;height:32px;border:1px solid var(--line);border-radius:8px;background:none;padding:2px">')}${row('Style','<select data-o="gkind" style="width:100%;padding:7px;border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--ink)"><option value="linear">Linear</option><option value="radial">Radial</option></select>')}${row('Fade out','<select data-o="gfade" style="width:100%;padding:7px;border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--ink)"><option value="0">Two colours</option><option value="1">Start colour to clear</option></select>')}${sl('gop','Opacity',5,100)}<p class="hint">Drag on the canvas from where the gradient starts to where it ends. It paints on the selected picture, or on a new paint layer.</p>`,
  down(e,p){gr={a:p,b:p};return true;},move(e,p){if(gr)gr.b=p;},
  up(){if(!gr)return;const a=gr.a,b=gr.b;gr=null;if(Math.hypot(b.x-a.x,b.y-a.y)<6)return;const L=imgTarget(true);if(!L)return;const bm=E.bm(L);if(!bm)return;
    const c=bm.getContext('2d'),qa=toBm(L,a),qb=toBm(L,b),c1=rgb(O.color),c2=rgb(O.gcol2),fade=O.gfade==='1';
    const g=O.gkind==='radial'?c.createRadialGradient(qa.x,qa.y,0,qa.x,qa.y,Math.hypot(qb.x-qa.x,qb.y-qa.y)):c.createLinearGradient(qa.x,qa.y,qb.x,qb.y);
    g.addColorStop(0,`rgb(${c1})`);g.addColorStop(1,fade?`rgba(${c1[0]},${c1[1]},${c1[2]},0)`:`rgb(${c2})`);
    c.save();clipSel(c,L);c.globalAlpha=O.gop/100;c.fillStyle=g;c.fillRect(0,0,bm.width,bm.height);c.restore();E.flush(L);E.draw();E.renderLayers();},
  draw(c,U){if(!gr)return;c.save();c.strokeStyle='#fff';c.lineWidth=2*U;c.beginPath();c.moveTo(gr.a.x,gr.a.y);c.lineTo(gr.b.x,gr.b.y);c.stroke();c.fillStyle=O.color;c.strokeStyle='#000';c.lineWidth=1.5*U;c.beginPath();c.arc(gr.a.x,gr.a.y,7*U,0,7);c.fill();c.stroke();c.fillStyle=O.gcol2;c.beginPath();c.arc(gr.b.x,gr.b.y,7*U,0,7);c.fill();c.stroke();c.restore();},
  stop(){gr=null;}
};

/* ---------- colour picker ---------- */
T.picker={
  opts:()=>`<h4>Colour picker</h4><div id="pkSw" style="height:46px;border-radius:10px;border:1px solid var(--line);background:${O.color}"></div><p class="hint" id="pkHex" style="font-weight:700">${O.color}</p><p class="hint">Click anywhere on the design to pick that colour. It becomes the colour for Brush, Pencil, Airbrush, Bucket and Gradient. The code is copied too.</p>`,
  down(e,p){const cv=document.getElementById('cv'),D=E.D;if(!cv||!D)return true;const x=Math.max(0,Math.min(cv.width-1,Math.round(p.x*cv.width/D.w))),y=Math.max(0,Math.min(cv.height-1,Math.round(p.y*cv.height/D.h)));
    let px;try{px=cv.getContext('2d').getImageData(x,y,1,1).data;}catch(_){PW.toast('Could not read that colour');return true;}
    if(!px[3]){PW.toast('That spot is transparent');return true;}
    const hex='#'+[px[0],px[1],px[2]].map(v=>v.toString(16).padStart(2,'0')).join('');O.color=hex;
    const sw=document.getElementById('pkSw'),hx=document.getElementById('pkHex');if(sw)sw.style.background=hex;if(hx)hx.textContent=hex.toUpperCase();
    try{navigator.clipboard&&navigator.clipboard.writeText(hex.toUpperCase()).catch(()=>{});}catch(_){}PW.toast('Picked '+hex.toUpperCase());return true;}
};
})();

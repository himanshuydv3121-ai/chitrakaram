/* Studio extras: adjustment layers, clipping masks, perspective crop and the patch tool.
   All additive: new menu items and a new tool; nothing existing is replaced. */
(function(){
const PW=window.PW;if(!PW)return;
function boot(){
  const E=PW.E;if(!E||!E.D||!E.menus||!E.tools||!E.bm||!E.flush||!document.getElementById('tools')){setTimeout(boot,120);return;}
  const T=E.tools,O=E.opt,$=s=>document.getElementById(s);
  const menu=n=>{const m=E.menus.find(x=>x[0]===n);return m&&m[1];};
  /* ---------- adjustment layer + clipping ---------- */
  function addAdjust(){const D=E.D;E.addLayer({id:PW.uid(),type:'adjust',name:'Adjustment layer',x:D.w/2,y:D.h/2,w:D.w,h:D.h,rot:0,opacity:1,fx:{}});
    E.gOpen&&E.gOpen('adjust');PW.toast('Adjustment layer added. Use Adjust, Filters and Effects on the right. It changes everything below it.');}
  function toggleClip(){const L=E.getSel();if(!L)return PW.toast('Select a layer first');
    const i=E.D.layers.indexOf(L);if(L.type==='adjust')return PW.toast('Adjustment layers already affect everything below');
    if(i<1)return PW.toast('Put this layer above another layer first');
    L.clip=!L.clip;E.draw();E.commit();E.renderLayers&&E.renderLayers();E.buildProps&&E.buildProps(true);
    PW.toast(L.clip?'Clipped: it now only shows inside the layer below':'Clipping removed');}
  const lay=menu('Layer');if(lay){const i=lay.findIndex(x=>x[0]==='New paint layer');lay.splice(i<0?0:i+1,0,['New adjustment layer',addAdjust],['Clip to layer below (on/off)',toggleClip]);}
  /* ---------- perspective crop ---------- */
  function sq2quad(p){const[x0,y0]=p[0],[x1,y1]=p[1],[x2,y2]=p[2],[x3,y3]=p[3],dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3;let g,h;
    if(Math.abs(sx)<1e-9&&Math.abs(sy)<1e-9){g=0;h=0;}else{const den=dx1*dy2-dx2*dy1||1e-9;g=(sx*dy2-dx2*sy)/den;h=(dx1*sy-sx*dy1)/den;}
    return{a:x1-x0+g*x1,b:x3-x0+h*x3,c:x0,d:y1-y0+g*y1,e:y3-y0+h*y3,f:y0,g:g,h:h};}
  const map=(m,u,v)=>{const w=m.g*u+m.h*v+1;return[(m.a*u+m.b*v+m.c)/w,(m.d*u+m.e*v+m.f)/w];};
  function warp(src,quad){
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let ow=Math.round((dist(quad[0],quad[1])+dist(quad[3],quad[2]))/2),oh=Math.round((dist(quad[0],quad[3])+dist(quad[1],quad[2]))/2);
    const k=Math.min(1,4000/Math.max(ow,oh));ow=Math.max(8,Math.round(ow*k));oh=Math.max(8,Math.round(oh*k));
    const sw=src.width,sh=src.height,sd=src.getContext('2d').getImageData(0,0,sw,sh).data,out=document.createElement('canvas');out.width=ow;out.height=oh;
    const oc=out.getContext('2d'),oi=oc.createImageData(ow,oh),od=oi.data,m=sq2quad(quad);
    for(let y=0;y<oh;y++){const v=(y+.5)/oh;for(let x=0;x<ow;x++){const[sx,sy]=map(m,(x+.5)/ow,v),fx=sx-.5,fy=sy-.5,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0,o=(y*ow+x)*4;
      let r=0,g=0,b=0,a=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const xx=Math.min(sw-1,Math.max(0,x0+i)),yy=Math.min(sh-1,Math.max(0,y0+j)),w=(i?tx:1-tx)*(j?ty:1-ty),p=(yy*sw+xx)*4,al=sd[p+3]*w;r+=sd[p]*al;g+=sd[p+1]*al;b+=sd[p+2]*al;a+=al;}
      if(a>0){od[o]=r/a;od[o+1]=g/a;od[o+2]=b/a;od[o+3]=a;}}}
    oc.putImageData(oi,0,0);return out;}
  PW.perspectiveWarp=warp;
  let dlg=null;
  function openPersp(){
    const L=E.getSel();if(!L||L.type!=='image')return PW.toast('Select a picture first (click it with the Move tool)');
    const bm=E.bm(L);if(!bm)return;
    if(!dlg){dlg=document.createElement('dialog');dlg.id='perspDlg';dlg.style.cssText='border:1px solid var(--line);border-radius:16px;background:var(--card);color:var(--ink);padding:16px;max-width:min(96vw,820px);width:100%';
      dlg.innerHTML='<h3 style="margin:0 0 4px">Perspective crop</h3><p style="margin:0 0 10px;color:var(--muted);font-size:.85rem">Drag the four corners onto the corners of the thing you want flat (a page, a sign, a building). Apply straightens it.</p><div style="text-align:center"><canvas id="pcv" style="max-width:100%;max-height:60vh;touch-action:none;border-radius:8px;background:#000"></canvas></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn pri" id="pOk">Apply</button><button type="button" class="btn sec" id="pReset">Reset corners</button><button type="button" class="btn sec" id="pNo">Cancel</button></div>';
      document.body.appendChild(dlg);}
    const cv=dlg.querySelector('#pcv'),W=bm.width,H=bm.height,sc=Math.min(1,1400/Math.max(W,H));cv.width=Math.round(W*sc);cv.height=Math.round(H*sc);
    const cw=cv.width,ch=cv.height,m=Math.round(Math.min(cw,ch)*.08);let pts,drag=-1;
    const reset=()=>{pts=[[m,m],[cw-m,m],[cw-m,ch-m],[m,ch-m]];};reset();
    const g=cv.getContext('2d'),R=Math.max(10,Math.round(Math.min(cw,ch)*.025));
    function draw(){g.clearRect(0,0,cw,ch);g.drawImage(bm,0,0,cw,ch);g.save();g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.rect(0,0,cw,ch);pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill('evenodd');g.restore();
      g.lineWidth=Math.max(2,R/5);g.strokeStyle='#fff';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();
      g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.55)';[1/3,2/3].forEach(t=>{const a=[pts[0][0]+(pts[1][0]-pts[0][0])*t,pts[0][1]+(pts[1][1]-pts[0][1])*t],b=[pts[3][0]+(pts[2][0]-pts[3][0])*t,pts[3][1]+(pts[2][1]-pts[3][1])*t],c=[pts[0][0]+(pts[3][0]-pts[0][0])*t,pts[0][1]+(pts[3][1]-pts[0][1])*t],d=[pts[1][0]+(pts[2][0]-pts[1][0])*t,pts[1][1]+(pts[2][1]-pts[1][1])*t];g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.moveTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.stroke();});
      pts.forEach(p=>{g.fillStyle='#F26A00';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(p[0],p[1],R,0,7);g.fill();g.stroke();});}
    const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cw/r.width,(e.clientY-r.top)*ch/r.height];};
    cv.onpointerdown=e=>{const q=pos(e);let best=-1,bd=R*2.6;pts.forEach((p,i)=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<bd){bd=d;best=i;}});drag=best;if(best>-1){cv.setPointerCapture(e.pointerId);e.preventDefault();}};
    cv.onpointermove=e=>{if(drag<0)return;const q=pos(e);pts[drag]=[Math.max(0,Math.min(cw,q[0])),Math.max(0,Math.min(ch,q[1]))];draw();};
    cv.onpointerup=cv.onpointercancel=()=>{drag=-1;};
    dlg.querySelector('#pReset').onclick=()=>{reset();draw();};
    dlg.querySelector('#pNo').onclick=()=>dlg.close();
    dlg.querySelector('#pOk').onclick=()=>{
      const quad=pts.map(p=>[p[0]/sc,p[1]/sc]);
      const area=Math.abs(quad.reduce((s,p,i)=>{const q=quad[(i+1)%4];return s+(p[0]*q[1]-q[0]*p[1]);},0))/2;
      if(area<(W*H)*.002){PW.toast('Those corners are too close together');return;}
      let out;try{out=warp(bm,quad);}catch(err){PW.toast('Could not straighten this picture');return;}
      const ar=out.height/out.width;L.h=L.w*ar;L._bm=out;E.flush(L);E.draw();E.refresh&&E.refresh();E.renderLayers&&E.renderLayers();E.buildProps&&E.buildProps(true);dlg.close();PW.toast('Straightened. Undo (Ctrl Z) brings the old picture back.');};
    draw();dlg.showModal();}
  const im=menu('Image');if(im){const i=im.findIndex(x=>x[0]==='Canvas size…');im.splice(i<0?im.length:i+1,0,['Perspective crop…',openPersp]);}
  E.openPerspective=openPersp;
  /* ---------- patch tool ---------- */
  O.patchfeather=O.patchfeather==null?10:O.patchfeather;
  const rgbAt=(d,i)=>[d[i],d[i+1],d[i+2]];
  let sel=null,pts=null,mv=null,mode=null,hv=null;
  const inside=(poly,p)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)c=!c;}return c;};
  function bmPt(L,p){const q=E.local(L,p),bm=L._bm;let lx=q.x,ly=q.y;if(L.flipX)lx=-lx;if(L.flipY)ly=-ly;return{x:(lx+L.w/2)*bm.width/L.w,y:(ly+L.h/2)*bm.height/L.h,k:bm.width/L.w};}
  function applyPatch(L,poly,a,b){
    const bm=E.bm(L);if(!bm)return false;const P=poly.map(p=>bmPt(L,p)),A=bmPt(L,a),B=bmPt(L,b),vx=A.x-B.x,vy=A.y-B.y,k=P[0].k;
    /* patch is copied FROM the spot you dropped on, onto the outlined spot */
    const fe=Math.max(1,O.patchfeather*k),pad=Math.ceil(fe*2+8);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;P.forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y);});
    x0=Math.max(0,Math.floor(x0-pad));y0=Math.max(0,Math.floor(y0-pad));x1=Math.min(bm.width,Math.ceil(x1+pad));y1=Math.min(bm.height,Math.ceil(y1+pad));
    const w=x1-x0,h=y1-y0;if(w<4||h<4||w*h>16e6)return false;
    const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
    const path=g=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p.x-x0,p.y-y0):g.moveTo(p.x-x0,p.y-y0));g.closePath();};
    const Mh=mk(),mg=Mh.getContext('2d');mg.fillStyle='#fff';path(mg);mg.fill();
    const Rg=mk(),rg=Rg.getContext('2d'),ring=Math.max(4,fe*1.5);rg.fillStyle='#fff';rg.strokeStyle='#fff';rg.lineJoin='round';rg.lineWidth=ring*2;path(rg);rg.fill();rg.stroke();
    const Pc=mk(),pg=Pc.getContext('2d');pg.drawImage(bm,-(x0+vx),-(y0+vy));
    const Dc=mk(),dg=Dc.getContext('2d');dg.drawImage(bm,-x0,-y0);
    const dd=dg.getImageData(0,0,w,h).data,pi=pg.getImageData(0,0,w,h),pd=pi.data,mh=mg.getImageData(0,0,w,h).data,rr=rg.getImageData(0,0,w,h).data;
    let n=0,sD=[0,0,0],sP=[0,0,0];for(let i=0;i<w*h;i++){const o=i*4;if(rr[o+3]>128&&mh[o+3]<128&&pd[o+3]>200&&dd[o+3]>200){n++;for(let c=0;c<3;c++){sD[c]+=dd[o+c];sP[c]+=pd[o+c];}}}
    if(n>20){const off=[0,1,2].map(c=>Math.max(-70,Math.min(70,(sD[c]-sP[c])/n)));for(let i=0;i<w*h;i++){const o=i*4;for(let c=0;c<3;c++)pd[o+c]=Math.max(0,Math.min(255,pd[o+c]+off[c]));}}
    pg.putImageData(pi,0,0);
    const Ms=mk(),sg=Ms.getContext('2d');if('filter' in sg)sg.filter='blur('+(fe/2).toFixed(1)+'px)';sg.drawImage(Mh,0,0);sg.filter='none';
    pg.globalCompositeOperation='destination-in';pg.drawImage(Ms,0,0);
    const c=bm.getContext('2d');c.drawImage(Pc,x0,y0);return true;}
  T.patch={
    opts:()=>'<h4>Patch tool</h4><p class="hint"><b>1.</b> Drag a loop around the spot you want to remove (a blemish, a wire, a mark).<br><b>2.</b> Drag from inside the loop onto a clean area nearby, then let go. The clean texture replaces the spot and its tone is matched.</p><div class="row" style="display:grid;grid-template-columns:86px 1fr;gap:8px;align-items:center;margin:6px 0"><label style="font-size:.78rem;font-weight:600;color:var(--muted)">Edge blend</label><div><input type="range" data-o="patchfeather" min="0" max="40" step="1" style="width:100%;accent-color:var(--brand)"></div></div><p class="hint">Esc clears the loop.</p>',
    start(){sel=null;pts=null;mv=null;mode=null;const L=E.getSel();if(!L||L.type!=='image')E.status('Select a picture layer, then draw a loop around the spot to fix.');},
    down(e,p){const L=E.getSel();if(!L||L.type!=='image'||L.locked||L.hidden){PW.toast('Select a picture layer first (click it with the Move tool)');return true;}
      if(sel&&inside(sel,p)){mode='move';mv={a:p,b:p};}else{mode='draw';sel=null;pts=[p];}return true;},
    move(e,p){hv=p;if(mode==='draw'){const l=pts[pts.length-1];if(Math.hypot(p.x-l.x,p.y-l.y)>2/E.cssScale)pts.push(p);}else if(mode==='move'&&mv)mv.b=p;E.overlay&&E.overlay();},
    up(){const L=E.getSel();
      if(mode==='draw'){if(pts&&pts.length>8)sel=pts.slice();else sel=null;pts=null;}
      else if(mode==='move'&&mv){const a=mv.a,b=mv.b;mv=null;if(Math.hypot(b.x-a.x,b.y-a.y)>6/E.cssScale&&L&&L.type==='image'){
          /* the drop spot is the clean source: shift so the outline's centre lands on b */
          let cx=0,cy=0;sel.forEach(q=>{cx+=q.x;cy+=q.y;});cx/=sel.length;cy/=sel.length;
          const dst={x:cx,y:cy},srcc={x:cx+(b.x-a.x),y:cy+(b.y-a.y)};
          if(applyPatch(L,sel,dst,srcc)){E.flush(L);E.draw();E.renderLayers&&E.renderLayers();sel=null;PW.toast('Patched. Undo (Ctrl Z) reverts it.');}else PW.toast('Could not patch that area');}}
      mode=null;E.overlay&&E.overlay();},
    hover(p){hv=p;},leave(){hv=null;},stop(){sel=null;pts=null;mv=null;mode=null;hv=null;},
    key(e){if(e.key==='Escape'){sel=null;pts=null;mv=null;mode=null;E.overlay&&E.overlay();return true;}},
    draw(c,U){const poly=pts||sel;if(!poly||poly.length<2)return;c.save();
      const path=(dx,dy)=>{c.beginPath();poly.forEach((p,i)=>i?c.lineTo(p.x+dx,p.y+dy):c.moveTo(p.x+dx,p.y+dy));if(!pts)c.closePath();};
      const ox=mv?mv.b.x-mv.a.x:0,oy=mv?mv.b.y-mv.a.y:0;
      c.lineWidth=2.5*U;c.strokeStyle='#fff';c.setLineDash([8*U,6*U]);path(0,0);c.stroke();c.strokeStyle='#000';c.lineDashOffset=7*U;path(0,0);c.stroke();
      if(mv){c.setLineDash([]);c.lineWidth=2.5*U;c.strokeStyle='#2dd36f';path(ox,oy);c.stroke();c.fillStyle='rgba(45,211,111,.12)';c.fill();}
      c.restore();}
  };
  const tb=$('tools');if(tb&&!tb.querySelector('[data-tool="patch"]')){const b=document.createElement('button');b.type='button';b.className='tb';b.dataset.tool='patch';b.dataset.tip='Patch tool: remove a spot using a clean area';b.setAttribute('aria-label','Patch tool');b.textContent='⎔';b.onclick=()=>E.setTool('patch');tb.appendChild(b);}
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const on=document.querySelector('#tools .tb.on');if(on&&on.dataset.tool==='patch'){sel=null;pts=null;mv=null;mode=null;E.overlay&&E.overlay();}});
  E.applyPerspective=warp;
}
boot();
})();

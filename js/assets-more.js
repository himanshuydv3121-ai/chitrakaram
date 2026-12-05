/* More creative assets for the editor, all drawn in code (original, no third-party artwork):
   decorative photo frames, gradient and scene backgrounds, blur background, speech bubbles and captions.
   Everything is added as normal layers, so the usual resize / rotate / opacity / effects all work. */
(function(){
const PW=window.PW;if(!PW)return;
const enc=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const rnd=(seed=>()=>(seed=(seed*16807)%2147483647)/2147483647);
/* ---------- decorative frames: overlays with a see-through window ---------- */
const hole=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`;
const card=(W,H,col,m,bt,r,extra)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${extra&&extra.defs||''}<path fill-rule="evenodd" fill="${col}" d="M0 0H${W}V${H}H0Z ${hole(m,m,W-2*m,H-m-bt,r)}"/>${extra&&extra.after||''}</svg>`;
const FR=[
 ['Polaroid','#fbfbf7',(W,H,s)=>card(W,H,'#fbfbf7',.06*s,.2*s,.004*s,{after:`<rect x="${.06*s}" y="${.06*s}" width="${W-.12*s}" height="${H-.26*s}" fill="none" stroke="#0002" stroke-width="${.003*s}"/>`})],
 ['Polaroid dark','#1b1b1f',(W,H,s)=>card(W,H,'#1b1b1f',.06*s,.2*s,.004*s)],
 ['Instant','#f4efe2',(W,H,s)=>card(W,H,'#f4efe2',.04*s,.14*s,.01*s)],
 ['Thin white','#fff',(W,H,s)=>card(W,H,'#fff',.03*s,.03*s,0)],
 ['Thick white','#fff',(W,H,s)=>card(W,H,'#fff',.07*s,.07*s,0)],
 ['Black border','#111',(W,H,s)=>card(W,H,'#111',.05*s,.05*s,0)],
 ['Rounded white','#fff',(W,H,s)=>card(W,H,'#fff',.045*s,.045*s,.07*s)],
 ['Rounded dark','#16161d',(W,H,s)=>card(W,H,'#16161d',.045*s,.045*s,.07*s)],
 ['Vintage','#efe3c8',(W,H,s)=>card(W,H,'#efe3c8',.06*s,.06*s,0,{after:`<rect x="${.036*s}" y="${.036*s}" width="${W-.072*s}" height="${H-.072*s}" fill="none" stroke="#7a5a2c" stroke-width="${.004*s}"/><rect x="${.06*s}" y="${.06*s}" width="${W-.12*s}" height="${H-.12*s}" fill="none" stroke="#7a5a2c" stroke-width="${.002*s}"/>`})],
 ['Luxury gold','#d4a017',(W,H,s)=>{const g=`<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".35" stop-color="#d4a017"/><stop offset=".65" stop-color="#8a5f00"/><stop offset="1" stop-color="#f5d76e"/></linearGradient>`;const m=.04*s;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${g}</defs><path fill-rule="evenodd" fill="url(#g)" d="M0 0H${W}V${H}H0Z ${hole(m,m,W-2*m,H-2*m,0)}"/><rect x="${m*1.5}" y="${m*1.5}" width="${W-m*3}" height="${H-m*3}" fill="none" stroke="url(#g)" stroke-width="${.004*s}"/></svg>`;}],
 ['Film strip','#0c0c0c',(W,H,s)=>{const b=.11*s,n=Math.max(6,Math.round(W/(.09*s))),sw=W/n;let h='';for(let i=0;i<n;i++){const x=i*sw+sw*.25;h+=`M${x} ${b*.28}h${sw*.5}v${b*.44}h${-sw*.5}ZM${x} ${H-b*.72}h${sw*.5}v${b*.44}h${-sw*.5}Z`;}return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path fill-rule="evenodd" fill="#0c0c0c" d="M0 0H${W}V${b}H0ZM0 ${H-b}H${W}V${H}H0Z ${h}"/></svg>`;}],
 ['Neon pink','#ff2d95',(W,H,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><filter id="n" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${.008*s}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect x="${.04*s}" y="${.04*s}" width="${W-.08*s}" height="${H-.08*s}" rx="${.03*s}" fill="none" stroke="#ff2d95" stroke-width="${.008*s}" filter="url(#n)"/></svg>`],
 ['Neon blue','#2db4ff',(W,H,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><filter id="n" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${.008*s}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect x="${.04*s}" y="${.04*s}" width="${W-.08*s}" height="${H-.08*s}" rx="${.03*s}" fill="none" stroke="#2db4ff" stroke-width="${.008*s}" filter="url(#n)"/></svg>`],
 ['Scalloped','#fff',(W,H,s)=>{const m=.05*s,r=.028*s,n=Math.round((W-2*m)/(2*r)),st=(W-2*m)/n,nv=Math.round((H-2*m)/(2*r)),sv=(H-2*m)/nv;let c='';for(let i=0;i<n;i++){const x=m+st*(i+.5);c+=`<circle cx="${x}" cy="${m}" r="${st*.56}"/><circle cx="${x}" cy="${H-m}" r="${st*.56}"/>`;}for(let j=0;j<nv;j++){const y=m+sv*(j+.5);c+=`<circle cx="${m}" cy="${y}" r="${sv*.56}"/><circle cx="${W-m}" cy="${y}" r="${sv*.56}"/>`;}return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path fill-rule="evenodd" fill="#fff" d="M0 0H${W}V${H}H0Z ${hole(m,m,W-2*m,H-2*m,0)}"/><g fill="#fff">${c}</g></svg>`;}],
 ['Gold corners','#d4a017',(W,H,s)=>{const m=.03*s,L=.16*s,c='#d4a017',sw=.008*s;const cn=(x,y,dx,dy)=>`<path d="M${x} ${y+dy*L}V${y}H${x+dx*L}" fill="none" stroke="${c}" stroke-width="${sw}"/><path d="M${x+dx*.025*s} ${y+dy*L*.7}V${y+dy*.025*s}H${x+dx*L*.7}" fill="none" stroke="${c}" stroke-width="${sw*.5}"/><circle cx="${x+dx*.025*s}" cy="${y+dy*.025*s}" r="${.008*s}" fill="${c}"/>`;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${cn(m,m,1,1)}${cn(W-m,m,-1,1)}${cn(m,H-m,1,-1)}${cn(W-m,H-m,-1,-1)}</svg>`;}]
];
/* ---------- backgrounds ---------- */
const GR=[['Sunrise','#FF9A3C','#FF4B6E',160],['Ocean','#2193B0','#6DD5ED',180],['Lavender','#C3A8FF','#8A5CFF',160],['Mint','#A8E6CF','#27C28A',160],['Peach','#FFD3A5','#FD6585',160],['Midnight','#0F2027','#2C5364',180],['Royal','#141E30','#243B55',160],['Rose gold','#F8CDDA','#E8A87C',140],['Forest','#134E5E','#71B280',160],['Candy','#FF9A9E','#FECFEF',160],['Sky','#89F7FE','#66A6FF',180],['Sunset','#F83600','#F9D423',160],['Berry','#8E2DE2','#4A00E0',160],['Gold','#F7971E','#FFD200',160],['Aqua','#00C6FF','#0072FF',160],['Blush','#FFECD2','#FCB69F',160],['Charcoal','#232526','#414345',180],['Emerald','#11998E','#38EF7D',160],['Flamingo','#FF512F','#DD2476',160],['Cotton','#E0C3FC','#8EC5FC',160],['Ink','#000000','#434343',180],['Citrus','#F2994A','#F2C94C',160],['Dusk','#2C3E50','#FD746C',180],['Pearl','#FFFFFF','#E6E9F0',180]];
const SC=[
 ['Studio spotlight',(W,H)=>`<defs><radialGradient id="a" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#6b6f80"/><stop offset=".6" stop-color="#2a2c36"/><stop offset="1" stop-color="#0d0e12"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/>`],
 ['Studio white',(W,H)=>`<defs><radialGradient id="a" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d7dae1"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/>`],
 ['Paper',(W,H)=>`<defs><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .55 0 0 0 0 .45 0 0 0 0 .3 0 0 0 .22 0"/></filter></defs><rect width="${W}" height="${H}" fill="#f4ecd8"/><rect width="${W}" height="${H}" filter="url(#f)"/>`],
 ['Linen',(W,H)=>`<defs><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".02 .9" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .35 0 0 0 0 .3 0 0 0 .3 0"/></filter></defs><rect width="${W}" height="${H}" fill="#e9e1d1"/><rect width="${W}" height="${H}" filter="url(#f)"/></svg>`.replace('</svg>','')],
 ['Concrete',(W,H)=>`<defs><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="5" seed="8"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .3 0 0 0 0 .32 0 0 0 .9 -.2"/></filter></defs><rect width="${W}" height="${H}" fill="#b9bbc0"/><rect width="${W}" height="${H}" filter="url(#f)"/>`],
 ['Watercolour',(W,H)=>{const r=rnd(7),c=['#ff9aa2','#ffdac1','#b5ead7','#c7ceea','#e2f0cb'];let s=`<defs><filter id="b"><feGaussianBlur stdDeviation="${.05*Math.min(W,H)}"/></filter></defs><rect width="${W}" height="${H}" fill="#fffaf2"/><g filter="url(#b)">`;for(let i=0;i<9;i++)s+=`<circle cx="${r()*W}" cy="${r()*H}" r="${(.15+r()*.2)*Math.min(W,H)}" fill="${c[i%5]}" opacity=".85"/>`;return s+'</g>';}],
 ['Abstract blobs',(W,H)=>{const r=rnd(21),c=['#ff5c8a','#ffb300','#8a5cff','#27c28a'];let s=`<defs><filter id="b"><feGaussianBlur stdDeviation="${.03*Math.min(W,H)}"/></filter></defs><rect width="${W}" height="${H}" fill="#14214f"/><g filter="url(#b)">`;for(let i=0;i<6;i++)s+=`<ellipse cx="${r()*W}" cy="${r()*H}" rx="${(.18+r()*.2)*W}" ry="${(.12+r()*.2)*H}" fill="${c[i%4]}" opacity=".8"/>`;return s+'</g>';}],
 ['Aurora',(W,H)=>`<defs><filter id="b"><feGaussianBlur stdDeviation="${.06*Math.min(W,H)}"/></filter><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06122b"/><stop offset="1" stop-color="#0b2b3f"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/><g filter="url(#b)"><ellipse cx="${W*.3}" cy="${H*.35}" rx="${W*.45}" ry="${H*.12}" fill="#27ffb0" opacity=".7" transform="rotate(-18 ${W*.3} ${H*.35})"/><ellipse cx="${W*.65}" cy="${H*.45}" rx="${W*.4}" ry="${H*.1}" fill="#8a5cff" opacity=".7" transform="rotate(14 ${W*.65} ${H*.45})"/></g>`],
 ['Sunset hills',(W,H)=>`<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1055"/><stop offset=".55" stop-color="#ff5e62"/><stop offset="1" stop-color="#ffd27f"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/><circle cx="${W*.5}" cy="${H*.62}" r="${W*.14}" fill="#fff2b0"/><path d="M0 ${H*.74}Q${W*.25} ${H*.62} ${W*.5} ${H*.75}T${W} ${H*.7}V${H}H0Z" fill="#3a1c4a"/><path d="M0 ${H*.86}Q${W*.3} ${H*.76} ${W*.6} ${H*.88}T${W} ${H*.84}V${H}H0Z" fill="#1d0e2b"/>`],
 ['Night sky',(W,H)=>{const r=rnd(4);let s=`<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050816"/><stop offset="1" stop-color="#1b2a5a"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/>`;for(let i=0;i<140;i++)s+=`<circle cx="${r()*W}" cy="${r()*H}" r="${(.0008+r()*.0022)*W}" fill="#fff" opacity="${.4+r()*.6}"/>`;return s+`<circle cx="${W*.78}" cy="${H*.16}" r="${W*.06}" fill="#fff8d6"/>`;}],
 ['Forest hills',(W,H)=>`<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9ff"/><stop offset="1" stop-color="#eaf8e0"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/><path d="M0 ${H*.6}Q${W*.3} ${H*.45} ${W*.55} ${H*.6}T${W} ${H*.55}V${H}H0Z" fill="#8fcf8a"/><path d="M0 ${H*.72}Q${W*.35} ${H*.58} ${W*.65} ${H*.72}T${W} ${H*.68}V${H}H0Z" fill="#4fa564"/><path d="M0 ${H*.85}Q${W*.4} ${H*.74} ${W*.75} ${H*.86}T${W} ${H*.82}V${H}H0Z" fill="#2d7a48"/>`],
 ['Ocean waves',(W,H)=>{let s=`<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9be7ff"/><stop offset="1" stop-color="#0a63a8"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/>`;[.55,.68,.8].forEach((y,i)=>{s+=`<path d="M0 ${H*y}Q${W*.125} ${H*(y-.04)} ${W*.25} ${H*y}T${W*.5} ${H*y}T${W*.75} ${H*y}T${W} ${H*y}V${H}H0Z" fill="#fff" opacity="${.18+i*.12}"/>`;});return s;}],
 ['Mountains',(W,H)=>`<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6a5"/><stop offset="1" stop-color="#ffadad"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/><path d="M0 ${H*.7}L${W*.22} ${H*.4}L${W*.4} ${H*.62}L${W*.62} ${H*.32}L${W*.85} ${H*.6}L${W} ${H*.5}V${H}H0Z" fill="#7b6d8d"/><path d="M0 ${H*.82}L${W*.3} ${H*.58}L${W*.55} ${H*.78}L${W*.8} ${H*.56}L${W} ${H*.76}V${H}H0Z" fill="#3d3b5c"/>`],
 ['Bokeh lights',(W,H)=>{const r=rnd(12),c=['#ffd27f','#ff9a9e','#a1c4fd','#fbc2eb'];let s=`<defs><filter id="b"><feGaussianBlur stdDeviation="${.004*W}"/></filter></defs><rect width="${W}" height="${H}" fill="#12121c"/><g filter="url(#b)">`;for(let i=0;i<40;i++)s+=`<circle cx="${r()*W}" cy="${r()*H}" r="${(.02+r()*.06)*Math.min(W,H)}" fill="${c[i%4]}" opacity="${.15+r()*.4}"/>`;return s+'</g>';}]
];
const wrap=(W,H,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${inner}</svg>`;
/* ---------- speech bubbles ---------- */
const BU=[
 ['Speech','M10 8H290a8 8 0 0 1 8 8V150a8 8 0 0 1-8 8H110L60 196 70 158H10a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8z',300,200],
 ['Round','M150 6C230 6 296 38 296 82S230 158 150 158H112L66 194 76 152C32 140 4 114 4 82 4 38 70 6 150 6z',300,200],
 ['Thought','M70 100a40 34 0 0 1 8-66 50 36 0 0 1 90-12 46 34 0 0 1 80 16 42 34 0 0 1-2 62 44 32 0 0 1-84 22 50 34 0 0 1-92-22zM42 134a14 11 0 1 0 .1 0zM18 160a8 6 0 1 0 .1 0z',300,200],
 ['Shout','M150 4l22 34 38-18 4 40 42 4-24 32 28 28-40 10 4 40-40-12-20 36-24-34-36 18-6-40-40-4 24-32-26-30 40-8-2-40 38 14z',300,200],
 ['Caption','M6 6H294V94H6z',300,100],
 ['Quote','M10 8H290a8 8 0 0 1 8 8V110a8 8 0 0 1-8 8H60L30 150 36 118H10a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8z',300,156],
 ['Ribbon label','M4 20H296L276 50 296 80H4L24 50z',300,100]
];
const BC=[['White','#fff','#14214F','#14214F'],['Dark','#14214F','#fff','#fff'],['Yellow','#FFD93D','#14214F','#14214F'],['Pink','#FF8FB8','#4a0d28','#4a0d28']];
/* ---------- UI ---------- */
function boot(){
  const E=PW.E;if(!E||!E.D||!E.addImage||!E.addLayer||!document.querySelector('[data-panel="frames"]')||!document.querySelector('[data-panel="bg"]')||!document.querySelector('[data-panel="text"]')){setTimeout(boot,120);return;}
  const mk=(html)=>{const d=document.createElement('div');d.innerHTML=html;return d;};
  const D=()=>E.D,S=()=>Math.min(D().w,D().h);
  const done=n=>{const L=E.getSel&&E.getSel();if(L&&n)L.name=n;E.draw();E.commit();E.buildProps&&E.buildProps(true);};
  /* frames */
  const fp=document.querySelector('[data-panel="frames"]'),fs=mk('<div class="panel-h">Decorative frames</div><p style="color:var(--muted);font-size:.8rem;margin:0 0 8px">Put your photo on the canvas, then add a frame on top. Move the frame down in Layers if needed.</p><div class="assetg slg" id="decoFr"></div>');
  fp.appendChild(fs);const g=fs.querySelector('#decoFr');
  FR.forEach((f,i)=>{const b=document.createElement('button');b.type='button';b.title=f[0];b.setAttribute('aria-label','Add frame '+f[0]);b.style.cssText='font-size:.62rem;flex-direction:column;gap:2px;aspect-ratio:3/4';
    b.innerHTML='<img alt="" style="width:80%;height:72%;object-fit:contain;background:repeating-conic-gradient(#8884 0 25%,#0000 0 50%) 0 0/10px 10px;pointer-events:none"><span style="pointer-events:none">'+f[0]+'</span>';
    b.firstChild.src=enc(f[2](300,400,300));g.appendChild(b);
    b.onclick=()=>{const W=Math.round(D().w),H=Math.round(D().h);E.addImage(enc(f[2](W,H,Math.min(W,H))),W,H,false);const L=E.getSel();if(L){L.x=W/2;L.y=H/2;L.w=W;L.h=H;}done(f[0]+' frame');};});
  /* backgrounds */
  const bp=document.querySelector('[data-panel="bg"]'),bs=mk('<div class="panel-h">Gradient backgrounds</div><div class="sw" id="grBg"></div><div class="panel-h">Scenes and textures</div><div class="assetg slg" id="scBg"></div><div class="panel-h">Blur background</div><p style="color:var(--muted);font-size:.8rem;margin:0 0 6px">Select a photo, then use its blurred copy as the background.</p><div class="addgrid"><button type="button" class="btn sec sm" id="blurBg">Blur background</button></div>');
  bp.insertBefore(bs,bp.firstChild);
  GR.forEach(x=>{const b=document.createElement('button');b.type='button';b.title=x[0];b.setAttribute('aria-label',x[0]+' gradient');b.style.background=`linear-gradient(${x[3]}deg,${x[1]},${x[2]})`;
    b.onclick=()=>{const bg=D().bg;bg.c1=x[1];bg.c2=x[2];bg.angle=x[3];bg.none=false;E.draw();E.commit();E.refresh&&E.refresh();};bs.querySelector('#grBg').appendChild(b);});
  SC.forEach(x=>{const b=document.createElement('button');b.type='button';b.title=x[0];b.setAttribute('aria-label','Add background '+x[0]);b.style.cssText='font-size:.62rem;flex-direction:column;gap:2px;aspect-ratio:3/4';
    b.innerHTML='<img alt="" style="width:92%;height:72%;object-fit:cover;border-radius:4px;pointer-events:none"><span style="pointer-events:none">'+x[0]+'</span>';b.firstChild.src=enc(wrap(300,400,x[1](300,400)));bs.querySelector('#scBg').appendChild(b);
    b.onclick=()=>{const W=Math.round(D().w),H=Math.round(D().h);E.addImage(enc(wrap(W,H,x[1](W,H))),W,H,true);const L=E.getSel();if(L){L.x=W/2;L.y=H/2;L.w=W;L.h=H;D().layers.splice(D().layers.indexOf(L),1);D().layers.unshift(L);}done(x[0]+' background');};});
  bs.querySelector('#blurBg').onclick=()=>{const L=E.getSel&&E.getSel();if(!L||!(L.type==='image'||(L.type==='slot'&&L.src)))return PW.toast('Select a photo first');
    const im=PW.getImage(L.src),ar=im?im.width/im.height:(L.w/L.h||1),W=D().w,H=D().h,k=Math.max(W/ar,H),nb={id:PW.uid(),type:'image',name:'Blurred background',src:L.src,x:W/2,y:H/2,w:Math.max(W,H*ar)*1.12,h:Math.max(W/ar,H)*1.12,rot:0,opacity:1,radius:0,fx:{blur:Math.round(.035*Math.max(W,H)),brightness:-8}};
    D().layers.unshift(nb);E.draw();E.commit();E.refresh&&E.refresh();PW.toast('Blurred background added behind your photo');};
  /* speech bubbles in the Text panel */
  const tp=document.querySelector('[data-panel="text"]'),ts=mk('<div class="panel-h">Speech bubbles and captions</div><div class="seg2" id="bubCol" style="margin-bottom:8px"></div><div class="assetg slg" id="bubG"></div>');
  tp.appendChild(ts);let ci=0;
  const bc=ts.querySelector('#bubCol');BC.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.textContent=c[0];b.onclick=()=>{ci=i;paint();};bc.appendChild(b);});
  const bg=ts.querySelector('#bubG');
  function paint(){bc.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===ci));bg.innerHTML='';
    BU.forEach((b,i)=>{const el=document.createElement('button');el.type='button';el.title=b[0];el.setAttribute('aria-label','Add '+b[0]+' bubble');el.style.cssText='font-size:.62rem;flex-direction:column;gap:2px';
      el.innerHTML='<img alt="" style="width:86%;height:60%;object-fit:contain;pointer-events:none"><span style="pointer-events:none">'+b[0]+'</span>';el.firstChild.src=enc(svgB(b,BC[ci]));bg.appendChild(el);
      el.onclick=()=>addBub(b,BC[ci]);});}
  const svgB=(b,c)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 ${b[2]+12} ${b[3]+12}" width="${(b[2]+12)*3}" height="${(b[3]+12)*3}"><path d="${b[1]}" fill="${c[1]}" stroke="${c[2]}" stroke-width="5" stroke-linejoin="round" fill-rule="evenodd"/></svg>`;
  function addBub(b,c){const w=b[2]+12,h=b[3]+12;E.addImage(enc(svgB(b,c)),w*3,h*3,false);const L=E.getSel();if(!L)return;L.name=b[0]+' bubble';
    const gid=PW.uid();L.gid=gid;const body=b[0]==='Speech'||b[0]==='Quote'?.78:1,sz=Math.max(18,Math.round(L.h*.13)),
      t=PW.newText({text:b[0]==='Quote'?'“Your quote here”':'Type here',x:L.x,y:L.y-L.h*(body<1?.1:0),w:L.w*.74,size:sz,color:c[3],align:'center',bold:true,shadow:{on:false,color:'#0000',blur:0,x:0,y:0}});
    t.gid=gid;t.name='Bubble text';PW.loadFont(t.font,t.text).then(()=>E.draw());E.addLayer(t,false);E.draw();E.commit();E.buildProps&&E.buildProps(true);}
  paint();
}
PW.MORE_ASSETS={frames:FR.length,gradients:GR.length,scenes:SC.length,bubbles:BU.length*BC.length};
boot();
})();

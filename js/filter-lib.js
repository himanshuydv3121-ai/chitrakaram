/* Filter library: 19 categories of looks with strength control, hover preview, favourites, your own saved looks,
   and real .cube LUT import. Looks are plain adjustment recipes (no copied film-stock data). Nothing here replaces the old filters. */
(function(){
const PW=window.PW;if(!PW)return;
const CATS=[];const LOOKS=[];
function C(cat,list){CATS.push(cat);list.forEach((x,i)=>LOOKS.push({id:cat.toLowerCase().replace(/[^a-z]+/g,'')+i,cat:cat,name:x[0],fx:x[1]}));}
C('Cinematic',[['Blockbuster',{contrast:24,saturation:-6,temperature:-14,gsh:200,gss:35,ghh:35,ghs:30,vignette:40}],['Teal and Orange Pro',{contrast:20,saturation:14,gsh:195,gss:45,ghh:30,ghs:40,vignette:28}],['Neo Noir Blue',{contrast:30,saturation:-30,temperature:-20,gsh:220,gss:40,vignette:50,brightness:-6}],['Epic Drama',{contrast:32,highlights:-14,shadows:12,saturation:6,vignette:42}],['Sci-Fi Chill',{temperature:-26,tint:-6,contrast:18,saturation:-10,gsh:190,gss:30}],['Golden Hour Film',{temperature:30,contrast:16,saturation:10,ghh:38,ghs:35,vignette:30,glow:10}],['Moody Teal',{contrast:14,saturation:-14,gsh:185,gss:38,blacks:18,vignette:34}]]);
C('Vintage',[['Old Photo',{sepia:55,contrast:-12,saturation:-20,vignette:45,grain:26}],['Faded Memory',{contrast:-22,brightness:8,saturation:-28,temperature:14,grain:18,blacks:30}],['70s Warm',{temperature:30,saturation:-8,contrast:-8,gsh:30,gss:20,ghh:50,ghs:30,grain:20,vignette:25}],['Sepia Classic',{sepia:80,contrast:6,vignette:35}],['Warm Tint',{temperature:18,tint:6,saturation:-6,contrast:10,grain:18,cbR:6}],['Antique',{sepia:45,saturation:-30,contrast:-14,blacks:35,vignette:50,grain:30}],['Postcard',{saturation:-12,temperature:10,contrast:-10,brightness:6,blacks:28,grain:14}]]);
C('Retro',[['80s Neon',{saturation:30,contrast:14,gsh:290,gss:50,ghh:180,ghs:40,glow:20}],['Synthwave',{saturation:24,contrast:20,gsh:280,gss:60,ghh:330,ghs:50,vignette:30}],['Tape Look',{saturation:-8,contrast:-6,chroma:3,noise:20,grain:22,temperature:10,blacks:20}],['Instant Print',{contrast:-12,brightness:6,saturation:-12,temperature:16,tint:5,blacks:32,vignette:22,grain:16}],['Disco',{saturation:36,contrast:16,hue:-10,glow:24}],['Retro Pop',{saturation:42,contrast:20,temperature:8,vibrance:20}],['Sunset 90s',{temperature:34,saturation:20,gsh:340,gss:30,ghh:40,ghs:40,glow:12}]]);
C('Film',[['Soft Portrait Film',{temperature:12,tint:4,saturation:-8,contrast:-6,highlights:-12,shadows:14,blacks:20,grain:14}],['Rich Slide',{saturation:34,contrast:16,vibrance:18,temperature:-4,grain:10}],['Fine Mono',{gray:100,contrast:20,grain:34,vignette:18}],['Night Film',{temperature:-8,tint:-4,saturation:6,highlights:-10,glow:22,gsh:200,gss:22,ghh:10,ghs:35,grain:22}],['Everyday Colour',{saturation:18,temperature:10,contrast:10,grain:20,cbG:-6}],['Expired',{contrast:-16,saturation:-22,temperature:12,tint:8,blacks:35,grain:30,vignette:30}],['Grainy Mono',{gray:100,contrast:30,grain:44,noise:10}]]);
C('Analog',[['Soft Analog',{contrast:-10,saturation:-10,temperature:8,grain:18,glow:10,blacks:22}],['Light Leak Warm',{leak:60,temperature:14,saturation:6,glow:8}],['Film Burn',{leak:80,leakHue:20,contrast:8,saturation:10,grain:20}],['Dusty',{temperature:20,grain:30,noise:12,contrast:-6}],['Cross Process',{contrast:26,saturation:30,gsh:160,gss:45,ghh:60,ghs:55,tint:-8}],['Toy Camera',{saturation:30,contrast:26,vignette:70,temperature:6,grain:14}],['Analog Fade',{contrast:-18,brightness:6,saturation:-14,blacks:34,grain:22}]]);
C('Black and white',[['Classic',{gray:100,contrast:14}],['High Contrast',{gray:100,contrast:46,blacks:-10,whites:12}],['Soft Mono',{gray:100,contrast:-8,brightness:6,glow:14}],['Silver',{gray:100,contrast:18,highlights:10,shadows:6,grain:12}],['Deep Noir',{gray:100,contrast:42,brightness:-10,vignette:58,grain:18}],['Cool Tone',{gray:100,contrast:14,gsh:260,gss:20,ghh:30,ghs:12}],['Warm Mono',{gray:100,sepia:60,contrast:10}],['Matte Mono',{gray:100,contrast:-8,blacks:40}]]);
C('Portrait',[['Soft Skin',{brightness:6,contrast:-8,saturation:-4,temperature:8,glow:18,highlights:-8}],['Glow Portrait',{brightness:8,contrast:-10,glow:30,vibrance:10,temperature:10}],['Warm Portrait',{temperature:20,tint:4,contrast:-4,saturation:6,shadows:12,glow:12}],['Studio',{contrast:10,sharpen:20,shadows:10,highlights:-10,saturation:-4}],['Natural Skin',{vibrance:14,saturation:-4,temperature:6,shadows:10,highlights:-6}],['Dramatic',{contrast:24,highlights:-14,shadows:-8,saturation:-10,vignette:40}],['Cool Portrait',{temperature:-14,contrast:6,saturation:-8,glow:10,brightness:4}]]);
C('Beauty',[['Porcelain',{brightness:10,contrast:-12,saturation:-8,glow:26,temperature:4}],['Rosy',{temperature:10,tint:10,saturation:6,glow:16,cbR:8}],['Sun Kissed',{temperature:26,saturation:10,glow:14,brightness:4,vibrance:12}],['Glam',{contrast:14,saturation:12,glow:20,sharpen:14,vignette:18}],['Dewy',{brightness:8,contrast:-8,glow:28,vibrance:10}],['Peach Glow',{temperature:18,tint:8,saturation:8,glow:22,brightness:6}],['Matte Beauty',{contrast:-6,saturation:-6,blacks:14,brightness:4,glow:8}]]);
C('Moody',[['Dark Moody',{brightness:-12,contrast:24,saturation:-24,shadows:-12,vignette:50}],['Forest',{saturation:-18,contrast:16,gsh:150,gss:30,temperature:-6,vignette:42,brightness:-6}],['Rainy Day',{temperature:-18,saturation:-28,contrast:10,brightness:-6,tint:-4,vignette:30}],['Autumn',{temperature:22,saturation:-8,contrast:16,gsh:20,gss:25,brightness:-8,vignette:40}],['Midnight Blue',{temperature:-24,saturation:-12,contrast:20,brightness:-14,gsh:230,gss:45,vignette:46}],['Smoky',{gray:30,contrast:22,brightness:-10,vignette:44,grain:14}],['Gloomy',{saturation:-34,contrast:14,brightness:-8,temperature:-10,vignette:36}]]);
C('Warm',[['Golden',{temperature:36,saturation:10,contrast:6,glow:8}],['Amber',{temperature:46,tint:6,saturation:4}],['Sunset Warm',{temperature:30,saturation:18,gsh:350,gss:25,ghh:40,ghs:35}],['Honey',{temperature:28,sepia:18,contrast:-4,brightness:4}],['Cozy',{temperature:24,brightness:4,contrast:-6,saturation:-4,glow:12}],['Desert',{temperature:34,saturation:6,contrast:12,shadows:8,highlights:-6}],['Warm Fade',{temperature:20,contrast:-14,blacks:24,saturation:-10}]]);
C('Cool',[['Arctic',{temperature:-38,saturation:-6,brightness:4,contrast:8}],['Ice Blue',{temperature:-34,tint:-6,saturation:4,glow:12,brightness:6}],['Steel',{temperature:-22,saturation:-24,contrast:16}],['Ocean Cool',{temperature:-26,saturation:14,vibrance:14,gsh:200,gss:24}],['Winter',{temperature:-30,saturation:-14,contrast:6,brightness:6}],['Moonlight',{temperature:-20,brightness:-8,contrast:14,gsh:230,gss:30,vignette:32}],['Cool Fade',{temperature:-16,contrast:-12,blacks:26,saturation:-12}]]);
C('Dreamy',[['Soft Dream',{glow:50,brightness:8,contrast:-10,saturation:8}],['Pastel Haze',{glow:32,saturation:-14,contrast:-16,brightness:10,blacks:24}],['Cotton Candy',{glow:34,saturation:14,tint:12,temperature:-6,brightness:8,contrast:-10}],['Fairy Tale',{glow:46,saturation:16,gsh:300,gss:24,ghh:50,ghs:24,brightness:6}],['Ethereal',{glow:56,contrast:-14,saturation:-8,brightness:10}],['Lavender Dream',{glow:36,gsh:275,gss:34,saturation:6,contrast:-8,brightness:6}],['Misty',{glow:40,contrast:-18,saturation:-20,brightness:12,blacks:30}]]);
C('Aesthetic',[['Clean Look',{brightness:8,contrast:-6,saturation:-10,temperature:8,glow:10}],['Dark Academia',{sepia:30,saturation:-20,contrast:16,gsh:30,gss:20,vignette:40,brightness:-8}],['Pastel Pop',{saturation:18,contrast:-10,brightness:10,glow:14,blacks:20}],['Y2K',{saturation:22,contrast:14,gsh:200,gss:20,ghh:320,ghs:28,glow:18}],['Minimal Light',{brightness:12,contrast:-10,saturation:-16,blacks:24}],['Earthy',{temperature:16,saturation:-14,contrast:6,gsh:40,gss:18,blacks:18}],['Mocha',{sepia:30,saturation:-10,contrast:6,temperature:14,blacks:24,brightness:-4}]]);
C('HDR',[['Punch',{contrast:30,saturation:18,vibrance:20,sharpen:50,highlights:-26,shadows:30}],['Soft HDR',{contrast:16,highlights:-24,shadows:26,saturation:10,sharpen:30}],['Gritty',{contrast:36,saturation:-8,sharpen:70,highlights:-30,shadows:34,grain:16}],['Vivid HDR',{saturation:30,vibrance:24,contrast:22,highlights:-20,shadows:20,sharpen:40}],['Detail Boost',{sharpen:80,contrast:14,highlights:-16,shadows:16}],['Clarity Max',{sharpen:60,contrast:20,vibrance:10,shadows:12}],['Tone Mapped',{contrast:24,highlights:-34,shadows:36,saturation:-6,sharpen:40}]]);
C('Fashion',[['Runway',{contrast:20,saturation:-14,sharpen:30,highlights:-8,shadows:6,vignette:16}],['Magazine Gloss',{contrast:18,saturation:12,sharpen:26,glow:8,vibrance:12}],['Streetwear',{contrast:24,saturation:-18,temperature:-6,grain:14,vignette:22}],['Chic Neutral',{saturation:-22,contrast:10,temperature:6,brightness:4}],['Bold Colour',{saturation:36,contrast:22,vibrance:18}],['Lookbook',{brightness:6,contrast:8,saturation:-8,sharpen:20,temperature:4}],['Noir Fashion',{gray:60,contrast:30,vignette:30,sharpen:24}]]);
C('Editorial',[['Clean Editorial',{contrast:12,saturation:-12,sharpen:24,highlights:-8,brightness:4}],['Muted',{saturation:-30,contrast:10,blacks:14,temperature:4}],['Print Look',{contrast:16,saturation:8,blacks:10,sharpen:20}],['High Key',{brightness:16,contrast:-6,saturation:-8,highlights:-10,shadows:18}],['Low Key',{brightness:-14,contrast:28,shadows:-10,vignette:36,saturation:-8}],['Paper White',{brightness:10,contrast:6,saturation:-18,whites:10}],['Cover Story',{contrast:22,saturation:14,sharpen:30,vignette:14}]]);
C('Landscape',[['Vivid Land',{vibrance:36,saturation:14,contrast:14,sharpen:30,highlights:-14,shadows:16}],['Golden Land',{temperature:26,vibrance:28,contrast:12,highlights:-12,shadows:14,sharpen:20}],['Blue Sky',{temperature:-10,vibrance:30,saturation:12,contrast:14,hsl:{blue:{s:24,l:-6},aqua:{s:18}}}],['Lush Green',{vibrance:26,saturation:10,contrast:10,hsl:{green:{s:32,h:-4},yellow:{s:14}}}],['Mist Valley',{contrast:-8,saturation:-10,brightness:8,glow:18,vibrance:12}],['Autumn Land',{temperature:28,vibrance:30,saturation:14,contrast:14,hsl:{orange:{s:28},yellow:{s:20}}}],['Matte Land',{contrast:-10,blacks:28,vibrance:20,saturation:-6}]]);
C('Night',[['City Night',{contrast:22,saturation:14,temperature:-8,shadows:20,highlights:-18,gsh:215,gss:30,ghh:30,ghs:30,vignette:30}],['Neon Night',{saturation:34,contrast:20,glow:26,gsh:260,gss:40,ghh:320,ghs:36,shadows:14}],['Low Light Lift',{brightness:16,shadows:36,contrast:10,saturation:6,sharpen:20}],['Star Sky',{brightness:-6,contrast:26,temperature:-18,sharpen:26,gsh:230,gss:34,vignette:34}],['Streetlight',{temperature:16,contrast:20,shadows:14,highlights:-16,glow:18,vignette:30}],['Moody Night',{brightness:-10,contrast:26,saturation:-10,temperature:-12,vignette:44}],['Night Glow',{glow:36,contrast:14,saturation:16,temperature:-6,shadows:18}]]);
C('Pro camera',[['Pro Crisp',{contrast:14,sharpen:40,vibrance:14,highlights:-10,shadows:10}],['Pro Neutral',{contrast:6,sharpen:20,saturation:-2,vibrance:8}],['Warm Pro',{temperature:10,tint:4,contrast:10,saturation:6,sharpen:24}],['Natural Pro',{temperature:-2,contrast:8,vibrance:10,sharpen:24,shadows:6}],['Vivid Pro',{saturation:16,contrast:14,vibrance:14,temperature:-4,sharpen:28}],['Portrait Pro',{temperature:8,contrast:6,sharpen:26,shadows:8,glow:6,vibrance:10}],['Landscape Pro',{vibrance:30,contrast:14,sharpen:36,highlights:-14,shadows:14}]]);
C('Colour grades',[['Teal Shadows',{gsh:190,gss:50,ghh:42,ghs:44,contrast:16}],['Matte Film',{blacks:38,contrast:-10,saturation:-12,gsh:210,gss:14}],['Orange Haze',{temperature:32,gsh:20,gss:24,ghh:36,ghs:40,contrast:10}],['Green Matrix',{cbG:22,cbB:-6,contrast:18,saturation:-6,gsh:150,gss:36}],['Magenta Hour',{cbR:14,cbB:10,tint:14,gsh:300,gss:28,ghh:340,ghs:32}],['Blue Steel',{cbB:18,temperature:-20,contrast:16,saturation:-16}],['Crushed Blacks',{blacks:-24,contrast:22,saturation:6}],['Lifted Shadows',{blacks:36,contrast:-8,saturation:-4}],['Bleach Bypass',{saturation:-42,contrast:34,sharpen:26,grain:12}],['Duotone Sunset',{duo:{on:true,c1:'#2b1055',c2:'#ffb347'}}],['Duotone Ocean',{duo:{on:true,c1:'#0b132b',c2:'#6fffe9'}}],['Duotone Rose',{duo:{on:true,c1:'#3a0ca3',c2:'#ff9ecd'}}]]);
const NOSCALE={leakHue:1,flareX:1,flareY:1,textureKind:1,motionAngle:1,gsh:1,ghh:1};
const scaleFx=(fx,a)=>{const o={};Object.keys(fx).forEach(k=>{const v=fx[k];
  if(typeof v==='number')o[k]=NOSCALE[k]?v:Math.round(v*a*100)/100;
  else if(k==='duo')o[k]=Object.assign({},v,{on:!!v.on&&a>0.02});
  else if(v&&typeof v==='object'){o[k]={};Object.keys(v).forEach(b=>{const w=v[b];o[k][b]=(w&&typeof w==='object')?Object.keys(w).reduce((m,q)=>(m[q]=Math.round(w[q]*a*100)/100,m),{}):Math.round(w*a*100)/100;});}
  else o[k]=v;});return o;};
PW.FILTER_LIB={looks:LOOKS,cats:CATS,scale:scaleFx};
/* ---- storage ---- */
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
let favs=rd('ck_ffav',[]),mine=rd('ck_fmine',[]);
/* ---- .cube parser: returns {n,d(base64),name} ---- */
function parseCube(text){
  let n=0,title='',rows=[],dmin=[0,0,0],dmax=[1,1,1];
  text.split(/\r?\n/).forEach(line=>{line=line.trim();if(!line||line[0]==='#')return;const p=line.split(/\s+/);
    if(p[0]==='TITLE'){title=line.slice(5).replace(/"/g,'').trim();}else if(p[0]==='LUT_3D_SIZE')n=parseInt(p[1],10);else if(p[0]==='LUT_1D_SIZE')throw new Error('1D LUT files are not supported. Use a 3D .cube file.');
    else if(p[0]==='DOMAIN_MIN')dmin=p.slice(1,4).map(Number);else if(p[0]==='DOMAIN_MAX')dmax=p.slice(1,4).map(Number);
    else if(/^[-+0-9.]/.test(p[0])&&p.length>=3)rows.push([+p[0],+p[1],+p[2]]);});
  if(!n||n<2||n>256)throw new Error('This does not look like a 3D .cube LUT file.');
  if(rows.length!==n*n*n)throw new Error('The LUT file is damaged (wrong number of colour rows).');
  const T=Math.min(n,33),out=new Uint8Array(T*T*T*3),g=(i,j,k,c)=>rows[i+j*n+k*n*n][c];
  const nrm=(v,c)=>Math.max(0,Math.min(1,(v-dmin[c])/((dmax[c]-dmin[c])||1)));
  for(let k=0;k<T;k++)for(let j=0;j<T;j++)for(let i=0;i<T;i++){const o=(i+j*T+k*T*T)*3;
    if(T===n){for(let c=0;c<3;c++)out[o+c]=Math.round(nrm(g(i,j,k,c),c)*255);}
    else{const x=i/(T-1)*(n-1),y=j/(T-1)*(n-1),z=k/(T-1)*(n-1),x0=Math.floor(x),y0=Math.floor(y),z0=Math.floor(z),x1=Math.min(n-1,x0+1),y1=Math.min(n-1,y0+1),z1=Math.min(n-1,z0+1),fx=x-x0,fy=y-y0,fz=z-z0;
      for(let c=0;c<3;c++){const v=(a,b,d)=>g(a,b,d,c),c00=v(x0,y0,z0)*(1-fx)+v(x1,y0,z0)*fx,c10=v(x0,y1,z0)*(1-fx)+v(x1,y1,z0)*fx,c01=v(x0,y0,z1)*(1-fx)+v(x1,y0,z1)*fx,c11=v(x0,y1,z1)*(1-fx)+v(x1,y1,z1)*fx;
        out[o+c]=Math.round(nrm((c00*(1-fy)+c10*fy)*(1-fz)+(c01*(1-fy)+c11*fy)*fz,c)*255);}}}
  let b='';for(let i=0;i<out.length;i+=8192)b+=String.fromCharCode.apply(null,out.subarray(i,i+8192));
  return{n:T,d:btoa(b),name:title||'Imported LUT'};
}
PW.parseCube=parseCube;
/* ---- UI ---- */
function boot(){
  const E=PW.E,g=document.querySelector('.grp[data-g="filters"] .gin');if(!E||!E.D||!g||!E.getSel){setTimeout(boot,120);return;}
  if(g.querySelector('.flib'))return;
  const box=document.createElement('div');box.className='flib';
  box.innerHTML='<div class="panel-h" style="margin-top:10px">Filter library</div><div style="display:flex;gap:6px;margin:6px 0"><select id="flCat" aria-label="Filter category" style="flex:1"></select></div>'+
   '<div class="row"><label>Strength</label><input type="range" id="flAmt" min="0" max="100" value="100" aria-label="Filter strength"><span id="flAmtV" style="min-width:3ch;text-align:right;color:var(--muted)">100</span></div>'+
   '<div class="flg" id="flGrid"></div><p class="hint" id="flMsg" style="margin:6px 0"></p>'+
   '<div style="display:flex;gap:6px;margin:6px 0"><input type="text" id="flName" maxlength="30" placeholder="Name this look" aria-label="Name for your look" style="flex:1;min-width:0"><button type="button" class="btn sec sm" id="flSave">Save my look</button></div>'+
   '<div class="panel-h" style="margin-top:12px">Colour LUT (.cube)</div><p class="hint">Load a 3D .cube file from your colourist or a free LUT pack. It is applied on top of the current look.</p>'+
   '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><button type="button" class="btn sec sm" id="flLut">Import .cube LUT…</button><button type="button" class="btn sec sm" id="flLutX" hidden>Remove LUT</button></div><input type="file" id="flLutF" accept=".cube,text/plain" hidden>'+
   '<div class="row" id="flLutRow" hidden><label>LUT strength</label><input type="range" id="flLutAmt" min="0" max="100" value="100" aria-label="LUT strength"><span id="flLutV" style="min-width:3ch;text-align:right;color:var(--muted)">100</span></div><p class="hint" id="flLutN"></p>';
  g.appendChild(box);
  const $=id=>box.querySelector('#'+id);
  const names=['All looks','Favorites','My looks'].concat(CATS);
  $('flCat').innerHTML=names.map(n=>`<option>${n}</option>`).join('');
  const clean=f=>{PW.FX_FLT.forEach(k=>{delete f[k];});delete f.preset;};
  let amt=100,cur=null;
  const lookFx=l=>l.fx;
  const find=id=>LOOKS.find(l=>l.id===id)||mine.find(l=>l.id===id);
  function applyLook(l,a,L){const f=PW.fxOf(L);clean(f);Object.assign(f,scaleFx(lookFx(l),a/100));f.look={id:l.id,amt:a};}
  const list=()=>{const c=$('flCat').value;return c==='All looks'?LOOKS:c==='Favorites'?favs.map(find).filter(Boolean):c==='My looks'?mine:LOOKS.filter(l=>l.cat===c);};
  /* thumbnails */
  let tsrc=null,tkey='',tcache={};
  function sample(){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');const sk=x.createLinearGradient(0,0,0,96);sk.addColorStop(0,'#5fa8e8');sk.addColorStop(.6,'#f6d9a8');sk.addColorStop(1,'#f3a76b');x.fillStyle=sk;x.fillRect(0,0,96,96);x.fillStyle='#ffe58a';x.beginPath();x.arc(72,26,11,0,7);x.fill();x.fillStyle='#4f8a4a';x.beginPath();x.moveTo(0,70);x.quadraticCurveTo(30,44,58,66);x.quadraticCurveTo(80,54,96,64);x.lineTo(96,96);x.lineTo(0,96);x.fill();x.fillStyle='#2f6a42';x.beginPath();x.moveTo(0,82);x.quadraticCurveTo(40,62,96,82);x.lineTo(96,96);x.lineTo(0,96);x.fill();x.fillStyle='#e8b49a';x.beginPath();x.arc(30,56,10,0,7);x.fill();x.fillStyle='#c8483c';x.fillRect(20,66,20,18);return c;}
  function source(){const L=E.getSel();let key='sample';let src=null;
    if(L&&(L.type==='image'||L.type==='slot')&&L.src){const im=PW.getImage(L.src);if(im&&(im.naturalWidth||im.width)){key=L.id+':'+L.src.length;if(key!==tkey||!tsrc){const c=document.createElement('canvas');c.width=c.height=96;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,k=Math.max(96/w,96/h);c.getContext('2d').drawImage(im,(96-w*k)/2,(96-h*k)/2,w*k,h*k);src=c.toDataURL('image/jpeg',.8);}}}
    if(key==='sample'&&(tkey!=='sample'||!tsrc))src=sample().toDataURL('image/jpeg',.85);
    if(src){tsrc=src;tkey=key;tcache={};}return tsrc;}
  const ready=s=>new Promise(res=>{const t=Date.now();(function w(){if(PW.getImage(s))return res(true);if(Date.now()-t>4000)return res(false);setTimeout(w,40);})();});
  function thumb(fx){const c=document.createElement('canvas');c.width=c.height=96;const d={v:1,id:'t',name:'t',w:96,h:96,bg:{c1:'#000',c2:'#000',angle:0,pattern:{kind:'none',color:'#fff',alpha:.1,scale:1}},guides:[],layers:[{id:'i',type:'image',src:tsrc,x:48,y:48,w:96,h:96,rot:0,opacity:1,radius:0,fx:fx}]};PW.renderDesign(c,d,{exp:true});return c;}
  let token=0;
  async function paint(){const my=++token,items=list(),s=source(),grid=$('flGrid');grid.innerHTML='';
    $('flMsg').textContent=items.length?'':($('flCat').value==='Favorites'?'No favorites yet. Tap ★ on a look.':'You have not saved any looks yet. Adjust a photo, name it and press Save my look.');
    const L=E.getSel();items.forEach(l=>{const b=document.createElement('button');b.type='button';b.className='flb';b.dataset.id=l.id;b.title=l.name;b.setAttribute('aria-label','Apply look '+l.name);
      b.innerHTML='<canvas width="96" height="96"></canvas><span class="n"></span><span class="f" role="button" aria-label="Favorite" data-fav="'+l.id+'"></span>'+(l.mine?'<span class="x" role="button" aria-label="Delete my look" data-del="'+l.id+'">×</span>':'');
      b.querySelector('.n').textContent=l.name;b.querySelector('.f').textContent=favs.indexOf(l.id)>-1?'★':'☆';if(L&&L.fx&&L.fx.look&&L.fx.look.id===l.id)b.classList.add('on');grid.appendChild(b);});
    if(!await ready(s)||my!==token)return;
    items.forEach((l,i)=>{const b=grid.children[i];if(!b)return;const k=l.id;const c=tcache[k]||(tcache[k]=thumb(scaleFx(lookFx(l),1)));b.querySelector('canvas').getContext('2d').drawImage(c,0,0);});}
  $('flCat').onchange=paint;
  /* apply / hover preview */
  const hover=window.matchMedia&&matchMedia('(hover:hover)').matches;let snap=null,hid=0;
  const restore=()=>{const L=E.getSel();if(snap&&L){L.fx=JSON.parse(snap);E.draw();}snap=null;};
  $('flGrid').addEventListener('pointerover',e=>{if(!hover||e.pointerType==='touch')return;const b=e.target.closest('.flb');if(!b||e.target.closest('[data-fav],[data-del]'))return;const L=E.getSel();if(!L||L.locked)return;
    clearTimeout(hid);hid=setTimeout(()=>{const l=find(b.dataset.id);if(!l||!E.getSel())return;if(snap===null)snap=JSON.stringify(L.fx||{});applyLook(l,amt,L);E.draw();},90);});
  $('flGrid').addEventListener('pointerleave',()=>{clearTimeout(hid);restore();});
  $('flGrid').addEventListener('click',e=>{
    const fv=e.target.closest('[data-fav]');if(fv){e.stopPropagation();const id=fv.dataset.fav,i=favs.indexOf(id);if(i>-1)favs.splice(i,1);else favs.unshift(id);wr('ck_ffav',favs);fv.textContent=i>-1?'☆':'★';if($('flCat').value==='Favorites')paint();return;}
    const dl=e.target.closest('[data-del]');if(dl){e.stopPropagation();mine=mine.filter(m=>m.id!==dl.dataset.del);favs=favs.filter(x=>x!==dl.dataset.del);wr('ck_fmine',mine);wr('ck_ffav',favs);paint();return;}
    const b=e.target.closest('.flb');if(!b)return;clearTimeout(hid);if(snap!==null){const L0=E.getSel();if(L0)L0.fx=JSON.parse(snap);snap=null;}
    const L=E.getSel();if(!L)return PW.toast('Select a picture or layer first');const l=find(b.dataset.id);if(!l)return;
    amt=100;$('flAmt').value=100;$('flAmtV').textContent='100';applyLook(l,100,L);E.commit();E.draw();E.syncGroups&&E.syncGroups();$('flGrid').querySelectorAll('.flb').forEach(x=>x.classList.toggle('on',x===b));PW.toast(l.name);});
  $('flAmt').oninput=()=>{amt=+$('flAmt').value;$('flAmtV').textContent=amt;const L=E.getSel();if(!L||!L.fx||!L.fx.look)return;const l=find(L.fx.look.id);if(!l)return;applyLook(l,amt,L);E.draw();};
  $('flAmt').onchange=()=>{const L=E.getSel();if(L&&L.fx&&L.fx.look)E.commit();};
  /* any manual slider edit or old preset detaches the look */
  const gr=document.getElementById('groups');
  gr.addEventListener('input',e=>{const p=e.target&&e.target.dataset&&e.target.dataset.p;if(p&&p.indexOf('fx.')===0&&p!=='fx.look'){const L=E.getSel();if(L&&L.fx&&L.fx.look){delete L.fx.look;$('flGrid').querySelectorAll('.flb.on').forEach(x=>x.classList.remove('on'));}}},true);
  gr.addEventListener('click',e=>{if(e.target.closest('[data-fl]')){const L=E.getSel();if(L&&L.fx)delete L.fx.look;$('flGrid').querySelectorAll('.flb.on').forEach(x=>x.classList.remove('on'));}},true);
  /* save my look */
  $('flSave').onclick=()=>{const L=E.getSel();if(!L||!L.fx)return PW.toast('Select a picture and adjust it first');const nm=$('flName').value.trim();if(!nm)return PW.toast('Give your look a name first');
    const fx={};PW.FX_FLT.forEach(k=>{const v=L.fx[k];if(v==null||v===0||v===false||v==='')return;fx[k]=JSON.parse(JSON.stringify(v));});if(fx.duo&&!fx.duo.on)delete fx.duo;
    if(!Object.keys(fx).length)return PW.toast('Nothing to save yet. Adjust the photo first.');
    mine.unshift({id:'my'+Date.now().toString(36),cat:'My looks',name:nm,fx:fx,mine:true});mine=mine.slice(0,60);if(!wr('ck_fmine',mine))PW.toast('Could not save in this browser');else{PW.toast('Saved "'+nm+'" in My looks');$('flName').value='';$('flCat').value='My looks';paint();}};
  /* LUT */
  const lutUI=()=>{const L=E.getSel(),l=L&&L.fx&&L.fx.lut;$('flLutX').hidden=!l;$('flLutRow').hidden=!l;$('flLutN').textContent=l?'LUT: '+l.name:'';if(l){const a=L.fx.lutAmt==null?100:L.fx.lutAmt;$('flLutAmt').value=a;$('flLutV').textContent=a;}};
  $('flLut').onclick=()=>{if(!E.getSel())return PW.toast('Select a picture or layer first');$('flLutF').click();};
  $('flLutF').onchange=async()=>{const f=$('flLutF').files[0];$('flLutF').value='';if(!f)return;const L=E.getSel();if(!L)return;
    if(f.size>12*1024*1024)return PW.toast('That LUT file is too large');
    try{const lut=parseCube(await f.text());const fx=PW.fxOf(L);fx.lut=lut;fx.lutAmt=100;E.commit();E.draw();lutUI();PW.toast('LUT applied: '+lut.name);}catch(err){PW.toast(err.message||'Could not read that LUT');}};
  $('flLutX').onclick=()=>{const L=E.getSel();if(!L||!L.fx)return;delete L.fx.lut;delete L.fx.lutAmt;E.commit();E.draw();lutUI();};
  $('flLutAmt').oninput=()=>{const L=E.getSel();if(!L||!L.fx||!L.fx.lut)return;L.fx.lutAmt=+$('flLutAmt').value;$('flLutV').textContent=L.fx.lutAmt;E.draw();};
  $('flLutAmt').onchange=()=>E.commit();
  /* refresh when the group opens or selection changes */
  const det=g.closest('details');let lastSel='';
  const tick=()=>{const L=E.getSel(),k=(L?L.id:'')+'|'+(L&&L.src?L.src.length:0);if(det.open&&k!==lastSel){lastSel=k;paint();lutUI();if(L&&L.fx&&L.fx.look){amt=L.fx.look.amt;$('flAmt').value=amt;$('flAmtV').textContent=amt;}}};
  setInterval(tick,500);det.addEventListener('toggle',()=>{lastSel='';tick();});
  paint();
}
boot();
})();

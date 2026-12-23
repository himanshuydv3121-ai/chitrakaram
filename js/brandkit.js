/* Chitrakarm: Brand kit. Save logo, colours and fonts once, then apply them to any template in the editor.
   Stored on this device (localStorage). Loaded after editor.js. */
(function(){
const PW=window.PW,E=PW&&PW.E;if(!E)return;
const KEY='pw_brand',$=s=>document.querySelector(s);
const DEF={colors:['#1F4E79','#F2A900','#E8590C','#FFF8EC','#1B1B1F'],head:'Poppins',body:'Inter',logo:'',auto:false};
function load(){try{const k=JSON.parse(localStorage.getItem(KEY)||'null');if(k&&Array.isArray(k.colors))return Object.assign({},DEF,k,{colors:DEF.colors.map((c,i)=>/^#[0-9a-f]{6}$/i.test(k.colors[i]||'')?k.colors[i]:c)});}catch(e){}return JSON.parse(JSON.stringify(DEF));}
let kit=load(),saved=false;try{saved=!!localStorage.getItem(KEY);}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(kit));saved=true;}catch(e){PW.toast&&PW.toast('Could not save the brand kit on this device (storage full?).',3500);}}

/* colour helpers */
const rgb=h=>{h=String(h||'').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');return/^[0-9a-f]{6}$/i.test(h)?[0,2,4].map(i=>parseInt(h.substr(i,2),16)):null;};
const lin=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};
const lum=h=>{const c=rgb(h);return c?.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]):.5;};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const sat=h=>{const c=rgb(h);if(!c)return 0;const mx=Math.max.apply(0,c),mn=Math.min.apply(0,c);return mx?(mx-mn)/mx:0;};
const isHex=h=>/^#[0-9a-f]{6}$/i.test(h||'')||/^#[0-9a-f]{3}$/i.test(h||'');
function nearest(orig){ /* brand colour closest to orig in brightness, preferring a similar amount of colour */
  const l=lum(orig),s=sat(orig);let best=null,bd=1e9;
  kit.colors.forEach(c=>{const d=Math.abs(Math.sqrt(lum(c))-Math.sqrt(l))*2+Math.abs(sat(c)-s)*.5;if(d<bd){bd=d;best=c;}});return best;}
const worst=(c,bgs)=>Math.min.apply(0,[].concat(bgs).map(b=>ratio(c,b)));
function readable(bg,pref){ /* pick a brand colour (or white/black) that reads on every colour in bg */
  const pool=(pref?[pref]:[]).concat(kit.colors,['#FFFFFF','#111111']);
  for(const c of pool)if(worst(c,bg)>=4.5)return c;
  return pool.reduce((a,b)=>worst(b,bg)>worst(a,b===a?bg:bg)?b:a);}
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);if(!x||!y)return a;return'#'+x.map((v,i)=>Math.round(v*t+y[i]*(1-t)).toString(16).padStart(2,'0')).join('');};
const latin=t=>!/[^\u0000-\u024F\u2000-\u206F\s]/.test(t||'');

PW.brand={get:()=>kit,has:()=>saved};
PW.brand.apply=function(opt){
  opt=opt||{};const D=E.D;if(!D)return 0;let n=0;
  /* background */
  if(D.bg&&isHex(D.bg.c1)){const a=nearest(D.bg.c1),b=isHex(D.bg.c2)?nearest(D.bg.c2):a;D.bg.c1=a;D.bg.c2=b;if(D.bg.pattern&&D.bg.pattern.color)D.bg.pattern.color=readable(a);n++;}
  /* shapes */
  const shapes=D.layers.filter(L=>L.type==='rect'||L.type==='circle');
  shapes.forEach(L=>{if(L.fill&&L.fill!=='none'&&isHex(L.fill)){L.fill=nearest(L.fill);n++;}
    if(L.grad&&L.grad.on){if(isHex(L.grad.c1))L.grad.c1=nearest(L.grad.c1);if(isHex(L.grad.c2))L.grad.c2=nearest(L.grad.c2);}
    if(L.stroke&&L.stroke.on&&isHex(L.stroke.color))L.stroke.color=nearest(L.stroke.color);});
  /* text: colour for contrast with what is behind it, fonts by role */
  const texts=D.layers.filter(L=>L.type==='text'),sizes=texts.map(t=>t.size).sort((a,b)=>a-b),med=sizes.length?sizes[sizes.length>>1]:0;
  const backdrop=T=>{let cs=[D.bg&&isHex(D.bg.c1)?D.bg.c1:'#ffffff',D.bg&&isHex(D.bg.c2)?D.bg.c2:(D.bg&&D.bg.c1)||'#ffffff'];
    D.layers.forEach(S=>{if((S.type==='rect'||S.type==='circle')&&D.layers.indexOf(S)<D.layers.indexOf(T)&&S.fill&&isHex(S.fill)&&Math.abs(T.x-S.x)<=S.w/2&&Math.abs(T.y-S.y)<=(S.h||S.w)/2){const a=S.opacity==null?1:S.opacity;cs=cs.map(c=>mix(S.fill,c,a));}});return cs;};
  texts.forEach(T=>{
    if(T.grad&&T.grad.on){T.grad.on=false;}
    if(isHex(T.color)){const bg=backdrop(T),want=nearest(T.color);T.color=worst(want,bg)>=4.5?want:readable(bg,sat(T.color)>.35?kit.colors[2]:null);n++;}
    if(latin(T.text)){T.font=(T.size>=med*1.2||T.size>=D.w*.06)?kit.head:kit.body;}
    if(T.stroke&&T.stroke.on&&isHex(T.stroke.color))T.stroke.color=readable(T.color);
  });
  /* logo */
  D.layers=D.layers.filter(L=>L.name!=='Brand logo');
  if(kit.logo&&opt.logo!==false){const im=new Image();im.onload=function(){let w=D.w*.18,h=w*im.naturalHeight/im.naturalWidth;const m=D.w*.04;if(h>D.h*.1){h=D.h*.1;w=h*im.naturalWidth/im.naturalHeight;}
    const boxes=D.layers.filter(L=>L.type==='text'&&L.name!=='Brand logo').map(L=>{const th=L._h||L.size*(L.lh||1.2);return[L.x-L.w/2,L.y-th/2,L.x+L.w/2,L.y+th/2];});
    const ov=(x,y)=>boxes.reduce((a,b)=>a+Math.max(0,Math.min(x+w/2,b[2])-Math.max(x-w/2,b[0]))*Math.max(0,Math.min(y+h/2,b[3])-Math.max(y-h/2,b[1])),0);
    const cand=[[D.w-m-w/2,D.h-m-h/2],[m+w/2,D.h-m-h/2],[D.w-m-w/2,m+h/2],[m+w/2,m+h/2]];let pos=cand[0],bo=ov(pos[0],pos[1]);cand.forEach(c=>{const o=ov(c[0],c[1]);if(o<bo-1){bo=o;pos=c;}});
    D.layers.push({id:PW.uid(),type:'image',src:kit.logo,name:'Brand logo',x:pos[0],y:pos[1],w:w,h:h,rot:0,opacity:1,radius:0});E.commit();E.refresh();E.buildProps();};im.src=kit.logo;}
  PW.ensureFonts(D).then(()=>{E.commit();E.refresh();E.draw();});
  E.commit();E.refresh();E.buildProps();return n;
};

/* ---------- panel ---------- */
function fontOpts(sel){const known=PW.FONT_GROUPS.some(g=>g.fonts.includes(sel));return(known?'':'<option selected>'+sel+'</option>')+PW.FONT_GROUPS.map(g=>'<optgroup label="'+g.label.replace(/</g,'&lt;')+'">'+g.fonts.map(f=>'<option'+(f===sel?' selected':'')+'>'+f+'</option>').join('')+'</optgroup>').join('');}
function build(){
  const host=document.querySelector('.ed-lpanels'),tabs=document.querySelector('.ed-tabs');if(!host||!tabs||$('[data-panel=brand]'))return;
  const b=document.createElement('button');b.dataset.tab='brand';b.textContent='Brand';tabs.insertBefore(b,tabs.querySelector('[data-tab=edit]'));
  b.onclick=()=>E.setTab('brand');
  const p=document.createElement('div');p.dataset.panel='brand';
  p.innerHTML='<div class="panel-h" style="margin-top:0">My brand kit</div><p class="bk-note">Set it up once. Then apply it to any template: colours, fonts and your logo.</p>'+
   '<div class="panel-h">Logo</div><div class="bk-logo"><div class="bk-prev" id="bkPrev">No logo</div><div><button class="btn sec sm" id="bkLogo" type="button">Upload logo</button> <button class="btn sec sm" id="bkLogoX" type="button">Remove</button></div></div>'+
   '<div class="panel-h">Colours</div><div class="bk-cols" id="bkCols"></div><p class="bk-note">1 main, 2 second, 3 accent, 4 light, 5 dark.</p>'+
   '<div class="panel-h">Fonts</div><label class="bk-l">Headings<select id="bkHead"></select></label><label class="bk-l">Body text<select id="bkBody"></select></label>'+
   '<label class="bk-chk"><input type="checkbox" id="bkAuto"> Apply my brand automatically to every template I open</label>'+
   '<button class="btn pri" id="bkApply" type="button" style="width:100%;margin-top:12px">Apply brand to this design</button><p class="bk-note" id="bkMsg" aria-live="polite"></p>';
  host.appendChild(p);
  const cols=$('#bkCols');kit.colors.forEach((c,i)=>{const l=document.createElement('label');l.className='bk-c';l.innerHTML='<span>'+(i+1)+'</span><input type="color" value="'+c+'" aria-label="Brand colour '+(i+1)+'">';l.querySelector('input').oninput=e=>{kit.colors[i]=e.target.value;save();};cols.appendChild(l);});
  $('#bkHead').innerHTML=fontOpts(kit.head);$('#bkBody').innerHTML=fontOpts(kit.body);
  $('#bkHead').onchange=e=>{kit.head=e.target.value;PW.loadFont(kit.head);save();};$('#bkBody').onchange=e=>{kit.body=e.target.value;PW.loadFont(kit.body);save();};
  $('#bkAuto').checked=!!kit.auto;$('#bkAuto').onchange=e=>{kit.auto=e.target.checked;save();};
  function prev(){$('#bkPrev').innerHTML=kit.logo?'<img alt="Your logo" src="'+kit.logo+'">':'No logo';}prev();
  $('#bkLogo').onclick=()=>E.pickFile((src,w,h)=>{shrink(src,w,h,u=>{kit.logo=u;save();prev();});},false,600);
  $('#bkLogoX').onclick=()=>{kit.logo='';save();prev();};
  $('#bkApply').onclick=()=>{save();[kit.head,kit.body].forEach(f=>PW.loadFont(f));PW.brand.apply();$('#bkMsg').textContent='Brand applied. Use Undo to go back.';};
}
function shrink(src,w,h,cb){const im=new Image();im.onload=()=>{let m=600,u=src;for(let i=0;i<4;i++){const k=Math.min(1,m/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);u=c.toDataURL('image/png');if(u.length<350000)break;m=Math.round(m*.65);}cb(u);};im.src=src;}
/* apply automatically when a template opens, only if the user asked for it */
PW.onTemplateLoaded&&PW.onTemplateLoaded(()=>{if(kit.auto&&saved){setTimeout(()=>{PW.loadFont(kit.head);PW.loadFont(kit.body);PW.brand.apply();},0);}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();

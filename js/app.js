(function(){
const PW=window.PW=window.PW||{};
PW.CONFIG={name:'Chitrakaram: Photo editor',url:'https://chitrakaram.vercel.app',email:'chitrakaram21@gmail.com',formEndpoint:''};
PW.$=(s,r=document)=>r.querySelector(s);
PW.$$=(s,r=document)=>[...r.querySelectorAll(s)];
PW.uid=()=>Math.random().toString(36).slice(2,9);
const ls={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
PW.ls=ls;

/* theme */
PW.THEMES=[['light','Classic Light','#F26A00'],['gold','Saffron Gold','#FFB300'],['neon','Neon','#FF2D95']];
const TC={light:'#F26A00',gold:'#0b0906',neon:'#07070d'};
let saved=ls.get('pw_theme',null);if(saved==='dark'||saved==='midnight')saved='gold';if(saved==='aurora')saved='neon';
if(!PW.THEMES.some(t=>t[0]===saved))saved=matchMedia('(prefers-color-scheme: dark)').matches?'gold':'light';
document.documentElement.dataset.theme=saved;
PW.setTheme=function(t){if(!PW.THEMES.some(x=>x[0]===t))return;const ch=document.documentElement.dataset.theme!==t;document.documentElement.dataset.theme=t;ls.set('pw_theme',t);if(ch&&PW.cloudSave)PW.cloudSave();PW.$$('.tsw').forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});const m=document.querySelector('meta[name=theme-color]');if(m)m.content=TC[t];};
PW.toggleTheme=function(){const k=PW.THEMES.map(t=>t[0]),n=k[(k.indexOf(document.documentElement.dataset.theme)+1)%k.length];PW.setTheme(n);};

/* personal preferences (saved on this device and, for members, in their account) */
PW.PREF_DEFAULT={accent:'',text:'md',motion:false,compact:false,size:'1080x1350',quality:'2',rulers:true,grid:false,keys:{}};
PW.ACCENTS=[['','Theme default'],['#F26A00','Saffron'],['#FFB300','Gold'],['#FF2D95','Pink'],['#7A5CFF','Violet'],['#2D8CFF','Blue'],['#14B8A6','Teal'],['#22C55E','Green'],['#EF4444','Red']];
PW.prefs=function(){let o={};try{o=JSON.parse(ls.get('pw_prefs','{}'))||{};}catch(e){}if(o.motion===undefined&&matchMedia('(prefers-reduced-motion: reduce)').matches)o.motion=true;return Object.assign({},PW.PREF_DEFAULT,o,{keys:Object.assign({},o.keys)});};
function hsl(h){h=h.replace('#','');const n=parseInt(h,16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let H=0,S=0;if(mx!==mn){const d=mx-mn;S=l>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60;}return[H,S,l,r,g,b];}
PW.applyPrefs=function(p){
  p=p||PW.prefs();const R=document.documentElement,st=R.style;
  ['--brand','--brand2','--grad','--glow','--edge','--onbrand'].forEach(k=>st.removeProperty(k));
  if(p.accent&&/^#[0-9a-f]{6}$/i.test(p.accent)){const[H,S,L,r,g,b]=hsl(p.accent),c2='hsl('+((H+28)%360).toFixed(0)+' '+(S*100).toFixed(0)+'% '+Math.min(66,L*100+10).toFixed(0)+'%)',lum=.2126*r+.7152*g+.0722*b;
    st.setProperty('--brand',p.accent);st.setProperty('--brand2',c2);st.setProperty('--grad','linear-gradient(135deg,'+c2+','+p.accent+')');
    st.setProperty('--glow','rgba('+(r*255|0)+','+(g*255|0)+','+(b*255|0)+',.38)');st.setProperty('--edge','rgba('+(r*255|0)+','+(g*255|0)+','+(b*255|0)+',.5)');st.setProperty('--onbrand',lum>.5?'#2B1200':'#ffffff');}
  st.fontSize={sm:'90%',md:'',lg:'112%',xl:'125%'}[p.text]||'';
  if(p.motion)R.dataset.motion='reduce';else delete R.dataset.motion;
  if(p.compact)R.dataset.compact='1';else delete R.dataset.compact;
};
let cloudT=null,cloudBusy=false;
PW.cloudSave=function(){const u=PW.auth&&PW.auth.current();if(!u||!(PW.backend&&PW.backend.on)||cloudBusy)return;clearTimeout(cloudT);cloudT=setTimeout(async()=>{try{await PW.backend.client.from('profiles').update({settings:Object.assign({},PW.prefs(),{theme:document.documentElement.dataset.theme})}).eq('id',u.id);}catch(e){}},900);};
PW.setPref=function(k,v){const p=PW.prefs();if(typeof k==='object')Object.assign(p,k);else p[k]=v;ls.set('pw_prefs',JSON.stringify(p));PW.applyPrefs(p);PW.cloudSave();return p;};
PW.syncPrefs=async function(){const u=PW.auth&&PW.auth.current();if(!u||!(PW.backend&&PW.backend.on)||sessionStorage.getItem('pw_synced')===u.id)return;
  try{const r=await PW.backend.client.from('profiles').select('settings').eq('id',u.id).maybeSingle();sessionStorage.setItem('pw_synced',u.id);const c=r.data&&r.data.settings;if(c&&Object.keys(c).length){cloudBusy=true;const th=c.theme;delete c.theme;const lp=PW.prefs();['favs','recent'].forEach(function(k){const a=[].concat(Array.isArray(lp[k])?lp[k]:[],Array.isArray(c[k])?c[k]:[]);c[k]=a.filter(function(x,i){return typeof x==='string'&&a.indexOf(x)===i;}).slice(0,k==='favs'?300:30);});ls.set('pw_prefs',JSON.stringify(c));PW.applyPrefs();if(th&&th!==document.documentElement.dataset.theme)PW.setTheme(th);cloudBusy=false;PW.onPrefs&&PW.onPrefs();}else PW.cloudSave();}catch(e){cloudBusy=false;}};
PW.applyPrefs();

/* logo: peacock feather (mor pankh) */
let _lg=0;
PW.logoSVG=function(size){size=size||34;const i='pf'+(++_lg);
  const F='M50 97 C26 78 10 52 22 26 C30 9 44 5 50 5 C56 5 70 9 78 26 C90 52 74 78 50 97 Z';
  let bb='';for(let k=0;k<9;k++){const y=90-k*5.6,L=10+k*2.1;bb+=`<path d="M50 ${y} L${50-L} ${y-9}M50 ${y} L${50+L} ${y-9}"/>`;}
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${i}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14B8A6"/><stop offset=".55" stop-color="#0B6E8F"/><stop offset="1" stop-color="#1B2F7A"/></linearGradient><clipPath id="${i}c"><path d="${F}"/></clipPath></defs><g transform="rotate(12 50 50) translate(4 2) scale(.94)"><path d="${F}" fill="url(#${i}a)"/><g clip-path="url(#${i}c)" stroke="#9FF3E6" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round" fill="none">${bb}</g><path d="M50 98 L50 54" stroke="#F5B800" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="50" cy="36" rx="18" ry="22" fill="#F5B800"/><ellipse cx="50" cy="36" rx="13.5" ry="17.5" fill="#1D4ED8"/><ellipse cx="50" cy="36" rx="8.5" ry="11.5" fill="#14B8A6"/><ellipse cx="50" cy="37" rx="4" ry="6" fill="#0F1B4D"/><circle cx="47.5" cy="32.5" r="1.7" fill="#fff" opacity=".85"/></g></svg>`;};
const BRAND='<span class="bn">Chitrakaram</span><span class="bd" lang="hi">चित्रकार्म</span>';

const COLLAB='<span class="xmark" aria-hidden="true">×</span><img class="schoolmark" src="img/mblm-school-logo.webp" width="64" height="40" alt="MBLM School"><span class="byline">A MBLM School<br>product</span>';

/* toast */
PW.toast=function(msg,ms){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),ms||2600);};

/* auth (browser-local; swap for a real backend later) */
async function hash(pw,salt){
  const s=salt+':'+pw;
  if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
  let h=5381;for(const c of s)h=((h<<5)+h)^c.charCodeAt(0);return 'x'+(h>>>0).toString(16);
}
PW.auth={
  users(){try{return JSON.parse(ls.get('pw_users','{}'))}catch(e){return {}}},
  current(){const e=ls.get('pw_session',null);if(!e)return null;const u=this.users()[e];return u?{email:e,name:u.name}:null},
  async signup(name,email,pw){
    email=email.trim().toLowerCase();name=name.trim();
    if(name.length<2)throw new Error('Please enter your name.');
    if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Enter a valid email address.');
    if(pw.length<6)throw new Error('Password must be at least 6 characters.');
    const us=this.users();if(us[email])throw new Error('An account with this email already exists. Log in instead.');
    const salt=PW.uid()+PW.uid();us[email]={name,salt,hash:await hash(pw,salt),created:Date.now()};
    ls.set('pw_users',JSON.stringify(us));ls.set('pw_session',email);return {email,name};
  },
  async login(email,pw){
    email=email.trim().toLowerCase();const u=this.users()[email];
    if(!u||u.hash!==await hash(pw,u.salt))throw new Error('Email or password is incorrect.');
    ls.set('pw_session',email);return {email,name:u.name};
  },
  logout(){ls.del('pw_session');}
};

/* designs database (IndexedDB) */
PW.db=(function(){
  let p;
  function open(){if(p)return p;p=new Promise((res,rej)=>{const r=indexedDB.open('posterwala',1);r.onupgradeneeded=()=>{const s=r.result.createObjectStore('designs',{keyPath:'id'});s.createIndex('owner','owner');};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});return p;}
  function tx(mode,fn){return open().then(db=>new Promise((res,rej)=>{const t=db.transaction('designs',mode);const rq=fn(t.objectStore('designs'));t.oncomplete=()=>res(rq&&rq.result);t.onerror=()=>rej(t.error);}));}
  return{put:o=>tx('readwrite',s=>s.put(o)),get:id=>tx('readonly',s=>s.get(id)),del:id=>tx('readwrite',s=>s.delete(id)),byOwner:o=>tx('readonly',s=>s.index('owner').getAll(o))};
})();

/* layout */
const NAV=[['index.html','Home'],['photo.html','Photo editor'],['collage.html','Collage'],['batch.html','Batch'],['templates.html','Posters'],['about.html','About'],['contact.html','Contact']];
PW.mount=function(){
  const page=document.body.dataset.page||'';
  const hd=PW.$('#site-header');
  if(hd){
    const u=PW.auth.current();
    hd.outerHTML=`<header class="hdr"><div class="wrap"><div class="brandrow"><a class="logo" href="index.html" aria-label="Chitrakaram home">${PW.logoSVG(40)}${BRAND}</a>${COLLAB}</div>
    <button class="iconbtn burger" id="burger" aria-label="Menu" aria-expanded="false">☰</button>
    <nav class="nav" id="nav" aria-label="Main">${NAV.map((n,i)=>`<a href="${n[0]}" data-cms="nav.${i+1}" class="${n[0].startsWith(page)&&page?'on':''}">${n[1]}</a>`).join('')}
    ${u?`<div class="pm" id="pm"><button type="button" class="pmb" id="pmBtn" aria-haspopup="true" aria-expanded="false"><span class="av" aria-hidden="true">${(u.name||'?').trim().charAt(0).toUpperCase()}</span><span class="pn">${(u.name||'').split(' ')[0].replace(/[<>&"]/g,'')}</span><span aria-hidden="true">▾</span></button><div class="pmenu" id="pmenu" role="menu"><div class="pmh"><strong>${(u.name||'').replace(/[<>&"]/g,'')}</strong><small>${(u.email||'').replace(/[<>&"]/g,'')}</small></div><a role="menuitem" href="settings.html" class="${page==='settings'?'on':''}">⚙ Settings</a><a role="menuitem" href="dashboard.html" class="${page==='dashboard'?'on':''}">🖼 My designs</a>${u.admin?'<a role="menuitem" href="admin.html">🛡 Admin</a>':''}<hr><a role="menuitem" href="#" id="logoutBtn">⎋ Log out</a></div></div>`:`<a href="login.html" class="${page==='login'?'on':''}">Log in</a>`}
    <div class="themes" role="group" aria-label="Colour theme">${PW.THEMES.map(t=>`<button type="button" class="tsw${t[0]===document.documentElement.dataset.theme?' on':''}" data-t="${t[0]}" data-tip="${t[1]}" aria-label="${t[1]} theme" aria-pressed="${t[0]===document.documentElement.dataset.theme}"></button>`).join('')}</div></nav></div></header>`;
    PW.$$('.tsw').forEach(b=>b.onclick=()=>PW.setTheme(b.dataset.t));PW.setTheme(document.documentElement.dataset.theme);
    PW.$('#burger').onclick=e=>{const n=PW.$('#nav');const o=n.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);};
    const pb=PW.$('#pmBtn');if(pb){pb.onclick=e=>{e.stopPropagation();const o=PW.$('#pm').classList.toggle('open');pb.setAttribute('aria-expanded',o);};document.addEventListener('click',e=>{if(!e.target.closest('#pm'))PW.$('#pm').classList.remove('open');});PW.syncPrefs();}
    const lo=PW.$('#logoutBtn');if(lo)lo.onclick=e=>{e.preventDefault();Promise.resolve(PW.auth.logout()).then(()=>{location.href='index.html';});};
  }
  const ft=PW.$('#site-footer');
  if(ft)ft.outerHTML=`<footer class="ftr"><div class="wrap"><div class="cols"><div><div class="brandrow"><a class="logo" href="index.html" aria-label="Chitrakaram home">${PW.logoSVG(32)}${BRAND}</a>${COLLAB}</div><p style="color:var(--muted);max-width:30em" data-cms="ft.tag">Free photo editor plus poster designer. Made in India 🇮🇳 for everyone.</p></div>
  <div><h4 data-cms="ft.h1">Explore</h4><a href="templates.html" data-cms="ft.a1">All templates</a><a href="editor.html" data-cms="ft.a2">Create a poster</a><a href="about.html" data-cms="ft.a3">About</a></div>
  <div><h4 data-cms="ft.h2">Popular</h4><a href="templates.html?cat=Festivals" data-cms="ft.b1">Festival posters</a><a href="templates.html?cat=Celebrations" data-cms="ft.b2">Birthday &amp; wedding</a><a href="templates.html?cat=Business" data-cms="ft.b3">Business posters</a></div>
  <div><h4 data-cms="ft.h3">Help</h4><a href="contact.html" data-cms="ft.c1">Contact &amp; feedback</a><a href="privacy.html" data-cms="ft.c2">Privacy</a><a href="terms.html" data-cms="ft.c3">Terms</a></div></div>
  <small>© ${new Date().getFullYear()} Chitrakaram. All rights reserved.</small></div></footer>`;
};
document.addEventListener('DOMContentLoaded',()=>{PW.mount();if(/[?&]deleted=1/.test(location.search)){PW.toast('Your account and data were deleted. Goodbye, and thank you!',5000);history.replaceState(null,'',location.pathname);}});
/* ads: visitors only ever see a real ad. The empty box is shown to the owner only. */
PW.initAds=function(){
  const slots=[...document.querySelectorAll('[data-ad]')];if(!slots.length)return;
  const A=PW.ADS||{},page=document.body.dataset.page||'',id=(A.slots&&A.slots[page])||A.slot||'';
  const real=!!(A.client&&id),u=PW.auth&&PW.auth.current(),owner=!!(u&&u.admin);
  if(real){
    if(!document.querySelector('script[data-adsense]')){const s=document.createElement('script');s.async=true;s.dataset.adsense='1';s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(A.client);document.head.appendChild(s);}
    slots.forEach(el=>{el.classList.add('show','live');el.innerHTML='';const ins=document.createElement('ins');ins.className='adsbygoogle';ins.style.display='block';ins.dataset.adClient=A.client;ins.dataset.adSlot=id;ins.dataset.adFormat='auto';ins.dataset.fullWidthResponsive='true';el.appendChild(ins);try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}});
  }else if(owner){
    slots.forEach(el=>{el.classList.add('show');el.textContent='Ad space. Only you can see this box. Visitors see nothing here until you add your AdSense details in js/config.js.';});
  }else{slots.forEach(el=>el.remove());}
};
document.addEventListener('DOMContentLoaded',()=>PW.initAds());
})();

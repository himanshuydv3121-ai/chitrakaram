(function(){
const PW=window.PW=window.PW||{};
PW.CONFIG={name:'Chitrakarm',url:'https://chitrakarm.vercel.app',email:'hello@chitrakarm.in',formEndpoint:''};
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
PW.setTheme=function(t){if(!PW.THEMES.some(x=>x[0]===t))return;document.documentElement.dataset.theme=t;ls.set('pw_theme',t);PW.$$('.tsw').forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});const m=document.querySelector('meta[name=theme-color]');if(m)m.content=TC[t];};
PW.toggleTheme=function(){const k=PW.THEMES.map(t=>t[0]),n=k[(k.indexOf(document.documentElement.dataset.theme)+1)%k.length];PW.setTheme(n);};

/* logo: peacock feather (mor pankh) */
let _lg=0;
PW.logoSVG=function(size){size=size||34;const i='pf'+(++_lg);
  const F='M50 97 C26 78 10 52 22 26 C30 9 44 5 50 5 C56 5 70 9 78 26 C90 52 74 78 50 97 Z';
  let bb='';for(let k=0;k<9;k++){const y=90-k*5.6,L=10+k*2.1;bb+=`<path d="M50 ${y} L${50-L} ${y-9}M50 ${y} L${50+L} ${y-9}"/>`;}
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${i}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14B8A6"/><stop offset=".55" stop-color="#0B6E8F"/><stop offset="1" stop-color="#1B2F7A"/></linearGradient><clipPath id="${i}c"><path d="${F}"/></clipPath></defs><g transform="rotate(12 50 50) translate(4 2) scale(.94)"><path d="${F}" fill="url(#${i}a)"/><g clip-path="url(#${i}c)" stroke="#9FF3E6" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round" fill="none">${bb}</g><path d="M50 98 L50 54" stroke="#F5B800" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="50" cy="36" rx="18" ry="22" fill="#F5B800"/><ellipse cx="50" cy="36" rx="13.5" ry="17.5" fill="#1D4ED8"/><ellipse cx="50" cy="36" rx="8.5" ry="11.5" fill="#14B8A6"/><ellipse cx="50" cy="37" rx="4" ry="6" fill="#0F1B4D"/><circle cx="47.5" cy="32.5" r="1.7" fill="#fff" opacity=".85"/></g></svg>`;};
const BRAND='<span class="bn">Chitrakarm</span><span class="bd" lang="hi">चित्रकर्म</span>';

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
const NAV=[['index.html','Home'],['templates.html','Templates'],['editor.html','Create poster'],['about.html','About'],['contact.html','Contact']];
PW.mount=function(){
  const page=document.body.dataset.page||'';
  const hd=PW.$('#site-header');
  if(hd){
    const u=PW.auth.current();
    hd.outerHTML=`<header class="hdr"><div class="wrap"><div class="brandrow"><a class="logo" href="index.html" aria-label="Chitrakarm home">${PW.logoSVG(40)}${BRAND}</a>${COLLAB}</div>
    <button class="iconbtn burger" id="burger" aria-label="Menu" aria-expanded="false">☰</button>
    <nav class="nav" id="nav" aria-label="Main">${NAV.map((n,i)=>`<a href="${n[0]}" data-cms="nav.${i+1}" class="${n[0].startsWith(page)&&page?'on':''}">${n[1]}</a>`).join('')}
    ${u?`${u.admin?'<a href="admin.html">Admin</a>':''}<a href="dashboard.html" class="${page==='dashboard'?'on':''}">My designs</a><a href="#" id="logoutBtn">Log out</a>`:`<a href="login.html" class="${page==='login'?'on':''}">Log in</a>`}
    <div class="themes" role="group" aria-label="Colour theme">${PW.THEMES.map(t=>`<button type="button" class="tsw${t[0]===document.documentElement.dataset.theme?' on':''}" data-t="${t[0]}" data-tip="${t[1]}" aria-label="${t[1]} theme" aria-pressed="${t[0]===document.documentElement.dataset.theme}"></button>`).join('')}</div></nav></div></header>`;
    PW.$$('.tsw').forEach(b=>b.onclick=()=>PW.setTheme(b.dataset.t));PW.setTheme(document.documentElement.dataset.theme);
    PW.$('#burger').onclick=e=>{const n=PW.$('#nav');const o=n.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);};
    const lo=PW.$('#logoutBtn');if(lo)lo.onclick=e=>{e.preventDefault();Promise.resolve(PW.auth.logout()).then(()=>{location.href='index.html';});};
  }
  const ft=PW.$('#site-footer');
  if(ft)ft.outerHTML=`<footer class="ftr"><div class="wrap"><div class="cols"><div><div class="brandrow"><a class="logo" href="index.html" aria-label="Chitrakarm home">${PW.logoSVG(32)}${BRAND}</a>${COLLAB}</div><p style="color:var(--muted);max-width:30em" data-cms="ft.tag">Free poster maker for every festival, celebration and business. Made in India 🇮🇳 for everyone.</p></div>
  <div><h4 data-cms="ft.h1">Explore</h4><a href="templates.html" data-cms="ft.a1">All templates</a><a href="editor.html" data-cms="ft.a2">Create a poster</a><a href="about.html" data-cms="ft.a3">About</a></div>
  <div><h4 data-cms="ft.h2">Popular</h4><a href="templates.html?cat=Festivals" data-cms="ft.b1">Festival posters</a><a href="templates.html?cat=Celebrations" data-cms="ft.b2">Birthday &amp; wedding</a><a href="templates.html?cat=Business" data-cms="ft.b3">Business posters</a></div>
  <div><h4 data-cms="ft.h3">Help</h4><a href="contact.html" data-cms="ft.c1">Contact &amp; feedback</a><a href="privacy.html" data-cms="ft.c2">Privacy</a><a href="terms.html" data-cms="ft.c3">Terms</a></div></div>
  <small>© ${new Date().getFullYear()} Chitrakarm. All rights reserved.</small></div></footer>`;
};
document.addEventListener('DOMContentLoaded',()=>PW.mount());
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

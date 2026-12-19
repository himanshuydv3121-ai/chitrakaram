/* Admin dashboard pages and startup. Helpers are in admin-core.js (window.ADM). */
(function(){
const A=window.ADM,h=A.h,$=A.$,S=A.S;
if(!A)return;

const PAGES=[
 ['overview','Overview','dash'],['analytics','Analytics','chart'],['users','Users','users'],['designs','Designs','image'],
 ['templates','Templates','layers'],['messages','Messages & feedback','msg'],['content','Website content','globe'],
 ['reports','Reports','file'],['security','Security','shield'],['settings','Settings','sliders']
];
const TOPICS={general:'General',bug:'Bug report',idea:'Feature idea',feedback:'Feedback',business:'Business'};
let cur='overview';
const st={users:{q:'',f:'all',sort:'created_at',dir:-1,page:1,sel:new Set()},designs:{q:'',owner:'',page:0,items:[],more:true,busy:false},
  templates:{q:'',tab:'custom',page:1},messages:{q:'',status:'',topic:'',rating:'',page:1},content:{q:''},ana:{gran:'auto'}};
let per=A.set.rows||10;

/* ---------- gate ---------- */
function gate(title,msg,actions){
  $('#app').hidden=true;$('#gate').hidden=false;$('#gateT').textContent=title;$('#gateM').textContent=msg||'';
  const a=$('#gateA');a.innerHTML='';(actions||[]).forEach(x=>a.append(x));
}
function btn(label,fn,cls){return h('button',{class:'btn '+(cls||''),type:'button',onclick:fn},label);}

/* ---------- boot ---------- */
async function boot(){
  if(!A.sb)return gate('Backend not connected','The admin dashboard needs the Supabase connection in js/config.js.');
  let sess;try{sess=(await A.sb.auth.getSession()).data.session;}catch(e){}
  if(!sess)return gate('Please log in','Log in with an administrator account to open the dashboard.',[h('a',{class:'btn pri',href:'login.html?next=admin.html'},'Log in')]);
  const me=await A.sb.from('profiles').select('id,name,email,is_admin').eq('id',sess.user.id).maybeSingle();
  if(me.error)return gate('Could not check your access',me.error.message,[btn('Try again',()=>location.reload(),'pri')]);
  if(!me.data||!me.data.is_admin)return gate('Administrators only','This account does not have admin access.',[h('a',{class:'btn',href:'index.html'},'Back to the site'),btn('Log out',async()=>{await PW.auth.logout();location.href='login.html?next=admin.html';})]);
  A.me={id:sess.user.id,email:sess.user.email,name:me.data.name||sess.user.email.split('@')[0],session:sess};
  $('#gate').hidden=true;$('#app').hidden=false;
  chrome();nav();
  window.addEventListener('hashchange',route);
  document.addEventListener('click',e=>{if(!e.target.closest('.rel,.search'))closePops();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closePops();});
  $('#page').replaceChildren(A.skeleton(6));
  await refresh(true);
}
async function refresh(first){
  const errs=await A.load();
  if(errs.length&&first)A.toast('Some data could not be loaded: '+errs[0],'bad',6000);
  badges();route();
}

/* ---------- chrome: sidebar, top bar ---------- */
function chrome(){
  $('#meAv').textContent=$('#profBtn').textContent=(A.me.name||'A').trim().charAt(0).toUpperCase();
  $('#meName').textContent=A.me.name;
  $('#menuBtn').append(A.icon('menu'));$('#colBtn').append(A.icon('left'));
  $('#helpLink').append(A.icon('help'),h('span',null,'Help'));
  $('#logoutBtn').append(A.icon('logout'),h('span',null,'Log out'));
  $('#logoutBtn').onclick=async()=>{await PW.auth.logout();location.href='login.html';};
  $('#quickBtn').append(A.icon('plus'),h('span',{class:'hide-m'},'Quick action'));
  $('#bellBtn').append(A.icon('bell'));
  $('#srchBtn').append(A.icon('search'));
  $('#today').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  themeIcon();
  $('#themeBtn').onclick=()=>{A.set.theme=A.set.theme==='light'?'dark':'light';A.saveSet();themeIcon();};
  $('#menuBtn').onclick=()=>$('#app').classList.toggle('open');
  $('#colBtn').onclick=()=>{const c=$('#app').classList.toggle('col');try{localStorage.setItem('ck_admin_col',c?'1':'');}catch(e){}};
  try{if(localStorage.getItem('ck_admin_col'))$('#app').classList.add('col');}catch(e){}
  const matchS=window.matchMedia('(max-width:560px)');
  const sb=$('#srchBtn');if(matchS.matches)sb.style.display='';
  sb.onclick=()=>{$('#searchBox').classList.toggle('show');$('#gs').focus();};
  /* pop menus */
  pop('#quickBtn','#quickPop',()=>[
    item('refresh','Refresh all data',()=>{closePops();A.toast('Refreshing…');refresh();}),
    item('down','Download users (CSV)',()=>{closePops();exportUsers(S.merged||[]);}),
    item('globe','Edit text on the live site',()=>{closePops();window.open('index.html','_blank');}),
    item('plus','Add website text…',()=>{closePops();go('content');setTimeout(()=>editContent(),50);}),
    item('eye','Open the public site',()=>{closePops();window.open('index.html','_blank');})]);
  pop('#bellBtn','#bellPop',()=>{
    const nm=(S.messages||[]).filter(m=>m.status==='new').slice(0,5),su=(S.merged||[]).filter(u=>Date.now()-new Date(u.created_at)<2*864e5).slice(0,5),out=[];
    out.push(h('h5',null,'New messages'));
    if(!nm.length)out.push(h('div',{style:{padding:'8px 10px',color:'var(--mut)'}},'No unread messages.'));
    nm.forEach(m=>out.push(h('button',{type:'button',onclick:()=>{closePops();st.messages.status='new';go('messages');}},h('div',null,h('b',null,m.name),h('small',null,(m.message||'').slice(0,70))))));
    out.push(h('h5',null,'New sign-ups (48 h)'));
    if(!su.length)out.push(h('div',{style:{padding:'8px 10px',color:'var(--mut)'}},'No new sign-ups.'));
    su.forEach(u=>out.push(h('button',{type:'button',onclick:()=>{closePops();st.users.q=u.email;st.users.page=1;go('users');}},h('div',null,h('b',null,u.name||u.email),h('small',null,A.ago(u.created_at))))));
    return out;});
  pop('#profBtn','#profPop',()=>[
    h('div',{style:{padding:'8px 10px'}},h('b',null,A.me.name),h('small',{style:{display:'block',color:'var(--mut)'}},A.me.email)),
    item('shield','Security',()=>{closePops();go('security');}),item('sliders','Settings',()=>{closePops();go('settings');}),
    item('globe','Back to the site',()=>{location.href='index.html';}),
    h('button',{type:'button',class:'dng',onclick:async()=>{await PW.auth.logout();location.href='login.html';}},A.icon('logout'),'Log out')]);
  /* global search */
  let t;const gs=$('#gs');
  gs.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(globalSearch,160);});
  gs.addEventListener('focus',globalSearch);
  gs.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=$('#gsPop button');if(f)f.click();}});
}
function themeIcon(){const b=$('#themeBtn');b.replaceChildren(A.icon(A.set.theme==='light'?'moon':'sun'));}
function item(ic,label,fn){return h('button',{type:'button',onclick:fn},A.icon(ic),label);}
function closePops(){['#quickPop','#bellPop','#profPop','#gsPop'].forEach(s=>{const e=$(s);if(e)e.hidden=true;});['#quickBtn','#bellBtn','#profBtn'].forEach(s=>$(s).setAttribute('aria-expanded','false'));}
function pop(btnSel,popSel,build){
  $(btnSel).addEventListener('click',e=>{e.stopPropagation();const p=$(popSel),was=!p.hidden;closePops();if(was)return;p.replaceChildren(...build().filter(Boolean));p.hidden=false;$(btnSel).setAttribute('aria-expanded','true');});
}
function globalSearch(){
  const q=$('#gs').value.trim().toLowerCase(),p=$('#gsPop');
  if(q.length<2){p.hidden=true;return;}
  const has=(...f)=>f.some(x=>String(x||'').toLowerCase().includes(q));
  const users=(S.merged||[]).filter(u=>has(u.name,u.email,u.id)).slice(0,5);
  const des=(S.designs||[]).filter(d=>has(d.name)).slice(0,5);
  const tpl=(S.templates||[]).filter(t=>has(t.name,t.category)).slice(0,5);
  const msg=(S.messages||[]).filter(m=>has(m.name,m.email,m.message)).slice(0,5);
  const out=[];const grp=(t,arr)=>{if(arr.length)out.push(h('h5',null,t),...arr);};
  const clear=()=>{$('#gs').value='';p.hidden=true;};
  grp('Users',users.map(u=>h('button',{type:'button',onclick:()=>{clear();st.users.q=u.email;st.users.page=1;go('users');}},h('div',null,h('b',null,u.name||u.email),h('small',null,u.email)))));
  grp('Designs',des.map(d=>h('button',{type:'button',onclick:()=>{clear();st.designs.q=d.name;st.designs.owner='';resetDesigns();go('designs');}},h('div',null,h('b',null,d.name),h('small',null,S.emailOf[d.owner]||'')))));
  grp('Templates',tpl.map(t=>h('button',{type:'button',onclick:()=>{clear();st.templates.q=t.name;st.templates.page=1;go('templates');}},h('div',null,h('b',null,t.name),h('small',null,t.category)))));
  grp('Messages',msg.map(m=>h('button',{type:'button',onclick:()=>{clear();st.messages.q=m.email;st.messages.page=1;go('messages');}},h('div',null,h('b',null,m.name),h('small',null,(m.message||'').slice(0,60))))));
  if(!out.length)out.push(h('div',{style:{padding:'12px',color:'var(--mut)'}},'No matches.'));
  p.replaceChildren(...out);p.hidden=false;
}
function nav(){
  const n=$('#nav');n.replaceChildren();
  PAGES.forEach(([id,label,ic])=>{const b=h('button',{type:'button','data-p':id,onclick:()=>{go(id);$('#app').classList.remove('open');}},A.icon(ic),h('span',null,label));
    if(id==='messages')b.append(h('span',{class:'badge',id:'bMsg',hidden:true}));n.append(b);});
}
function badges(){const n=(S.messages||[]).filter(m=>m.status==='new').length,b=$('#bMsg');if(b){b.textContent=n;b.hidden=!n;}
  let d=$('#bellBtn .dot');if(n){if(!d){d=h('span',{class:'dot'});$('#bellBtn').append(d);}d.textContent=n;}else if(d)d.remove();}
function go(id){if(location.hash==='#/'+id)route();else location.hash='#/'+id;}
function route(){
  const id=(location.hash.match(/^#\/(\w+)/)||[])[1],p=PAGES.find(x=>x[0]===id)||PAGES[0];cur=p[0];
  $$nav().forEach(b=>{b.classList.toggle('on',b.dataset.p===cur);if(b.dataset.p===cur)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  $('#pageTitle').textContent=p[1];$('#crumb').textContent='Admin  /  '+p[1];document.title=p[1]+' | Chitrakaram Admin';
  const el=$('#page');el.replaceChildren();
  const ap=el.append.bind(el);el.append=(...a)=>ap(...a.filter(x=>x!=null&&x!==false));
  try{R[cur](el);}catch(e){el.append(A.errBox('This page hit a problem: '+e.message,route));console.error(e);}
  window.scrollTo(0,0);
}
const $$nav=()=>A.$$('#nav button');
function rerender(){route();}

/* ---------- shared bits ---------- */
function pageHead(title,sub,extra){return h('div',{class:'row sp'},h('div',null,h('h2',{style:{fontSize:'20px'}},title),sub?h('div',{style:{color:'var(--mut)',marginTop:'2px'}},sub):null),extra||null);}
function warnData(){return (S.errs&&S.errs.length)?A.errBox('Some data could not be loaded ('+S.errs.slice(0,2).join('; ')+'). Numbers may be incomplete.',()=>refresh()):null;}
function kpi(label,val,ic,cur,prev,spark,note){
  return h('div',{class:'card kpi'},h('div',{class:'top2'},h('span',null,label),h('span',{class:'ico'},A.icon(ic))),h('div',{class:'val'},val),
    h('div',{class:'dl'},cur!=null?[A.delta(cur,prev),h('span',null,'vs previous period')]:h('span',null,note||'')),spark?A.spark(spark):null);
}
function exportUsers(list){A.csv('chitrakaram-users.csv',['id','name','email','role','status','joined','last_sign_in','designs'],list.map(u=>[u.id,u.name,u.email,u.is_admin?'admin':'user',statusOf(u).label,u.created_at,u.last||'',designCount(u.id)]));}
const designCount=id=>(S.designs||[]).filter(d=>d.owner===id).length;
function statusOf(u){if(u.banned)return{label:'Suspended',cls:'bad'};if(u.known&&!u.confirmed)return{label:'Unconfirmed',cls:'warn'};return{label:'Active',cls:'ok'};}
function sortBy(arr,key,dir){return arr.slice().sort((a,b)=>{let x=a[key],y=b[key];if(typeof x==='string'||typeof y==='string'){x=String(x||'').toLowerCase();y=String(y||'').toLowerCase();return x<y?-dir:x>y?dir:0;}return((x||0)-(y||0))*dir;});}
function th(label,key,state,after){const on=state.sort===key;return h('th',{class:'s','aria-sort':on?(state.dir>0?'ascending':'descending'):'none',tabindex:0,onclick:()=>{if(on)state.dir*=-1;else{state.sort=key;state.dir=1;}state.page=1;after();},onkeydown:e=>{if(e.key==='Enter')e.target.click();}},label+(on?(state.dir>0?' ▲':' ▼'):''));}
function searchBox(val,ph,fn){let t;return h('input',{type:'search',value:val,placeholder:ph,'aria-label':ph,oninput:e=>{const v=e.target.value;clearTimeout(t);t=setTimeout(()=>fn(v),180);}});}
async function runAction(label,fn,okMsg){
  try{await fn();A.toast(okMsg||label+' done.','ok');return true;}catch(e){A.toast(label+' failed: '+(e.message||e),'bad',6000);return false;}
}

/* ================= PAGES ================= */
const R={};

/* ---- Overview ---- */
R.overview=function(el){
  const r=A.range(),u=S.merged||[],now=Date.now();
  const inR=(d)=>A.inRange(d,r.from,r.to),inP=(d)=>A.inRange(d,r.pf,r.pt);
  const newU=u.filter(x=>inR(x.created_at)).length,newUp=u.filter(x=>inP(x.created_at)).length;
  const dsR=S.designs.filter(d=>inR(d.updated_at)).length,dsP=S.designs.filter(d=>inP(d.updated_at)).length;
  const msR=S.messages.filter(m=>inR(m.created_at)).length,msP=S.messages.filter(m=>inP(m.created_at)).length;
  const active=S.users.length?u.filter(x=>x.last&&now-new Date(x.last)<30*864e5).length:null;
  const gran=r.days>92?'week':'day';
  const sUsers=A.buckets(r,u,x=>x.created_at,gran),sDes=A.buckets(r,S.designs,x=>x.updated_at,gran),sMsg=A.buckets(r,S.messages,x=>x.created_at,gran);
  const rated=S.messages.filter(m=>m.rating),avg=rated.length?(rated.reduce((s,m)=>s+m.rating,0)/rated.length).toFixed(1):'–';
  el.append(h('div',{class:'row sp'},pageHead('Welcome back, '+A.me.name.split(' ')[0],'Live numbers from your database for '+rangeLabel(r)+'.'),A.rangeBar(rerender)),warnData());
  const g=h('div',{class:'grid g4'});
  g.append(kpi('Registered users',A.num(u.length),'users',newU,newUp,sUsers.map(b=>b.y)),
    kpi('New users',A.num(newU),'user',newU,newUp,sUsers.map(b=>b.y)),
    kpi('Active users (30 days)',active==null?'–':A.num(active),'usercheck',null,null,null,active==null?'Sign-in data unavailable':'Signed in during the last 30 days'),
    kpi('Saved designs',A.num(S.designs.length),'image',dsR,dsP,sDes.map(b=>b.y)),
    kpi('Designs edited',A.num(dsR),'layers',dsR,dsP,sDes.map(b=>b.y)),
    kpi('Published templates',A.num(S.templates.filter(t=>t.published).length),'grid',null,null,null,A.num(S.templates.length)+' in total'),
    kpi('Shared links',A.num(S.shares),'share',null,null,null,'Designs shared by link'),
    kpi('Messages',A.num(msR),'msg',msR,msP,sMsg.map(b=>b.y)),
    kpi('Unread messages',A.num(S.messages.filter(m=>m.status==='new').length),'inbox',null,null,null,'Waiting for a reply'),
    kpi('Average rating',avg,'star',null,null,null,rated.length?rated.length+' ratings':'No ratings yet'));
  el.append(g);
  const ch=h('div',{class:'grid g2'});
  ch.append(card('User registrations','New sign-ups per '+(gran==='week'?'week':'day'),sUsers.length&&u.length?A.areaChart(sUsers,{label:'User registrations',color:A.colors[0]}):A.empty('users','No sign-ups yet','Sign-ups will appear here.')),
    card('Design activity','Designs saved or edited per '+(gran==='week'?'week':'day'),S.designs.length?A.barChart(sDes,{label:'Design activity',color:A.colors[2]}):A.empty('image','No saved designs yet','Designs appear when members save work.')),
    card('Messages by topic','Contact form and ratings',donutTopics()),
    card('Ratings','How members rate the site',ratingBars()),
    card('Most liked templates','Top by likes',topLiked()),
    card('Templates by category','Published and unpublished',donutCats()));
  el.append(ch);
};
function rangeLabel(r){return r.k==='custom'?A.date(r.from)+' to '+A.date(r.to):(A.RANGES.find(x=>x[0]===r.k)||[0,'the last 30 days'])[1].toLowerCase().replace(/^(\d+) days$/,'the last $1 days');}
function card(t,sub,body){return h('div',{class:'card'},h('h3',null,t),sub?h('div',{class:'sub'},sub):null,h('div',{style:{marginTop:'12px'}},body));}
function donutTopics(){const c={};S.messages.forEach(m=>{const k=TOPICS[m.topic]||m.topic||'Other';c[k]=(c[k]||0)+1;});const p=Object.keys(c).map(k=>({l:k,v:c[k]})).sort((a,b)=>b.v-a.v).slice(0,6);return p.length?A.donut(p,{center:'messages',label:'Messages by topic'}):A.empty('msg','No messages yet','Messages from the contact page appear here.');}
function ratingBars(){const rows=[5,4,3,2,1].map(n=>({l:'★'.repeat(n),v:S.messages.filter(m=>m.rating===n).length}));return rows.some(r=>r.v)?A.hbars(rows):A.empty('star','No ratings yet','Ratings left on the contact page show here.');}
function topLiked(){
  const rows=Object.keys(S.likes).map(k=>{const id=k.replace(/^c:/,''),t=S.templates.find(x=>x.id===id);return{l:t?t.name:k,v:S.likes[k]};}).sort((a,b)=>b.v-a.v).slice(0,6);
  return rows.length?A.hbars(rows):A.empty('star','No likes yet','Likes on templates will show here.');
}
function donutCats(){const c={};S.templates.forEach(t=>{c[t.category]=(c[t.category]||0)+1;});const p=Object.keys(c).map(k=>({l:k,v:c[k]})).sort((a,b)=>b.v-a.v).slice(0,6);return p.length?A.donut(p,{center:'templates',label:'Templates by category'}):A.empty('layers','No custom templates yet','Templates you publish show here.');}

/* ---- Analytics ---- */
R.analytics=function(el){
  const r=A.range(),u=S.merged||[];
  const gran=st.ana.gran==='auto'?(r.days>92?'week':'day'):st.ana.gran;
  const gseg=h('div',{class:'seg',role:'group','aria-label':'Group by'});[['auto','Auto'],['day','Daily'],['week','Weekly']].forEach(([v,l])=>gseg.append(h('button',{type:'button',class:st.ana.gran===v?'on':'',onclick:()=>{st.ana.gran=v;rerender();}},l)));
  el.append(h('div',{class:'row sp'},pageHead('Analytics','Trends from real activity in your database.'),h('div',{class:'row'},A.rangeBar(rerender),gseg)),warnData());
  const sU=A.buckets(r,u,x=>x.created_at,gran);let run=u.filter(x=>new Date(x.created_at)<r.from).length;const cum=sU.map(b=>({label:b.label,y:(run+=b.y)}));
  const sD=A.buckets(r,S.designs,x=>x.updated_at,gran),sM=A.buckets(r,S.messages,x=>x.created_at,gran),sT=A.buckets(r,S.templates,x=>x.created_at,gran);
  const per={};S.designs.forEach(d=>{per[d.owner]=(per[d.owner]||0)+1;});
  const creators=Object.keys(per).map(k=>({l:S.emailOf[k]||k.slice(0,8),v:per[k]})).sort((a,b)=>b.v-a.v).slice(0,8);
  const lang={};S.templates.forEach(t=>{lang[t.lang]=(lang[t.lang]||0)+1;});
  const grid=h('div',{class:'grid g2'});
  grid.append(card('Total users over time','Running total',u.length?A.areaChart(cum,{label:'Total users',color:A.colors[0]}):A.empty('users','No users yet')),
    card('New sign-ups','Per '+(gran==='week'?'week':'day'),A.barChart(sU,{label:'New sign-ups',color:A.colors[0]})),
    card('Design activity','Saved or edited designs',S.designs.length?A.areaChart(sD,{label:'Design activity',color:A.colors[2]}):A.empty('image','No saved designs yet')),
    card('Messages received','Contact form',S.messages.length?A.barChart(sM,{label:'Messages',color:A.colors[3]}):A.empty('msg','No messages yet')),
    card('Templates published','New templates per '+(gran==='week'?'week':'day'),S.templates.length?A.barChart(sT,{label:'Templates',color:A.colors[4]}):A.empty('layers','No templates yet')),
    card('Top creators','Members with the most saved designs',creators.length?A.hbars(creators):A.empty('users','No saved designs yet')),
    card('Templates by language','',Object.keys(lang).length?A.donut(Object.keys(lang).map(k=>({l:k.toUpperCase(),v:lang[k]})),{center:'templates',label:'Templates by language'}):A.empty('layers','No templates yet')),
    card('Messages by topic','',donutTopics()));
  el.append(grid,h('p',{style:{color:'var(--mut)',fontSize:'12px',margin:0}},'The site does not track page views or tool usage, so those are not shown. Design activity uses each design’s last saved time.'));
};

/* ---- Users ---- */
function filteredUsers(){
  const s=st.users,q=s.q.trim().toLowerCase();
  let list=(S.merged||[]).filter(u=>!q||[u.name,u.email,u.id].some(x=>String(x||'').toLowerCase().includes(q)));
  if(s.f==='admin')list=list.filter(u=>u.is_admin);else if(s.f==='user')list=list.filter(u=>!u.is_admin);
  else if(s.f==='suspended')list=list.filter(u=>u.banned);else if(s.f==='unconfirmed')list=list.filter(u=>u.known&&!u.confirmed);
  else if(s.f==='active')list=list.filter(u=>!u.banned&&(!u.known||u.confirmed));
  const key=s.sort==='designs'?null:s.sort;
  list=key?sortBy(list,key,s.dir):list.slice().sort((a,b)=>(designCount(a.id)-designCount(b.id))*s.dir);
  return list;
}
R.users=function(el){
  const s=st.users;
  const ft=h('select',{'aria-label':'Filter users',onchange:e=>{s.f=e.target.value;s.page=1;s.sel.clear();rerender();}});
  [['all','All users'],['active','Active'],['suspended','Suspended'],['unconfirmed','Unconfirmed email'],['admin','Admins'],['user','Members']].forEach(([v,l])=>ft.append(h('option',{value:v,selected:v===s.f},l)));
  const list=filteredUsers(),total=list.length,pages=Math.max(1,Math.ceil(total/per));if(s.page>pages)s.page=pages;
  const rows=list.slice((s.page-1)*per,s.page*per);
  const bulk=h('div',{class:'row noprint',hidden:!s.sel.size},h('b',null,s.sel.size+' selected'),
    btn('Download selected',()=>exportUsers(list.filter(u=>s.sel.has(u.id))),'sm'),
    btn('Suspend',()=>bulkSuspend(true),'sm'),btn('Activate',()=>bulkSuspend(false),'sm'),btn('Delete…',bulkDelete,'sm dng'),btn('Clear',()=>{s.sel.clear();rerender();},'sm'));
  const q=searchBox(s.q,'Search by name, email or ID',v=>{s.q=v;s.page=1;rerender();setTimeout(()=>{const i=$('#page input[type=search]');if(i){i.focus();i.setSelectionRange(v.length,v.length);}},0);});
  el.append(pageHead('Users','Everyone who has signed up.',h('div',{class:'row'},btn('Download CSV',()=>exportUsers(list),'sm'))),warnData(),
    S.usersNote?h('div',{class:'err',style:{color:'var(--warn)',borderColor:'var(--warn)',background:'transparent'}},S.usersNote):null,
    h('div',{class:'tools'},q,ft),bulk);
  if(!total){el.append(h('div',{class:'card'},A.empty('users',s.q||s.f!=='all'?'No users match':'No users yet',s.q||s.f!=='all'?'Try a different search or filter.':'When people sign up they will appear here.',s.q||s.f!=='all'?btn('Clear filters',()=>{s.q='';s.f='all';rerender();},'sm'):null)));return;}
  const allOn=rows.length&&rows.every(u=>s.sel.has(u.id));
  const cb=h('input',{type:'checkbox','aria-label':'Select all on this page',checked:allOn,onchange:e=>{rows.forEach(u=>e.target.checked?s.sel.add(u.id):s.sel.delete(u.id));rerender();}});
  const tb=h('table',null,h('thead',null,h('tr',null,h('th',null,cb),th('User','name',s,rerender),th('Role','is_admin',s,rerender),h('th',null,'Status'),th('Joined','created_at',s,rerender),th('Last sign-in','last',s,rerender),th('Designs','designs',s,rerender),h('th',null,''))),
    h('tbody',null,rows.map(u=>{
      const stt=statusOf(u),me=u.id===A.me.id;
      const c=h('input',{type:'checkbox','aria-label':'Select '+(u.email||u.name),checked:s.sel.has(u.id),disabled:me,onchange:e=>{e.target.checked?s.sel.add(u.id):s.sel.delete(u.id);rerender();}});
      return h('tr',null,h('td',null,c),h('td',null,h('a',{href:'#',onclick:e=>{e.preventDefault();userDrawer(u);}},h('b',null,u.name||'(no name)')),h('div',{style:{color:'var(--mut)',fontSize:'12px'}},u.email)),
        h('td',null,h('span',{class:'pill '+(u.is_admin?'gold':'')},u.is_admin?'Admin':'Member')),h('td',null,h('span',{class:'pill '+stt.cls},stt.label)),
        h('td',null,A.date(u.created_at)),h('td',null,u.known?A.ago(u.last):'–'),h('td',null,A.num(designCount(u.id))),
        h('td',null,h('div',{class:'rel'},h('button',{class:'ib',type:'button','aria-label':'Actions for '+(u.email||u.name),'aria-haspopup':'true',onclick:e=>userMenu(e,u)},A.icon('more')))));})));
  el.append(h('div',{class:'tw'},tb),A.pager(total,s.page,per,p=>{s.page=p;rerender();},n=>{per=n;A.set.rows=n;A.saveSet();s.page=1;rerender();}));
};
function userMenu(e,u){
  e.stopPropagation();A.$$('.pop.um').forEach(x=>x.remove());
  const me=u.id===A.me.id,p=h('div',{class:'pop um',style:{minWidth:'210px'}},
    item('eye','View profile',()=>{p.remove();userDrawer(u);}),
    h('button',{type:'button',disabled:!u.known,onclick:()=>{p.remove();setAdmin(u,!u.is_admin);}},A.icon('shield'),u.is_admin?'Remove admin rights':'Make admin'),
    me?null:h('button',{type:'button',disabled:!u.known,onclick:()=>{p.remove();setSuspend(u,!u.banned);}},A.icon('usercheck'),u.banned?'Activate account':'Suspend account'),
    me?null:h('button',{type:'button',class:'dng',disabled:!u.known,onclick:()=>{p.remove();deleteUser(u);}},A.icon('trash'),'Delete account…'));
  const rel=e.currentTarget.parentElement;rel.append(p);
  setTimeout(()=>document.addEventListener('click',()=>p.remove(),{once:true}),0);
}
async function setAdmin(u,on){
  if(!await A.confirm({title:on?'Make this person an admin?':'Remove admin rights?',body:(on?'They will be able to see all users, designs and messages and change site content: ':'They will lose access to this dashboard: ')+u.email,label:on?'Make admin':'Remove admin',danger:!on}))return;
  if(await runAction('Role change',()=>A.adminCall({action:'setAdmin',id:u.id,value:on}),on?'Admin rights given.':'Admin rights removed.')){await refresh();}
}
async function setSuspend(u,on){
  if(!await A.confirm({title:on?'Suspend this account?':'Activate this account?',body:on?u.email+' will not be able to log in until you activate the account again. Their designs are kept.':u.email+' will be able to log in again.',label:on?'Suspend':'Activate',danger:on}))return;
  if(await runAction('Update',()=>A.adminCall({action:'suspend',id:u.id,value:on}),on?'Account suspended.':'Account activated.'))await refresh();
}
async function deleteUser(u){
  if(!await A.confirm({title:'Delete this account for good?',body:'This removes the login, saved designs, templates and messages of '+u.email+'. It cannot be undone.',label:'Delete account',danger:true,type:'DELETE'}))return;
  if(await runAction('Delete',()=>A.adminCall({action:'delete',id:u.id}),'Account deleted.')){st.users.sel.delete(u.id);await refresh();}
}
async function bulkSuspend(on){
  const ids=[...st.users.sel].filter(id=>id!==A.me.id);if(!ids.length)return;
  if(!await A.confirm({title:(on?'Suspend ':'Activate ')+ids.length+' account(s)?',body:on?'They will not be able to log in.':'They will be able to log in again.',label:on?'Suspend':'Activate',danger:on}))return;
  let ok=0;for(const id of ids){try{await A.adminCall({action:'suspend',id,value:on});ok++;}catch(e){}}
  A.toast(ok+' of '+ids.length+' updated.',ok===ids.length?'ok':'bad');st.users.sel.clear();await refresh();
}
async function bulkDelete(){
  const ids=[...st.users.sel].filter(id=>id!==A.me.id),adm=ids.filter(id=>(S.merged.find(u=>u.id===id)||{}).is_admin);
  if(!ids.length)return;
  if(!await A.confirm({title:'Delete '+(ids.length-adm.length)+' account(s)?',body:(adm.length?adm.length+' admin(s) will be skipped. ':'')+'Their designs, templates and messages are deleted too. This cannot be undone.',label:'Delete accounts',danger:true,type:'DELETE'}))return;
  let ok=0;for(const id of ids){if(adm.includes(id))continue;try{await A.adminCall({action:'delete',id});ok++;}catch(e){}}
  A.toast(ok+' account(s) deleted.',ok?'ok':'bad');st.users.sel.clear();await refresh();
}
function userDrawer(u){
  const shade=h('div',{class:'shade'}),close=()=>{shade.remove();dr.remove();};
  shade.onclick=close;
  const mine=S.designs.filter(d=>d.owner===u.id).sort((a,b)=>new Date(b.updated_at)-new Date(a.updated_at)),tpl=S.templates.filter(t=>t.created_by===u.id),msg=S.messages.filter(m=>m.user_id===u.id||m.email===u.email);
  const stt=statusOf(u);
  const dr=h('aside',{class:'drawer',role:'dialog','aria-label':'User profile'},
    h('div',{class:'row sp'},h('div',{class:'row'},h('div',{class:'av',style:{width:'46px',height:'46px'}},(u.name||u.email||'?').charAt(0).toUpperCase()),h('div',null,h('h2',{style:{fontSize:'18px'}},u.name||'(no name)'),h('div',{style:{color:'var(--mut)'}},u.email))),h('button',{class:'ib',type:'button','aria-label':'Close',onclick:close},A.icon('x'))),
    h('div',{class:'row',style:{margin:'14px 0'}},h('span',{class:'pill '+(u.is_admin?'gold':'')},u.is_admin?'Admin':'Member'),h('span',{class:'pill '+stt.cls},stt.label)),
    h('dl',{class:'kv'},h('dt',null,'User ID'),h('dd',{class:'mono'},u.id),h('dt',null,'Joined'),h('dd',null,A.dt(u.created_at)),h('dt',null,'Last sign-in'),h('dd',null,u.known?A.dt(u.last):'Not available'),
      h('dt',null,'Saved designs'),h('dd',null,A.num(mine.length)),h('dt',null,'Templates'),h('dd',null,A.num(tpl.length)),h('dt',null,'Messages'),h('dd',null,A.num(msg.length))),
    h('h3',{style:{margin:'18px 0 8px'}},'Editing history'),
    mine.length?h('div',{style:{display:'grid',gap:'6px'}},mine.slice(0,15).map(d=>h('div',{class:'row sp',style:{borderBottom:'1px solid var(--line)',paddingBottom:'6px'}},h('span',null,d.name),h('small',{style:{color:'var(--mut)'}},A.ago(d.updated_at))))):h('div',{style:{color:'var(--mut)'}},'No saved designs.'),
    h('div',{class:'row',style:{marginTop:'20px'}},btn(u.is_admin?'Remove admin':'Make admin',()=>{close();setAdmin(u,!u.is_admin);},'sm'),
      u.id===A.me.id?null:btn(u.banned?'Activate':'Suspend',()=>{close();setSuspend(u,!u.banned);},'sm'),
      u.id===A.me.id?null:btn('Delete…',()=>{close();deleteUser(u);},'sm dng')));
  document.body.append(shade,dr);
}

/* ---- Designs ---- */
function resetDesigns(){const d=st.designs;d.items=[];d.page=0;d.more=true;}
async function loadDesigns(grid,more,count){
  const d=st.designs;if(d.busy||!d.more)return;d.busy=true;more.disabled=true;more.textContent='Loading…';
  let q=A.sb.from('designs').select('owner,id,name,updated_at,thumb').order('updated_at',{ascending:false});
  if(d.q)q=q.ilike('name','%'+d.q.replace(/[%_]/g,m=>'\\'+m)+'%');if(d.owner)q=q.eq('owner',d.owner);
  const r=await q.range(d.page*24,d.page*24+23);d.busy=false;
  if(r.error){grid.replaceChildren(A.errBox('Could not load designs: '+r.error.message,()=>{resetDesigns();rerender();}));more.hidden=true;return;}
  d.items.push(...r.data);d.more=r.data.length===24;d.page++;draw(grid,more,count);
}
function draw(grid,more,count){
  const d=st.designs;grid.replaceChildren();
  if(!d.items.length){grid.replaceWith(h('div',{class:'card',id:'dgrid'},A.empty('image','No designs found',d.q||d.owner?'Try a different search.':'Saved designs from members will appear here.')));more.hidden=true;count.textContent='';return;}
  d.items.forEach(x=>{
    const im=h('button',{class:'im',type:'button','aria-label':'Preview '+x.name,onclick:()=>previewDesign(x)},x.thumb?h('img',{src:x.thumb,alt:'',loading:'lazy'}):h('span',null,'No preview'));
    grid.append(h('div',{class:'dc'},im,h('div',{class:'bd'},h('b',{title:x.name},x.name),h('small',null,S.emailOf[x.owner]||x.owner.slice(0,8)),h('small',null,'Updated '+A.ago(x.updated_at)),
      h('div',{class:'row',style:{gap:'6px',marginTop:'6px'}},btn('Preview',()=>previewDesign(x),'sm'),btn('Delete',()=>deleteDesign(x),'sm dng')))));});
  more.hidden=!d.more;more.disabled=false;more.textContent='Load more';count.textContent=A.num(d.items.length)+' shown'+(d.more?' (more available)':'');
}
function previewDesign(x){
  A.dialog(d=>d.append(h('h2',null,x.name),h('div',{style:{color:'var(--mut)',marginBottom:'10px'}},'By '+(S.emailOf[x.owner]||x.owner)+' · updated '+A.dt(x.updated_at)),
    x.thumb?h('div',{style:{background:'repeating-conic-gradient(var(--card2) 0 25%,var(--card) 0 50%) 0 0/16px 16px',borderRadius:'10px',padding:'8px',display:'grid',placeItems:'center'}},h('img',{src:x.thumb,alt:'Preview of '+x.name,style:{maxWidth:'100%',maxHeight:'62vh'}})):h('p',null,'This design has no preview image.'),
    h('div',{class:'acts'},btn('Delete design',()=>{d.close();deleteDesign(x);},'dng'),btn('Close',()=>d.close(),'pri'))),true);
}
async function deleteDesign(x){
  if(!await A.confirm({title:'Delete this design?',body:'“'+x.name+'” by '+(S.emailOf[x.owner]||'this member')+' will be removed for good.',label:'Delete design',danger:true}))return;
  const r=await A.sb.from('designs').delete().eq('owner',x.owner).eq('id',x.id);
  if(r.error)return A.toast('Could not delete: '+r.error.message,'bad',6000);
  A.audit('delete_design',x.owner+'/'+x.id,x.name);A.toast('Design deleted.','ok');
  S.designs=S.designs.filter(d=>!(d.owner===x.owner&&d.id===x.id));st.designs.items=st.designs.items.filter(d=>!(d.owner===x.owner&&d.id===x.id));rerender();
}
R.designs=function(el){
  const d=st.designs;
  const owners=[...new Set(S.designs.map(x=>x.owner))],sel=h('select',{'aria-label':'Filter by owner',onchange:e=>{d.owner=e.target.value;resetDesigns();rerender();}},h('option',{value:''},'All members'));
  owners.forEach(o=>sel.append(h('option',{value:o,selected:o===d.owner},S.emailOf[o]||o.slice(0,8))));
  const count=h('span',{style:{color:'var(--mut)',fontSize:'12.5px'}}),more=h('button',{class:'btn',type:'button',hidden:true},'Load more'),grid=h('div',{class:'dgrid',id:'dgrid'});
  el.append(pageHead('Designs','Saved designs from every member. '+A.num(S.designs.length)+' in total.'),warnData(),
    h('div',{class:'tools'},searchBox(d.q,'Search designs by name',v=>{d.q=v;resetDesigns();rerender();}),sel,count),grid,h('div',{class:'row',style:{justifyContent:'center'}},more));
  more.onclick=()=>loadDesigns(grid,more,count);
  if(d.items.length)draw(grid,more,count);else{grid.append(...Array.from({length:8},()=>h('div',{class:'sk',style:{aspectRatio:'4/5'}})));loadDesigns(grid,more,count);}
};

/* ---- Templates ---- */
R.templates=function(el){
  const s=st.templates;
  const tabs=h('div',{class:'seg',role:'group','aria-label':'Template lists'});
  [['custom','Your templates ('+S.templates.length+')'],['hidden','Hidden built-in ('+S.hidden.length+')']].forEach(([v,l])=>tabs.append(h('button',{type:'button',class:s.tab===v?'on':'',onclick:()=>{s.tab=v;s.page=1;rerender();}},l)));
  el.append(pageHead('Templates','Publish, hide and remove templates.',h('a',{class:'btn sm',href:'templates.html',target:'_blank',rel:'noopener'},'Open the gallery')),warnData(),h('div',{class:'row sp'},tabs,s.tab==='custom'?searchBox(s.q,'Search templates',v=>{s.q=v;s.page=1;rerender();}):null));
  if(s.tab==='hidden'){
    if(!S.hidden.length){el.append(h('div',{class:'card'},A.empty('eye','Nothing is hidden','Built-in templates you hide in the gallery appear here so you can restore them.')));return;}
    el.append(h('div',{class:'tw'},h('table',null,h('thead',null,h('tr',null,h('th',null,'Template ID'),h('th',null,'Hidden on'),h('th',null,''))),h('tbody',null,S.hidden.map(x=>h('tr',null,h('td',{class:'mono'},x.id),h('td',null,A.dt(x.hidden_at)),h('td',null,btn('Restore',async()=>{
      const r=await A.sb.from('hidden_templates').delete().eq('id',x.id);if(r.error)return A.toast(r.error.message,'bad');A.audit('restore_template',x.id);S.hidden=S.hidden.filter(y=>y.id!==x.id);A.toast('Restored.','ok');rerender();},'sm'))))))));return;
  }
  const q=s.q.trim().toLowerCase();let list=S.templates.filter(t=>!q||[t.name,t.category,t.lang].some(x=>String(x||'').toLowerCase().includes(q)));
  if(!list.length){el.append(h('div',{class:'card'},A.empty('layers',q?'No templates match':'No templates yet',q?'Try another search.':'Design a poster in the editor and press “Publish as template”.',h('a',{class:'btn pri sm',href:'editor.html'},'Open the editor'))));return;}
  const total=list.length;list=list.slice((s.page-1)*per,s.page*per);
  el.append(h('div',{class:'tw'},h('table',null,h('thead',null,h('tr',null,['Name','Category','Language','Creator','Created','Likes','Status',''].map(x=>h('th',null,x)))),
    h('tbody',null,list.map(t=>h('tr',null,h('td',null,h('b',null,t.name)),h('td',null,t.category),h('td',null,(t.lang||'').toUpperCase()),h('td',null,S.emailOf[t.created_by]||'–'),h('td',null,A.date(t.created_at)),h('td',null,A.num(S.likes['c:'+t.id]||0)),
      h('td',null,h('span',{class:'pill '+(t.published?'ok':'warn')},t.published?'Published':'Unpublished')),
      h('td',null,h('div',{class:'row',style:{gap:'6px',flexWrap:'nowrap'}},btn(t.published?'Unpublish':'Publish',()=>togglePub(t),'sm'),h('a',{class:'btn sm',href:'editor.html?tpl='+encodeURIComponent(t.id),target:'_blank',rel:'noopener'},'Open'),btn('Delete',()=>delTemplate(t),'sm dng')))))))),
    A.pager(total,s.page,per,p=>{s.page=p;rerender();},n=>{per=n;A.set.rows=n;A.saveSet();s.page=1;rerender();}));
};
async function togglePub(t){const r=await A.sb.from('templates').update({published:!t.published}).eq('id',t.id);if(r.error)return A.toast(r.error.message,'bad');t.published=!t.published;A.audit(t.published?'publish_template':'unpublish_template',t.id,t.name);A.toast(t.published?'Published.':'Unpublished.','ok');rerender();}
async function delTemplate(t){
  if(!await A.confirm({title:'Delete this template?',body:'“'+t.name+'” will be removed for everyone. This cannot be undone.',label:'Delete template',danger:true}))return;
  const r=await A.sb.from('templates').delete().eq('id',t.id);if(r.error)return A.toast(r.error.message,'bad');
  A.audit('delete_template',t.id,t.name);S.templates=S.templates.filter(x=>x.id!==t.id);A.toast('Template deleted.','ok');rerender();
}

/* ---- Messages ---- */
R.messages=function(el){
  const s=st.messages,q=s.q.trim().toLowerCase();
  let list=S.messages.filter(m=>(!s.status||m.status===s.status)&&(!s.topic||m.topic===s.topic)&&(!s.rating||String(m.rating)===s.rating)&&(!q||[m.name,m.email,m.message].some(x=>String(x||'').toLowerCase().includes(q))));
  const sel=(label,key,opts)=>{const e=h('select',{'aria-label':label,onchange:ev=>{s[key]=ev.target.value;s.page=1;rerender();}});opts.forEach(([v,l])=>e.append(h('option',{value:v,selected:s[key]===v},l)));return e;};
  const topics=[...new Set(S.messages.map(m=>m.topic))];
  el.append(pageHead('Messages & feedback','Contact messages, bug reports and ratings.',h('div',{class:'row'},btn('Mark all as read',markAllRead,'sm'),btn('Download CSV',()=>A.csv('chitrakaram-messages.csv',['date','name','email','topic','rating','status','message'],list.map(m=>[m.created_at,m.name,m.email,m.topic,m.rating,m.status,m.message])),'sm'))),warnData(),
    h('div',{class:'tools'},searchBox(s.q,'Search messages',v=>{s.q=v;s.page=1;rerender();}),sel('Status','status',[['','Any status'],['new','New'],['read','Read'],['done','Done']]),
      sel('Topic','topic',[['','Any topic']].concat(topics.map(t=>[t,TOPICS[t]||t]))),sel('Rating','rating',[['','Any rating'],['5','5 stars'],['4','4 stars'],['3','3 stars'],['2','2 stars'],['1','1 star']])));
  if(!list.length){el.append(h('div',{class:'card'},A.empty('msg',S.messages.length?'No messages match':'No messages yet','Messages from the contact page will appear here.')));return;}
  const total=list.length;list=list.slice((s.page-1)*per,s.page*per);
  el.append(h('div',{class:'grid',style:{gap:'12px'}},list.map(m=>h('div',{class:'card msg'},
    h('div',{class:'h'},h('div',null,h('b',null,m.name),' ',h('span',{class:'pill'},TOPICS[m.topic]||m.topic),' ',m.rating?h('span',{class:'stars','aria-label':m.rating+' out of 5'},'★'.repeat(m.rating)):null),h('small',{style:{color:'var(--mut)'}},A.dt(m.created_at))),
    h('a',{href:'mailto:'+m.email},m.email),h('p',null,m.message),
    h('div',{class:'row'},h('div',{class:'seg'},['new','read','done'].map(v=>h('button',{type:'button',class:m.status===v?'on':'',onclick:()=>setMsg(m,v)},v))),
      h('a',{class:'btn sm',href:'mailto:'+m.email+'?subject='+encodeURIComponent('Re: your message to Chitrakaram')},'Reply by email'),btn('Delete',()=>delMsg(m),'sm dng'))))),
    A.pager(total,s.page,per,p=>{s.page=p;rerender();},n=>{per=n;A.set.rows=n;A.saveSet();s.page=1;rerender();}));
};
async function setMsg(m,v){const r=await A.sb.from('messages').update({status:v}).eq('id',m.id);if(r.error)return A.toast(r.error.message,'bad');m.status=v;badges();rerender();}
async function markAllRead(){
  const n=S.messages.filter(m=>m.status==='new').length;if(!n)return A.toast('No new messages.');
  if(!await A.confirm({title:'Mark '+n+' message(s) as read?',body:'',label:'Mark as read'}))return;
  const r=await A.sb.from('messages').update({status:'read'}).eq('status','new');if(r.error)return A.toast(r.error.message,'bad');
  S.messages.forEach(m=>{if(m.status==='new')m.status='read';});badges();A.toast('Done.','ok');rerender();
}
async function delMsg(m){
  if(!await A.confirm({title:'Delete this message?',body:'From '+m.name+' ('+m.email+').',label:'Delete',danger:true}))return;
  const r=await A.sb.from('messages').delete().eq('id',m.id);if(r.error)return A.toast(r.error.message,'bad');
  S.messages=S.messages.filter(x=>x.id!==m.id);badges();A.toast('Message deleted.','ok');rerender();
}

/* ---- Website content (editable page text stored in site_content) ---- */
function editContent(row){
  A.dialog(d=>{
    const k=h('input',{type:'text',value:row?row.key:'',maxlength:80,disabled:!!row,placeholder:'e.g. home.hero.title'}),v=h('textarea',{maxlength:4000,'aria-label':'Text'},row?row.value:''),err=h('div',{class:'err',hidden:true,role:'alert'});
    const save=h('button',{class:'btn pri',type:'button',onclick:async()=>{
      const key=k.value.trim(),val=v.value.trim();err.hidden=true;
      if(!/^[\w.\-:]{1,80}$/.test(key)){err.textContent='Use 1–80 letters, numbers, dots, dashes or colons for the key.';err.hidden=false;return;}
      if(!val){err.textContent='Text cannot be empty. Use Reset to go back to the built-in text.';err.hidden=false;return;}
      save.disabled=true;const r=await A.sb.from('site_content').upsert({key,value:val,updated_at:new Date().toISOString()},{onConflict:'key'});save.disabled=false;
      if(r.error){err.textContent=r.error.message;err.hidden=false;return;}
      A.audit('edit_content',key);const i=S.content.findIndex(x=>x.key===key);const nr={key,value:val,updated_at:new Date().toISOString()};if(i>=0)S.content[i]=nr;else S.content.unshift(nr);
      d.close();A.toast('Saved. Visitors see it now.','ok');rerender();}},'Save');
    d.append(h('h2',null,row?'Edit text':'Add website text'),h('p',{style:{color:'var(--mut)',marginTop:0}},'The key must match the page element it replaces. Easier: open the live site and press “Edit page text”.'),
      h('div',{style:{display:'grid',gap:'12px'}},h('label',{class:'f'},'Key',k),h('label',{class:'f'},'Text (up to 4000 characters)',v),err),h('div',{class:'acts'},btn('Cancel',()=>d.close()),save));
  });
}
R.content=function(el){
  const q=st.content.q.trim().toLowerCase(),list=S.content.filter(c=>!q||c.key.toLowerCase().includes(q)||c.value.toLowerCase().includes(q));
  el.append(pageHead('Website content','Text you have changed on the public site. Anything not listed shows the built-in text.',h('div',{class:'row'},h('a',{class:'btn sm',href:'index.html',target:'_blank',rel:'noopener'},'Edit on the live site'),btn('Add text',()=>editContent(),'pri sm'))),warnData(),
    h('div',{class:'tools'},searchBox(st.content.q,'Search keys or text',v=>{st.content.q=v;rerender();})));
  if(!list.length){el.append(h('div',{class:'card'},A.empty('globe',q?'No matches':'No custom text yet','Open the live site while logged in and press “Edit page text” to change headings and paragraphs.',h('a',{class:'btn pri sm',href:'index.html',target:'_blank',rel:'noopener'},'Open the site'))));return;}
  el.append(h('div',{class:'tw'},h('table',null,h('thead',null,h('tr',null,['Key','Text','Updated',''].map(x=>h('th',null,x)))),h('tbody',null,list.map(c=>h('tr',null,h('td',{class:'mono'},c.key),h('td',{class:'w'},c.value.length>140?c.value.slice(0,140)+'…':c.value),h('td',null,A.ago(c.updated_at)),
    h('td',null,h('div',{class:'row',style:{gap:'6px',flexWrap:'nowrap'}},btn('Edit',()=>editContent(c),'sm'),btn('Reset',async()=>{
      if(!await A.confirm({title:'Reset to the built-in text?',body:c.key,label:'Reset',danger:true}))return;
      const r=await A.sb.from('site_content').delete().eq('key',c.key);if(r.error)return A.toast(r.error.message,'bad');A.audit('reset_content',c.key);S.content=S.content.filter(x=>x.key!==c.key);A.toast('Reset.','ok');rerender();},'sm dng')))))))));
};

/* ---- Reports ---- */
R.reports=function(el){
  el.append(pageHead('Reports','Download your data or print a summary.',btn('Print summary',()=>window.print(),'sm')),warnData());
  const items=[
    ['Users',(S.merged||[]).length+' rows',()=>exportUsers(S.merged||[]),'users'],
    ['Designs',S.designs.length+' rows (names and dates)',()=>A.csv('chitrakaram-designs.csv',['owner_id','owner_email','design_id','name','updated'],S.designs.map(d=>[d.owner,S.emailOf[d.owner]||'',d.id,d.name,d.updated_at])),'image'],
    ['Templates',S.templates.length+' rows',()=>A.csv('chitrakaram-templates.csv',['id','name','category','language','published','creator','created'],S.templates.map(t=>[t.id,t.name,t.category,t.lang,t.published,S.emailOf[t.created_by]||'',t.created_at])),'layers'],
    ['Messages',S.messages.length+' rows',()=>A.csv('chitrakaram-messages.csv',['date','name','email','topic','rating','status','message'],S.messages.map(m=>[m.created_at,m.name,m.email,m.topic,m.rating,m.status,m.message])),'msg'],
    ['Website content',S.content.length+' rows',()=>A.csv('chitrakaram-content.csv',['key','text','updated'],S.content.map(c=>[c.key,c.value,c.updated_at])),'globe'],
    ['Audit log',S.audit.length+' latest actions',()=>A.csv('chitrakaram-audit.csv',['time','admin','action','target','detail'],S.audit.map(a=>[a.at,a.admin_email,a.action,a.target,a.detail])),'hist']];
  el.append(h('div',{class:'grid g4'},items.map(([t,sub,fn,ic])=>h('div',{class:'card kpi'},h('div',{class:'top2'},h('b',{style:{color:'var(--ink)',fontSize:'15px'}},t),h('span',{class:'ico'},A.icon(ic))),h('div',{class:'dl'},sub),btn('Download CSV',fn,'sm')))));
  const u=S.merged||[],rated=S.messages.filter(m=>m.rating);
  el.append(card('Summary','As of '+A.dt(new Date()),h('dl',{class:'kv'},h('dt',null,'Users'),h('dd',null,A.num(u.length)+' ('+u.filter(x=>x.is_admin).length+' admin)'),h('dt',null,'Saved designs'),h('dd',null,A.num(S.designs.length)),
    h('dt',null,'Templates'),h('dd',null,A.num(S.templates.length)+' ('+S.templates.filter(t=>t.published).length+' published)'),h('dt',null,'Shared links'),h('dd',null,A.num(S.shares)),
    h('dt',null,'Messages'),h('dd',null,A.num(S.messages.length)+' ('+S.messages.filter(m=>m.status==='new').length+' new)'),h('dt',null,'Average rating'),h('dd',null,rated.length?(rated.reduce((s,m)=>s+m.rating,0)/rated.length).toFixed(1)+' / 5 from '+rated.length:'–'))));
};

/* ---- Security ---- */
R.security=function(el){
  el.append(pageHead('Security','Your admin account, admins, two-factor sign-in and the audit log.'),warnData());
  const g=h('div',{class:'grid g2'});
  /* account */
  const exp=A.me.session&&A.me.session.expires_at?A.dt(A.me.session.expires_at*1000):'–';
  g.append(card('Your account','',h('div',{style:{display:'grid',gap:'12px'}},h('dl',{class:'kv'},h('dt',null,'Email'),h('dd',null,A.me.email),h('dt',null,'Role'),h('dd',null,'Administrator'),h('dt',null,'Session ends'),h('dd',null,exp+' (renews automatically)')),
    h('div',{class:'row'},btn('Sign out of all devices',async()=>{if(!await A.confirm({title:'Sign out everywhere?',body:'You and anyone else using this account will need to log in again.',label:'Sign out everywhere',danger:true}))return;await A.sb.auth.signOut({scope:'global'});try{await PW.auth.logout();}catch(e){}location.href='login.html?next=admin.html';},'sm dng')))));
  /* password */
  const p1=h('input',{type:'password',autocomplete:'new-password',minlength:10}),p2=h('input',{type:'password',autocomplete:'new-password'}),pe=h('div',{class:'err',hidden:true,role:'alert'});
  const pb=h('button',{class:'btn pri',type:'button',onclick:async()=>{
    pe.hidden=true;const a=p1.value;
    if(a.length<10||!/[a-z]/i.test(a)||!/\d/.test(a)){pe.textContent='Use at least 10 characters with letters and numbers.';pe.hidden=false;return;}
    if(a!==p2.value){pe.textContent='The two passwords do not match.';pe.hidden=false;return;}
    if(/^(chitra|password|12345)/i.test(a)){pe.textContent='That password is too easy to guess.';pe.hidden=false;return;}
    pb.disabled=true;const r=await A.sb.auth.updateUser({password:a});pb.disabled=false;
    if(r.error){pe.textContent=r.error.message;pe.hidden=false;return;}
    p1.value=p2.value='';A.audit('change_password',A.me.email);A.toast('Password changed.','ok');}},'Change password');
  g.append(card('Change password','At least 10 characters with letters and numbers.',h('div',{style:{display:'grid',gap:'10px'}},h('label',{class:'f'},'New password',p1),h('label',{class:'f'},'Repeat new password',p2),pe,h('div',null,pb))));
  /* 2FA */
  const mfa=h('div',{style:{display:'grid',gap:'10px'}},A.skeleton(2));g.append(card('Two-factor sign-in','Use an authenticator app for a second step at login.',mfa));loadMfa(mfa);
  /* admins */
  const admins=(S.merged||[]).filter(u=>u.is_admin);
  g.append(card('Admin accounts',admins.length+' with full access',h('div',{style:{display:'grid',gap:'8px'}},admins.map(a=>h('div',{class:'row sp',style:{borderBottom:'1px solid var(--line)',paddingBottom:'8px'}},h('div',null,h('b',null,a.name||a.email),h('div',{style:{color:'var(--mut)',fontSize:'12px'}},a.email)),a.id===A.me.id?h('span',{class:'pill gold'},'You'):btn('Remove admin',()=>setAdmin(a,false),'sm dng'))),
    h('small',{style:{color:'var(--mut)'}},'To add an admin, open Users and choose “Make admin” on their row. There is always at least one admin.'))));
  el.append(g);
  /* audit */
  el.append(card('Audit log','The latest 200 admin actions',S.audit.length?h('div',{class:'tw',style:{maxHeight:'420px'}},h('table',null,h('thead',null,h('tr',null,['When','Admin','Action','Target','Detail'].map(x=>h('th',null,x)))),h('tbody',null,S.audit.map(a=>h('tr',null,h('td',null,A.dt(a.at)),h('td',null,a.admin_email||'–'),h('td',null,h('span',{class:'pill'},a.action)),h('td',{class:'mono'},a.target||'–'),h('td',{class:'w'},a.detail||'')))))):A.empty('hist','No actions recorded yet','Role changes, suspensions, deletions and edits are listed here.')));
};
async function loadMfa(box){
  try{
    const r=await A.sb.auth.mfa.listFactors();if(r.error)throw r.error;
    const fs=(r.data&&r.data.totp)||[];box.replaceChildren();
    if(fs.length){
      fs.forEach(f=>box.append(h('div',{class:'row sp'},h('div',null,h('b',null,f.friendly_name||'Authenticator app'),h('div',{style:{color:'var(--mut)',fontSize:'12px'}},'Added '+A.date(f.created_at))),btn('Remove',async()=>{
        if(!await A.confirm({title:'Remove two-factor sign-in?',body:'Your account will be protected by your password only.',label:'Remove',danger:true}))return;
        const x=await A.sb.auth.mfa.unenroll({factorId:f.id});if(x.error)return A.toast(x.error.message,'bad',6000);A.audit('remove_2fa',A.me.email);A.toast('Removed.','ok');loadMfa(box);},'sm dng'))));
      box.append(h('span',{class:'pill ok'},'Two-factor is on'));
    }else box.append(h('p',{style:{margin:0,color:'var(--mut)'}},'Not set up yet.'),h('div',null,btn('Set up two-factor',()=>enrollMfa(box),'pri')));
  }catch(e){box.replaceChildren(A.errBox('Two-factor is not available right now: '+(e.message||e)));}
}
async function enrollMfa(box){
  const r=await A.sb.auth.mfa.enroll({factorType:'totp',friendlyName:'Chitrakaram admin '+Date.now()});
  if(r.error)return A.toast('Could not start setup: '+r.error.message,'bad',6000);
  const f=r.data,code=h('input',{type:'text',inputmode:'numeric',maxlength:6,placeholder:'6-digit code','aria-label':'6-digit code',autocomplete:'one-time-code'}),er=h('div',{class:'err',hidden:true,role:'alert'});
  box.replaceChildren(h('p',{style:{margin:0}},'Scan this with an authenticator app (Google Authenticator, Microsoft Authenticator, Authy), then enter the 6-digit code.'),
    h('div',{class:'qr'},h('img',{src:f.totp.qr_code,alt:'QR code for the authenticator app'})),h('div',{class:'mono',style:{wordBreak:'break-all'}},'Or type this key: '+f.totp.secret),code,er,
    h('div',{class:'row'},btn('Turn on',async()=>{
      er.hidden=true;const ch=await A.sb.auth.mfa.challenge({factorId:f.id});if(ch.error){er.textContent=ch.error.message;er.hidden=false;return;}
      const v=await A.sb.auth.mfa.verify({factorId:f.id,challengeId:ch.data.id,code:code.value.trim()});if(v.error){er.textContent='That code did not work. Check the time on your phone and try again.';er.hidden=false;return;}
      A.audit('enable_2fa',A.me.email);A.toast('Two-factor is on.','ok');loadMfa(box);},'pri'),btn('Cancel',async()=>{await A.sb.auth.mfa.unenroll({factorId:f.id});loadMfa(box);})));
}

/* ---- Settings (this device only) ---- */
R.settings=function(el){
  el.append(pageHead('Settings','Saved on this device only.'));
  const seg=(key,opts,after)=>{const d=h('div',{class:'seg',role:'group'});opts.forEach(([v,l])=>d.append(h('button',{type:'button',class:String(A.set[key])===String(v)?'on':'',onclick:()=>{A.set[key]=typeof v==='number'?v:v;A.saveSet();if(after)after();rerender();}},l)));return d;};
  el.append(h('div',{class:'grid g2'},
    card('Appearance','',h('div',{style:{display:'grid',gap:'14px'}},h('label',{class:'f'},'Theme',seg('theme',[['dark','Dark'],['light','Light']],themeIcon)),h('label',{class:'f'},'Density',seg('density',[['comfortable','Comfortable'],['compact','Compact']])))),
    card('Tables and charts','',h('div',{style:{display:'grid',gap:'14px'}},h('label',{class:'f'},'Rows per page',seg('rows',[[10,'10'],[25,'25'],[50,'50'],[100,'100']],()=>{per=A.set.rows;})),h('label',{class:'f'},'Default date range',seg('range',[['7','7 days'],['30','30 days'],['90','90 days'],['year','This year']],()=>{A.rk=null;})))),
    card('About this dashboard','',h('dl',{class:'kv'},h('dt',null,'Signed in as'),h('dd',null,A.me.email),h('dt',null,'Data source'),h('dd',null,'Your Supabase project, with row-level security'),h('dt',null,'Left out'),h('dd',null,'Payments, plans, coupons and AI tools. The site is free and has none of them.'))),
    card('Refresh','Reload everything from the database',btn('Refresh data',()=>{A.toast('Refreshing…');refresh();},'pri'))));
};

boot().catch(e=>{console.error(e);gate('Something went wrong',e.message||String(e),[btn('Reload',()=>location.reload(),'pri')]);});
})();

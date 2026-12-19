/* Admin dashboard core: helpers, icons, charts, dialogs, data loading. Pages live in admin.js.
   Everything here runs in the browser with the public anon key; the database rules (RLS) and the admin-users
   Edge Function decide what an admin may do. The service-role key never appears in this file. */
(function(){
const A=window.ADM={};
A.sb=(window.PW&&PW.backend&&PW.backend.on)?PW.backend.client:null;

/* ---------- tiny DOM helper (text is always set with textContent, never innerHTML) ---------- */
A.h=function(tag,attrs){
  const e=document.createElement(tag);
  if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;
    if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.slice(0,2)==='on'&&typeof v==='function')e.addEventListener(k.slice(2),v);
    else if(k==='style'&&typeof v==='object')Object.assign(e.style,v);else e.setAttribute(k,v===true?'':v);}
  for(let i=2;i<arguments.length;i++)add(e,arguments[i]);return e;
};
function add(e,c){if(c==null||c===false)return;if(Array.isArray(c))c.forEach(x=>add(e,x));else e.append(c.nodeType?c:document.createTextNode(String(c)));}
A.$=(s,r)=>(r||document).querySelector(s);
A.$$=(s,r)=>[...(r||document).querySelectorAll(s)];
A.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- icons (Lucide-style strokes) ---------- */
const IC={
 dash:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
 chart:'<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
 usercheck:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
 layers:'<path d="m12 2-9.5 5L12 12l9.5-5z"/><path d="m2.5 12 9.5 5 9.5-5"/><path d="m2.5 17 9.5 5 9.5-5"/>',
 msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 file:'<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
 shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
 sliders:'<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>',
 search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
 bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
 moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
 menu:'<path d="M4 12h16"/><path d="M4 6h16"/><path d="M4 18h16"/>',
 plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',
 logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
 help:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/>',
 left:'<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>',
 trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
 down:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
 refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
 star:'<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
 inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
 hist:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
 globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
 more:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
 grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
 x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
};
A.icon=function(n,cls){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');if(cls)s.setAttribute('class',cls);s.innerHTML=IC[n]||'';return s;};

/* ---------- formatting ---------- */
A.num=n=>n==null||isNaN(n)?'–':Number(n).toLocaleString('en-IN');
A.date=d=>d?new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'–';
A.dt=d=>d?new Date(d).toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'–';
A.ago=d=>{if(!d)return 'never';const s=(Date.now()-new Date(d))/1000;if(s<90)return 'just now';if(s<3600)return Math.round(s/60)+' min ago';if(s<86400)return Math.round(s/3600)+' h ago';if(s<86400*30)return Math.round(s/86400)+' days ago';return A.date(d);};
A.csvCell=v=>{v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
A.csv=function(name,head,rows){
  const out=[head].concat(rows).map(r=>r.map(A.csvCell).join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+out],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};

/* ---------- toasts, dialogs ---------- */
A.toast=function(msg,kind,ms){
  const box=A.$('#toasts'),t=A.h('div',{class:'toast '+(kind||''),role:'status'},msg);box.append(t);setTimeout(()=>t.remove(),ms||3800);
};
A.dialog=function(build,wide){
  const d=A.h('dialog',{class:wide?'wide':''});d.addEventListener('close',()=>d.remove());
  d.append(A.h('button',{class:'ib x',type:'button','aria-label':'Close',onclick:()=>d.close()},A.icon('x')));
  build(d);document.body.append(d);d.showModal();return d;
};
/* confirm({title,body,label,danger,type}) -> Promise<boolean>. `type` asks the admin to type a word to continue. */
A.confirm=function(o){
  return new Promise(res=>{
    let done=false;const finish=v=>{if(done)return;done=true;res(v);};
    const d=A.dialog(d=>{
      const inp=o.type?A.h('input',{type:'text','aria-label':'Type '+o.type+' to confirm',placeholder:o.type,autocomplete:'off'}):null;
      const ok=A.h('button',{class:'btn '+(o.danger?'dng':'pri'),type:'button',disabled:!!o.type,onclick:()=>{finish(true);d.close();}},o.label||'Confirm');
      if(inp)inp.addEventListener('input',()=>{ok.disabled=inp.value.trim()!==o.type;});
      d.append(A.h('h2',null,o.title||'Are you sure?'),A.h('p',{style:{color:'var(--mut)',margin:'4px 0 12px'}},o.body||''),
        o.type?A.h('label',{class:'f'},'Type '+o.type+' to confirm',inp):null,
        A.h('div',{class:'acts'},A.h('button',{class:'btn',type:'button',onclick:()=>{finish(false);d.close();}},'Cancel'),ok));
    });
    d.addEventListener('close',()=>finish(false));
  });
};

/* ---------- settings (kept on this device only) ---------- */
const SK='ck_admin_settings';
A.set={theme:'dark',density:'comfortable',rows:10,range:'30'};
try{Object.assign(A.set,JSON.parse(localStorage.getItem(SK)||'{}'));}catch(e){}
A.saveSet=function(){try{localStorage.setItem(SK,JSON.stringify(A.set));}catch(e){}A.applySet();};
A.applySet=function(){document.documentElement.dataset.theme=A.set.theme==='light'?'light':'dark';document.documentElement.dataset.density=A.set.density;};
A.applySet();

/* ---------- date ranges ---------- */
const DAY=864e5;
A.sod=d=>{d=new Date(d);d.setHours(0,0,0,0);return d;};
A.range=function(){
  const k=A.rk||A.set.range||'30',now=new Date();let from,to=new Date(A.sod(now).getTime()+DAY-1);
  if(k==='today')from=A.sod(now);else if(k==='7'||k==='30'||k==='90')from=new Date(A.sod(now).getTime()-(+k-1)*DAY);
  else if(k==='year')from=new Date(now.getFullYear(),0,1);
  else if(k==='custom'&&A.cf&&A.ct){from=A.sod(A.cf);to=new Date(A.sod(A.ct).getTime()+DAY-1);}
  else from=new Date(A.sod(now).getTime()-29*DAY);
  const len=to-from+1;return{k,from,to,pf:new Date(from-len),pt:new Date(from-1),days:Math.max(1,Math.round(len/DAY))};
};
A.RANGES=[['today','Today'],['7','7 days'],['30','30 days'],['90','90 days'],['year','This year'],['custom','Custom']];
A.rangeBar=function(onchange){
  const wrap=A.h('div',{class:'row noprint'}),k=A.rk||A.set.range||'30';
  const seg=A.h('div',{class:'seg',role:'group','aria-label':'Date range'});
  A.RANGES.forEach(([v,l])=>seg.append(A.h('button',{type:'button',class:v===k?'on':'','aria-pressed':v===k,onclick:()=>{A.rk=v;onchange();}},l)));
  wrap.append(seg);
  if(k==='custom'){
    const f=A.h('input',{type:'date','aria-label':'From',value:A.cf||''}),t=A.h('input',{type:'date','aria-label':'To',value:A.ct||''});
    const go=()=>{if(f.value&&t.value&&f.value<=t.value){A.cf=f.value;A.ct=t.value;onchange();}else A.toast('Pick a start date that is before the end date.','bad');};
    wrap.append(f,A.h('span',{style:{color:'var(--mut)'}},'to'),t,A.h('button',{class:'btn sm',type:'button',onclick:go},'Apply'));
  }
  return wrap;
};
/* count items by day (or week when the range is long) */
A.buckets=function(r,items,getDate,gran){
  const step=gran==='week'?7*DAY:DAY,out=[];let t=r.from.getTime();
  while(t<=r.to.getTime()){out.push({t,label:new Date(t).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}),y:0});t+=step;}
  items.forEach(it=>{const d=getDate(it);if(!d)return;const x=new Date(d).getTime();if(x<r.from||x>r.to)return;const i=Math.min(out.length-1,Math.floor((x-r.from.getTime())/step));if(out[i])out[i].y++;});
  return out;
};
A.inRange=(d,a,b)=>{if(!d)return false;const x=new Date(d).getTime();return x>=a&&x<=b;};

/* ---------- charts (plain SVG, no library) ---------- */
const COL=['#D6B477','#B8BCC4','#5BB5A2','#D9838A','#7C86A2','#A9926B'];
A.colors=COL;
A.areaChart=function(data,o){
  o=o||{};const W=480,H=220,pl=30,pr=8,pt=10,pb=24,max=Math.max(1,...data.map(d=>d.y)),n=data.length;
  const nice=Math.max(1,Math.ceil(max/4)*4),X=i=>pl+(n<2?0:i*(W-pl-pr)/(n-1)),Y=v=>pt+(H-pt-pb)*(1-v/nice);
  let g='';for(let i=0;i<=4;i++){const v=nice*i/4,y=Y(v);g+=`<line class="gl" x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}"/><text x="${pl-6}" y="${y+3}" text-anchor="end">${Math.round(v)}</text>`;}
  const pts=data.map((d,i)=>[X(i),Y(d.y)]),line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const area=n?line+` L${X(n-1).toFixed(1)} ${Y(0)} L${X(0).toFixed(1)} ${Y(0)}Z`:'';
  const every=Math.max(1,Math.ceil(n/7));let xl='';data.forEach((d,i)=>{if(i%every===0)xl+=`<text x="${X(i)}" y="${H-6}" text-anchor="middle">${A.esc(d.label)}</text>`;});
  const dots=n<=45?pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${o.color||COL[0]}"><title>${A.esc(data[i].label)}: ${data[i].y}</title></circle>`).join(''):'';
  const id='g'+Math.random().toString(36).slice(2,8);
  const s=A.h('div');s.innerHTML=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${A.esc(o.label||'Chart')}"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${o.color||COL[0]}" stop-opacity=".35"/><stop offset="1" stop-color="${o.color||COL[0]}" stop-opacity="0"/></linearGradient></defs>${g}<path d="${area}" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${o.color||COL[0]}" stroke-width="2.2" stroke-linejoin="round"/>${dots}${xl}</svg>`;
  return s;
};
A.barChart=function(data,o){
  o=o||{};const W=480,H=220,pl=30,pr=8,pt=10,pb=24,max=Math.max(1,...data.map(d=>d.y)),n=Math.max(1,data.length),nice=Math.max(1,Math.ceil(max/4)*4);
  const bw=(W-pl-pr)/n,Y=v=>pt+(H-pt-pb)*(1-v/nice);let g='';
  for(let i=0;i<=4;i++){const v=nice*i/4,y=Y(v);g+=`<line class="gl" x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}"/><text x="${pl-6}" y="${y+3}" text-anchor="end">${Math.round(v)}</text>`;}
  const every=Math.max(1,Math.ceil(n/8));let b='';
  data.forEach((d,i)=>{const x=pl+i*bw+bw*.15,w=bw*.7,y=Y(d.y);b+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1,w).toFixed(1)}" height="${Math.max(0,Y(0)-y).toFixed(1)}" rx="3" fill="${o.color||COL[0]}"><title>${A.esc(d.label)}: ${d.y}</title></rect>`;if(i%every===0)b+=`<text x="${(x+w/2).toFixed(1)}" y="${H-6}" text-anchor="middle">${A.esc(d.label)}</text>`;});
  const s=A.h('div');s.innerHTML=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${A.esc(o.label||'Chart')}">${g}${b}</svg>`;return s;
};
A.donut=function(parts,o){
  o=o||{};const tot=parts.reduce((s,p)=>s+p.v,0),R=62,C=2*Math.PI*R;let off=0,arcs='';
  parts.forEach((p,i)=>{const len=tot?C*p.v/tot:0;arcs+=`<circle r="${R}" cx="90" cy="90" fill="none" stroke="${COL[i%COL.length]}" stroke-width="22" stroke-dasharray="${len.toFixed(2)} ${(C-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 90 90)"><title>${A.esc(p.l)}: ${p.v}</title></circle>`;off+=len;});
  const w=A.h('div',{class:'row',style:{gap:'18px',alignItems:'center'}});
  const svg=A.h('div');svg.innerHTML=`<svg viewBox="0 0 180 180" width="170" height="170" role="img" aria-label="${A.esc(o.label||'Distribution')}"><circle r="${R}" cx="90" cy="90" fill="none" stroke="var(--card2)" stroke-width="22"/>${arcs}<text x="90" y="88" text-anchor="middle" style="fill:var(--ink);font-size:24px;font-weight:600">${A.num(tot)}</text><text x="90" y="106" text-anchor="middle" style="fill:var(--mut);font-size:10px">${A.esc(o.center||'total')}</text></svg>`;
  const leg=A.h('div',{class:'leg',style:{display:'grid',gap:'6px',margin:0}});
  parts.forEach((p,i)=>leg.append(A.h('span',null,A.h('i',{style:{background:COL[i%COL.length]}}),p.l+' · '+A.num(p.v)+(tot?' ('+Math.round(100*p.v/tot)+'%)':''))));
  w.append(svg,leg);return w;
};
A.hbars=function(rows){
  const max=Math.max(1,...rows.map(r=>r.v)),b=A.h('div',{class:'hb'});
  rows.forEach(r=>b.append(A.h('div',{class:'r'},A.h('span',{title:r.l},r.l),A.h('div',{class:'t'},A.h('i',{style:{width:Math.max(3,100*r.v/max)+'%'}})),A.h('b',null,A.num(r.v)))));
  return b;
};
A.spark=function(vals,color){
  const W=120,H=30,max=Math.max(1,...vals),n=vals.length;if(n<2)return A.h('span');
  const p=vals.map((v,i)=>(i*(W/(n-1))).toFixed(1)+','+(H-3-(H-6)*v/max).toFixed(1)).join(' ');
  const s=A.h('div');s.innerHTML=`<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${p}" fill="none" stroke="${color||COL[0]}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;return s.firstChild;
};
A.delta=function(cur,prev){
  if(!prev&&!cur)return A.h('span',{class:'flat'},'– no change');
  if(!prev)return A.h('span',{class:'up'},'▲ new');
  const p=Math.round(100*(cur-prev)/prev);return A.h('span',{class:p>0?'up':p<0?'down':'flat'},(p>0?'▲ +':p<0?'▼ ':'– ')+p+'%');
};

/* ---------- table builder: search/sort/paginate done by the caller; this draws a header + body ---------- */
A.skeleton=function(rows){const b=A.h('div',{class:'grid',style:{gap:'10px'}});for(let i=0;i<(rows||5);i++)b.append(A.h('div',{class:'sk',style:{height:'38px'}}));return b;};
A.empty=function(icon,title,text,action){return A.h('div',{class:'empty'},A.icon(icon||'inbox'),A.h('b',null,title),A.h('span',null,text||''),action||null);};
A.errBox=function(msg,retry){return A.h('div',{class:'err',role:'alert'},msg,retry?A.h('button',{class:'btn sm',style:{marginLeft:'10px'},type:'button',onclick:retry},'Try again'):null);};
A.pager=function(total,page,per,go,setPer){
  const pages=Math.max(1,Math.ceil(total/per)),from=total?(page-1)*per+1:0,to=Math.min(total,page*per);
  const sel=A.h('select',{'aria-label':'Rows per page',onchange:e=>setPer(+e.target.value)});[10,25,50,100].forEach(n=>sel.append(A.h('option',{value:n,selected:n===per},n+' per page')));
  return A.h('div',{class:'pg noprint'},A.h('span',null,total?`Showing ${A.num(from)}–${A.num(to)} of ${A.num(total)}`:'Nothing to show'),
    A.h('div',{class:'row',style:{gap:'8px'}},sel,A.h('button',{class:'btn sm',type:'button',disabled:page<=1,onclick:()=>go(page-1)},'‹ Prev'),A.h('span',null,`Page ${page} of ${pages}`),A.h('button',{class:'btn sm',type:'button',disabled:page>=pages,onclick:()=>go(page+1)},'Next ›')));
};

/* ---------- data ---------- */
const S=A.S={users:[],profiles:[],designs:[],templates:[],messages:[],hidden:[],content:[],likes:{},shares:0,audit:[],usersNote:'',loaded:false};
A.me=null;
async function all(table,cols,order,max){
  const out=[];const step=1000;
  for(let from=0;from<(max||5000);from+=step){
    let q=A.sb.from(table).select(cols);if(order)q=q.order(order,{ascending:false});
    const r=await q.range(from,from+step-1);if(r.error)throw new Error(table+': '+r.error.message);
    out.push(...(r.data||[]));if(!r.data||r.data.length<step)break;
  }
  return out;
}
A.load=async function(){
  const errs=[];
  const tryit=async(label,fn)=>{try{await fn();}catch(e){errs.push(e.message||label);}};
  await Promise.all([
    tryit('profiles',async()=>{S.profiles=await all('profiles','id,name,email,is_admin,created_at','created_at');}),
    tryit('designs',async()=>{S.designs=await all('designs','owner,id,name,updated_at','updated_at',20000);}),
    tryit('templates',async()=>{S.templates=await all('templates','id,name,category,lang,published,created_by,created_at','created_at');}),
    tryit('messages',async()=>{S.messages=await all('messages','id,created_at,user_id,name,email,topic,message,rating,status','created_at');}),
    tryit('hidden',async()=>{S.hidden=await all('hidden_templates','id,hidden_at','hidden_at');}),
    tryit('content',async()=>{S.content=await all('site_content','key,value,updated_at','updated_at');}),
    tryit('audit',async()=>{const r=await A.sb.from('admin_audit').select('*').order('at',{ascending:false}).limit(200);if(r.error)throw new Error('audit: '+r.error.message);S.audit=r.data||[];}),
    tryit('shares',async()=>{const r=await A.sb.from('design_shares').select('token',{count:'exact',head:true});if(r.error)throw new Error('shares: '+r.error.message);S.shares=r.count||0;}),
    tryit('likes',async()=>{const r=await A.sb.rpc('template_like_counts');if(r.error)throw new Error('likes: '+r.error.message);S.likes={};(r.data||[]).forEach(x=>{S.likes[x.template_id]=Number(x.n);});}),
    tryit('users',async()=>{
      S.usersNote='';
      const r=await A.sb.functions.invoke('admin-users',{body:{action:'list'}});
      if(r.error||!r.data||!r.data.users){S.users=[];S.usersNote='Sign-in details are unavailable right now, so activity and suspend status are hidden.';return;}
      S.users=r.data.users;
    })
  ]);
  /* merge login data into profiles */
  const byId={};S.users.forEach(u=>byId[u.id]=u);
  S.merged=S.profiles.map(p=>{const u=byId[p.id]||{};const banned=u.banned_until&&new Date(u.banned_until)>new Date();
    return{id:p.id,name:p.name||'',email:p.email||u.email||'',is_admin:!!p.is_admin,created_at:p.created_at||u.created_at,last:u.last_sign_in_at||null,confirmed:u.id?u.confirmed!==false:true,banned:!!banned,known:!!u.id};});
  S.emailOf={};S.merged.forEach(u=>S.emailOf[u.id]=u.email);
  S.loaded=true;S.errs=errs;return errs;
};
A.audit=async function(action,target,detail){
  try{if(!A.me)return;await A.sb.from('admin_audit').insert({admin_id:A.me.id,admin_email:A.me.email,action:String(action).slice(0,60),target:target?String(target).slice(0,200):null,detail:detail?String(detail).slice(0,400):null});}catch(e){}
};
A.adminCall=async function(body){
  const r=await A.sb.functions.invoke('admin-users',{body});
  if(r.error){let m=r.error.message||'Request failed.';try{if(r.error.context&&r.error.context.json){const j=await r.error.context.json();if(j&&j.error)m=j.error;}}catch(e){}throw new Error(m);}
  if(r.data&&r.data.error)throw new Error(r.data.error);return r.data;
};
})();

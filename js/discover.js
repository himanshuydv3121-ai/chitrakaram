/* Chitrakarm: finding templates faster.
   Search + filters (occasion, language, size, colour), favourites, recently used, and template packs.
   Loaded on the templates page and in the editor after every template script, so PW.TEMPLATES is complete.
   Favourites and recents live in the same preferences object as the theme (this device first, synced to the account after login). */
(function(){
const PW=window.PW;if(!PW||!PW.TEMPLATES)return;
const $=(s,r)=>(r||document).querySelector(s);

/* ---------- hooks other scripts can use when a template is opened in the editor ---------- */
const tlHooks=[];
PW.onTemplateLoaded=fn=>{tlHooks.push(fn);};
PW.templateLoaded=function(id,initial){tlHooks.forEach(f=>{try{f(id,!!initial);}catch(e){}});};

/* ---------- favourites + recents ---------- */
function uniq(a){const s=new Set(),o=[];(a||[]).forEach(x=>{if(typeof x==='string'&&x&&!s.has(x)){s.add(x);o.push(x);}});return o;}
function get(k){return uniq((PW.prefs()||{})[k]);}
PW.fav={
  list:()=>get('favs'),
  has:id=>get('favs').indexOf(id)>-1,
  toggle:function(id){let l=get('favs');const on=l.indexOf(id)>-1;l=on?l.filter(x=>x!==id):[id].concat(l).slice(0,300);PW.setPref('favs',l);document.dispatchEvent(new CustomEvent('pw-fav',{detail:{id:id,on:!on}}));return!on;}
};
PW.recent={
  list:()=>get('recent'),
  add:function(id){if(!id)return;const l=[id].concat(get('recent').filter(x=>x!==id)).slice(0,30);PW.setPref('recent',l);},
  clear:function(){PW.setPref('recent',[]);}
};
PW.onTemplateLoaded(id=>{PW.recent.add(id);});

/* the star on every template card */
PW.decorateCard=function(b,m){
  const s=document.createElement('span');s.className='fv';s.setAttribute('role','button');s.tabIndex=0;
  function paint(){const on=PW.fav.has(m.id);s.classList.toggle('on',on);s.textContent=on?'\u2605':'\u2606';s.setAttribute('aria-pressed',on);s.setAttribute('aria-label',(on?'Remove from favourites: ':'Add to favourites: ')+m.name);s.title=on?'Remove from favourites':'Save to favourites';}
  paint();
  const go=e=>{e.stopPropagation();e.preventDefault();const on=PW.fav.toggle(m.id);paint();if(PW.toast)PW.toast(on?'Saved to favourites':'Removed from favourites',1600);};
  s.onclick=go;s.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')go(e);};
  b.appendChild(s);
};
document.addEventListener('pw-fav',e=>{document.querySelectorAll('.fv').forEach(el=>{const card=el.closest('.tcard');if(card&&card._id===e.detail.id){el.classList.toggle('on',e.detail.on);el.textContent=e.detail.on?'\u2605':'\u2606';el.setAttribute('aria-pressed',e.detail.on);}});});

/* ---------- classification: occasion, size, colour ---------- */
const SIZES=[['portrait','Portrait post (4:5)'],['square','Square (1:1)'],['story','Story / Reel (9:16)'],['landscape','Landscape / thumbnail (16:9)'],['wide','Wide banner / cover']];
function sizeKey(m){const w=m.w||1080,h=m.h||1350,r=w/h;return r<=.6?'story':r<=.9?'portrait':r<=1.15?'square':r<=1.9?'landscape':'wide';}
const COLORS=[['red','Red','#E53935'],['orange','Orange','#FB8C00'],['yellow','Yellow / Gold','#FDD835'],['green','Green','#43A047'],['teal','Teal','#00897B'],['blue','Blue','#1E88E5'],['purple','Purple','#8E24AA'],['pink','Pink','#EC407A'],['dark','Black / Dark','#1b1b1f'],['light','White / Cream','#F5EFE0']];
function hexFam(hex){
  const m=/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(hex||'').trim());if(!m)return'';
  let h=m[1];if(h.length===3)h=h.replace(/./g,'$&$&');
  const r=parseInt(h.slice(0,2),16)/255,g=parseInt(h.slice(2,4),16)/255,b=parseInt(h.slice(4,6),16)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,c=mx-mn;let hue=0;
  if(c){hue=mx===r?((g-b)/c)%6:mx===g?(b-r)/c+2:(r-g)/c+4;hue=(hue*60+360)%360;}
  const s=c?c/(1-Math.abs(2*l-1)):0;
  if(l<.16)return'dark';
  if(s<.14)return l<.55?'dark':'light';
  if(l>.9&&c<.14){if(hue>=300&&hue<350)return'pink';if(hue>=240&&hue<300)return'purple';return'light';}
  if(hue<15||hue>=345)return'red';if(hue<45)return'orange';if(hue<70)return'yellow';if(hue<165)return'green';if(hue<200)return'teal';if(hue<255)return'blue';if(hue<300)return'purple';return'pink';
}
function colorOf(m){
  if(m._col!==undefined)return m._col;let fam='';
  try{
    if(m.color)fam=COLORS.some(c=>c[0]===m.color)?m.color:hexFam(m.color);
    else if(m.custom&&PW.CUSTOM&&PW.CUSTOM[m.id]&&PW.CUSTOM[m.id].design&&PW.CUSTOM[m.id].design.bg)fam=hexFam(PW.CUSTOM[m.id].design.bg.c1);
    else if(/^(m:|k:\d)/.test(m.id)&&PW.MPAL&&PW.MPAL[m.pal])fam=hexFam(PW.MPAL[m.pal].b1||PW.MPAL[m.pal].c1);
    else if(!/^(k:|c:|li:|m:)/.test(m.id)&&PW.PALETTES&&PW.PALETTES[m.pal])fam=hexFam(PW.PALETTES[m.pal].c1||PW.PALETTES[m.pal].bg);
  }catch(e){}
  return(m._col=fam);
}
function occInfo(m){
  if(m.occ==='custom'||!m.occ)return null;
  const K=PW.MK&&PW.MK.K;
  if(m.sec&&PW.LI)return{value:m.cat+'|'+m.occ,label:PW.LI.sections[m.sec-1],cat:m.cat};
  if(/^m:/.test(m.id)&&K&&K[m.occ])return{value:m.cat+'|'+m.occ,label:K[m.occ].label,cat:m.cat};
  if(/^k:/.test(m.id))return{value:m.cat+'|'+m.occ,label:m.cat==='Carousels'?'Choose Yourself carousels':m.cat,cat:m.cat};
  if(/^[a-z]+:[a-z]{2}:\d+:\d+$/.test(m.id))return{value:m.occ,label:m.name,cat:m.cat};
  return{value:m.cat+'|'+m.occ,label:m.name,cat:m.cat};
}

/* ---------- packs ---------- */
const PACKS=[];let packSeq=0;
PW.PACKS=PACKS;
PW.registerPack=function(def){if(PACKS.some(p=>p.id===def.id))return;PACKS.push(def);packSeq++;};
function occTest(list){const s=new Set(list);return m=>s.has(m.occ)&&/^[a-z]+:[a-z]{2}:\d+:\d+$/.test(m.id);}
if(PW.LI){
  PW.registerPack({id:'linkedin',name:'LinkedIn Productivity',icon:'\uD83D\uDCBC',desc:'100 ready-to-post LinkedIn cards on AI and digital productivity, in 10 sections. Change the words, keep the design.',test:m=>m.pack==='linkedin'});
  PW.LI.sections.forEach((s,i)=>PW.registerPack({id:'linkedin-'+(i+1),parent:'linkedin',name:s,icon:'',desc:'Posts '+(i*10+1)+' to '+(i*10+10)+' of the LinkedIn Productivity pack.',test:m=>m.pack==='linkedin'&&m.sec===i+1}));
}
[['diwali','Diwali Collection','\uD83E\uDE94','Lakshmi Puja, Dhanteras, Bhai Dooj and Diwali wishes, in every language.',['diwali']],
 ['holi','Holi Colours','\uD83C\uDFA8','Bright Holi greetings and party posters.',['holi']],
 ['eid','Eid & Ramadan','\uD83C\uDF19','Eid Mubarak and Ramadan posters.',['eid','ramadan']],
 ['navratri','Navratri, Durga Puja & Dussehra','\uD83C\uDFF9','Nine nights of garba, pandals and Vijayadashami.',['navratri','durga','dussehra','garba']],
 ['harvest','Harvest Festivals','\uD83C\uDF3E','Pongal, Onam, Baisakhi, Lohri and Makar Sankranti.',['pongal','onam','baisakhi','lohri','sankranti']],
 ['national','National Days','\uD83C\uDDEE\uD83C\uDDF3','Independence Day, Republic Day and Gandhi Jayanti.',['independence','republic','gandhi']],
 ['family','Family Celebrations','\uD83C\uDF82','Birthdays, weddings, engagements, anniversaries and baby showers.',['birthday','wedding','engagement','anniversary','babyshower','housewarming']],
 ['shop','Shop & Business Promos','\uD83D\uDECD\uFE0F','Sale, grand opening, hiring, offers and launches.',['sale','opening','hiring','offer','launch','comingsoon']],
 ['school','School & Education','\uD83C\uDF93','Admissions, annual day, toppers, workshops and teachers.',['admission','annualday','topper','workshop','teachers','childrens']]
].forEach(p=>PW.registerPack({id:p[0],name:p[1],icon:p[2],desc:p[3],test:occTest(p[4])}));
PW.registerPack({id:'carousels',name:'Choose Yourself Carousels',icon:'\uD83D\uDCDA',desc:'Seven-slide carousels. Every slide of a set matches.',test:m=>m.cat==='Carousels'});
PW.registerPack({id:'stillform',name:'Stillform Lifestyle',icon:'\uD83C\uDF3F',desc:'Calm, minimal lifestyle posts with photo backgrounds.',test:m=>m.cat==='Lifestyle'});
PW.registerPack({id:'stories',name:'Fashion Stories',icon:'\uD83D\uDC57',desc:'Tall 9:16 stories for clothing and shop launches.',test:m=>m.cat==='Fashion Stories'});

/* ---------- indexes ---------- */
let sig='',byIdMap=null,facetCache=null,packCache={};
function signature(){const M=PW.TEMPLATES;return M.length+'|'+(M[0]&&M[0].id)+'|'+(M[M.length-1]&&M[M.length-1].id)+'|'+packSeq;}
function ensure(){const s=signature();if(s!==sig||!byIdMap){sig=s;byIdMap=new Map(PW.TEMPLATES.map(m=>[m.id,m]));facetCache=null;packCache={};}}
const reload=PW.reloadCustom;
if(reload)PW.reloadCustom=async function(){const r=await reload.apply(this,arguments);sig='';byIdMap=null;return r;};
function packMembers(id){ensure();if(packCache[id])return packCache[id];const p=PACKS.find(x=>x.id===id);return(packCache[id]=p?PW.TEMPLATES.filter(m=>{try{return p.test(m);}catch(e){return false;}}):[]);}
PW.packMembers=packMembers;
function facets(){
  ensure();if(facetCache)return facetCache;
  const occ=new Map(),size={},color={},cats=new Map();
  PW.TEMPLATES.forEach(m=>{
    const o=occInfo(m);if(o){const e=occ.get(o.value)||(occ.set(o.value,{value:o.value,label:o.label,cat:o.cat,n:0}),occ.get(o.value));e.n++;}
    const s=sizeKey(m);size[s]=(size[s]||0)+1;const c=colorOf(m);if(c)color[c]=(color[c]||0)+1;
  });
  return(facetCache={occ:[...occ.values()],size:size,color:color});
}
PW.discover={facets:facets,sizes:SIZES,colors:COLORS,sizeKey:sizeKey,colorOf:colorOf,occInfo:occInfo};

/* ---------- the filter itself ---------- */
function hay(m){
  if(m._hs)return m._hs;
  const o=occInfo(m),sz=sizeKey(m),szl=(SIZES.find(x=>x[0]===sz)||[])[1]||'',col=colorOf(m),cl=(COLORS.find(x=>x[0]===col)||[])[1]||'';
  const lang=(PW.LANGS[m.lang]||{}).label||'';
  return(m._hs=[m.name,m.cat,m.occ,o&&o.label,m.tags,lang,szl,cl,m.pack?'pack linkedin productivity':'',m.author].filter(Boolean).join(' ').toLowerCase());
}
PW.filterTemplates=function(f){
  f=f||{};ensure();
  const q=(f.q||'').toLowerCase().trim(),toks=q?q.split(/\s+/):[];
  let src;
  if(f.pack)src=packMembers(f.pack);
  else if(f.view==='fav')src=PW.fav.list().map(id=>byIdMap.get(id)).filter(Boolean);
  else if(f.view==='recent')src=PW.recent.list().map(id=>byIdMap.get(id)).filter(Boolean);
  else src=PW.TEMPLATES;
  if(f.pack&&f.view==='fav'){const s=new Set(PW.fav.list());src=src.filter(m=>s.has(m.id));}
  const r=src.filter(m=>(!f.cat||m.cat===f.cat)&&(!f.lang||m.lang===f.lang)&&(f.sort!=='member'||m.custom)
    &&(!f.occ||m.occ===f.occ||(m.cat+'|'+m.occ)===f.occ)&&(!f.size||sizeKey(m)===f.size)&&(!f.color||colorOf(m)===f.color)
    &&(!toks.length||toks.every(t=>hay(m).indexOf(t)>-1)));
  if(f.sort==='liked'){const n=(PW.likes&&PW.likes.n)||{};r.sort((a,b)=>(n[b.id]||0)-(n[a.id]||0));}
  return r;
};

/* ---------- the filter panel (templates page and editor) ---------- */
const FKEYS=['cat','lang','q','sort','occ','size','color','view','pack'];
PW.discover.params=function(f){const p=new URLSearchParams();FKEYS.forEach(k=>{if(f[k])p.set(k,f[k]);});return p;};
PW.discover.readParams=function(f,P){FKEYS.forEach(k=>{if(P.get(k)!==null)f[k]=P.get(k);});return f;};
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e;}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

/* mount(root, f, {onChange, onReset, compact}) builds the extra filters into root. f is the page's filter object. */
PW.discover.mount=function(root,f,opt){
  opt=opt||{};root.classList.add('dx');if(opt.compact)root.classList.add('dx-compact');root.innerHTML='';
  const views=el('div','dx-views chips'),packs=el('div','dx-packs'),info=el('div','dx-info'),row=el('div','dx-row');
  const selOcc=el('select'),selSize=el('select'),colors=el('div','dx-colors'),clear=el('button','minibtn dx-clear','Clear filters');
  selOcc.setAttribute('aria-label','Occasion');selSize.setAttribute('aria-label','Size');colors.setAttribute('role','group');colors.setAttribute('aria-label','Colour');clear.type='button';
  root.append(views,packs,info,row);row.append(selOcc,selSize,colors,clear);
  function chg(){paint();if(opt.onChange)opt.onChange();}
  function paint(){
    ensure();
    /* view chips */
    const nf=PW.fav.list().length,nr=PW.recent.list().length;
    views.innerHTML='';
    [['','All templates'],['fav','\u2605 Favourites'+(nf?' ('+nf+')':'')],['recent','\uD83D\uDD58 Recently used'+(nr?' ('+nr+')':'')]].forEach(v=>{
      const b=el('button','chip'+((f.view||'')===v[0]?' on':''),esc(v[1]));b.type='button';b.setAttribute('aria-pressed',(f.view||'')===v[0]);b.onclick=()=>{f.view=v[0];chg();};views.appendChild(b);});
    /* packs */
    packs.innerHTML='';
    const label=el('span','dx-lbl','Packs');packs.appendChild(label);
    PACKS.filter(p=>!p.parent).forEach(p=>{const n=packMembers(p.id).length;if(!n)return;
      const on=f.pack===p.id||(f.pack&&(PACKS.find(x=>x.id===f.pack)||{}).parent===p.id);
      const b=el('button','chip dx-pack'+(on?' on':''),(p.icon?p.icon+' ':'')+esc(p.name)+' <small>'+n.toLocaleString('en-IN')+'</small>');b.type='button';b.setAttribute('aria-pressed',on);
      b.onclick=()=>{f.pack=on&&f.pack===p.id?'':p.id;chg();};packs.appendChild(b);});
    /* pack info + sub packs */
    info.innerHTML='';const cur=PACKS.find(p=>p.id===f.pack);
    if(cur){const top=cur.parent?PACKS.find(p=>p.id===cur.parent):cur;
      info.appendChild(el('p','dx-desc','<b>'+esc(top.name)+'</b> \u2014 '+esc(cur.desc||top.desc||'')));
      const subs=PACKS.filter(p=>p.parent===top.id);
      if(subs.length){const sr=el('div','chips dx-subs');const all=el('button','chip'+(cur===top?' on':''),'All '+packMembers(top.id).length);all.type='button';all.onclick=()=>{f.pack=top.id;chg();};sr.appendChild(all);
        subs.forEach((s,i)=>{const b=el('button','chip'+(cur===s?' on':''),(i+1)+'. '+esc(s.name));b.type='button';b.onclick=()=>{f.pack=s.id;chg();};sr.appendChild(b);});info.appendChild(sr);}}
    /* occasion (limited to the chosen category) */
    const fc=facets();let occs=fc.occ.filter(o=>!f.cat||o.cat===f.cat);
    const order=PW.CATEGORIES.map(c=>c[0]);occs.sort((a,b)=>order.indexOf(a.cat)-order.indexOf(b.cat)||a.label.localeCompare(b.label));
    let h='<option value="">Any occasion</option>',lastCat='';
    occs.forEach(o=>{if(!f.cat&&o.cat!==lastCat){if(lastCat)h+='</optgroup>';h+='<optgroup label="'+esc(o.cat)+'">';lastCat=o.cat;}h+='<option value="'+esc(o.value)+'">'+esc(o.label)+'</option>';});
    if(lastCat)h+='</optgroup>';selOcc.innerHTML=h;
    if(f.occ&&!occs.some(o=>o.value===f.occ)){selOcc.insertAdjacentHTML('beforeend','<option value="'+esc(f.occ)+'">'+esc(f.occ)+'</option>');}
    selOcc.value=f.occ||'';
    selSize.innerHTML='<option value="">Any size</option>'+SIZES.filter(s=>fc.size[s[0]]).map(s=>'<option value="'+s[0]+'">'+s[1]+'</option>').join('');selSize.value=f.size||'';
    /* colours */
    colors.innerHTML='';
    COLORS.forEach(c=>{if(!fc.color[c[0]])return;const b=el('button','dx-sw'+(f.color===c[0]?' on':''));b.type='button';b.style.background=c[2];b.title=c[1]+' ('+fc.color[c[0]]+')';b.setAttribute('aria-label','Colour: '+c[1]);b.setAttribute('aria-pressed',f.color===c[0]);
      b.onclick=()=>{f.color=f.color===c[0]?'':c[0];chg();};colors.appendChild(b);});
    const active=FKEYS.some(k=>f[k]);clear.style.display=active?'':'none';
  }
  selOcc.onchange=()=>{f.occ=selOcc.value;chg();};selSize.onchange=()=>{f.size=selSize.value;chg();};
  clear.onclick=()=>{FKEYS.forEach(k=>{f[k]='';});if(opt.onReset)opt.onReset();chg();};
  document.addEventListener('pw-fav',()=>{if(f.view==='fav'||true)paint();});
  paint();
  return{refresh:paint};
};
})();

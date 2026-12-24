/* Chitrakarm: "Find a tool" search for the editor.
   Reads the editor page itself (left tabs, edit-panel groups, toolbar, menus, top bar), so every tool is found and shows its path,
   e.g. "Edit panel > Adjust > Light > Brightness". Picking a result opens that panel and highlights the control.
   Plain words work too ("make it brighter", "remove background") through the SYN list below and the feature list (registry.js).
   Plugs into the Ctrl K bar in editor.js through PW.toolSearch.query(text). */
(function(){
const PW=window.PW,E=PW&&PW.E;if(!E)return;
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[].slice.call((r||document).querySelectorAll(s));
const T=e=>(e.textContent||'').replace(/\s+/g,' ').trim();
const mobile=()=>matchMedia('(max-width:1000px)').matches;

/* plain-language words people use. [pattern on "name path", extra words] */
const SYN=[
 [/brightness/,'brighter lighter darker dim lighten brighten light'],[/exposure/,'overexposed underexposed light'],[/contrast/,'punchy flat dull'],[/saturation|vibrance/,'colourful colorful vivid dull muted faded colour color'],
 [/sharpen/,'crisp clear blurry fix focus sharp'],[/^blur|\bblur\b/,'soften smooth background blurry'],[/background remover/,'cut out remove bg transparent erase background cutout'],
 [/magic eraser|object remover/,'erase delete remove object person unwanted'],[/skin smoothing/,'smooth face blemish pimples acne beauty airbrush'],[/spot heal/,'pimple spot blemish scar fix'],
 [/teeth/,'smile whiten white teeth'],[/red eye/,'eyes flash'],[/liquify/,'slim reshape warp push pull'],[/smudge/,'blend smear'],[/clone/,'copy stamp duplicate area'],
 [/crop canvas|^crop/,'cut trim cut out frame resize'],[/canvas size|magic resize/,'resize dimensions width height size convert instagram story whatsapp youtube facebook'],
 [/opacity/,'transparent transparency fade see through'],[/blend/,'mix multiply overlay screen'],[/mask/,'shape crop circle round cut'],[/drop shadow|shadow/,'shadow depth'],
 [/glow/,'neon light shine'],[/vignette/,'dark corners edges'],[/grain|noise/,'film texture noisy'],[/temperature|tint/,'warm cool yellow blue white balance'],
 [/hue/,'colour color change rainbow'],[/straighten|rotate|skew/,'tilt turn angle rotate'],[/flip/,'mirror'],[/layer/,'order front back stack'],
 [/download|export/,'save png jpg pdf print image file'],[/\bsave\b/,'store keep my designs cloud'],[/share/,'whatsapp send link'],[/undo/,'back mistake'],[/redo/,'forward'],
 [/upload|add image|picture|photo/,'add photo image logo picture gallery'],[/heading|subheading|script|text/,'words font title write letters'],[/hindi|हिन्दी/,'devanagari hindi marathi'],
 [/frame|border/,'photo frame border edge'],[/sticker|emoji/,'emoji icons stickers fun'],[/gradient/,'colour blend fade'],[/shape|rectangle|circle|ring|line|star|heart/,'box round shapes'],
 [/brand/,'logo colours fonts company'],[/history|version/,'restore previous older undo'],[/template/,'ready made design poster'],[/quick edit/,'phone tap edit text'],
 [/filter|looks|vintage|black & white|noir/,'effect instagram preset style old'],[/curves|levels|colour mixer|grading/,'advanced tone colour']];
const SKIP_BTN=/^(\u2715|x|\u00d7|\u2630)$/i;

function clean(s){return String(s||'').replace(/\s+/g,' ').replace(/^(Add|Open|Toggle)\s+(?=\S)/,function(m){return m;}).trim();}
function kbdSplit(btn){const k=$('kbd',btn);const t=T(btn);return k?t.replace(T(k),'').trim():t;}
let IDX=null;
function add(name,path,kind,el,extra){name=clean(name);if(!name||name.length>46||SKIP_BTN.test(name)||!/[A-Za-z\u0900-\u097F]{2}/.test(name))return;
  const key=(path.join('>')+'>'+name).toLowerCase();if(IDX._seen.has(key))return;IDX._seen.add(key);
  IDX.push(Object.assign({name:name,path:path,kind:kind,el:el,kw:''},extra||{}));}

function scan(){
  IDX=[];IDX._seen=new Set();
  /* 1. left tabs and their contents */
  const tabs={};$$('.ed-tabs button[data-tab]').forEach(b=>{tabs[b.dataset.tab]=T(b);});
  Object.keys(tabs).forEach(id=>{
    if(id==='edit'){add('Edit panel (adjust, filters, effects, layers)',[],'tab',$('.ed-tabs [data-tab=edit]'),{tab:id,kw:'properties right panel settings'});return;}
    add(tabs[id]+' tab',[],'tab',$('.ed-tabs [data-tab='+id+']'),{tab:id});
    const p=$('[data-panel='+id+']');if(!p||id==='templates')return;
    let head='',count=0;
    $$('.panel-h,summary,button,input[placeholder],select',p).forEach(e=>{
      if(count>140)return;
      if(e.matches('.panel-h,summary')){head=T(e);add(head,[tabs[id]+' tab'],'panel',e,{tab:id});return;}
      let n=e.getAttribute('aria-label')||e.title||(e.tagName==='INPUT'?e.getAttribute('placeholder'):'')||T(e);
      n=clean(n);if(e.closest('.minibtn')&&!n)return;
      if(!/[A-Za-z\u0900-\u097F]{3}/.test(n))return;
      const dt=e.closest('details'),h2=dt&&$('summary',dt)?T($('summary',dt)):'';
      add(n,[tabs[id]+' tab'].concat(h2?[h2]:[]),'panel',e,{tab:id});count++;});
  });
  /* templates tab: written by hand because its filters are built on demand */
  [['Search templates',['Templates tab'],'#tQ','search find poster'],['Filter templates by occasion, language, size or colour',['Templates tab'],'#tDx','filter occasion language size colour'],
   ['Favourite templates',['Templates tab','Favourites'],'#tDx','saved starred'],['Recently used templates',['Templates tab','Recently used'],'#tDx','history last used'],['Template packs',['Templates tab','Packs'],'#tDx','linkedin diwali collection set'],['Template language',['Templates tab'],'#tLang','hindi tamil english'],['Template category',['Templates tab'],'#tCat','festival birthday business']]
   .forEach(x=>add(x[0],x[1],'panel',$(x[2]),{tab:'templates',kw:x[3]}));
  /* 2. edit panel groups */
  $$('#groups .grp[data-g]').forEach(g=>{
    const gt=T($('summary',g)),base=['Edit panel',gt];let head='';
    add(gt,['Edit panel'],'group',g,{group:g});
    $$('.panel-h,label,button,select,summary',g).forEach(e=>{
      if(e.tagName==='SUMMARY')return;
      if(e.closest('.lyrs')||e.closest('.hslb')&&!e.closest('.hslb[data-b=red]'))return;
      if(e.matches('.panel-h')){head=T(e);add(head,['Edit panel',gt],'group',e,{group:g});return;}
      const path=base.concat(head&&head!==gt?[head]:[]);
      if(e.tagName==='LABEL'){const n=T(e);if(n&&!e.querySelector('select,input')||n){add(n,path,'group',e.closest('.row')||e,{group:g});}return;}
      if(e.tagName==='SELECT'){const l=e.id&&$('label[for='+e.id+']',g)||(e.previousElementSibling&&e.previousElementSibling.tagName==='LABEL'?e.previousElementSibling:null);if(l)return;add(e.getAttribute('aria-label')||'',path,'group',e,{group:g});return;}
      let n=e.getAttribute('aria-label')||e.title||T(e);n=n.replace(/[\u2606\u2605]/g,'').trim();
      add(n,path,'group',e,{group:g});});
  });
  /* 3. toolbar */
  $$('[data-tool]').forEach(b=>{const t=(b.title||b.getAttribute('aria-label')||T(b)),m=/\(([A-Z])\)\s*$/.exec(t);
    add(t.replace(/\s*\([A-Z]\)\s*$/,''),['Toolbar (beside the canvas)'],'tool',b,{kw:(m?'shortcut key '+m[1]:'')+' tool'});});
  /* 4. menu bar */
  $$('#menubar .mn').forEach(mn=>{const top=T($(':scope>button',mn));$$('.mnpop button',mn).forEach(b=>add(kbdSplit(b),['Menu bar',top],'menu',b,{menu:mn}));});
  /* 5. top bar buttons */
  [['#undo','Undo'],['#redo','Redo'],['#saveBtn','Save to My designs'],['#shareBtn','Share'],['#expBtn','Export options'],['#dlBtn','Download'],['#pubBtn','Publish as template'],['#histBtn','Version history'],['#qeBtn','Quick edit (phones)'],['#safeBtn','YouTube safe zone']]
   .forEach(x=>{const b=$(x[0]);if(b)add(x[1],['Top bar'],'top',b);});
  /* keywords from the plain-language list and from the feature list */
  const reg=(PW.registry||[]).filter(r=>r.status==='working');
  IDX.forEach(en=>{const hay=(en.name+' '+en.path.join(' ')).toLowerCase();SYN.forEach(s=>{if(s[0].test(hay))en.kw+=' '+s[1];});
    reg.forEach(r=>{const n=r.name.toLowerCase();if(n.length>3&&hay.indexOf(n.split(/[,(:]/)[0].trim())>-1)en.kw+=' '+r.desc.toLowerCase();});
    en.hay=(en.name+' '+en.path.join(' ')+' '+en.kw).toLowerCase();en.words=en.hay.split(/[^a-z0-9\u0900-\u097F]+/).filter(Boolean);en.nm=en.name.toLowerCase();en.nw=en.nm.split(/[^a-z0-9\u0900-\u097F]+/).filter(Boolean);});
  /* features that exist in the feature list but have no matching control: still findable, they just show where to look */
  reg.forEach(r=>{const n=r.name.toLowerCase().split(/[,(:]/)[0].trim();const sw=n.split(/[^a-z0-9]+/).filter(w=>w.length>=4&&!STOP.has(w));if(IDX.some(e=>e.nm.indexOf(n)>-1||n.indexOf(e.nm)>-1&&e.nm.length>5||sw.some(w=>e.nw.indexOf(w)>-1)))return;
    const en={name:r.name,path:[String(r.ui||'See the feature list').replace(/Properties panel/g,'Edit panel')],kind:'info',el:null,kw:r.desc};en.hay=(r.name+' '+r.desc+' '+(r.ui||'')).toLowerCase();en.words=en.hay.split(/[^a-z0-9]+/).filter(Boolean);en.nm=r.name.toLowerCase();en.nw=en.nm.split(/[^a-z0-9]+/).filter(Boolean);IDX.push(en);});
  IDX.at=Date.now();return IDX;
}
function lev1(a,b){if(a===b)return true;if(a.length===b.length){for(let i=0;i<a.length-1;i++)if(a[i]!==b[i]){if(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))return true;break;}}if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i);}
function tokMatch(tok,words){let best=0;for(const w of words){if(w===tok)return 3;if(w.indexOf(tok)===0)best=Math.max(best,2);else if(tok.length>=4&&w.length>=4&&lev1(tok,w))best=Math.max(best,1);else if(tok.length>=4&&w.indexOf(tok)>-1)best=Math.max(best,1);}return best;}
const STOP=new Set(['the','a','an','to','how','do','i','can','my','it','make','where','is','of','in','on','for','and','or','add','use','find','tool','change','set','want']);
function query(q){
  q=String(q||'').toLowerCase().trim();if(q.length<2)return[];
  let toks=q.split(/[^a-z0-9\u0900-\u097F]+/).filter(Boolean);const sig=toks.filter(t=>!STOP.has(t));if(sig.length)toks=sig;
  if(!IDX||!IDX.every(e=>e.kind==='info'||!e.el||document.contains(e.el)))scan();
  const out=[];
  IDX.forEach(en=>{let s=0;for(const t of toks){const nm=tokMatch(t,en.nw),hy=tokMatch(t,en.words);if(!nm&&!hy){s=-1;break;}s+=nm*6+hy*2;}
    if(s<0)return;if(en.nm===q)s+=30;else if(en.nm.indexOf(q)===0)s+=12;
    s-=en.name.length*.08;s+=({tab:1,panel:0,group:1,tool:2,menu:-1,top:1,info:-3})[en.kind]||0;out.push({en:en,s:s});});
  out.sort((a,b)=>b.s-a.s);
  return out.slice(0,14).map(o=>({t:o.en.name,path:o.en.path.join(' \u203A '),norm:o.en.nm,hint:o.en.kind==='info'?'where to look':'go to tool',f:()=>go(o.en)}));
}
/* ---------- take the user there ---------- */
function reveal(el){ /* scroll only the panel that holds the control, not the whole page (except on phones, where the page is the panel) */
  let p=el.parentElement;while(p&&p!==document.body){const o=getComputedStyle(p).overflowY;if((o==='auto'||o==='scroll')&&p.scrollHeight>p.clientHeight+4){const r=el.getBoundingClientRect(),q=p.getBoundingClientRect();p.scrollTo({top:p.scrollTop+(r.top-q.top)-q.height/2+r.height/2,behavior:'smooth'});return;}p=p.parentElement;}
  if(mobile())try{el.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}}
function flash(el){if(!el)return;$$('.ts-hl').forEach(x=>x.classList.remove('ts-hl'));el.classList.add('ts-hl');reveal(el);setTimeout(()=>el.classList.remove('ts-hl'),4500);}
function go(en){
  if(en.kind==='info'){PW.toast('Where to look: '+(en.path.join(' \u203A ')||'see the feature list'),6000);return;}
  if(!en.el||!document.contains(en.el)){scan();}
  const el=en.el;if(!el)return;const where=en.path.concat([en.name]).join(' \u203A ');
  if(en.kind==='tab'){if(en.tab==='edit'&&!mobile()){flash($('#groups'));PW.toast('The Edit panel is the right-hand side of the editor.',4000);return;}E.setTab(en.tab);flash(el);PW.toast('Opened: '+where,3000);return;}
  if(en.kind==='panel'){E.setTab(en.tab);setTimeout(()=>{flash(el);},120);PW.toast(where,4500);return;}
  if(en.kind==='group'){
    if(mobile())E.setTab('edit');
    const g=en.group;if(g){g.open=true;}
    setTimeout(()=>{flash(el);},120);
    PW.toast(g&&g.classList.contains('dis')?'Select a layer first, then use: '+where:where,5500);return;}
  if(en.kind==='tool'){flash(el);PW.toast(where+'. Click it to switch tools.',4500);el.click();return;}
  if(en.kind==='menu'){const mn=en.menu;$$('.mn.open').forEach(m=>m.classList.remove('open'));mn.classList.add('open');flash(el);PW.toast(where,5000);return;}
  if(en.kind==='top'){flash(el);PW.toast('It is here, in the top bar: '+en.name,4000);return;}
}
PW.toolSearch={query:query,rescan:scan,count:()=>(IDX||scan()).length};
/* first-time hint, once */
setTimeout(()=>{try{if(localStorage.getItem('pw_ts_hint'))return;localStorage.setItem('pw_ts_hint','1');PW.toast('Cannot find a tool? Tap \u201cFind a tool\u201d at the top, or press Ctrl K, and type what you want to do.',7000);}catch(e){}},5000);
})();

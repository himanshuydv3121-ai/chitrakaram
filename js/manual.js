/* Chitrakarm: renders the user manual on the About page (#manual).
   English and Hindi, contents list, search, and a print layout (about.html?print=en or ?print=hi) used to make the PDFs. */
(function(){
const M=window.PW&&PW.MANUAL;const root=document.getElementById('manual');if(!M||!root)return;
const P=new URLSearchParams(location.search),printLang=P.get('print');
let lang=printLang==='hi'||printLang==='en'?printLang:'en';
if(!printLang){try{const s=localStorage.getItem('pw_manual_lang');if(s==='hi'||s==='en')lang=s;}catch(e){}}
const L=i=>lang==='hi'?1:0;
const UI={en:{h:'User manual',sub:'Everything on the site, step by step. Choose a language, search, or pick a section.',search:'Search the manual',none:'Nothing found. Try another word, or use Contact to ask us.',toc:'Contents',pdf:'Download PDF',top:'Back to contents',upd:'Last updated ',cover:'User manual',match:n=>n+(n===1?' section matches':' sections match')},
 hi:{h:'यूज़र मैन्युअल',sub:'साइट की हर चीज़, कदम-दर-कदम। भाषा चुनें, खोजें, या कोई भाग चुनें।',search:'मैन्युअल में खोजें',none:'कुछ नहीं मिला। कोई और शब्द आज़माएँ, या Contact से हमसे पूछें।',toc:'विषय-सूची',pdf:'PDF डाउनलोड करें',top:'विषय-सूची पर लौटें',upd:'आख़िरी अपडेट: ',cover:'यूज़र मैन्युअल',match:n=>n+' भाग मिले'}};
const text=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.toLowerCase();};
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function render(){
  const u=UI[lang],i=L();
  if(lang==='hi'&&!document.getElementById('mnFont')){const l=document.createElement('link');l.id='mnFont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap';document.head.appendChild(l);}
  root.setAttribute('lang',lang==='hi'?'hi':'en');root.classList.toggle('mn-print',!!printLang);
  root.innerHTML=
   (printLang?'<div class="mn-cover"><div class="mn-cover-mark">Chitrakaram \u00b7 चित्रकार्म</div><h1>'+esc(u.cover)+'</h1><p>'+esc(u.upd)+esc(M.updated)+'</p></div>':'')+
   '<div class="wrap"><div class="mn-head"><div><h2 id="mnTitle">'+esc(u.h)+'</h2><p class="mn-sub">'+esc(u.sub)+'</p></div>'+
   '<div class="mn-tools"><div class="mn-lang" role="group" aria-label="Language"><button type="button" data-l="en" aria-pressed="'+(lang==='en')+'">English</button><button type="button" data-l="hi" aria-pressed="'+(lang==='hi')+'">\u0939\u093f\u0928\u094d\u0926\u0940</button></div>'+
   '<a class="btn sec sm" href="manual/chitrakaram-user-manual-'+lang+'.pdf" download>\u2b07 '+esc(u.pdf)+'</a></div></div>'+
   '<label class="mn-search"><span class="sr">'+esc(u.search)+'</span><input id="mnQ" type="search" placeholder="\ud83d\udd0d '+esc(u.search)+'" autocomplete="off"></label><p class="mn-count" id="mnCount" aria-live="polite"></p>'+
   '<div class="mn-grid"><nav class="mn-toc" aria-label="'+esc(u.toc)+'" id="mnToc"><h3>'+esc(u.toc)+'</h3><ol>'+M.sections.map((s,n)=>'<li><a href="#mn-'+s.id+'">'+s.icon+' '+esc(s.t[i])+'</a></li>').join('')+'</ol></nav>'+
   '<div class="mn-body" id="mnBody">'+M.sections.map((s,n)=>'<section class="mn-sec" id="mn-'+s.id+'" data-i="'+n+'"><h3><span class="mn-n">'+(n+1)+'</span> '+s.icon+' '+esc(s.t[i])+'</h3>'+s.b[i]+'<p class="mn-top"><a href="#mnTitle">\u2191 '+esc(u.top)+'</a></p></section>').join('')+'<p class="mn-none" id="mnNone" hidden>'+esc(u.none)+'</p></div></div></div>';
  root.querySelectorAll('.mn-lang button').forEach(b=>b.onclick=()=>{lang=b.dataset.l;try{localStorage.setItem('pw_manual_lang',lang);}catch(e){}const q=document.getElementById('mnQ').value;render();const n=document.getElementById('mnQ');n.value=q;filter();});
  document.getElementById('mnQ').addEventListener('input',filter);
  idx=M.sections.map(s=>(s.t[i]+' '+text(s.b[i])).toLowerCase());
}
let idx=[];
function filter(){
  const q=document.getElementById('mnQ').value.toLowerCase().trim(),toks=q.split(/\s+/).filter(Boolean),cnt=document.getElementById('mnCount'),secs=[...root.querySelectorAll('.mn-sec')],lis=[...root.querySelectorAll('#mnToc li')];let n=0;
  secs.forEach((s,k)=>{const ok=!toks.length||toks.every(t=>idx[k].indexOf(t)>-1);s.hidden=!ok;lis[k].hidden=!ok;if(ok)n++;});
  document.getElementById('mnNone').hidden=n>0;cnt.textContent=toks.length?UI[lang].match(n):'';
}
render();
if(printLang)document.body.classList.add('print-manual');
/* open a section directly: about.html#mn-brand */
if(location.hash&&/^#mn-/.test(location.hash)){setTimeout(()=>{const t=document.querySelector(location.hash);if(t)t.scrollIntoView();},200);}
})();

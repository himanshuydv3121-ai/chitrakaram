/* Chitrakarm: festival calendar.
   Shows the next Indian festivals and events on the homepage, each with matching templates.
   Fixed-date events (Republic Day, Christmas...) work for any year. Lunar festivals (Diwali, Holi, Eid...) move every year,
   so their dates are listed below for 2026-27 and must be refreshed once a year. Dates marked ~ depend on moon sighting and can differ by a day. */
(function(){
const PW=window.PW;if(!PW)return;
/* [month, day, name, hindi, emoji, filter] filter = {occ} or {q} */
const FIXED=[
 [1,1,'New Year','नया साल','🎆',{occ:'newyear'}],
 [1,26,'Republic Day','गणतंत्र दिवस','🇮🇳',{occ:'republic'}],
 [2,14,"Valentine's Day",'वैलेंटाइन डे','❤️',{occ:'valentine'}],
 [3,8,"Women's Day",'महिला दिवस','👩',{occ:'womens'}],
 [6,21,'Yoga Day','योग दिवस','🧘',{occ:'yoga'}],
 [8,15,'Independence Day','स्वतंत्रता दिवस','🇮🇳',{occ:'independence'}],
 [9,5,"Teachers' Day",'शिक्षक दिवस','🍎',{occ:'teachers'}],
 [10,2,'Gandhi Jayanti','गांधी जयंती','🕊️',{occ:'gandhi'}],
 [11,14,"Children's Day",'बाल दिवस','🎈',{occ:'childrens'}],
 [12,25,'Christmas','क्रिसमस','🎄',{occ:'christmas'}]];
/* [year, month, day, name, hindi, emoji, filter, approx] lunar / calendar-dependent */
const MOVING=[
 [2027,1,14,'Lohri','लोहड़ी','🔥',{occ:'lohri'}],
 [2027,1,15,'Makar Sankranti & Pongal','मकर संक्रांति','🪁',{occ:'sankranti'},1],
 [2027,2,11,'Vasant Panchami','वसंत पंचमी','🌼',{q:'vasant'}],
 [2027,3,6,'Maha Shivaratri','महाशिवरात्रि','🔱',{q:'shivaratri'}],
 [2027,3,10,'Eid al-Fitr','ईद','🌙',{occ:'eid'},1],
 [2027,3,22,'Holi','होली','🎨',{occ:'holi'}],
 [2027,4,7,'Ugadi & Gudi Padwa','उगादी','🌿',{q:'ugadi'}],
 [2027,4,14,'Baisakhi','बैसाखी','🌾',{occ:'baisakhi'}],
 [2027,4,15,'Ram Navami','राम नवमी','🏹',{q:'ram navami'}],
 [2027,5,9,"Mother's Day",'मदर्स डे','💐',{occ:'mothers'}],
 [2027,5,17,'Eid al-Adha','बकरीद','🌙',{occ:'eid'},1],
 [2027,5,20,'Buddha Purnima','बुद्ध पूर्णिमा','☸️',{q:'buddha'}],
 [2027,8,17,'Raksha Bandhan','रक्षा बंधन','🧵',{occ:'rakhi'}],
 [2027,8,25,'Janmashtami','जन्माष्टमी','🦚',{occ:'janmashtami'},1],
 [2027,9,4,'Ganesh Chaturthi','गणेश चतुर्थी','🐘',{occ:'ganesh'}],
 [2027,9,12,'Onam','ओणम','🌸',{occ:'onam'}],
 [2027,9,30,'Navratri begins','नवरात्रि','🪔',{occ:'navratri'}],
 [2027,10,7,'Durga Ashtami','दुर्गा अष्टमी','🙏',{occ:'durga'}],
 [2027,10,9,'Dussehra','दशहरा','🏹',{occ:'dussehra'}],
 [2027,10,18,'Karwa Chauth','करवा चौथ','🌕',{q:'karwa'}],
 [2027,10,27,'Dhanteras','धनतेरस','🪙',{occ:'diwali'}],
 [2027,10,29,'Diwali','दीपावली','🪔',{occ:'diwali'}],
 [2027,10,31,'Bhai Dooj','भाई दूज','👫',{occ:'diwali'}],
 [2027,11,4,'Chhath Puja','छठ पूजा','🌅',{q:'chhath'}],
 [2027,11,14,'Guru Nanak Jayanti','गुरु नानक जयंती','🙏',{occ:'gurpurab'}]];
/* last year the lunar list covers, shown to the owner in the console when it runs out */
const MOVING_THROUGH=2027;

function istToday(){const s=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'}).split('-');return Date.UTC(+s[0],+s[1]-1,+s[2]);}
function mkDate(y,m,d){return Date.UTC(y,m-1,d);}
/* the 2nd Sunday of May is computed, so Mother's Day also works outside the list */
function nthSun(y,m,n){const f=new Date(Date.UTC(y,m-1,1)).getUTCDay();return 1+((7-f)%7)+(n-1)*7;}
PW.festivals=function(opt){
  opt=opt||{};const t=istToday(),y0=new Date(t).getUTCFullYear(),out=[],seen=new Set();
  function add(ts,name,hi,emo,flt,approx){if(ts<t)return;if(!PW.filterTemplates(flt).length)return;/* never promote an event we have no templates for */const k=name+ts;if(seen.has(k))return;seen.add(k);out.push({ts:ts,days:Math.round((ts-t)/864e5),name:name,hi:hi,emoji:emo,filter:flt,approx:!!approx});}
  FIXED.forEach(f=>[y0,y0+1].forEach(y=>add(mkDate(y,f[0],f[1]),f[2],f[3],f[4],f[5])));
  MOVING.forEach(f=>add(mkDate(f[0],f[1],f[2]),f[3],f[4],f[5],f[6],f[7]));
  [y0,y0+1].forEach(y=>{if(y>MOVING_THROUGH)add(mkDate(y,5,nthSun(y,5,2)),"Mother's Day",'मदर्स डे','💐',{occ:'mothers'});});
  out.sort((a,b)=>a.ts-b.ts);return out.slice(0,opt.n||6);
};
PW.festivalsStale=function(){return istToday()>mkDate(MOVING_THROUGH,12,31);};
function when(d){return d===0?'Today':d===1?'Tomorrow':'in '+d+' days';}
function qs(f){const p=new URLSearchParams();if(f.occ)p.set('occ',f.occ);if(f.q)p.set('q',f.q);return p.toString();}
PW.mountFestivals=function(root,opt){
  if(!root)return;opt=opt||{};const list=PW.festivals({n:opt.n||6});if(!list.length){root.hidden=true;return;}
  const hi=document.documentElement.lang==='hi';
  root.innerHTML='';
  list.forEach(f=>{
    const card=document.createElement('article');card.className='fest';
    const m=PW.filterTemplates(Object.assign({},f.filter,{lang:'en'})).filter(x=>!PW.isWide(x))[0]||PW.filterTemplates(Object.assign({},f.filter,{lang:''}))[0];
    const th=document.createElement('div');th.className='fest-th';
    if(m)th.appendChild(PW.thumb(m,id=>{location.href='editor.html?t='+encodeURIComponent(id);}));
    const info=document.createElement('div');info.className='fest-in';
    const dt=new Date(f.ts).toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'});
    info.innerHTML='<span class="fest-when'+(f.days<=7?' soon':'')+'">'+when(f.days)+'</span><h3>'+f.emoji+' '+f.name+'</h3><p lang="hi">'+f.hi+'</p><p class="fest-date">'+(f.approx?'~':'')+dt+'</p>';
    const a=document.createElement('a');a.className='btn sec sm';a.href='templates.html?'+qs(f.filter);a.textContent='See templates';a.setAttribute('aria-label','See '+f.name+' templates');info.appendChild(a);
    card.append(th,info);root.appendChild(card);
  });
  if(PW.festivalsStale())console.warn('festivals.js: lunar festival dates end in '+MOVING_THROUGH+'; update MOVING.');
};
})();

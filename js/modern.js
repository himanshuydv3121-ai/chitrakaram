/* Chitrakaram modern template engine: photo covers, YouTube thumbnails, profile pictures */
(function(){
const PW=window.PW=window.PW||{};
const MK=PW.MK={K:{},order:[]};
/* palettes: b1,b2 background; ink/ink2 text on background; acc/acc2 accents; dk dark overlay; tone placeholder photo colour */
const P=PW.MPAL=[
 {n:'Noir Red',b1:'#0b0b0d',b2:'#2a0a0c',ink:'#ffffff',ink2:'#d9d9d9',acc:'#e50914',acc2:'#ffd400',dk:'#000000',tone:'#5a5f78'},
 {n:'Midnight Gold',b1:'#0a0a14',b2:'#1c1c36',ink:'#ffffff',ink2:'#e6dcc0',acc:'#f5c542',acc2:'#ffffff',dk:'#05050c',tone:'#6a6584'},
 {n:'Neon Violet',b1:'#14002e',b2:'#45097a',ink:'#ffffff',ink2:'#e5d3ff',acc:'#ff2daa',acc2:'#00e5ff',dk:'#0d001f',tone:'#7a5aa8'},
 {n:'Cream Editorial',b1:'#f4efe6',b2:'#e6dcc9',ink:'#1b1b1b',ink2:'#4a4339',acc:'#c8482b',acc2:'#1b1b1b',dk:'#1b1308',tone:'#a99d8a'},
 {n:'Sage Calm',b1:'#e8ecdf',b2:'#c9d4bb',ink:'#2d3d2c',ink2:'#4b5e49',acc:'#6f8b4e',acc2:'#2d3d2c',dk:'#16210f',tone:'#8c9f7d'},
 {n:'Blush Pink',b1:'#ffe6ee',b2:'#ffc7da',ink:'#561030',ink2:'#7a2a4c',acc:'#e8336d',acc2:'#561030',dk:'#3a0a1f',tone:'#c98aa2'},
 {n:'Ocean Blue',b1:'#0b3c8a',b2:'#1e88e5',ink:'#ffffff',ink2:'#dcecff',acc:'#ffd54a',acc2:'#ffffff',dk:'#04193d',tone:'#4f86c6'},
 {n:'Sunset Orange',b1:'#ff6b00',b2:'#e52d27',ink:'#ffffff',ink2:'#ffe9cc',acc:'#ffe066',acc2:'#ffffff',dk:'#2a0c00',tone:'#c9744a'},
 {n:'Mint Fresh',b1:'#0f766e',b2:'#14b8a6',ink:'#ffffff',ink2:'#d8fff6',acc:'#fff176',acc2:'#ffffff',dk:'#032b27',tone:'#4c9d94'},
 {n:'Lemon Pop',b1:'#ffe600',b2:'#ffc400',ink:'#111111',ink2:'#2b2b2b',acc:'#111111',acc2:'#e52d27',dk:'#1a1500',tone:'#b09a3a'},
 {n:'Charcoal Teal',b1:'#12161c',b2:'#1f2c35',ink:'#ffffff',ink2:'#cfe7e3',acc:'#2dd4bf',acc2:'#ffffff',dk:'#06090c',tone:'#56707a'},
 {n:'Lavender',b1:'#ece6ff',b2:'#d4c8ff',ink:'#2a1760',ink2:'#4a3a8a',acc:'#7c4dff',acc2:'#2a1760',dk:'#150a38',tone:'#9a8bd0'}
];
const ca=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
MK.ca=ca;
/* font spec: k = average glyph width / size (conservative), b = bold, up = uppercase */
const F={
 'Anton':{k:.5,b:0,up:1},'Bebas Neue':{k:.42,b:0,up:1},'Oswald':{k:.56,b:1,up:1},'Poppins':{k:.7,b:1},'Archivo Black':{k:.8,b:0,up:1},
 'Montserrat':{k:.74,b:1},'Playfair Display':{k:.6,b:1},'Great Vibes':{k:.42,b:0},'Caveat':{k:.44,b:1},'Permanent Marker':{k:.64,b:0,up:1},
 'Bangers':{k:.56,b:0,up:1},'Pacifico':{k:.62,b:0},'Dancing Script':{k:.5,b:1},'Lobster':{k:.54,b:0},'DM Serif Display':{k:.58,b:0},
 'Abril Fatface':{k:.64,b:0},'League Spartan':{k:.68,b:1,up:1},'Righteous':{k:.68,b:0,up:1},'Luckiest Guy':{k:.66,b:0,up:1},'Cinzel':{k:.8,b:1,up:1},
 'Amatic SC':{k:.42,b:1,up:1},'Yatra One':{k:.64,b:0},'Rozha One':{k:.68,b:0},'Hind':{k:.58,b:1},'Baloo 2':{k:.64,b:1},'Khand':{k:.5,b:1},
 'Kalam':{k:.58,b:1},'Shadows Into Light':{k:.5,b:0},'Space Grotesk':{k:.66,b:1},'Cormorant Garamond':{k:.52,b:1},'Dela Gothic One':{k:.95,b:0},
 'Kosugi Maru':{k:.95,b:0},'Special Elite':{k:.62,b:0},'Gloria Hallelujah':{k:.6,b:0},'Rock Salt':{k:.7,b:0},'Bungee':{k:.78,b:0,up:1},'Fredoka':{k:.62,b:1},
 'Tiro Devanagari Hindi':{k:.6,b:0},'Mukta':{k:.55,b:1}
};
MK.F=F;
function rnd(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function split(str,L){
  const w=str.split(/\s+/);if(L<=1||w.length<=1)return[str];
  L=Math.min(L,w.length);let out=[],cur='',target=str.length/L;
  for(const x of w){const t=cur?cur+' '+x:x;
    if(cur&&out.length<L-1&&t.length>target&&Math.abs(cur.length-target)<=Math.abs(t.length-target)){out.push(cur);cur=x;}else cur=t;}
  out.push(cur);return out;
}
function fit(str,font,w,o){
  const f=F[font]||{k:.64,b:1};o=o||{};
  if(f.up||o.up)str=str.toUpperCase();
  const lh=o.lh||(o.hi?1.36:1.08),forced=str.indexOf('\n')>=0,cands=[];
  if(forced)cands.push(str.split('\n'));else for(let i=1;i<=(o.lines||1);i++)cands.push(split(str,i));
  let best=null;
  for(const ls of cands){
    const mx=Math.max(1,...ls.map(s=>[...s].length));
    let s=((w*.95)/mx-(o.ls||0))/f.k;s=Math.min(s,o.max||220);
    if(o.maxH)s=Math.min(s,o.maxH/(ls.length*lh));
    if(!best||s>best.s*1.06)best={ls,s};
  }
  const size=Math.max(o.min||12,Math.floor(best.s));
  return{text:best.ls.join('\n'),size,n:best.ls.length,lh,h:best.ls.length*size*lh};
}
MK.fit=fit;
const SH={on:true,color:'rgba(0,0,0,.55)',blur:16,x:0,y:6};
function Ctx(def,pi,lang,seed){
  this.w=def.w;this.h=def.h;this.P=P[pi];this.lang=lang;this.hi=lang==='hi';this.L=[];this.r=rnd(seed);this.def=def;
  this.bgd={c1:this.P.b1,c2:this.P.b2,angle:160,pattern:{kind:'none',color:this.P.acc,alpha:.1,scale:1}};
}
Ctx.prototype={
  bg(c1,c2,ang,pat,pc,pa,ps){this.bgd={c1:c1,c2:c2,angle:ang==null?160:ang,pattern:{kind:pat||'none',color:pc||this.P.acc,alpha:pa==null?.1:pa,scale:ps||1}};return this;},
  add(l){this.L.push(l);return l;},
  rect(x,y,w,h,o){return this.add(PW.newShape('rect',Object.assign({x:x+w/2,y:y+h/2,w:w,h:h,fill:this.P.acc},o)));},
  circ(cx,cy,d,o){return this.add(PW.newShape('circle',Object.assign({x:cx,y:cy,w:d,h:d,fill:this.P.acc},o)));},
  ring(cx,cy,d,col,wd,o){return this.add(PW.newShape('circle',Object.assign({x:cx,y:cy,w:d,h:d,fill:'none',stroke:{on:true,color:col,width:wd}},o)));},
  /* gradient rectangle; ang 180 = top→bottom, 90 = left→right */
  fade(x,y,w,h,c1,c2,ang,o){return this.add(PW.newShape('rect',Object.assign({x:x+w/2,y:y+h/2,w:w,h:h,fill:'#000',grad:{on:true,c1:c1,c2:c2,angle:ang==null?180:ang}},o)));},
  slot(x,y,w,h,o){return this.add(Object.assign({id:PW.uid(),type:'slot',x:x+w/2,y:y+h/2,w:w,h:h,radius:0,shape:'rect',src:'',zoom:1,px:0,py:0,tone:this.P.tone,rot:0,opacity:1,stroke:{on:false,color:'#ffffff',width:8}},o));},
  font(en,hi){return this.hi?hi||'Yatra One':en;},
  /* auto-fitted text. f=[latinFont,hindiFont]. returns layer with .bot (y of bottom edge) */
  t(str,x,y,w,o){
    o=o||{};const font=this.hi?(o.f&&o.f[1])||'Yatra One':(o.f&&o.f[0])||'Poppins',sp=F[font]||{k:.64,b:1};
    const r=fit(str,font,w,Object.assign({hi:this.hi},o));
    const al=o.al||'center',col=o.col||this.P.ink;
    const L=PW.newText({text:r.text,x:x+w/2,y:y+r.h/2,w:w,size:r.size,font:font,bold:sp.b?true:false,italic:!!o.it,color:col,align:al,lh:r.lh,ls:o.ls||0,rot:o.rot||0,opacity:o.op==null?1:o.op,
      shadow:o.sh?Object.assign({},SH,o.sh===true?{}:o.sh):{on:false,color:'#000000',blur:12,x:0,y:6},stroke:o.st?{on:true,color:o.st[0],width:o.st[1]}:{on:false,color:'#000000',width:3},curve:o.curve||0});
    if(o.rot){/* keep rotation about box centre */}
    L.bot=y+r.h;L.hh=r.h;L.fs=r.size;this.L.push(L);return L;
  },
  /* pill chip with text; returns width */
  chip(str,x,y,o){
    o=o||{};const size=o.size||30,font=this.hi?'Hind':(o.font||'Poppins'),k=this.hi?.6:.72,wd=Math.min(o.max||900,[...str].length*size*k*(o.up===false?.85:1)+size*1.8),h=size*1.9;
    this.rect(o.cx?x-wd/2:x,y,wd,h,{fill:o.bg||this.P.acc,radius:o.sq?size*.3:h/2,rot:0,opacity:o.op==null?1:o.op});
    const L=PW.newText({text:o.up===false?str:str.toUpperCase(),x:(o.cx?x:x+wd/2),y:y+h/2,w:wd,size:size,font:font,bold:true,color:o.col||this.P.dk,align:'center',lh:1.1,ls:o.ls==null?2:o.ls,shadow:{on:false,color:'#000',blur:1,x:0,y:0},stroke:{on:false,color:'#000',width:2}});
    this.L.push(L);return{w:wd,h:h};
  },
  done(name,id){return{v:1,id:PW.uid(),name:name,w:this.w,h:this.h,bg:this.bgd,layers:this.L};}
};
MK.Ctx=Ctx;
MK.hash=hash;MK.rnd=rnd;
/* register a kind. def: {w,h,cat,label,themes:[{n,en:[..],hi:[..]}],layouts,pals:[idx],build(c,t,lay,pi)} */
MK.reg=function(kind,def){def.kind=kind;MK.K[kind]=def;MK.order.push(kind);};
MK.meta=function(){
  const out=[];
  MK.order.forEach(kind=>{const d=MK.K[kind];
    d.themes.forEach((t,ti)=>{['en','hi'].forEach(lang=>{if(!t[lang])return;
      for(let l=0;l<d.layouts;l++)for(const pi of d.pals)out.push({id:'m:'+kind+':'+ti+':'+l+':'+pi+':'+lang,occ:kind,name:t.n+' '+d.label,cat:d.cat,lang:lang,pal:pi,lay:l,w:d.w,h:d.h,modern:1,tags:(t.tags||'')+' '+d.label+' '+kind});});});});
  return out;
};
MK.build=function(id){
  const[,kind,ti,l,pi,lang]=id.split(':'),d=MK.K[kind],t=d.themes[+ti];
  const c=new Ctx(d,+pi,lang,hash(id));
  d.build(c,{n:t.n,x:t,s:t[lang]},+l,+pi);
  const nm=t.n+' '+d.label;
  return c.done(nm);
};

/* ========== 1. PHOTO COVERS 1080x1350 ========== */
const W=1080,H=1350;
const cover=[
 {n:'Birthday Wish',en:['HAPPY BIRTHDAY\nYOUR NAME','Wishing you a day full of joy and cake','CELEBRATE'],hi:['जन्मदिन मुबारक\nआपका नाम','आपका हर दिन खुशियों से भरा हो','उत्सव']},
 {n:'Memories',en:['Memories That Last Forever','The best moments, saved in one place','MEMORIES'],hi:['यादें जो हमेशा रहेंगी','सबसे खूबसूरत पल एक ही जगह','यादें']},
 {n:'College Diaries',en:['College Diaries','Friends, chai and late night plans','BATCH 2027'],hi:['कॉलेज डायरीज़','दोस्त, चाय और देर रात की बातें','बैच 2027']},
 {n:'School Trip',en:['Best Trip Ever','Class of YOUR YEAR • Your School','SCHOOL TRIP'],hi:['सबसे यादगार यात्रा','कक्षा • आपका विद्यालय','स्कूल ट्रिप']},
 {n:'Farewell',en:['Farewell,\nYour Name','Thank you for every memory','GOODBYE'],hi:['विदाई\nआपका नाम','हर याद के लिए शुक्रिया','अलविदा']},
 {n:'Congratulations',en:['Congratulations\nYour Name','So proud of your achievement','WELL DONE'],hi:['बहुत बहुत बधाई\nआपका नाम','आप पर हमें गर्व है','शाबाश']},
 {n:'Topper',en:['Our Proud Topper\nYour Name','Scored 95% in Board Exams','RESULT 2027'],hi:['हमारा गौरव\nआपका नाम','बोर्ड परीक्षा में 95% अंक','परिणाम 2027']},
 {n:'Anniversary',en:['Happy Anniversary','Together is our favourite place','LOVE'],hi:['शादी की सालगिरह मुबारक','साथ ही हमारी सबसे प्यारी जगह है','प्यार']},
 {n:'Friends Forever',en:['Friends Forever','Same chaos, different day','SQUAD'],hi:['दोस्ती ज़िंदाबाद','वही मस्ती, नया दिन','यारी']},
 {n:'Travel Diary',en:['Travel Diary','Chasing sunsets and new roads','JOURNEY'],hi:['सफ़र की डायरी','नए रास्ते, नए नज़ारे','यात्रा']},
 {n:'Welcome',en:['Welcome\nYour Name','We are glad to have you with us','NEW MEMBER'],hi:['स्वागत है\nआपका नाम','आपका हमारे साथ होना खुशी की बात है','नए सदस्य']},
 {n:'New Beginning',en:['A New Chapter Begins','Big dreams, brave steps','2027'],hi:['नई शुरुआत','बड़े सपने, मज़बूत कदम','2027']},
 {n:'Motivation',en:['Work Hard.\nStay Humble.','Your time will come','NEVER QUIT'],hi:['मेहनत करो\nविनम्र रहो','आपका समय ज़रूर आएगा','हार मत मानो']},
 {n:'Introducing',en:['Introducing\nYour Name','Singer • Creator • Dreamer','MEET'],hi:['परिचय\nआपका नाम','गायक • निर्माता • सपने देखने वाला','मिलिए']}
];
MK.reg('cover',{w:W,h:H,cat:'Photo Posters',label:'Photo Poster',layouts:6,pals:[0,1,2,3,4,5,6,7,8,10],themes:cover,build:function(c,t,l){
  const p=c.P,[hd,sb,tg]=t.s,wh='#ffffff',sh=true,HF=['Anton','Yatra One'],X=60,TW=W-120;
  if(l===0){
    c.bg(p.b1,p.b2);c.slot(0,0,W,H);
    c.fade(0,0,W,380,ca(p.dk,.75),ca(p.dk,0),180);c.fade(0,H*.38,W,H*.62,ca(p.dk,0),ca(p.dk,.95),180);
    c.chip(tg,X,64,{size:26});
    const h=c.t(hd,X,H-560,TW,{f:HF,col:wh,al:'left',lines:3,max:200,maxH:360,sh:sh});
    c.rect(X,h.bot+22,120,8,{fill:p.acc,radius:4});
    c.t(sb,X,h.bot+52,TW*.85,{f:['Poppins','Hind'],col:p.ink2==='#ffffff'?wh:'#e9e9e9',al:'left',lines:2,max:44,maxH:110});
  }else if(l===1){
    c.bg(p.b1,p.b2);c.slot(0,0,W,H);c.rect(0,0,W,H,{fill:p.dk,opacity:.5});
    c.fade(0,H*.5,W,H*.5,ca(p.dk,0),ca(p.dk,.7),180);
    c.chip(tg,W/2,90,{size:28,cx:1});
    const h=c.t(hd,X+20,H/2-250,TW-40,{f:HF,col:wh,lines:3,max:210,maxH:420,sh:sh,st:[p.dk,4]});
    c.rect(W/2-70,h.bot+24,140,9,{fill:p.acc,radius:5});
    c.t(sb,X+60,h.bot+60,TW-120,{f:['Poppins','Hind'],col:wh,lines:2,max:44,maxH:110,sh:sh});
  }else if(l===2){
    c.bg(p.b1,p.b2,160,'grain',p.ink,.06);
    const sh0=c.slot(60,60,W-120,H*.58,{radius:40});
    c.chip(tg,90,60+H*.58-34,{size:26});
    const h=c.t(hd,X,60+H*.58+80,TW,{f:HF,col:p.ink,al:'left',lines:2,max:150,maxH:250});
    c.t(sb,X,h.bot+26,TW,{f:['Poppins','Hind'],col:p.ink2,al:'left',lines:2,max:40,maxH:100});
  }else if(l===3){
    c.bg(p.b1,p.b2,160,'dots',p.acc,.1);
    c.t(hd.replace('\n',' '),X,60,TW,{f:HF,col:p.ink,lines:2,max:120,maxH:190});
    c.add(PW.newShape('rect',{x:W/2,y:H/2+130,w:800,h:1000,fill:'#ffffff',rot:-3,radius:10,opacity:1}));
    c.slot(W/2-350,H/2-290,700,720,{rot:-3,tone:p.tone});
    c.rect(W/2-120,H/2-430,240,70,{fill:ca(p.acc,.75),rot:-6,radius:4});
    c.t(sb,W/2-330,H/2+490,660,{f:['Caveat','Kalam'],col:'#2a2a2a',rot:-3,lines:2,max:56,maxH:120});
    c.chip(tg,W-90,H-120,{size:22,cx:0});
  }else if(l===4){
    c.bg(p.b1,p.b2,170,'rays',p.acc,.08);
    c.circ(W/2,540,780,{fill:p.acc,opacity:.9});
    c.slot(W/2-340,110,680,900,{radius:340});
        const h=c.t(hd,X,H-310,TW,{f:HF,col:p.ink,lines:2,max:130,maxH:200});
    c.t(sb,X+40,h.bot+14,TW-80,{f:['Poppins','Hind'],col:p.ink2,lines:1,max:36,maxH:60});
    c.chip(tg,W/2,56,{size:24,cx:1});
  }else{
    c.bg(p.b1,p.b2);c.slot(0,0,W,H);c.fade(0,0,W,360,ca(p.dk,.8),ca(p.dk,0),180);
    c.t((tg+' '+(tg.length<9?'DIARIES':'')).trim(),50,40,W-100,{f:['Playfair Display','Rozha One'],col:wh,lines:1,max:150,sh:sh,ls:6});
    c.rect(50,40+150,W-100,3,{fill:wh,opacity:.8});
    c.fade(0,H*.45,W,H*.55,ca(p.dk,0),ca(p.dk,.9),180);
    c.rect(0,H-230,W,230,{fill:p.acc});
    c.t(hd.replace('\n',' '),X,H-210,TW,{f:HF,col:p.dk,al:'left',lines:2,max:120,maxH:150});
    c.t(sb,X,H-400,TW*.6,{f:['Poppins','Hind'],col:wh,al:'left',lines:3,max:34,maxH:110,sh:sh});
  }
}});

/* ========== 2. YOUTUBE THUMBNAILS 1280x720 ========== */
const YW=1280,YH=720;
const yt=[
 {n:'Gaming',tags:'game gamer esports',en:['TOP 10 GAMING MOMENTS','EPIC VICTORY','NEW VIDEO'],hi:['टॉप 10 गेमिंग मोमेंट्स','शानदार जीत','नया वीडियो']},
 {n:'Vlog',en:['A DAY IN MY LIFE','VLOG #01','NEW VLOG'],hi:['मेरा एक दिन','व्लॉग #01','नया व्लॉग']},
 {n:'Travel',en:['TRAVEL VLOG','EPISODE 10 • YOUR DESTINATION','ADVENTURE'],hi:['ट्रैवल व्लॉग','एपिसोड 10 • आपकी मंज़िल','सफ़र']},
 {n:'Podcast',en:['BEHIND THE STORY','EPISODE 08 • FULL EPISODE','PODCAST'],hi:['पर्दे के पीछे की कहानी','एपिसोड 08 • पूरा एपिसोड','पॉडकास्ट']},
 {n:'Tutorial',en:['HOW TO GROW FAST','STEP BY STEP GUIDE','TUTORIAL'],hi:['तेज़ी से कैसे बढ़ें','स्टेप बाय स्टेप गाइड','ट्यूटोरियल']},
 {n:'Tech Review',en:['BEST PHONE UNDER ₹20,000','HONEST REVIEW','TECH'],hi:['₹20,000 में बेस्ट फोन','सच्चा रिव्यू','टेक']},
 {n:'Study Vlog',en:['TOPPER STUDY ROUTINE','HOW I SCORED 95%','STUDY'],hi:['टॉपर की स्टडी रूटीन','मैंने 95% कैसे पाए','पढ़ाई']},
 {n:'Cooking',en:['5 MINUTE RECIPE','SO TASTY & EASY','FOOD'],hi:['5 मिनट की रेसिपी','आसान और स्वादिष्ट','खाना']},
 {n:'Fitness',en:['30 DAY BODY CHANGE','NO GYM NEEDED','FITNESS'],hi:['30 दिन में बदलाव','बिना जिम के','फिटनेस']},
 {n:'Music',en:['NEW SONG OUT NOW','OFFICIAL VIDEO','MUSIC'],hi:['नया गाना रिलीज़','ऑफिशियल वीडियो','संगीत']},
 {n:'Motivation',en:['NEVER GIVE UP','WATCH THIS EVERY MORNING','MOTIVATION'],hi:['कभी हार मत मानो','रोज़ सुबह ज़रूर देखें','प्रेरणा']},
 {n:'Finance',en:['EARN ₹1 LAKH A MONTH','SIMPLE MONEY PLAN','FINANCE'],hi:['महीने में ₹1 लाख कमाएँ','आसान मनी प्लान','फाइनेंस']},
 {n:'Comedy',en:['TRY NOT TO LAUGH','FUNNIEST MOMENTS','COMEDY'],hi:['हँसी रोककर दिखाओ','सबसे मज़ेदार पल','कॉमेडी']},
 {n:'Mystery',en:['THE UNTOLD MYSTERY','NOBODY KNOWS THE TRUTH','MYSTERY'],hi:['अनसुना रहस्य','सच कोई नहीं जानता','रहस्य']},
 {n:'News',en:['BREAKING NEWS','WHAT REALLY HAPPENED?','LIVE'],hi:['ताज़ा खबर','असल में क्या हुआ?','लाइव']},
 {n:'Fashion',en:['SUMMER LOOKBOOK','5 OUTFITS • 1 BUDGET','STYLE'],hi:['समर लुकबुक','5 आउटफिट • 1 बजट','स्टाइल']},
 {n:'Challenge',en:['24 HOUR CHALLENGE','CAN I DO IT?','CHALLENGE'],hi:['24 घंटे की चुनौती','क्या मैं कर पाऊँगा?','चैलेंज']},
 {n:'Cricket',en:['BEST MATCH MOMENTS','FULL HIGHLIGHTS','CRICKET'],hi:['मैच के बेहतरीन पल','पूरी हाइलाइट्स','क्रिकेट']},
 {n:'Bhajan',en:['SHIV BHAJAN','NON STOP • FULL AUDIO','BHAKTI'],hi:['शिव भजन','नॉन स्टॉप • फुल ऑडियो','भक्ति']}
];
MK.reg('yt',{w:YW,h:YH,cat:'YouTube Thumbnails',label:'YouTube Thumbnail',layouts:8,pals:[0,1,2,6,7,9,10,11],themes:yt,build:function(c,t,l){
  const p=c.P,[hd,sb,tg]=t.s,wh='#ffffff',HF=['Anton','Yatra One'],sh=true;
  const num=[5,7,10,15,20,50,100][c.r()*7|0];
  if(l===0||l===1){
    const R=l===0,sx=R?YW-640:0;
    c.bg(p.b1,p.b2,150,'halftone',p.acc,.1);
    c.slot(sx,0,640,YH);
    c.fade(R?sx:sx+340,0,300,YH,R?ca(p.b1,1):ca(p.b1,0),R?ca(p.b1,0):ca(p.b1,1),90);
    c.rect(R?sx-6:sx+640-6,0,6,YH,{fill:p.acc});
    const tx=R?50:YW-50-720;
    c.chip(tg,tx,48,{size:26});
    const h=c.t(hd,tx,130,720,{f:HF,col:p.ink,al:R?'left':'right',lines:3,max:190,maxH:400,sh:sh,st:[p.dk,3]});
    c.rect(R?tx:tx+80,h.bot+22,640,76,{fill:p.acc,radius:10,rot:0});
    c.t(sb,(R?tx:tx+80)+20,h.bot+22+8,600,{f:['Poppins','Hind'],col:p.dk,al:'center',lines:1,max:44,maxH:60});
  }else if(l===2){
    c.bg(p.b1,p.b2);c.slot(0,0,YW,YH);c.fade(0,YH*.35,YW,YH*.65,ca(p.dk,0),ca(p.dk,.9),180);
    c.chip(tg,40,36,{size:26});
    c.rect(-40,YH-260,YW+80,200,{fill:p.acc,rot:-2.5});
    c.t(hd,60,YH-240,YW-120,{f:HF,col:p.dk,al:'left',lines:2,max:130,maxH:165});
    c.t(sb,60,YH-60,YW-120,{f:['Poppins','Hind'],col:wh,al:'left',lines:1,max:34,maxH:50,sh:sh});
  }else if(l===3){
    c.bg(p.b1,p.b2);c.slot(0,0,YW,YH);c.rect(0,0,YW,YH,{fill:p.dk,opacity:.55});
    c.chip(tg,YW/2,40,{size:28,cx:1});
    const h=c.t(hd,60,150,YW-120,{f:HF,col:wh,lines:2,max:230,maxH:400,sh:sh,st:[p.dk,5]});
    c.rect(YW/2-380,h.bot+20,760,70,{fill:p.acc,radius:10});
    c.t(sb,YW/2-360,h.bot+26,720,{f:['Poppins','Hind'],col:p.dk,lines:1,max:42,maxH:58});
    c.slot(YW-290,YH-290,240,240,{shape:'circle'});c.ring(YW-170,YH-170,252,p.acc,10);
  }else if(l===4){
    c.bg(p.acc,p.acc,0,'stripes',p.dk,.08);
    c.add(PW.newShape('rect',{x:300,y:YH/2,w:1100,h:1100,fill:p.b1,rot:12,opacity:1,radius:0}));
    c.slot(YW-560,40,520,YH-80,{radius:40,rot:3});
    c.chip(tg,50,50,{size:26,bg:p.acc,col:p.dk});
    const h=c.t(hd,50,130,600,{f:HF,col:p.ink,al:'left',lines:3,max:170,maxH:380,sh:sh});
    c.t(sb,50,h.bot+20,600,{f:['Poppins','Hind'],col:p.acc,al:'left',lines:2,max:40,maxH:100});
  }else if(l===5){
    c.bg(p.b1,p.b2,150,'speed',p.acc,.12);
    c.slot(40,110,560,500,{radius:36,rot:-3,stroke:{on:true,color:wh,width:8}});
    c.slot(YW-600,110,560,500,{radius:36,rot:3,stroke:{on:true,color:wh,width:8}});
    c.circ(YW/2,360,150,{fill:p.acc});c.t('VS',YW/2-70,300,140,{f:['Anton','Yatra One'],col:p.dk,lines:1,max:100});
    c.chip(tg,YW/2,24,{size:24,cx:1});
    c.rect(0,YH-120,YW,120,{fill:p.acc});
    c.t(hd,40,YH-112,YW-80,{f:HF,col:p.dk,lines:1,max:90,maxH:104});
  }else if(l===6){
    c.bg(p.b1,p.b2,150,'hatch',p.ink,.05);
    c.slot(YW-580,0,580,YH);c.fade(YW-580,0,260,YH,ca(p.b1,1),ca(p.b1,0),90);
    const nm=String(num);
    const n=c.t(nm,30,30,540,{f:['Anton','Yatra One'],col:p.acc,lines:1,max:340,maxH:330,al:'left',sh:true,st:[p.dk,4]});
    c.t(hd,40,n.bot-10,640,{f:HF,col:p.ink,al:'left',lines:2,max:130,maxH:220,sh:sh});
    c.chip(tg,44,YH-96,{size:26});
  }else{
    c.bg(p.b1,p.b2);c.slot(0,0,YW,YH);c.rect(0,0,YW,YH,{fill:p.dk,opacity:.28});
    c.rect(24,24,YW-48,YH-48,{fill:'none',stroke:{on:true,color:wh,width:3},opacity:.85,radius:14});
    c.t(tg,YW/2-300,120,600,{f:['Poppins','Hind'],col:wh,lines:1,max:34,ls:10,sh:sh});
    const h=c.t(hd.toLowerCase(),80,190,YW-160,{f:['Great Vibes','Kalam'],col:wh,lines:2,max:210,maxH:260,sh:sh,up:false});
    c.rect(YW/2-60,h.bot+16,120,4,{fill:wh});
    c.t(sb,YW/2-400,h.bot+34,800,{f:['Poppins','Hind'],col:wh,lines:1,max:32,sh:sh,ls:4});
  }
}});

/* ========== 3. PROFILE PICTURES 1080x1080 (WhatsApp, Instagram, Facebook) ========== */
const dpThemes=[
 {n:'Classic',en:['YOUR NAME','proud • positive • you','HELLO'],hi:['आपका नाम','आप जैसे हैं वैसे ही खास','नमस्ते']},
 {n:'Aesthetic',en:['your name','soft heart, strong mind','VIBES'],hi:['आपका नाम','नरम दिल, मज़बूत सोच','वाइब्स']},
 {n:'Gamer',en:['YOUR GAMER TAG','level up every day','GG'],hi:['गेमर टैग','रोज़ आगे बढ़ो','जीजी']},
 {n:'Business',en:['YOUR BRAND','trusted • professional','OFFICIAL'],hi:['आपका ब्रांड','भरोसेमंद • पेशेवर','आधिकारिक']},
 {n:'Singer',en:['YOUR NAME','singer • songwriter','MUSIC'],hi:['आपका नाम','गायक • गीतकार','संगीत']},
 {n:'Student',en:['YOUR NAME','dream • study • repeat','CLASS OF 2027'],hi:['आपका नाम','सपने • पढ़ाई • मेहनत','कक्षा 2027']}
];
const PLAT={wa:{lbl:'WhatsApp DP',c1:'#25D366',c2:'#0b7a4b'},ig:{lbl:'Instagram Profile Picture',c1:'#feda75',c2:'#d62976'},fb:{lbl:'Facebook Profile Picture',c1:'#2e8bff',c2:'#0a4db5'}};
Object.keys(PLAT).forEach(k=>{
  const pl=PLAT[k];
  MK.reg(k,{w:1080,h:1080,cat:'Profile Pictures',label:pl.lbl,layouts:10,pals:[0,1,2,3,4,5,6,7,10,11],themes:dpThemes,build:function(c,t,l){
    const p=c.P,[nm,tl,tg]=t.s,wh='#ffffff',S=1080,HF=['Anton','Yatra One'],ink=p.ink;
    const prim=(cx,cy,d,wd)=>{c.add(PW.newShape('circle',{x:cx,y:cy,w:d+wd*2,h:d+wd*2,fill:pl.c1,grad:{on:true,c1:pl.c1,c2:pl.c2,angle:135}}));};
    if(l===0){
      c.bg(p.b1,p.b2,160,'dots',p.acc,.1);prim(540,500,780,26);c.slot(150,110,780,780,{shape:'circle'});
      c.rect(190,860,700,120,{fill:p.acc,radius:60});c.t(nm,220,866,640,{f:['Poppins','Hind'],col:p.dk,lines:1,max:64,maxH:100,ls:2});
    }else if(l===1){
      c.bg(p.b1,p.b2);c.slot(0,0,S,S);c.rect(0,0,S,S,{fill:p.dk,opacity:.2});c.fade(0,560,S,520,ca(p.dk,0),ca(p.dk,.85),180);
      c.t(nm,170,770,740,{f:HF,col:wh,lines:1,max:120,maxH:140,sh:true});c.t(tl,190,770+130,700,{f:['Poppins','Hind'],col:p.acc,lines:1,max:38,maxH:56});
    }else if(l===2){
      c.bg(p.b1,p.b2,160,'grain',p.ink,.07);c.rect(150,150,790,790,{fill:p.acc,radius:70});c.rect(110,110,790,790,{fill:'none',stroke:{on:true,color:p.ink,width:10},radius:70});
      c.slot(110,110,790,790,{radius:70});c.rect(110,880,790,90,{fill:p.dk,radius:0,opacity:0});
      c.chip(nm,110+30,820,{size:34,sq:1,font:'Poppins'});
    }else if(l===3){
      c.bg(p.b1,p.b2,160,'scan',p.acc,.05);
      c.ring(540,540,980,p.acc2,6,{opacity:.6});c.ring(540,540,930,p.acc,14);
      c.slot(160,160,760,760,{shape:'circle'});c.ring(540,540,770,p.acc,6);
      c.chip(tg,540,930,{size:26,cx:1});
    }else if(l===4){
      c.bg(p.b1,p.b2,160,'rays',p.acc,.09);c.circ(540,500,760,{fill:p.acc});
      c.t(nm.trim()[0]||'A',190,230,700,{f:['Anton','Yatra One'],col:p.dk,lines:1,max:420,maxH:440});
      c.t(nm,100,860,880,{f:['Poppins','Hind'],col:p.ink,lines:1,max:80,maxH:110,ls:6});c.t(tl,120,960,840,{f:['Poppins','Hind'],col:p.ink2,lines:1,max:34,maxH:50});
    }else if(l===5){
      c.bg(p.b1,p.b2,160,'confetti',p.acc,.12);prim(540,520,720,22);c.slot(180,160,720,720,{shape:'circle'});
      [['⭐',150,170,120,-10],['✨',900,200,110,12],['💫',930,760,120,0],['❤️',140,800,110,-8]].forEach(e=>c.t(e[0],e[1]-80,e[2]-80,160,{f:['Poppins','Hind'],col:wh,lines:1,max:e[3],maxH:e[3]*1.2,rot:e[4]}));
      c.chip(nm,540,900,{size:34,cx:1});
    }else if(l===6){
      c.bg(p.acc,p.acc);c.rect(540,0,540,S,{fill:p.b1});prim(540,540,640,20);c.slot(220,220,640,640,{shape:'circle'});
      c.t(nm,60,60,960,{f:HF,col:p.ink,lines:1,max:70,maxH:100,al:'left',ls:4});
    }else if(l===7){
      c.bg(p.b1,p.b2,160,'dots',p.acc,.12);
      c.add(PW.newShape('rect',{x:540,y:550,w:760,h:860,fill:'#ffffff',rot:-6,radius:8}));
      c.slot(210,160,660,620,{rot:-6});
      c.t(nm.toLowerCase(),260,820,560,{f:['Caveat','Kalam'],col:'#262626',lines:1,max:96,maxH:130,rot:-6,up:false});
    }else if(l===8){
      c.bg(p.b1,p.b2,170,'none');c.circ(540,420,760,{fill:p.acc,opacity:.95});
      c.slot(230,150,620,830,{radius:310});c.t(nm,100,960,880,{f:HF,col:p.ink,lines:1,max:84,maxH:100,ls:3});
    }else{
      c.bg(p.b1,p.b2);c.slot(0,0,S,S);c.rect(-60,730,S+120,190,{fill:p.acc,rot:-7});
      c.t(nm,120,750,840,{f:HF,col:p.dk,lines:1,max:110,maxH:140,rot:-7});c.chip(tg,60,70,{size:26});
    }
  }});
});
})();

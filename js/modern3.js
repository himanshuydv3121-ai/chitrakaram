/* Chitrakaram modern templates, part 3: anime, sketch, wallpapers, and gallery registration */
(function(){
const PW=window.PW,MK=PW.MK,ca=MK.ca,BF=['Poppins','Hind'];
const JF='Dela Gothic One';
function sym(c,str,x,y,w,size,col,o){o=o||{};const L=PW.newText(Object.assign({text:str,x:x+w/2,y:y+str.split('\n').length*size*((o.x&&o.x.lh)||1.2)/2,w:w,size:size,font:o.font||'Yatra One',bold:false,color:col,lh:1.2,align:'center',opacity:o.op==null?1:o.op,shadow:o.glow?{on:true,color:o.glow,blur:o.blur||40,x:0,y:0}:{on:false,color:'#000',blur:1,x:0,y:0}},o.x||{}));c.L.push(L);return L;}

/* ---------- ANIME STYLE (original art direction; add your own picture) ---------- */
const an=[
 {n:'Hero',en:['YOUR NAME','Never stop fighting','主人公'],hi:['आपका नाम','कभी हार मत मानो','主人公']},
 {n:'Shadow Blade',en:['SHADOW BLADE','Rise from the darkness','影']},
 {n:'Dream Chaser',en:['CHASE YOUR DREAM','One step at a time','夢'],hi:['सपनों का पीछा करो','एक-एक कदम आगे','夢']},
 {n:'School Days',en:['SCHOOL DAYS','Our story begins here','青春']},
 {n:'Level Up',en:['LEVEL UP','Power beyond limits','力'],hi:['लेवल अप','सीमाओं से परे ताकत','力']},
 {n:'Fighting Spirit',en:['FIGHTING SPIRIT','Believe in yourself','魂']}
];
function animeBuild(c,t,l){
  const p=c.P,[hd,sb,jp]=t.s,W=c.w,H=c.h,wh='#fff',HF=['Anton','Yatra One'],land=W>H,V=Math.min(W,H)/1080;
  if(l===0){
    c.bg('#f4f1ea','#e6e1d6',160,'halftone','#000',.12);
    c.add(PW.newShape('rect',{x:W*.36,y:H*.33,w:W*.56,h:H*.5,fill:'#fff',rot:-4,stroke:{on:true,color:'#111',width:10*V}}));
    c.slot(W*.36-W*.26,H*.33-H*.23,W*.52,H*.46,{rot:-4});
    c.add(PW.newShape('rect',{x:W*.76,y:H*.5,w:W*.34,h:H*.42,fill:'#fff',rot:5,stroke:{on:true,color:'#111',width:10*V}}));
    c.slot(W*.76-W*.15,H*.5-H*.18,W*.3,H*.36,{rot:5});
    sym(c,[...jp].join('\n'),W*.86,H*.02,W*.12,Math.round(100*V),p.acc,{font:JF,x:{lh:1.05}});
    const h=c.t(hd,40*V,H*.76,W-80*V,{f:HF,col:'#111',lines:2,max:170*V,maxH:H*.2,sh:false,al:'left'});
    c.t(sb,40*V,h.bot+10,W*.7,{f:BF,col:p.acc,lines:1,max:42*V,maxH:70*V,al:'left'});
  }else if(l===1){
    c.bg(p.b1,p.b2,160,'speed',p.acc,.25);
    sym(c,jp,0,H*.08,W,Math.round(Math.min(W,H)*.9),p.acc,{font:JF,op:.12});
    c.slot(W*.12,H*.1,W*.76,H*.62,{rot:-3,stroke:{on:true,color:p.acc,width:10*V},radius:6});
    c.rect(0,H*.72,W,H*.2,{fill:p.dk,opacity:.8,rot:-3});
    const h=c.t(hd,50*V,H*.73,W-100*V,{f:HF,col:wh,lines:2,max:150*V,maxH:H*.15,sh:{color:p.acc,blur:30,x:0,y:0}});
    c.t(sb,50*V,h.bot+12,W-100*V,{f:BF,col:p.acc,lines:1,max:40*V,maxH:70*V});
  }else if(l===2){
    c.bg(p.b1,p.b2);c.slot(0,0,W,H);c.rect(0,0,W,H,{fill:p.acc,opacity:.22});c.fade(0,H*.4,W,H*.6,ca(p.dk,0),ca(p.dk,.9),180);
    sym(c,[...jp].join('\n'),W*.78,H*.06,W*.2,Math.round(150*V),wh,{font:JF,x:{lh:1.05},glow:p.dk});
    const h=c.t(hd,50*V,H*.7,W-100*V,{f:HF,col:wh,lines:2,max:170*V,maxH:H*.2,al:'left',sh:true});c.t(sb,50*V,h.bot+10,W*.7,{f:BF,col:p.acc,lines:1,max:42*V,maxH:70*V,al:'left'});
  }else if(l===3){
    c.bg(p.b1,p.b2,150,'grain',wh,.08);const cw=W*.7,ch=H*.82,cx=(W-cw)/2,cy=H*.08;
    c.rect(cx,cy,cw,ch,{fill:'#fff',radius:26*V});c.slot(cx+20*V,cy+20*V,cw-40*V,ch*.62,{radius:16*V});
    c.t(hd,cx+30*V,cy+ch*.62+40*V,cw-60*V,{f:HF,col:'#111',lines:1,max:84*V,maxH:100*V,al:'left'});
    [['ATK',.9],['DEF',.7],['SPD',.8]].forEach((s,i)=>{const y=cy+ch*.62+170*V+i*(ch*.075);c.t(s[0],cx+30*V,y-2,120*V,{f:BF,col:'#333',lines:1,max:30*V,al:'left'});c.rect(cx+150*V,y+4,(cw-200*V),22*V,{fill:'#e4e4e4',radius:11*V});c.rect(cx+150*V,y+4,(cw-200*V)*s[1],22*V,{fill:p.acc,radius:11*V});});
    sym(c,[...jp].join('\n'),W*.78,H*.06,W*.18,Math.round(110*V),p.acc,{font:JF,glow:p.dk,blur:20,x:{lh:1.05}});
  }else if(l===4){
    c.bg(p.acc,p.acc);c.add(PW.newShape('rect',{x:W*.3,y:H/2,w:W*.9,h:H*1.5,fill:p.dk,rot:-14}));
    c.slot(W*.42,H*.08,W*.54,H*.8,{rot:4,radius:10*V,stroke:{on:true,color:wh,width:10*V}});
    sym(c,[...jp].join('\n'),W*.04,H*.03,W*.2,Math.round(110*V),p.acc,{font:JF,x:{lh:1.05}});
    const h=c.t(hd,40*V,H*.36,W*.42,{f:HF,col:wh,lines:4,max:140*V,maxH:H*.35,al:'left'});c.t(sb,40*V,h.bot+16,W*.4,{f:BF,col:p.acc,lines:3,max:38*V,maxH:H*.15,al:'left'});
  }else{
    c.bg('#fdf3ff','#f3e5ff',160,'halftone',p.acc,.14);
    c.add(PW.newShape('rect',{x:W/2,y:H*.44,w:W*.7,h:H*.62,fill:'#fff',rot:3,radius:20*V,stroke:{on:false,color:'#fff',width:1},shadow:undefined}));
    c.slot(W*.15+4,H*.44-H*.29,W*.7-8,H*.58,{rot:3,radius:14*V});
    c.t('★ ☆ ★',W*.2,H*.06,W*.6,{f:BF,col:p.acc,lines:1,max:80*V,maxH:100*V});
    const h=c.t(hd,40*V,H*.8,W-80*V,{f:HF,col:'#2a1448',lines:2,max:140*V,maxH:H*.14});c.t(sb,40*V,h.bot+8,W-80*V,{f:BF,col:p.acc,lines:1,max:40*V,maxH:60*V});
  }
}
const AP=[0,1,2,6,7,9,10,11];
MK.reg('animep',{w:1080,h:1350,cat:'Anime',label:'Anime Style Poster',layouts:6,pals:AP,themes:an,build:animeBuild});
MK.reg('animew',{w:1080,h:1920,cat:'Anime',label:'Anime Style Wallpaper',layouts:6,pals:AP,themes:an,build:animeBuild});
MK.reg('animey',{w:1280,h:720,cat:'Anime',label:'Anime Style Thumbnail',layouts:6,pals:AP,themes:an,build:animeBuild});

/* ---------- SKETCH / PENCIL ART ---------- */
const sk=[
 {n:'Sketchbook',en:['My Sketchbook','Doodles, lines and tiny stories','VOL. 01'],hi:['मेरी स्केचबुक','आड़ी-तिरछी लकीरें और छोटी कहानियाँ','भाग 01']},
 {n:'Portrait Study',en:['Portrait Study','Pencil on paper • 2027','ART'],hi:['पोर्ट्रेट अध्ययन','कागज़ पर पेंसिल • 2027','कला']},
 {n:'Art Journal',en:['Art Journal','Daily drawing practice','DAY 01'],hi:['आर्ट जर्नल','रोज़ की चित्र साधना','दिन 01']},
 {n:'Drawing Challenge',en:['30 Day Drawing Challenge','Draw something every day','CHALLENGE'],hi:['30 दिन की ड्रॉइंग चुनौती','हर दिन कुछ बनाइए','चुनौती']},
 {n:'Character Design',en:['Character Design','Sketch • Ink • Colour','CONCEPT']},
 {n:'Doodle Diary',en:['Doodle Diary','Little drawings, big feelings','DOODLE'],hi:['डूडल डायरी','छोटे चित्र, बड़े एहसास','डूडल']}
];
function sketchBuild(c,t,l){
  const p=c.P,[hd,sb,tg]=t.s,W=c.w,H=c.h,V=Math.min(W,H)/1080,INK='#2b2b2b',HW=['Caveat','Kalam'],PN=['Shadows Into Light','Kalam'];
  const paper=p.b1,tape=(x,y,r)=>c.rect(x-70*V,y-22*V,140*V,44*V,{fill:ca(p.acc,.55),rot:r||-8});
  const doodle=(s,x,y,sz,r)=>c.t(s,x,y,sz*1.6,{f:BF,col:p.acc,lines:1,max:sz,maxH:sz*1.3,rot:r||0});
  if(l===0){
    c.bg(paper,p.b2,180,'grain',INK,.05);for(let y=H*.28;y<H;y+=62*V)c.rect(0,y,W,2,{fill:'#7aa3d8',opacity:.35});c.rect(110*V,0,3,H,{fill:'#e86a6a',opacity:.45});
    c.add(PW.newShape('rect',{x:W*.5,y:H*.5,w:W*.62,h:H*.5,fill:'#fff',rot:-3,radius:4}));c.slot(W*.5-W*.28,H*.5-H*.225,W*.56,H*.45,{rot:-3,tone:'#9b9486'});tape(W*.5,H*.5-H*.25,-5);
    const h=c.t(hd,60*V,H*.07,W-120*V,{f:HW,col:INK,lines:1,max:130*V,maxH:H*.12,up:false});c.t(sb,60*V,H*.8,W-120*V,{f:PN,col:INK,lines:2,max:50*V,maxH:H*.1,up:false});
    doodle('✦',W*.82,H*.14,70*V,12);doodle('♡',W*.08,H*.7,60*V,-10);
  }else if(l===1){
    c.bg(paper,p.b2,180,'grid',INK,.07);c.rect(70*V,90*V,W-140*V,H-180*V,{fill:'none',stroke:{on:true,color:INK,width:5*V},radius:4});
    c.slot(110*V,130*V,W-220*V,H*.6,{radius:2,stroke:{on:true,color:INK,width:4*V},tone:'#a39d90'});
    const h=c.t(hd,110*V,H*.73,W-220*V,{f:HW,col:INK,lines:1,max:110*V,maxH:H*.1,up:false});c.rect(110*V,h.bot+6,W*.3,4,{fill:p.acc});c.t(sb,110*V,h.bot+24,W-220*V,{f:PN,col:'#555',lines:2,max:46*V,maxH:H*.08,up:false});
    c.t(tg,W-330*V,H-170*V,230*V,{f:BF,col:p.acc,lines:1,max:30*V,ls:6,al:'right'});
  }else if(l===2){
    c.bg(paper,p.b2,180,'grain',INK,.05);c.rect(W/2-3,0,6,H,{fill:INK,opacity:.25});
    c.slot(60*V,H*.16,W/2-100*V,H*.6,{radius:4,rot:-2,tone:'#a39d90',stroke:{on:true,color:INK,width:4*V}});c.slot(W/2+40*V,H*.2,W/2-100*V,H*.6,{radius:4,rot:2,tone:'#8f998a',stroke:{on:true,color:INK,width:4*V}});
    c.t(hd,60*V,H*.05,W-120*V,{f:HW,col:INK,lines:1,max:110*V,maxH:H*.1,up:false});c.t(sb,60*V,H*.82,W-120*V,{f:PN,col:INK,lines:2,max:48*V,maxH:H*.1,up:false});tape(W/2,H*.18,0);
  }else if(l===3){
    c.bg(paper,p.b2,180,'dots',INK,.08);
    [[.08,.22,.4,.3,-5],[.52,.2,.4,.34,4],[.3,.58,.4,.3,-2]].forEach(q=>{c.add(PW.newShape('rect',{x:W*(q[0]+q[2]/2),y:H*(q[1]+q[3]/2),w:W*q[2]+24*V,h:H*q[3]+24*V,fill:'#fff',rot:q[4],radius:2}));c.slot(W*q[0],H*q[1],W*q[2],H*q[3],{rot:q[4],radius:2});tape(W*(q[0]+q[2]/2),H*q[1]-14*V,q[4]*2);});
    c.t(hd,50*V,H*.05,W-100*V,{f:HW,col:INK,lines:1,max:120*V,maxH:H*.11,up:false});c.t(sb,50*V,H*.9,W-100*V,{f:PN,col:p.acc,lines:1,max:54*V,maxH:H*.07,up:false});doodle('★',W*.86,H*.62,90*V,15);
  }else if(l===4){
    c.bg(paper,p.b2,180,'hatch',INK,.06);const d=Math.min(W,H)*.66;c.ring(W/2,H*.44,d+60*V,INK,4*V,{opacity:.6});c.ring(W/2,H*.44,d+90*V,INK,2*V,{opacity:.4});
    c.slot(W/2-d/2,H*.44-d/2,d,d,{shape:'circle',tone:'#9b9486'});
    const h=c.t(hd,60*V,H*.8,W-120*V,{f:HW,col:INK,lines:1,max:120*V,maxH:H*.1,up:false});c.t(sb,60*V,h.bot+4,W-120*V,{f:PN,col:'#555',lines:1,max:44*V,maxH:H*.06,up:false});
  }else{
    c.bg(paper,p.b2,180);c.slot(W*.14,H*.1,W*.72,H*.66,{radius:2,tone:'#a39d90'});c.rect(W*.14,H*.1+H*.66+14*V,W*.72,3,{fill:INK});
    const h=c.t(hd,W*.14,H*.1+H*.66+34*V,W*.72,{f:HW,col:INK,lines:1,max:96*V,maxH:H*.1,up:false,al:'left'});c.t(sb,W*.14,h.bot+4,W*.72,{f:PN,col:'#666',lines:1,max:42*V,maxH:H*.06,up:false,al:'left'});
  }
}
const SP=[3,4,5,11,9,7];
MK.reg('sketchp',{w:1080,h:1350,cat:'Sketch',label:'Sketch Style Poster',layouts:6,pals:SP,themes:sk,build:sketchBuild});
MK.reg('sketchw',{w:1080,h:1920,cat:'Sketch',label:'Sketch Style Wallpaper',layouts:6,pals:SP,themes:sk,build:sketchBuild});
MK.reg('sketchy',{w:1280,h:720,cat:'Sketch',label:'Sketch Style Thumbnail',layouts:6,pals:SP,themes:sk,build:sketchBuild});

/* ---------- WALLPAPERS / DEVOTIONAL / AESTHETIC 1080x1920 ---------- */
const wl=[
 {n:'Mahadev',en:['Har Har Mahadev','Om Namah Shivaya','ॐ'],hi:['हर हर महादेव','ॐ नमः शिवाय','ॐ']},
 {n:'Krishna',en:['Jai Shri Krishna','Radhe Radhe','ॐ'],hi:['जय श्री कृष्ण','राधे राधे','ॐ']},
 {n:'Hanuman',en:['Jai Bajrangbali','Jai Hanuman','ॐ'],hi:['जय बजरंगबली','जय हनुमान','ॐ']},
 {n:'Ram',en:['Jai Shri Ram','Siyavar Ramchandra Ki Jai','ॐ'],hi:['जय श्री राम','सियावर रामचन्द्र की जय','ॐ']},
 {n:'Ganesh',en:['Ganpati Bappa Morya','Shubh Aarambh','ॐ'],hi:['गणपति बप्पा मोरया','शुभ आरंभ','ॐ']},
 {n:'Durga',en:['Jai Mata Di','Shakti • Bhakti • Vishwas','ॐ'],hi:['जय माता दी','शक्ति • भक्ति • विश्वास','ॐ']},
 {n:'Positive Vibes',en:['Stay Positive','Good things take time','VIBES']},
 {n:'Golden Hour',en:['Golden Hour','Chase the light','EVENING']}
];
MK.reg('wall',{w:1080,h:1920,cat:'Wallpapers',label:'Phone Wallpaper',layouts:6,pals:[0,1,2,7,8,10,6,11],themes:wl,build:function(c,t,l){
  const p=c.P,[hd,sb,sy]=t.s,W=1080,H=1920,wh='#fff',HF=['Yatra One','Yatra One'],devo=sy==='ॐ';
  const symb=(y,size,col,op,glow)=>devo?sym(c,sy,0,y,W,size,col,{op:op,glow:glow}):c.t(sy,60,y,W-120,{f:['Poppins','Hind'],col:col,lines:1,max:size*.4,ls:14,op:op||1,maxH:size});
  if(l===0){
    c.bg(p.b1,p.b2,170,'mandala',p.acc,.1,1.2);c.circ(W/2,H*.4,900,{fill:p.acc,opacity:.14});c.circ(W/2,H*.4,620,{fill:p.acc,opacity:.14});
    symb(H*.28,520,p.acc,1,p.acc);
    const h=c.t(hd,60,H*.66,W-120,{f:devo?HF:['Playfair Display','Rozha One'],col:wh,lines:2,max:130,maxH:300,sh:true});c.rect(W/2-70,h.bot+24,140,6,{fill:p.acc});c.t(sb,60,h.bot+60,W-120,{f:BF,col:p.acc,lines:2,max:46,maxH:120});
  }else if(l===1){
    c.bg(p.b1,p.b2);c.slot(0,0,W,H);c.fade(0,0,W,H,ca(p.dk,.3),ca(p.dk,.92),180);
    symb(H*.08,260,wh,.9,p.dk);
    const h=c.t(hd,60,H*.72,W-120,{f:devo?HF:['Playfair Display','Rozha One'],col:wh,lines:2,max:140,maxH:300,sh:true});c.t(sb,60,h.bot+24,W-120,{f:BF,col:p.acc,lines:2,max:46,maxH:120,sh:true});
  }else if(l===2){
    c.bg(p.b1,p.b2);[0,1,2].forEach(i=>{c.slot(40+i*350,100,330,1280,{radius:30,tone:i%2?p.tone:'#58586e'});});
    c.fade(0,1100,W,820,ca(p.dk,0),ca(p.dk,1),180);
    const h=c.t(hd,60,1440,W-120,{f:devo?HF:['Anton','Yatra One'],col:wh,lines:2,max:130,maxH:260,sh:true});c.t(sb,60,h.bot+24,W-120,{f:BF,col:p.acc,lines:1,max:46,maxH:80});
  }else if(l===3){
    c.bg('#1b1030','#ff7a18',180);c.circ(W/2,H*.52,640,{fill:'#ffd36e',opacity:.95});c.circ(W/2,H*.52,860,{fill:'#ffb347',opacity:.25});
    c.rect(0,H*.6,W,H*.4,{fill:'#120a1f'});c.fade(0,H*.52,W,H*.1,'rgba(18,10,31,0)','rgba(18,10,31,1)',180);
    c.t(hd,60,H*.7,W-120,{f:devo?HF:['Great Vibes','Yatra One'],col:'#ffe9bd',lines:2,max:170,maxH:280,sh:true,up:false});c.t(sb,60,H*.86,W-120,{f:BF,col:'#ffd36e',lines:2,max:44,maxH:110,ls:3});
  }else if(l===4){
    c.bg(p.b1,p.b2,170,'grain',p.acc,.1);c.ring(W/2,H/2,820,p.acc,3,{opacity:.6});c.ring(W/2,H/2,760,p.acc,10);
    symb(H/2-330,330,p.acc,1,p.acc);
    const h=c.t(hd,150,H/2-40,W-300,{f:devo?HF:['Playfair Display','Rozha One'],col:wh,lines:3,max:96,maxH:340});c.t(sb,150,h.bot+20,W-300,{f:BF,col:p.ink2,lines:2,max:38,maxH:100});
  }else{
    c.bg(p.b1,p.b2,170,'rays',p.acc,.08);c.circ(W/2,H*.38,860,{fill:p.acc,opacity:.2});c.slot(W/2-360,H*.38-360,720,720,{shape:'circle'});c.ring(W/2,H*.38,760,p.acc,10);
    const h=c.t(hd,60,H*.66,W-120,{f:devo?HF:['Poppins','Hind'],col:wh,lines:2,max:130,maxH:260,sh:true});c.t(sb,60,h.bot+24,W-120,{f:BF,col:p.acc,lines:2,max:46,maxH:110});
  }
}});

/* ---------- register everything in the gallery ---------- */
(function(){
  const rnd=MK.rnd(20261129),mod=MK.meta(),old=(PW.BUILTIN||[]).slice();
  const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const lead=[];MK.order.forEach(k=>{const m=mod.find(x=>x.occ===k&&x.lang==='en'&&x.pal===MK.K[k].pals[0]&&x.lay===(k==='yt'?0:1));if(m)lead.push(m);});
  const lid=new Set(lead.map(m=>m.id));
  const rest=shuf(mod.filter(m=>!lid.has(m.id)).concat(old));
  PW.addBuiltin(lead.concat(rest));
})();
})();

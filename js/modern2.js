/* Chitrakaram modern templates, part 2: flyers, social posts, stories, logos, link in bio, cards, flashcards */
(function(){
const PW=window.PW,MK=PW.MK,ca=MK.ca;
const BF=['Poppins','Hind'],HF=['Anton','Yatra One'],PALS=[0,1,2,3,4,5,6,7,8,9,10,11];

/* ---------- FLYERS 1240x1754 ---------- */
const FW=1240,FH=1754,PH='+91 98765 43210';
const fl=[
 {n:'Sale',en:['MEGA SALE','UP TO 50% OFF','Shop now • Limited period offer',PH],hi:['महा सेल','50% तक की छूट','अभी खरीदें • सीमित समय का ऑफर',PH]},
 {n:'Grand Opening',en:['GRAND OPENING','Join us for the big day','Main Market • 10 AM onwards',PH],hi:['शुभ उद्घाटन','आप सादर आमंत्रित हैं','मुख्य बाज़ार • सुबह 10 बजे से',PH]},
 {n:'Restaurant',en:['FRESH & TASTY','Buy 1 Get 1 on all combos','Dine in • Takeaway • Delivery',PH],hi:['ताज़ा और स्वादिष्ट','सभी कॉम्बो पर 1 के साथ 1 फ्री','डाइन इन • टेकअवे • डिलीवरी',PH]},
 {n:'Real Estate',en:['DREAM HOME FOR SALE','3 BHK • Prime Location','Parking • Garden • 24x7 Security',PH],hi:['सपनों का घर बिकाऊ है','3 बीएचके • बेहतरीन लोकेशन','पार्किंग • गार्डन • 24x7 सुरक्षा',PH]},
 {n:'We Are Hiring',en:['WE ARE HIRING','Join our growing team','Send your CV: careers@yourbrand.in',PH],hi:['भर्ती जारी है','हमारी टीम से जुड़ें','अपना सीवी भेजें: careers@yourbrand.in',PH]},
 {n:'Gym',en:['GET FIT. STAY STRONG.','Membership from ₹999 per month','Trainers • Cardio • Strength',PH],hi:['फिट रहो, मज़बूत रहो','मेम्बरशिप ₹999 प्रति माह से','ट्रेनर • कार्डियो • स्ट्रेंथ',PH]},
 {n:'Salon & Spa',en:['GLOW UP SALE','Hair • Skin • Bridal Makeup','Book your appointment today',PH],hi:['ग्लो अप ऑफर','हेयर • स्किन • ब्राइडल मेकअप','आज ही अपॉइंटमेंट बुक करें',PH]},
 {n:'Coaching Classes',en:['ADMISSIONS OPEN','Session 2027-28 • Classes 6 to 12','Expert faculty • Test series',PH],hi:['प्रवेश प्रारंभ','सत्र 2027-28 • कक्षा 6 से 12','अनुभवी शिक्षक • टेस्ट सीरीज़',PH]},
 {n:'Workshop',en:['FREE WORKSHOP','Learn from industry experts','Saturday • 11 AM • Register now',PH],hi:['निःशुल्क वर्कशॉप','विशेषज्ञों से सीखें','शनिवार • सुबह 11 बजे • रजिस्टर करें',PH]},
 {n:'Health Camp',en:['FREE HEALTH CAMP','Check-up • Consultation • Medicines','Sunday • 9 AM to 2 PM',PH],hi:['निःशुल्क स्वास्थ्य शिविर','जाँच • परामर्श • दवाइयाँ','रविवार • सुबह 9 से दोपहर 2',PH]},
 {n:'Live Concert',en:['LIVE CONCERT','One night. Unlimited vibes.','Tickets available now',PH],hi:['लाइव कॉन्सर्ट','एक रात, ढेर सारी मस्ती','टिकट उपलब्ध हैं',PH]},
 {n:'Notice',en:['IMPORTANT NOTICE','Please read carefully','Effective from the 1st of next month',PH],hi:['ज़रूरी सूचना','कृपया ध्यान से पढ़ें','अगले माह की 1 तारीख़ से लागू',PH]}
];
MK.reg('flyer',{w:FW,h:FH,cat:'Flyers',label:'Flyer',layouts:5,pals:PALS,themes:fl,build:function(c,t,l){
  const p=c.P,[hd,sb,dt,ph]=t.s,wh='#fff',W=FW,H=FH,X=80,TW=W-160,BODY=['Poppins','Hind'];
  const contact=(y,bg,col)=>{c.rect(0,y,W,H-y,{fill:bg});c.t(ph,X,y+(H-y)/2-36,TW,{f:BODY,col:col,lines:1,max:64,maxH:72});};
  if(l===0){
    c.bg(p.b1,p.b2);c.slot(0,0,W,H*.52);c.fade(0,H*.52-340,W,340,ca(p.b1,0),ca(p.b1,1),180);
    c.chip('NEW',60,60,{size:28});
    const h=c.t(hd,X,H*.52-60,TW,{f:HF,col:p.ink,lines:2,max:170,maxH:330});
    c.rect(X,h.bot+16,150,10,{fill:p.acc,radius:5});
    const s=c.t(sb,X,h.bot+50,TW,{f:BODY,col:p.acc,lines:2,max:70,maxH:170,al:'center'});
    c.t(dt,X,s.bot+24,TW,{f:BODY,col:p.ink2,lines:2,max:46,maxH:110});
    contact(H-190,p.acc,p.dk);
  }else if(l===1){
    c.bg(p.acc,p.acc,160,'halftone',p.dk,.08);
    c.t(hd,60,90,W-120,{f:HF,col:p.dk,lines:3,max:330,maxH:640,al:'center'});
    c.circ(W/2,H/2+160,640,{fill:p.dk});c.slot(W/2-290,H/2-130,580,580,{shape:'circle',stroke:{on:true,color:wh,width:10}});
    c.rect(W/2-480,H-480,960,130,{fill:wh,radius:65,rot:-2});
    c.t(sb,W/2-440,H-472,880,{f:BODY,col:p.dk,lines:1,max:62,maxH:112});
    c.t(dt,X,H-330,TW,{f:BODY,col:p.dk,lines:1,max:44,maxH:60});
    contact(H-210,p.dk,p.acc);
  }else if(l===2){
    c.bg(p.b1,p.b2,160,'grain',p.ink,.06);
    c.rect(50,50,W-100,H-100,{fill:'none',stroke:{on:true,color:p.acc,width:8},radius:6});c.rect(76,76,W-152,H-152,{fill:'none',stroke:{on:true,color:p.acc,width:2},radius:4,opacity:.7});
    c.t(dt.toUpperCase(),X+40,140,TW-80,{f:BODY,col:p.acc,lines:1,max:40,ls:6,maxH:56});
    const h=c.t(hd,X+30,230,TW-60,{f:['Playfair Display','Rozha One'],col:p.ink,lines:3,max:160,maxH:380});
    c.slot(W/2-330,h.bot+60,660,760,{radius:330});
    const s=c.t(sb,X+30,h.bot+60+760+50,TW-60,{f:['Playfair Display','Hind'],col:p.ink,lines:2,max:62,maxH:150});
    c.rect(W/2-60,s.bot+24,120,6,{fill:p.acc});c.t(ph,X,H-210,TW,{f:BODY,col:p.ink,lines:1,max:54,maxH:70,ls:3});
  }else if(l===3){
    c.bg(p.b1,p.b2);c.slot(0,0,W,H*.62);
    c.add(PW.newShape('rect',{x:W/2,y:H*.62+90,w:W*1.4,h:700,fill:p.acc,rot:-6}));
    c.add(PW.newShape('rect',{x:W/2,y:H*.62+135,w:W*1.4,h:760,fill:p.b1,rot:-6}));
    const h=c.t(hd,X,H*.62-60,TW,{f:HF,col:p.acc,lines:2,max:190,maxH:360,al:'left',sh:true,rot:-6});
    c.t(sb,X,H*.62+280,TW,{f:BODY,col:p.ink,lines:2,max:60,maxH:140,al:'left',rot:-6});
    c.t(dt,X,H*.62+420,TW,{f:BODY,col:p.ink2,lines:1,max:42,maxH:60,al:'left',rot:-6});
    c.chip(ph,X,H-150,{size:38,max:640});
  }else{
    c.bg('#f3ecd9','#e7dcc0',160,'grain','#3a2b12',.12);
    c.rect(70,70,W-140,300,{fill:'#111'});
    c.t(hd.split(' ').slice(0,2).join(' '),110,100,W-220,{f:['Anton','Yatra One'],col:'#f3ecd9',lines:1,max:200,maxH:240,ls:6});
    c.rect(70,70,W-140,300,{fill:'none',stroke:{on:true,color:'#111',width:10}});
    c.slot(W/2-320,430,640,640,{stroke:{on:true,color:'#111',width:12},tone:'#8d8574'});
    const h=c.t(hd,X,1110,TW,{f:['Anton','Yatra One'],col:'#111',lines:2,max:150,maxH:260});
    c.t(sb,X,h.bot+14,TW,{f:['Special Elite','Hind'],col:'#2b2b2b',lines:2,max:56,maxH:130});
    c.t(dt,X,h.bot+170,TW,{f:['Special Elite','Hind'],col:'#2b2b2b',lines:2,max:44,maxH:110});
    c.rect(70,H-190,W-140,110,{fill:'#111'});c.t(ph,100,H-182,W-200,{f:BODY,col:'#f3ecd9',lines:1,max:56,maxH:94});
  }
}});

/* ---------- SOCIAL POSTS 1080x1350 + STORIES 1080x1920 ---------- */
const sp=[
 {n:'Daily Quote',en:['Keep believing in yourself','— Your Name','DAILY QUOTE'],hi:['खुद पर यकीन रखिए','— आपका नाम','आज का विचार']},
 {n:'Did You Know',en:['DID YOU KNOW?','Add a surprising fact that makes people stop scrolling','FACT'],hi:['क्या आप जानते हैं?','यहाँ कोई रोचक तथ्य लिखें जो सबका ध्यान खींचे','जानकारी']},
 {n:'We Are Back',en:['WE ARE BACK','Open again from Monday • 10 AM to 8 PM','NOW OPEN'],hi:['हम फिर आ गए','सोमवार से खुले हैं • सुबह 10 से रात 8','अब खुला है']},
 {n:'New Arrival',en:['NEW ARRIVAL','Fresh collection now in store','JUST IN'],hi:['नया कलेक्शन','अब स्टोर में उपलब्ध','नया आगमन']},
 {n:'Announcement',en:['BIG ANNOUNCEMENT','Something exciting is coming your way','STAY TUNED'],hi:['बड़ी घोषणा','कुछ खास आने वाला है','जुड़े रहिए']},
 {n:'Tips',en:['5 TIPS TO GROW FASTER','Save this post for later','TIPS'],hi:['5 टिप्स जो काम आएँगी','बाद के लिए सेव करें','टिप्स']},
 {n:'Photo Dump',en:['PHOTO DUMP','Moments from this week','WEEKEND'],hi:['फोटो डंप','इस हफ़्ते के पल','वीकेंड']},
 {n:'Countdown',en:['10 DAYS TO GO','Save the date • Your Event','COUNTDOWN'],hi:['बस 10 दिन बाकी','तारीख़ याद रखिए • आपका इवेंट','काउंटडाउन']},
 {n:'Good Morning',en:['Good Morning','Start the day with a smile','NEW DAY'],hi:['शुभ प्रभात','मुस्कान के साथ दिन शुरू कीजिए','नया दिन']},
 {n:'Simplicity',en:['Simplicity is a superpower','Less clutter. More focus.','LIFE LESSONS'],hi:['सादगी ही असली ताकत है','कम उलझन, ज़्यादा ध्यान','जीवन सीख']},
 {n:'Giveaway',en:['GIVEAWAY TIME','Like • Follow • Tag two friends','WIN BIG'],hi:['गिवअवे टाइम','लाइक • फॉलो • दो दोस्तों को टैग करें','जीतिए']},
 {n:'Thank You',en:['THANK YOU','10K followers and growing','GRATITUDE'],hi:['धन्यवाद','10 हज़ार फॉलोअर्स और बढ़ते जा रहे हैं','आभार']}
];
function postBuild(c,t,l,H){
  const p=c.P,[hd,sb,tg]=t.s,wh='#fff',W=1080,X=70,TW=W-140,S=H/1350,QF=['Playfair Display','Rozha One'];
  if(l===0){
    c.bg(p.b1,p.b2,160,'grain',p.ink,.05);c.rect(W/2-6,H*.2-60,12,120,{fill:p.acc});
    const h=c.t(hd,X,H*.28,TW,{f:QF,col:p.ink,lines:4,max:120,maxH:H*.36,sh:false});
    c.t(sb,X,h.bot+36,TW,{f:BF,col:p.acc,lines:2,max:44,maxH:110});c.chip(tg,W/2,H-190,{size:26,cx:1});
  }else if(l===1){
    c.bg(p.b1,p.b2);c.slot(0,0,W,H*.58);c.rect(0,H*.58,W,H*.42,{fill:p.b1});c.rect(0,H*.58,W,12,{fill:p.acc});
    c.chip(tg,X,H*.58-30,{size:26});
    const h=c.t(hd,X,H*.58+70,TW,{f:HF,col:p.ink,lines:2,max:150,maxH:H*.2,al:'left'});
    c.t(sb,X,h.bot+22,TW,{f:BF,col:p.ink2,lines:2,max:42,maxH:H*.1,al:'left'});
  }else if(l===2){
    c.bg(p.b1,p.b2);c.slot(0,0,W,H);c.rect(0,0,W,H,{fill:p.dk,opacity:.35});c.fade(0,H*.35,W,H*.65,ca(p.dk,0),ca(p.dk,.92),180);
    c.chip(tg,X,70,{size:26});
    const h=c.t(hd,X,H-H*.36,TW,{f:HF,col:wh,lines:3,max:170,maxH:H*.24,al:'left',sh:true});
    c.rect(X,h.bot+20,110,8,{fill:p.acc});c.t(sb,X,h.bot+46,TW*.85,{f:BF,col:'#eee',lines:2,max:40,maxH:H*.09,al:'left',sh:true});
  }else if(l===3){
    c.bg(p.b1,p.b2,160,'dots',p.acc,.1);
    c.t(hd,X,50,TW,{f:HF,col:p.ink,lines:1,max:120,maxH:140});
    const sx=[[70,230,455,H*.34],[555,200,455,H*.34],[70,230+H*.34+24,455,H*.28],[555,200+H*.34+24,455,H*.3]];
    sx.forEach((q,i)=>c.slot(q[0],q[1],q[2],q[3],{radius:10,stroke:{on:true,color:wh,width:10},rot:i%2?2:-2}));
    c.t(sb,X,H-130,TW,{f:['Caveat','Kalam'],col:p.acc,lines:1,max:72,maxH:100});
  }else if(l===4){
    c.bg(p.acc,p.acc,160,'speed',p.dk,.1);
    const sy=H-250-440,h=c.t(hd,40,130,W-80,{f:HF,col:p.dk,lines:4,max:300,maxH:sy-170,sh:false});
    c.slot(W/2-200,sy,400,400,{shape:'circle',stroke:{on:true,color:p.dk,width:12}});
    c.rect(60,H-250,W-120,120,{fill:p.dk,radius:60});c.t(sb,100,H-244,W-200,{f:BF,col:p.acc,lines:1,max:50,maxH:108});c.chip(tg,W/2,40,{size:24,cx:1,bg:p.dk,col:p.acc});
  }else if(l===5){
    c.bg(p.b1,p.b2,160,'grain',p.ink,.06);
    c.add(PW.newShape('rect',{x:300,y:H*.36,w:460,h:560,fill:wh,rot:-6,radius:6}));c.slot(100,H*.36-250,400,430,{rot:-6});
    c.add(PW.newShape('rect',{x:780,y:H*.42,w:460,h:560,fill:wh,rot:5,radius:6}));c.slot(580,H*.42-250,400,430,{rot:5});
    const h=c.t(hd.toLowerCase(),X,H*.66,TW,{f:['Great Vibes','Kalam'],col:p.ink,lines:2,max:170,maxH:H*.2,up:false});
    c.t(sb,X,h.bot+10,TW,{f:BF,col:p.ink2,lines:2,max:40,maxH:100});c.chip(tg,W/2,60,{size:24,cx:1});
  }else if(l===6){
    c.bg(p.acc,p.b2,150,'halftone',p.ink,.1);
    c.rect(70,H*.2,W-140,H*.6,{fill:wh,radius:46,opacity:.96});
    c.chip(tg,W/2,H*.2+50,{size:26,cx:1});
    const h=c.t(hd,110,H*.2+190,W-220,{f:HF,col:'#111',lines:3,max:150,maxH:H*.26});
    c.rect(W/2-70,h.bot+24,140,8,{fill:p.acc});c.t(sb,120,h.bot+60,W-240,{f:BF,col:'#444',lines:3,max:40,maxH:H*.16});
  }else{
    c.bg(p.b1,p.b2);c.rect(0,0,W/2,H,{fill:p.acc});c.slot(W/2,0,W/2,H);c.fade(W/2,0,160,H,ca(p.acc,1),ca(p.acc,0),90);
    c.chip(tg,50,60,{size:24,bg:p.dk,col:p.acc});
    const h=c.t(hd,50,H*.2,W/2-80,{f:HF,col:p.dk,lines:5,max:150,maxH:H*.5,al:'left'});
    c.t(sb,50,h.bot+30,W/2-90,{f:BF,col:p.dk,lines:4,max:38,maxH:H*.18,al:'left'});
  }
}
MK.reg('post',{w:1080,h:1350,cat:'Social Media',label:'Social Media Post',layouts:8,pals:PALS,themes:sp,build:(c,t,l)=>postBuild(c,t,l,1350)});
MK.reg('story',{w:1080,h:1920,cat:'Social Media',label:'Story',layouts:8,pals:PALS,themes:sp,build:(c,t,l)=>postBuild(c,t,l,1920)});

/* ---------- LOGOS 1080x1080 ---------- */
const lg=[
 {n:'Studio',en:['STUDIO NAME','creative studio'],hi:['स्टूडियो नाम','क्रिएटिव स्टूडियो']},
 {n:'Coffee',en:['Brew & Bean','coffee roasters'],hi:['चाय कॉफ़ी हाउस','ताज़ा और खुशबूदार']},
 {n:'Fitness',en:['IRON FIT','gym & training'],hi:['आयरन फिट','जिम और ट्रेनिंग']},
 {n:'Boutique',en:['Rose & Thread','fashion boutique'],hi:['गुलाब और धागा','फैशन बुटीक']},
 {n:'Tech',en:['NOVA TECH','software solutions'],hi:['नोवा टेक','सॉफ़्टवेयर समाधान']},
 {n:'Real Estate',en:['Prime Homes','real estate agency'],hi:['प्राइम होम्स','रियल एस्टेट']},
 {n:'Bakery',en:['Sweet Crumb','bakery & cafe'],hi:['स्वीट क्रंब','बेकरी और कैफ़े']},
 {n:'Photography',en:['Lens & Light','photography'],hi:['लेंस और लाइट','फ़ोटोग्राफ़ी']},
 {n:'Education',en:['BRIGHT MINDS','coaching institute'],hi:['ब्राइट माइंड्स','कोचिंग संस्थान']},
 {n:'Gaming',en:['SHADOW ESPORTS','official team'],hi:['शैडो ईस्पोर्ट्स','आधिकारिक टीम']}
];
MK.reg('logo',{w:1080,h:1080,cat:'Logos',label:'Logo',layouts:10,pals:PALS,themes:lg,build:function(c,t,l){
  const p=c.P,[nm,tg]=t.s,S=1080,ini=([...nm.trim()][0]||'A'),SF=['Playfair Display','Rozha One'],cx=540;
  const words=nm.split(' '),i2=(words.length>1?[...words[0]][0]+[...words[1]][0]:[...nm].slice(0,2).join(''));
  c.bg(p.b1,p.b2,160);
  if(l===0){
    c.ring(cx,400,520,p.acc,12);c.ring(cx,400,470,p.acc,3,{opacity:.6});
    c.t(ini,cx-200,250,400,{f:SF,col:p.ink,lines:1,max:300,maxH:320});
    c.t(nm,100,720,880,{f:['Poppins','Hind'],col:p.ink,lines:1,max:90,maxH:110,ls:8});c.t(tg,100,850,880,{f:BF,col:p.acc,lines:1,max:40,maxH:60,ls:10});
  }else if(l===1){
    c.rect(300,380,480,3,{fill:p.acc});c.rect(300,700,480,3,{fill:p.acc});
    c.t(nm,100,440,880,{f:SF,col:p.ink,lines:2,max:130,maxH:230});c.t(tg,100,735,880,{f:BF,col:p.ink2,lines:1,max:38,maxH:60,ls:12});
  }else if(l===2){
    c.circ(cx,cx,820,{fill:p.acc});c.ring(cx,cx,770,p.dk,6);c.ring(cx,cx,690,p.dk,2);
    c.t(nm,170,380,740,{f:['Anton','Yatra One'],col:p.dk,lines:2,max:200,maxH:300});c.t(tg,190,720,700,{f:BF,col:p.dk,lines:1,max:42,maxH:60,ls:8});
    c.rect(cx-60,330,120,6,{fill:p.dk});
  }else if(l===3){
    c.rect(190,160,700,700,{fill:p.acc,radius:0});
    c.t(ini,200,200,680,{f:['Playfair Display','Rozha One'],col:p.dk,lines:1,max:560,maxH:600});
    c.t(nm,100,880,880,{f:BF,col:p.ink,lines:1,max:60,maxH:80,ls:14});c.t(tg,100,970,880,{f:BF,col:p.ink2,lines:1,max:30,maxH:46,ls:10});
  }else if(l===4){
    c.t(nm.toLowerCase(),90,300,900,{f:['Great Vibes','Kalam'],col:p.ink,lines:2,max:250,maxH:360,up:false});c.rect(cx-200,690,400,3,{fill:p.acc});c.t(tg,100,730,880,{f:BF,col:p.ink2,lines:1,max:38,maxH:56,ls:12});
  }else if(l===5){
    c.circ(cx,470,780,{fill:p.dk});c.ring(cx,470,740,p.acc,10);c.ring(cx,470,680,p.acc,2);
    c.t('★ ★ ★',cx-150,230,300,{f:BF,col:p.acc,lines:1,max:50,maxH:70});c.t(nm,190,330,700,{f:['Anton','Yatra One'],col:'#fff',lines:2,max:170,maxH:260});
    c.rect(130,820,820,110,{fill:p.acc,radius:12});c.t(tg,150,830,780,{f:['Anton','Yatra One'],col:p.dk,lines:1,max:70,maxH:90,ls:6});
  }else if(l===6){
    c.rect(240,200,600,600,{fill:p.acc,radius:140});c.t(ini.toLowerCase(),250,230,580,{f:['Pacifico','Yatra One'],col:p.b1,lines:1,max:420,maxH:500,up:false});
    c.t(nm,100,840,880,{f:BF,col:p.ink,lines:1,max:70,maxH:90,ls:4});
  }else if(l===7){
    c.circ(250,540,330,{fill:p.acc});c.t(ini,110,400,280,{f:['Anton','Yatra One'],col:p.dk,lines:1,max:230,maxH:260});
    c.t(nm,440,400,560,{f:BF,col:p.ink,lines:2,max:84,maxH:170,al:'left'});c.rect(440,590,120,6,{fill:p.acc});c.t(tg,440,620,560,{f:BF,col:p.ink2,lines:1,max:34,maxH:50,al:'left',ls:4});
  }else if(l===8){
    c.ring(cx,cx,780,p.acc,8,{rot:0});c.ring(cx,cx,820,p.acc,2,{opacity:.6});
    c.t(nm,170,380,740,{f:['Special Elite','Hind'],col:p.ink,lines:2,max:130,maxH:230,rot:-8});c.t(tg,200,640,680,{f:['Special Elite','Hind'],col:p.acc,lines:1,max:44,maxH:60,rot:-8,ls:6});
  }else{
    c.t(i2.toUpperCase(),150,230,780,{f:SF,col:p.ink,lines:1,max:400,maxH:420,ls:20});c.rect(250,680,580,4,{fill:p.acc});
    c.t(nm,100,730,880,{f:BF,col:p.ink,lines:1,max:50,maxH:70,ls:16});c.t(tg,100,810,880,{f:BF,col:p.acc,lines:1,max:30,maxH:46,ls:10});
  }
}});

/* ---------- LINK IN BIO 1080x1920 ---------- */
const bio=[
 {n:'Creator',en:['Your Name','Creator • Storyteller • Dreamer','LINKS'],hi:['आपका नाम','क्रिएटर • कहानीकार • सपने देखने वाला','लिंक्स'],L:{en:['Watch my latest video','Join my community','Collab with me','Follow on Instagram'],hi:['मेरा नया वीडियो देखें','मेरी कम्युनिटी से जुड़ें','मेरे साथ काम करें','इंस्टाग्राम पर फॉलो करें']}},
 {n:'Fashion Stylist',en:['Isha Verma','Wardrobe stylist • Delhi','STYLE'],hi:['ईशा वर्मा','वार्डरोब स्टाइलिस्ट • दिल्ली','स्टाइल'],L:{en:['Shop my picks','Book a styling session','Lookbook','Contact me'],hi:['मेरी पसंद खरीदें','स्टाइलिंग सेशन बुक करें','लुकबुक','संपर्क करें']}},
 {n:'Food Blogger',en:['Tasty by Tara','Home recipes • Street food','FOODIE'],hi:['स्वाद अपना अपना','घर की रेसिपी • स्ट्रीट फूड','खाना'],L:{en:['Latest recipe','Free recipe e-book','Order my masala','Collab'],hi:['नई रेसिपी','फ्री रेसिपी ई-बुक','मेरा मसाला ऑर्डर करें','कोलैब']}},
 {n:'Fitness Coach',en:['Coach Arjun','Train smart • Eat right','FIT'],hi:['कोच अर्जुन','स्मार्ट ट्रेनिंग • सही खान-पान','फिट'],L:{en:['Join 30-day challenge','Free diet plan','Book 1:1 coaching','WhatsApp me'],hi:['30 दिन की चुनौती','फ्री डाइट प्लान','1:1 कोचिंग बुक करें','व्हाट्सऐप करें']}},
 {n:'Photographer',en:['Lens by Kabir','Weddings • Portraits • Travel','PORTFOLIO'],hi:['कबीर फोटोग्राफी','शादी • पोर्ट्रेट • यात्रा','पोर्टफोलियो'],L:{en:['View portfolio','Check pricing','Book a shoot','Say hello'],hi:['पोर्टफोलियो देखें','दरें देखें','शूट बुक करें','नमस्ते कहें']}},
 {n:'Small Business',en:['Your Brand','Handmade with love','SHOP'],hi:['आपका ब्रांड','प्यार से हाथ से बना','दुकान'],L:{en:['Shop now','New arrivals','Track my order','Chat on WhatsApp'],hi:['अभी खरीदें','नया स्टॉक','मेरा ऑर्डर ट्रैक करें','व्हाट्सऐप पर बात करें']}},
 {n:'Musician',en:['DJ Your Name','New single out now','MUSIC'],hi:['डीजे आपका नाम','नया गाना रिलीज़','संगीत'],L:{en:['Listen on Spotify','Watch on YouTube','Upcoming shows','Book me'],hi:['स्पॉटिफ़ाई पर सुनें','यूट्यूब पर देखें','आने वाले शो','मुझे बुक करें']}},
 {n:'Student Portfolio',en:['Your Name','Designer • Developer • Learner','ABOUT ME'],hi:['आपका नाम','डिज़ाइनर • डेवलपर • सीखने वाला','मेरे बारे में'],L:{en:['My portfolio','Download my CV','GitHub projects','Connect on LinkedIn'],hi:['मेरा पोर्टफोलियो','मेरा सीवी डाउनलोड करें','गिटहब प्रोजेक्ट','लिंक्डइन पर जुड़ें']}}
];
MK.reg('bio',{w:1080,h:1920,cat:'Link in Bio',label:'Link in Bio',layouts:8,pals:PALS,themes:bio,build:function(c,t,l){
  const p=c.P,[nm,bi,tg]=t.s,lk=t.x.L[c.lang],W=1080,H=1920,wh='#fff',BODY=['Poppins','Hind'];
  const btn=(i,y,o)=>{o=o||{};const x=o.x==null?90:o.x,w=o.w||W-180,h=o.h||128;
    if(o.shadow)c.rect(x+14,y+14,w,h,{fill:o.shadow,radius:o.r==null?h/2:o.r});
    c.rect(x,y,w,h,{fill:o.bg||wh,radius:o.r==null?h/2:o.r,stroke:o.st?{on:true,color:o.st,width:o.sw||4}:{on:false,color:'#fff',width:4}});
    c.t(lk[i],x+30,y+h/2-34,w-60,{f:BODY,col:o.col||p.dk,lines:1,max:48,maxH:70,al:o.al||'center'});};
  if(l===0){
    c.bg(p.b1,p.b2,160,'dots',p.acc,.1);c.circ(540,330,380,{fill:p.acc});c.slot(370,160,340,340,{shape:'circle',stroke:{on:true,color:wh,width:10}});
    c.t(nm,90,550,900,{f:['Poppins','Yatra One'],col:p.ink,lines:1,max:84,maxH:110});c.t(bi,110,670,860,{f:BODY,col:p.ink2,lines:2,max:40,maxH:110});
    lk.forEach((_,i)=>btn(i,860+i*170));c.chip(tg,540,H-190,{size:26,cx:1});
  }else if(l===1){
    c.bg(p.b1,p.b2);c.slot(0,0,W,900);c.fade(0,500,W,400,ca(p.b1,0),ca(p.b1,1),180);
    c.t(nm,70,740,940,{f:['Poppins','Yatra One'],col:p.ink,lines:1,max:96,maxH:120,al:'left'});c.t(bi,70,870,940,{f:BODY,col:p.ink2,lines:2,max:40,maxH:110,al:'left'});
    lk.forEach((_,i)=>btn(i,1040+i*165,{bg:p.acc,col:p.dk,r:24,x:70,w:W-140}));
  }else if(l===2){
    c.bg(p.b1,p.b2,160,'grain',p.ink,.06);c.rect(60,200,W-120,1500,{fill:wh,radius:60,opacity:.95});
    c.slot(W/2-140,100,280,280,{shape:'circle',stroke:{on:true,color:p.acc,width:12}});
    c.t(nm,100,420,880,{f:['Poppins','Yatra One'],col:'#111',lines:1,max:78,maxH:100});c.t(bi,110,530,860,{f:BODY,col:'#555',lines:2,max:38,maxH:100});
    lk.forEach((_,i)=>btn(i,730+i*190,{bg:p.acc,col:p.dk,r:24,x:130,w:W-260,h:140}));
  }else if(l===3){
    c.bg('#ffe600','#ffd000',160,'halftone','#000',.1);c.slot(W/2-160,110,320,320,{stroke:{on:true,color:'#000',width:10},radius:30});
    c.t(nm,90,470,900,{f:['Archivo Black','Yatra One'],col:'#000',lines:1,max:84,maxH:110});c.t(bi,110,590,860,{f:BODY,col:'#111',lines:2,max:38,maxH:100});
    lk.forEach((_,i)=>btn(i,780+i*180,{bg:'#fff',col:'#000',r:0,st:'#000',sw:6,shadow:'#000',h:130}));
  }else if(l===4){
    c.bg('#0a0a12','#1a1030',160,'scan',p.acc,.05);c.ring(540,330,400,p.acc,6);c.slot(370,160,340,340,{shape:'circle'});
    c.t(nm,90,560,900,{f:['Poppins','Yatra One'],col:'#fff',lines:1,max:80,maxH:100});c.t(bi,110,670,860,{f:BODY,col:'#bbb',lines:2,max:38,maxH:100});
    lk.forEach((_,i)=>btn(i,850+i*170,{bg:'none',col:'#fff',st:p.acc,sw:4}));
  }else if(l===5){
    c.bg(p.b1,p.b2,160);c.slot(W/2-150,130,300,300,{shape:'circle'});
    c.t(nm,90,470,900,{f:['Playfair Display','Rozha One'],col:p.ink,lines:1,max:84,maxH:110});c.t(bi,110,590,860,{f:BODY,col:p.ink2,lines:2,max:36,maxH:100,ls:2});
    lk.forEach((_,i)=>{const y=820+i*170;c.rect(90,y,W-180,3,{fill:p.ink,opacity:.3});c.t(lk[i],90,y+48,W-300,{f:['Playfair Display','Hind'],col:p.ink,lines:1,max:50,maxH:70,al:'left'});c.t('→',W-200,y+44,110,{f:BODY,col:p.acc,lines:1,max:62,maxH:80,al:'right'});});
  }else if(l===6){
    c.bg(p.b1,p.b2,160,'confetti',p.acc,.14);
    c.add(PW.newShape('rect',{x:540,y:420,w:520,h:620,fill:wh,rot:-4,radius:8}));c.slot(310,170,460,460,{rot:-4});
    c.t(nm.toLowerCase(),270,670,540,{f:['Caveat','Kalam'],col:'#222',lines:1,max:80,maxH:100,rot:-4,up:false});
    c.t(bi,110,850,860,{f:BODY,col:p.ink,lines:2,max:40,maxH:110});
    lk.forEach((_,i)=>btn(i,1000+i*170,{bg:i%2?p.acc:wh,col:p.dk,rot:0,h:126}));
  }else{
    c.bg(p.b1,p.b2);c.rect(0,0,W,620,{fill:p.acc});c.slot(W/2-170,440,340,340,{shape:'circle',stroke:{on:true,color:p.b1,width:14}});
    c.t(tg,90,140,900,{f:BODY,col:p.dk,lines:1,max:50,ls:12,maxH:70});c.t(nm,90,830,900,{f:['Poppins','Yatra One'],col:p.ink,lines:1,max:80,maxH:100});c.t(bi,110,950,860,{f:BODY,col:p.ink2,lines:2,max:38,maxH:100});
    lk.forEach((_,i)=>btn(i,1140+i*170,{bg:p.acc,col:p.dk,r:14,h:124}));
  }
}});

/* ---------- BUSINESS & GREETING CARDS 1050x600 ---------- */
const cd=[
 {n:'Designer',en:['Your Name','Graphic Designer','+91 98765 43210  •  you@email.com'],hi:['आपका नाम','ग्राफ़िक डिज़ाइनर','+91 98765 43210  •  you@email.com']},
 {n:'Doctor',en:['Dr. Your Name','General Physician','+91 98765 43210  •  Clinic address'],hi:['डॉ. आपका नाम','सामान्य चिकित्सक','+91 98765 43210  •  क्लिनिक का पता']},
 {n:'Photographer',en:['Your Name','Wedding Photographer','+91 98765 43210  •  @yourhandle'],hi:['आपका नाम','वेडिंग फ़ोटोग्राफ़र','+91 98765 43210  •  @yourhandle']},
 {n:'Real Estate',en:['Your Name','Property Consultant','+91 98765 43210  •  you@email.com'],hi:['आपका नाम','प्रॉपर्टी सलाहकार','+91 98765 43210  •  you@email.com']},
 {n:'Tutor',en:['Your Name','Maths & Science Tutor','+91 98765 43210  •  Home tuition'],hi:['आपका नाम','गणित और विज्ञान शिक्षक','+91 98765 43210  •  होम ट्यूशन']},
 {n:'Cafe',en:['Brew & Bean','Coffee • Snacks • Desserts','Open 9 AM to 10 PM  •  +91 98765 43210'],hi:['चाय कॉफ़ी हाउस','चाय • स्नैक्स • मिठाई','सुबह 9 से रात 10  •  +91 98765 43210']},
 {n:'Lawyer',en:['Adv. Your Name','Advocate • High Court','+91 98765 43210  •  you@email.com'],hi:['अधिवक्ता आपका नाम','अधिवक्ता • उच्च न्यायालय','+91 98765 43210  •  you@email.com']},
 {n:'Thank You',en:['Thank You','for being part of our journey','YOUR BRAND  •  yourbrand.in'],hi:['धन्यवाद','हमारे सफ़र का हिस्सा बनने के लिए','आपका ब्रांड  •  yourbrand.in']}
];
MK.reg('card',{w:1050,h:600,cat:'Cards',label:'Card',layouts:6,pals:PALS,themes:cd,build:function(c,t,l){
  const p=c.P,[nm,ti,ct]=t.s,W=1050,H=600,BODY=['Poppins','Hind'],SF=['Playfair Display','Rozha One'];
  if(l===0){
    c.bg(p.b1,p.b2);c.rect(0,0,330,H,{fill:p.acc});c.circ(165,300,170,{fill:p.dk,opacity:.25});c.t(([...nm.replace(/^(Dr\.|Adv\.)\s*/,'')][0]||'A'),30,170,270,{f:['Anton','Yatra One'],col:p.dk,lines:1,max:240,maxH:260});
    const h=c.t(nm,390,150,610,{f:['Poppins','Yatra One'],col:p.ink,al:'left',lines:2,max:62,maxH:140});c.t(ti,390,h.bot+12,610,{f:BODY,col:p.acc,al:'left',lines:1,max:32,maxH:44});
    c.rect(390,h.bot+80,80,5,{fill:p.acc});c.t(ct,390,h.bot+110,610,{f:BODY,col:p.ink2,al:'left',lines:2,max:24,maxH:70});
  }else if(l===1){
    c.bg(p.b1,p.b2,160,'grain',p.ink,.05);c.rect(30,30,W-60,H-60,{fill:'none',stroke:{on:true,color:p.acc,width:3}});
    const h=c.t(nm,100,170,W-200,{f:SF,col:p.ink,lines:1,max:80,maxH:100});c.rect(W/2-50,h.bot+18,100,4,{fill:p.acc});c.t(ti,100,h.bot+40,W-200,{f:BODY,col:p.acc,lines:1,max:30,maxH:44,ls:6});c.t(ct,100,H-150,W-200,{f:BODY,col:p.ink2,lines:1,max:24,maxH:36});
  }else if(l===2){
    c.bg(p.dk,p.dk);c.rect(0,0,12,H,{fill:p.acc});c.slot(70,70,190,190,{shape:'circle',stroke:{on:true,color:p.acc,width:6}});
    c.t(nm,310,100,660,{f:['Poppins','Yatra One'],col:'#fff',al:'left',lines:1,max:62,maxH:90});c.t(ti,310,190,660,{f:BODY,col:p.acc,al:'left',lines:1,max:30,maxH:44});
    c.rect(70,H-190,W-140,2,{fill:'#fff',opacity:.3});c.t(ct,70,H-160,W-140,{f:BODY,col:'#ddd',al:'left',lines:1,max:26,maxH:40});
  }else if(l===3){
    c.bg(p.b1,p.b2);c.add(PW.newShape('rect',{x:W-150,y:H/2,w:520,h:900,fill:p.acc,rot:14}));
    c.t(nm,60,160,600,{f:['Poppins','Yatra One'],col:p.ink,al:'left',lines:2,max:64,maxH:150});c.t(ti,60,340,600,{f:BODY,col:p.acc,al:'left',lines:1,max:30,maxH:44});c.t(ct,60,H-130,640,{f:BODY,col:p.ink2,al:'left',lines:2,max:24,maxH:70});
    c.slot(W-300,100,200,200,{shape:'circle',stroke:{on:true,color:'#fff',width:8}});
  }else if(l===4){
    c.bg(p.b1,p.b2,160,'dots',p.acc,.1);c.slot(60,100,400,400,{radius:30,stroke:{on:true,color:p.acc,width:8}});
    const h=c.t(nm,510,130,480,{f:['Poppins','Yatra One'],col:p.ink,al:'left',lines:2,max:58,maxH:140});c.t(ti,510,h.bot+12,480,{f:BODY,col:p.acc,al:'left',lines:2,max:30,maxH:80});c.t(ct,510,H-170,480,{f:BODY,col:p.ink2,al:'left',lines:3,max:22,maxH:100});
  }else{
    c.bg(p.acc,p.acc,160,'halftone',p.dk,.1);const h=c.t(nm,60,90,W-120,{f:['Anton','Yatra One'],col:p.dk,lines:1,max:200,maxH:230,al:'left'});
    c.rect(60,h.bot+16,W-120,8,{fill:p.dk});c.t(ti,60,h.bot+44,W-120,{f:BODY,col:p.dk,lines:1,max:40,maxH:60,al:'left',ls:6});c.t(ct,60,H-110,W-120,{f:BODY,col:p.dk,lines:1,max:26,maxH:40,al:'left'});
  }
}});

/* ---------- FLASHCARDS 1200x800 (even layout = question side, odd = answer side) ---------- */
const fc=[
 {n:'Vocabulary',en:['Serendipity','What does this word mean?','WORD'],back:['A happy accident','Finding something good without looking for it.','MEANING'],hi:['सौभाग्य','इस शब्द का अर्थ क्या है?','शब्द'],hback:['अच्छा संयोग','बिना ढूँढे कुछ अच्छा मिल जाना।','अर्थ']},
 {n:'Maths',en:['12 × 12 = ?','Solve without a calculator','MATHS'],back:['144','Tip: 12 × 10 + 12 × 2','ANSWER'],hi:['12 × 12 = ?','बिना कैलकुलेटर के हल करें','गणित'],hback:['144','सुझाव: 12 × 10 + 12 × 2','उत्तर']},
 {n:'Science',en:['What is photosynthesis?','Class 7 • Biology','SCIENCE'],back:['Plants make food using sunlight','Sunlight + water + CO₂ → glucose + oxygen','ANSWER'],hi:['प्रकाश संश्लेषण क्या है?','कक्षा 7 • जीव विज्ञान','विज्ञान'],hback:['पौधे सूर्य के प्रकाश से भोजन बनाते हैं','प्रकाश + जल + CO₂ → ग्लूकोज़ + ऑक्सीजन','उत्तर']},
 {n:'History',en:['Who built the Taj Mahal?','Mughal era • Agra','HISTORY'],back:['Shah Jahan','Built in memory of Mumtaz Mahal','ANSWER'],hi:['ताजमहल किसने बनवाया?','मुगल काल • आगरा','इतिहास'],hback:['शाहजहाँ','मुमताज़ महल की याद में बनवाया','उत्तर']},
 {n:'General Knowledge',en:['Capital of India?','Quick quiz','GK'],back:['New Delhi','Located on the banks of the Yamuna','ANSWER'],hi:['भारत की राजधानी?','त्वरित प्रश्न','सामान्य ज्ञान'],hback:['नई दिल्ली','यमुना नदी के किनारे स्थित','उत्तर']},
 {n:'Chemistry',en:['Chemical symbol of Gold?','Periodic table','CHEMISTRY'],back:['Au','From the Latin word Aurum','ANSWER']},
 {n:'Geography',en:['Longest river in India?','Rivers of India','GEOGRAPHY'],back:['Ganga','About 2,525 km long','ANSWER'],hi:['भारत की सबसे लंबी नदी?','भारत की नदियाँ','भूगोल'],hback:['गंगा','लगभग 2,525 किमी लंबी','उत्तर']},
 {n:'English Grammar',en:['Choose the correct word: their / there','Fill in the blank','GRAMMAR'],back:['Their = belonging to them','There = a place','RULE']}
];
MK.reg('flash',{w:1200,h:800,cat:'Flashcards',label:'Flashcard',layouts:8,pals:PALS,themes:fc,build:function(c,t,l){
  const p=c.P,back=l%2===1,st=l>>1,s=back?(t.x[c.lang==='hi'?'hback':'back']||t.x.back):t.s,[hd,sb,tg]=s,W=1200,H=800,BODY=['Poppins','Hind'],HFNT=back?['Poppins','Yatra One']:['Poppins','Yatra One'];
  const label=back?'A':'Q';
  if(st===0){
    c.bg(p.b1,p.b2,160,'dots',p.acc,.08);c.rect(70,70,W-140,H-140,{fill:'#fff',radius:50});c.rect(70,70,W-140,16,{fill:p.acc});
    c.chip(tg,120,130,{size:26});c.circ(W-170,170,110,{fill:p.acc});c.t(label,W-225,120,110,{f:['Anton','Yatra One'],col:p.dk,lines:1,max:90,maxH:100});
    const h=c.t(hd,130,330,W-260,{f:HFNT,col:'#1b1b1b',lines:3,max:104,maxH:250});c.t(sb,130,h.bot+36,W-260,{f:BODY,col:'#555',lines:2,max:40,maxH:100});
  }else if(st===1){
    c.bg(back?p.acc:p.dk,back?p.acc:p.dk,160,'speed',back?p.dk:p.acc,.1);
    c.t(tg,80,70,W-160,{f:BODY,col:back?p.dk:p.acc,lines:1,max:36,ls:12,maxH:50,al:'left'});c.rect(80,135,160,8,{fill:back?p.dk:p.acc});
    const h=c.t(hd,80,200,W-160,{f:['Anton','Yatra One'],col:back?p.dk:'#fff',lines:3,max:200,maxH:360,al:'left'});c.t(sb,80,h.bot+30,W-160,{f:BODY,col:back?p.dk:'#ddd',lines:2,max:44,maxH:110,al:'left'});
  }else if(st===2){
    c.bg(p.b1,p.b2,160,'grain',p.ink,.06);c.rect(60,60,W-120,H-120,{fill:'none',stroke:{on:true,color:p.acc,width:6},radius:20});
    c.t(back?'ANSWER':'QUESTION',100,110,W-200,{f:BODY,col:p.acc,lines:1,max:34,ls:14,maxH:50});
    const h=c.t(hd,120,270,W-240,{f:['Playfair Display','Rozha One'],col:p.ink,lines:3,max:110,maxH:280});c.rect(W/2-60,h.bot+24,120,6,{fill:p.acc});c.t(sb,120,h.bot+60,W-240,{f:BODY,col:p.ink2,lines:2,max:40,maxH:110});
  }else{
    c.bg(p.acc,p.b2,150,'halftone',p.dk,.1);c.rect(0,0,W,H,{fill:p.dk,opacity:back?0:.0});
    c.add(PW.newShape('rect',{x:W/2,y:H/2,w:W-200,h:H-190,fill:'#fff',rot:-2,radius:24}));
    c.chip(tg,170,150,{size:26,bg:p.dk,col:p.acc});
    const h=c.t(hd,170,280,W-340,{f:['Caveat','Kalam'],col:'#222',lines:3,max:130,maxH:280,rot:-2,up:false});c.t(sb,170,h.bot+30,W-340,{f:BODY,col:'#555',lines:2,max:38,maxH:100,rot:-2});
  }
}});
})();

/* Sticker library: original vector stickers drawn in code (no third-party artwork, so no licence issues).
   Motifs x looks x palettes are generated on demand into SVG, so thousands more can be added by adding motifs or packs.
   Chosen stickers become normal picture layers (resize, rotate, flip, opacity, glow and shadow all work). */
(function(){
const PW=window.PW;if(!PW)return;
/* ---- motifs: 100x100 box. class a = main colour, b = second colour, c = accent, k = dark detail ---- */
const burst=(n,r1,r2)=>{let p=[];for(let i=0;i<n*2;i++){const a=Math.PI*i/n-Math.PI/2,r=i%2?r1:r2;p.push((50+r*Math.cos(a)).toFixed(1)+','+(50+r*Math.sin(a)).toFixed(1));}return p.join(' ');};
const star=(r1,r2)=>burst(5,r1,r2);
const M={
heart:'<path class="a" d="M50 88C18 64 8 46 8 32a21 21 0 0 1 42-6 21 21 0 0 1 42 6c0 14-10 32-42 56z"/><path class="c" d="M24 28a10 10 0 0 1 10-9" fill="none" stroke-width="5" stroke-linecap="round"/>',
star:`<polygon class="a" points="${star(46,19)}"/><circle class="c" cx="50" cy="52" r="7"/>`,
sparkle:'<path class="a" d="M50 4Q55 45 96 50Q55 55 50 96Q45 55 4 50Q45 45 50 4z"/><circle class="c" cx="82" cy="18" r="6"/><circle class="b" cx="18" cy="82" r="5"/>',
sun:`<polygon class="b" points="${burst(12,36,46)}"/><circle class="a" cx="50" cy="50" r="26"/><circle class="k" cx="42" cy="46" r="3"/><circle class="k" cx="58" cy="46" r="3"/><path class="k" d="M40 58q10 9 20 0" fill="none" stroke-width="3" stroke-linecap="round"/>`,
moon:'<path class="a" d="M62 8A44 44 0 1 0 92 64 36 36 0 0 1 62 8z"/><circle class="c" cx="70" cy="22" r="4"/><circle class="c" cx="82" cy="40" r="3"/>',
cloud:'<path class="a" d="M26 76a18 18 0 0 1-2-36 24 24 0 0 1 46-6 20 20 0 0 1 8 42z"/><path class="b" d="M30 66q10 6 20 0" fill="none" stroke-width="4" stroke-linecap="round"/>',
flower:'<g class="a"><circle cx="50" cy="22" r="16"/><circle cx="78" cy="42" r="16"/><circle cx="67" cy="74" r="16"/><circle cx="33" cy="74" r="16"/><circle cx="22" cy="42" r="16"/></g><circle class="c" cx="50" cy="52" r="13"/>',
leaf:'<path class="a" d="M16 84C6 40 38 10 88 12 90 62 60 92 16 84z"/><path class="k" d="M16 84L62 38" fill="none" stroke-width="4" stroke-linecap="round"/>',
lotus:'<path class="b" d="M50 88C18 80 4 56 8 38c14 4 28 16 42 50z"/><path class="b" d="M50 88C82 80 96 56 92 38 78 42 64 54 50 88z"/><path class="a" d="M50 88C30 66 28 30 50 8c22 22 20 58 0 80z"/><path class="c" d="M50 88C36 74 22 62 22 30c14 8 24 30 28 58z" opacity=".0"/>',
diya:'<path class="a" d="M8 58h84c0 20-18 32-42 32S8 78 8 58z"/><path class="c" d="M50 14c14 14 12 28 0 34-12-6-14-20 0-34z"/><path class="k" d="M50 50v8" stroke-width="4" stroke-linecap="round"/>',
lantern:'<rect class="b" x="38" y="6" width="24" height="10" rx="3"/><ellipse class="a" cx="50" cy="52" rx="34" ry="34"/><path class="k" d="M30 24q-8 28 0 56M50 18v68M70 24q8 28 0 56" fill="none" stroke-width="3"/><rect class="b" x="38" y="84" width="24" height="10" rx="3"/>',
balloon:'<ellipse class="a" cx="50" cy="40" rx="30" ry="34"/><path class="a" d="M46 74h8l4 8H42z"/><path class="k" d="M50 82q-8 8 0 16" fill="none" stroke-width="3"/><path class="c" d="M32 26a22 24 0 0 1 12-10" fill="none" stroke-width="5" stroke-linecap="round" opacity=".8"/>',
cake:'<rect class="b" x="14" y="52" width="72" height="36" rx="6"/><path class="a" d="M14 62q9 10 18 0t18 0 18 0 18 0v-10H14z"/><rect class="c" x="46" y="26" width="8" height="24" rx="2"/><path class="a" d="M50 8c8 8 6 14 0 16-6-2-8-8 0-16z"/>',
gift:'<rect class="a" x="12" y="38" width="76" height="52" rx="5"/><rect class="b" x="8" y="28" width="84" height="18" rx="4"/><rect class="c" x="44" y="28" width="12" height="62"/><path class="c" d="M50 28C36 4 14 16 34 28zM50 28C64 4 86 16 66 28z"/>',
crown:'<path class="a" d="M10 78L6 28l24 22 20-32 20 32 24-22-4 50z"/><rect class="b" x="10" y="78" width="80" height="12" rx="3"/><circle class="c" cx="50" cy="60" r="6"/>',
camera:'<rect class="a" x="6" y="26" width="88" height="62" rx="10"/><rect class="b" x="30" y="14" width="26" height="16" rx="4"/><circle class="k" cx="50" cy="58" r="22"/><circle class="c" cx="50" cy="58" r="13"/>',
music:'<path class="a" d="M36 70V20l46-10v52"/><circle class="a" cx="26" cy="72" r="14"/><circle class="a" cx="72" cy="64" r="14"/><path class="c" d="M36 34l46-10" fill="none" stroke-width="6"/>',
headphones:'<path class="k" d="M16 62V50a34 34 0 0 1 68 0v12" fill="none" stroke-width="8" stroke-linecap="round"/><rect class="a" x="8" y="54" width="22" height="34" rx="9"/><rect class="a" x="70" y="54" width="22" height="34" rx="9"/><rect class="c" x="14" y="62" width="10" height="18" rx="4"/><rect class="c" x="76" y="62" width="10" height="18" rx="4"/>',
gamepad:'<path class="a" d="M26 30h48c14 0 22 12 24 30 1 12-4 22-12 22-6 0-10-6-16-12H30c-6 6-10 12-16 12C6 82 1 72 2 60c2-18 10-30 24-30z"/><path class="k" d="M30 46v14M23 53h14" stroke-width="5" stroke-linecap="round"/><circle class="c" cx="68" cy="48" r="5"/><circle class="b" cx="78" cy="58" r="5"/>',
ball:'<circle class="a" cx="50" cy="50" r="42"/><polygon class="k" points="50,30 68,43 61,64 39,64 32,43"/><path class="k" d="M50 30V10M68 43l20-6M61 64l12 16M39 64L27 80M32 43l-20-6" fill="none" stroke-width="3"/>',
trophy:'<path class="a" d="M28 10h44v28c0 16-10 26-22 26S28 54 28 38z"/><path class="b" d="M28 18H10c0 18 8 26 20 28M72 18h18c0 18-8 26-20 28" fill="none" stroke-width="6"/><rect class="b" x="44" y="62" width="12" height="14"/><rect class="c" x="30" y="76" width="40" height="14" rx="3"/>',
paw:'<ellipse class="a" cx="50" cy="66" rx="24" ry="20"/><ellipse class="a" cx="20" cy="42" rx="9" ry="12"/><ellipse class="a" cx="40" cy="26" rx="9" ry="13"/><ellipse class="a" cx="60" cy="26" rx="9" ry="13"/><ellipse class="a" cx="80" cy="42" rx="9" ry="12"/>',
cat:'<path class="a" d="M14 40L18 8l22 16h20L82 8l4 32c6 30-10 54-36 54S8 70 14 40z"/><circle class="k" cx="38" cy="50" r="5"/><circle class="k" cx="62" cy="50" r="5"/><path class="c" d="M46 60h8l-4 6z"/><path class="k" d="M50 66q-6 8-12 4M50 66q6 8 12 4" fill="none" stroke-width="3" stroke-linecap="round"/>',
dog:'<path class="b" d="M10 30c-6 20-2 40 10 44l6-30zM90 30c6 20 2 40-10 44l-6-30z"/><ellipse class="a" cx="50" cy="52" rx="30" ry="36"/><circle class="k" cx="38" cy="44" r="5"/><circle class="k" cx="62" cy="44" r="5"/><ellipse class="k" cx="50" cy="60" rx="8" ry="6"/><path class="c" d="M50 66v8q-6 6-12 2M50 74q6 6 12 2" fill="none" stroke-width="3"/>',
fish:'<path class="a" d="M6 50c18-26 46-30 62-8l26-18v52L68 58C52 80 24 76 6 50z"/><circle class="k" cx="30" cy="46" r="4"/><path class="c" d="M44 34q6 16 0 32" fill="none" stroke-width="4"/>',
butterfly:'<path class="a" d="M50 46C40 12 6 6 8 36c1 14 14 18 22 16-12 8-8 34 10 34 10 0 10-14 10-24z"/><path class="b" d="M50 46C60 12 94 6 92 36c-1 14-14 18-22 16 12 8 8 34-10 34-10 0-10-14-10-24z"/><rect class="k" x="47" y="30" width="6" height="46" rx="3"/>',
arrow:'<path class="a" d="M10 38h46V16l36 34-36 34V62H10z"/>',
curvearrow:'<path class="a" d="M12 82C12 40 36 24 66 24V8l26 24-26 24V42C42 42 28 56 28 82z"/>',
bubble:'<path class="a" d="M12 12h76a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8H48L26 92V72H12a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z"/><circle class="k" cx="30" cy="42" r="5"/><circle class="k" cx="50" cy="42" r="5"/><circle class="k" cx="70" cy="42" r="5"/>',
thought:'<ellipse class="a" cx="50" cy="38" rx="42" ry="30"/><circle class="a" cx="26" cy="76" r="8"/><circle class="a" cx="14" cy="90" r="5"/>',
burst:`<polygon class="a" points="${burst(14,36,48)}"/><polygon class="c" points="${burst(14,26,34)}"/>`,
banner:'<path class="b" d="M2 32h18v36H2l10-18zM98 32H80v36h18l-10-18z"/><path class="a" d="M16 22h68v46H16z"/><path class="k" d="M16 68l-0 10 14-10M84 68v10L70 68" opacity=".5"/>',
bolt:'<path class="a" d="M58 4L18 56h26l-8 40 46-56H54z"/>',
coffee:'<path class="a" d="M12 30h56v34a24 24 0 0 1-24 24H36A24 24 0 0 1 12 64z"/><path class="b" d="M68 38h10a12 12 0 0 1 0 28H66" fill="none" stroke-width="7"/><path class="c" d="M28 8q6 8 0 14M44 8q6 8 0 14M58 8q6 8 0 14" fill="none" stroke-width="4" stroke-linecap="round"/>',
pizza:'<path class="b" d="M8 24Q50 0 92 24L50 94z"/><path class="a" d="M14 30Q50 10 86 30L50 86z"/><circle class="c" cx="40" cy="38" r="6"/><circle class="c" cx="60" cy="40" r="6"/><circle class="c" cx="50" cy="62" r="6"/>',
icecream:'<path class="b" d="M28 48h44L50 94z"/><circle class="a" cx="50" cy="36" r="26"/><circle class="c" cx="38" cy="26" r="5"/><circle class="c" cx="58" cy="34" r="4"/>',
plane:'<path class="a" d="M92 10L8 44l26 10 8 30 14-22 22 12z"/><path class="k" d="M34 54L92 10 48 62" opacity=".35"/>',
mountain:'<path class="a" d="M2 88L36 26l16 26 14-18 32 54z"/><path class="c" d="M36 26l-8 14 8-4 6 6 4-8z"/><circle class="b" cx="76" cy="20" r="9"/>',
gem:'<path class="a" d="M26 10h48l22 26L50 92 4 36z"/><path class="c" d="M4 36h92M36 10l-10 26 24 56 24-56-10-26" fill="none" stroke-width="3" opacity=".6"/>',
rainbow:'<path class="a" d="M6 80a44 44 0 0 1 88 0" fill="none" stroke-width="12"/><path class="b" d="M18 80a32 32 0 0 1 64 0" fill="none" stroke-width="12"/><path class="c" d="M30 80a20 20 0 0 1 40 0" fill="none" stroke-width="12"/>',
fire:'<path class="a" d="M50 4C54 28 82 38 82 64a32 32 0 0 1-64 0c0-18 10-26 16-38 4 8 6 12 12 12C42 28 48 18 50 4z"/><path class="c" d="M50 54c10 10 16 16 16 26a16 16 0 0 1-32 0c0-8 6-14 16-26z"/>',
cactus:'<rect class="a" x="36" y="10" width="28" height="78" rx="14"/><path class="a" d="M36 52H24V36a8 8 0 0 0-16 0v16a16 16 0 0 0 16 16h12zM64 44h12V28a8 8 0 0 1 16 0v16a16 16 0 0 1-16 16H64z"/><rect class="b" x="26" y="84" width="48" height="10" rx="4"/>',
bulb:'<path class="a" d="M50 6a30 30 0 0 0-14 56v10h28V62A30 30 0 0 0 50 6z"/><rect class="b" x="36" y="76" width="28" height="8" rx="3"/><rect class="b" x="40" y="86" width="20" height="8" rx="3"/><path class="c" d="M40 30a14 14 0 0 1 14-8" fill="none" stroke-width="5" stroke-linecap="round"/>',
chart:'<rect class="b" x="10" y="54" width="18" height="36" rx="3"/><rect class="a" x="38" y="34" width="18" height="56" rx="3"/><rect class="c" x="66" y="12" width="18" height="78" rx="3"/>',
briefcase:'<rect class="a" x="6" y="30" width="88" height="58" rx="8"/><path class="k" d="M34 30V18a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v12" fill="none" stroke-width="6"/><rect class="c" x="42" y="52" width="16" height="12" rx="3"/>',
check:'<circle class="a" cx="50" cy="50" r="44"/><path class="c" d="M26 52l16 16 32-34" fill="none" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>',
smile:'<circle class="a" cx="50" cy="50" r="44"/><circle class="k" cx="35" cy="40" r="6"/><circle class="k" cx="65" cy="40" r="6"/><path class="k" d="M26 58q24 30 48 0" fill="none" stroke-width="6" stroke-linecap="round"/>',
cool:'<circle class="a" cx="50" cy="50" r="44"/><path class="k" d="M18 36h64v10a12 12 0 0 1-24 0H42a12 12 0 0 1-24 0z"/><path class="k" d="M30 66q20 16 40 0" fill="none" stroke-width="6" stroke-linecap="round"/>',
tree:'<rect class="b" x="43" y="62" width="14" height="30"/><path class="a" d="M50 4L20 40h14L12 66h76L66 40h14z"/><circle class="c" cx="50" cy="20" r="5"/>',
snow:'<g class="a" stroke-width="7" stroke-linecap="round" fill="none"><path d="M50 8v84M14 29l72 42M14 71l72-42"/><path d="M40 14l10 10 10-10M40 86l10-10 10 10"/></g><circle class="c" cx="50" cy="50" r="7"/>',
firework:'<g class="a" stroke-width="6" stroke-linecap="round" fill="none"><path d="M50 8v22M50 70v22M8 50h22M70 50h22M20 20l15 15M65 65l15 15M80 20L65 35M35 65L20 80"/></g><circle class="c" cx="50" cy="50" r="8"/>',
ribbon:'<circle class="a" cx="50" cy="38" r="30"/><path class="b" d="M30 62L18 94l22-8 10 12 10-12 22 8-12-32z"/><polygon class="c" points="'+star(18,8)+'" transform="translate(0 -12)"/>'
};
/* ---- categories ---- */
const CAT={
'Emoji':['smile','cool','heart','star'],'Reactions':['smile','cool','check','bolt','fire','heart'],'Love':['heart','flower','sparkle','gift','bubble','balloon'],
'Friendship':['heart','star','smile','rainbow','paw','bubble'],'Birthday':['cake','balloon','gift','crown','burst','firework','ribbon'],
'Celebration':['firework','burst','sparkle','star','balloon','ribbon','trophy','crown'],'Festivals':['diya','lantern','lotus','flower','firework','star','moon','sparkle'],
'Travel':['plane','mountain','sun','cloud','camera','tree','cactus'],'Nature':['leaf','flower','tree','sun','moon','cloud','butterfly','rainbow','lotus','cactus','snow'],
'Food':['pizza','icecream','coffee','cake'],'Fashion':['crown','gem','heart','ribbon','star'],'Beauty':['flower','gem','sparkle','heart','lotus','butterfly'],
'Gaming':['gamepad','bolt','trophy','star','fire','gem','smile'],'Music':['music','headphones','star','bolt','sparkle'],'Sports':['ball','trophy','fire','bolt','ribbon','star'],
'Animals':['cat','dog','fish','paw','butterfly'],'Cartoon':['cat','dog','smile','sun','cloud','fish','cool'],'Doodles':['star','heart','arrow','curvearrow','bolt','sparkle','cloud','flower','sun'],
'Neon':['heart','star','bolt','moon','fire','sparkle','music','gem'],'Social media':['heart','camera','bubble','thought','bolt','star','check','fire'],
'Business':['briefcase','chart','bulb','check','trophy','arrow','gem','banner'],'Decorative':['sparkle','star','flower','burst','ribbon','banner','curvearrow','lotus'],
'Aesthetic':['moon','sparkle','butterfly','flower','rainbow','cloud','heart','sun'],'Minimalist':['heart','star','sun','moon','leaf','arrow','check','bolt'],
'Vintage':['camera','star','banner','ribbon','music','flower','plane','coffee'],'Seasonal':['snow','tree','sun','leaf','firework','flower','cloud','cactus']
};
/* looks: [id, label, fill1, fill2, accent, dark] */
const PAL=[['rose','#FF5C8A','#FFB3C8','#FFD93D','#3B1030'],['sun','#FFB300','#FF7A00','#FFF4C2','#4A2200'],['sky','#3DA5FF','#9AD4FF','#FFE066','#102A52'],['mint','#27C28A','#8FE5BF','#FFF3A0','#0E3D2B'],['grape','#8A5CFF','#C3A8FF','#FFD6F5','#241257'],['fire','#FF4B3A','#FF9A3C','#FFE27A','#4A0F0A']];
const LOOKS=['flat','sticker','3d','outline','vintage','neon'];
const css=(look,p)=>{const[,a,b,c,k]=p;
  if(look==='outline')return `.a,.b,.c{fill:none;stroke:${a};stroke-width:5;stroke-linejoin:round;stroke-linecap:round}.k{fill:${a};stroke:${a}}`;
  if(look==='neon')return `.a,.b,.c{fill:none;stroke:${a};stroke-width:5;stroke-linejoin:round;stroke-linecap:round}.k{fill:${b};stroke:${b}}`;
  if(look==='vintage')return `.a{fill:#D9A441;stroke:#5A3A1A;stroke-width:3}.b{fill:#B5532F;stroke:#5A3A1A;stroke-width:3}.c{fill:#F3E3B3;stroke:#5A3A1A;stroke-width:3}.k{fill:#5A3A1A;stroke:#5A3A1A}`;
  if(look==='3d')return `.a{fill:url(#ga);stroke:${k};stroke-width:2.5}.b{fill:url(#gb);stroke:${k};stroke-width:2.5}.c{fill:${c};stroke:${k};stroke-width:2}.k{fill:${k};stroke:${k}}`;
  return `.a{fill:${a};stroke:${k};stroke-width:3}.b{fill:${b};stroke:${k};stroke-width:3}.c{fill:${c};stroke:${k};stroke-width:3}.k{fill:${k};stroke:${k}}`;};
function svgOf(motif,look,pi){
  const p=PAL[pi%PAL.length],defs=look==='3d'?`<linearGradient id="ga" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[4]}"/></linearGradient><linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".4" stop-color="${p[2]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient>`:'';
  const f=look==='neon'?`<filter id="n" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`:look==='sticker'?`<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feDropShadow in="w" dx="0" dy="2" stdDeviation="2" flood-opacity=".35" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`:'';
  const g=look==='neon'?' filter="url(#n)"':look==='sticker'?' filter="url(#s)"':'';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" width="512" height="512"><defs>${defs}${f}<style>${css(look,p)}</style></defs><g${g} transform="translate(6 6) scale(.88)">${M[motif]}</g></svg>`;
}
/* typography stickers */
const TXT=[['Happy Birthday','Birthday'],['Congratulations','Celebration'],['Love You','Love'],['Best Friends','Friendship'],['Good Vibes','Aesthetic'],['Stay Positive','Typography'],['Never Give Up','Motivational quotes'],['Dream Big','Motivational quotes'],['Believe','Motivational quotes'],['Hustle','Motivational quotes'],['Thank You','Typography'],['New Post','Social media'],['Follow Me','Social media'],['Link in Bio','Social media'],['SALE','Business'],['50% OFF','Business'],['Open Now','Business'],['Welcome','Business'],['Happy Diwali','Festivals'],['Eid Mubarak','Festivals'],['Happy Holi','Festivals'],['Merry Christmas','Festivals'],['Happy New Year','Celebration'],['Game On','Gaming'],['Level Up','Gaming'],['Goal!','Sports'],['Champion','Sports'],['Wow','Memes'],['LOL','Funny'],['OMG','Funny'],['Mood','Memes'],['No Cap','Memes'],['Vibes','Trending'],['Wanderlust','Travel'],['Foodie','Food'],['Slay','Fashion'],['Glow Up','Beauty'],['Summer','Seasonal'],['Winter','Seasonal'],['Retro','Vintage']];
const TPAL=[['#FF5C8A','#fff'],['#FFB300','#2B1200'],['#3DA5FF','#fff'],['#27C28A','#fff'],['#8A5CFF','#fff'],['#14214F','#FFD25A'],['#fff','#14214F'],['#FF4B3A','#fff']];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function txtSvg(t,ti,style){const w=Math.max(160,t.length*17+40),[bg,fg]=TPAL[ti%TPAL.length];
  const shape=style===1?`<rect x="6" y="10" width="${w-12}" height="60" rx="30" fill="none" stroke="${bg}" stroke-width="5"/>`:style===2?`<rect x="8" y="14" width="${w-16}" height="56" rx="8" fill="${bg}" transform="rotate(-3 ${w/2} 40)"/>`:`<rect x="6" y="10" width="${w-12}" height="60" rx="30" fill="${bg}" stroke="#14214F" stroke-width="3"/>`;
  const col=style===1?bg:fg;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 80" width="${w*3}" height="240">${shape}<text x="${w/2}" y="50" text-anchor="middle" font-family="Arial Black,Impact,Arial,sans-serif" font-weight="900" font-size="26" fill="${col}" textLength="${w-56}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text></svg>`;}
/* ---- build the index lazily: items {id,name,tags,cats[],gen()} ---- */
const NAMES={cool:'cool face',smile:'smile face',curvearrow:'curved arrow',gamepad:'game controller',icecream:'ice cream',firework:'fireworks',thought:'thought bubble',bubble:'speech bubble',lotus:'lotus',bolt:'lightning'};
const LOOKN={flat:'Flat',sticker:'Sticker',outline:'Outline','3d':'3D',vintage:'Vintage',neon:'Neon'};
const items=[];const catOf={};
Object.keys(CAT).forEach(c=>CAT[c].forEach(m=>{(catOf[m]=catOf[m]||[]).push(c);}));
Object.keys(M).forEach((m,mi)=>{const nm=NAMES[m]||m;
  LOOKS.forEach((lk,li)=>{const cats=(catOf[m]||['Decorative']).slice();
    if(lk==='neon'&&cats.indexOf('Neon')<0)cats.push('Neon');if(lk==='vintage'&&cats.indexOf('Vintage')<0)cats.push('Vintage');
    if(lk==='3d')cats.push('3D stickers');if(lk==='outline')cats.push('Minimalist');if(lk==='sticker')cats.push('Cartoon');
    const pi=(mi+li)%PAL.length;
    items.push({id:m+'.'+lk+'.'+pi,name:nm+' '+LOOKN[lk].toLowerCase(),tags:nm+' '+LOOKN[lk]+' '+cats.join(' ')+' '+(M[m]?m:''),cats:cats,gen:()=>svgOf(m,lk,pi)});});});
TXT.forEach((t,i)=>{[0,1,2].forEach(st=>{const cats=['Typography',t[1]];if(t[1]==='Typography')cats.pop();
  const pi=(i*3+st)%TPAL.length;items.push({id:'t'+i+'.'+st,name:t[0],tags:t[0]+' text typography '+t[1],cats:cats.concat(t[1]==='Typography'?[]:[]),gen:()=>txtSvg(t[0],pi,st),txt:1});});});
/* Trending / Popular / New: curated by position so they never look empty */
const pick=(a,n,o)=>a.filter((_,i)=>(i+o)%n===0);
const bright=items.filter(x=>/\.(sticker|3d)\./.test(x.id)),trending=pick(bright,3,0).slice(0,40),popular=pick(items.filter(x=>/\.(flat|sticker|3d)\./.test(x.id)||x.txt),4,1).slice(0,48),fresh=items.slice(-60);
const GROUPS=[['Trending',()=>trending],['Popular',()=>popular],['New',()=>fresh],['Favorites',()=>favs.map(id=>byId[id]).filter(Boolean)],['Recent',()=>rec.map(id=>byId[id]).filter(Boolean)]];
const byId={};items.forEach(x=>byId[x.id]=x);
const ALL=['3D stickers','Emoji','Reactions','Memes','Funny','Love','Friendship','Birthday','Celebration','Festivals','Travel','Nature','Food','Fashion','Beauty','Gaming','Music','Sports','Animals','Cartoon','Doodles','Neon','Typography','Motivational quotes','Social media','Business','Decorative','Aesthetic','Minimalist','Vintage','Seasonal'];
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]').filter(i=>byId[i]);}catch(e){return[];}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
let favs=rd('ck_fav'),rec=rd('ck_rec');
PW.STICKER_LIB={count:()=>items.length,categories:()=>ALL.filter(c=>items.some(x=>x.cats.indexOf(c)>-1)),items:items,svg:id=>byId[id]&&byId[id].gen()};
/* ---- UI ---- */
function boot(){
  const E=PW.E,panel=document.querySelector('[data-panel="stickers"]');if(!E||!E.D||!panel||!E.addImage){setTimeout(boot,100);return;}
  const kids=[...panel.children],box=document.createElement('div');box.id='slib';
  box.innerHTML='<div class="seg" style="margin-bottom:8px" id="slmode"><button type="button" class="on" data-m="lib">Sticker library</button><button type="button" data-m="emo">Emoji</button></div><div id="slbody"><input type="search" id="slq" placeholder="Search stickers… (heart, birthday, neon)" aria-label="Search sticker library"><div id="slcats" class="seg2" style="margin:8px 0;max-height:96px;overflow:auto"></div><p id="slmsg" style="color:var(--muted);font-size:.78rem;margin:0 0 6px"></p><div class="assetg slg" id="slg"></div><button type="button" class="btn sec sm" id="slmore" style="width:100%;margin-top:8px" hidden>Show more</button></div>';
  panel.insertBefore(box,panel.firstChild);
  const emo=kids;const setMode=m=>{box.querySelectorAll('#slmode button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));$('slbody').hidden=m!=='lib';emo.forEach(k=>k.hidden=m==='lib');};
  const $=id=>document.getElementById(id);
  box.querySelectorAll('#slmode button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
  let cat='Trending',q='',shown=60;
  const cats=GROUPS.map(g=>g[0]).concat(PW.STICKER_LIB.categories());
  $('slcats').innerHTML=cats.map(c=>`<button type="button" data-c="${c}">${c}</button>`).join('');
  $('slcats').onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;q='';$('slq').value='';shown=60;render();};
  $('slq').addEventListener('input',()=>{q=$('slq').value.toLowerCase().trim();shown=60;render();});
  $('slmore').onclick=()=>{shown+=60;render();};
  const thumbs={};
  function render(){
    $('slcats').querySelectorAll('button').forEach(b=>b.classList.toggle('on',!q&&b.dataset.c===cat));
    let list;if(q){const w=q.split(/\s+/);list=items.filter(x=>w.every(t=>x.tags.toLowerCase().indexOf(t)>-1));}
    else{const g=GROUPS.find(g=>g[0]===cat);list=g?g[1]():items.filter(x=>x.cats.indexOf(cat)>-1);}
    $('slmsg').textContent=list.length?(q?list.length+' found':cat+' · '+list.length)+' · click or drag onto the design · ★ to save':(cat==='Favorites'?'No favorites yet. Tap ★ on a sticker.':cat==='Recent'?'Nothing used yet.':'No stickers found.');
    const g=$('slg');g.innerHTML='';
    list.slice(0,shown).forEach(x=>{const b=document.createElement('button');b.type='button';b.draggable=true;b.dataset.id=x.id;b.title=x.name;b.setAttribute('aria-label','Add sticker '+x.name);
      b.style.cssText='position:relative;font-size:1rem';const im=new Image();im.loading='lazy';im.alt='';im.style.cssText='width:86%;height:70%;object-fit:contain;pointer-events:none';
      im.src=thumbs[x.id]||(thumbs[x.id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(x.gen()));b.appendChild(im);
      const s=document.createElement('span');s.textContent=favs.indexOf(x.id)>-1?'★':'☆';s.setAttribute('role','button');s.setAttribute('aria-label','Favorite');s.style.cssText='position:absolute;top:1px;right:3px;font-size:.8rem;color:#E8A200;line-height:1';s.dataset.fav=x.id;b.appendChild(s);g.appendChild(b);});
    $('slmore').hidden=list.length<=shown;
  }
  const dataUrl=id=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(byId[id].gen());
  function add(id,pos){const x=byId[id];if(!x)return;const w=x.txt?3:1,u=dataUrl(id);const dim=x.txt?[Math.max(160,x.name.length*17+40)*3,240]:[512,512];
    E.addImage(u,dim[0],dim[1],false);const L=E.getSel&&E.getSel();if(L){L.name=x.name;if(pos){L.x=pos.x;L.y=pos.y;}E.draw();E.commit();E.buildProps&&E.buildProps(true);}
    rec=[id].concat(rec.filter(i=>i!==id)).slice(0,30);wr('ck_rec',rec);}
  $('slg').addEventListener('click',e=>{const f=e.target.closest('[data-fav]');if(f){e.stopPropagation();const id=f.dataset.fav,i=favs.indexOf(id);if(i>-1)favs.splice(i,1);else favs.unshift(id);wr('ck_fav',favs);f.textContent=i>-1?'☆':'★';if(cat==='Favorites')render();return;}
    const b=e.target.closest('button[data-id]');if(b)add(b.dataset.id);});
  $('slg').addEventListener('dragstart',e=>{const b=e.target.closest('button[data-id]');if(!b)return;e.dataTransfer.setData('text/plain','ck:lib:'+b.dataset.id);e.dataTransfer.effectAllowed='copy';});
  [document.querySelector('.cvwrap'),document.getElementById('stage')].forEach(el=>el&&el.addEventListener('drop',e=>{const t=e.dataTransfer.getData('text/plain')||'';if(t.indexOf('ck:lib:')!==0)return;add(t.slice(7),E.toDesign(e));}));
  render();
}
boot();
})();

(function(){
const PW=window.PW=window.PW||{};
const G=(id,label,sample,fonts)=>({id,label,sample,fonts});
PW.FONT_GROUPS=[
G('bold','Bold & Modern (English)','Grand Sale 50%',['Poppins','Montserrat','Bebas Neue','Anton','Oswald','League Spartan','Archivo Black','Rubik','Righteous','Bungee']),
G('script','Elegant Script (English)','Happy Birthday',['Great Vibes','Dancing Script','Pacifico','Allura','Parisienne','Satisfy','Sacramento','Alex Brush','Tangerine','Yellowtail']),
G('serif','Traditional & Classic (English)','Wedding Invitation',['Playfair Display','Cinzel','Cormorant Garamond','Abril Fatface','Merriweather','Lora','DM Serif Display','Libre Baskerville','Cinzel Decorative','Old Standard TT']),
G('playful','Playful & Fun (English)','Party Time!',['Lobster','Fredoka','Baloo 2','Bangers','Chewy','Luckiest Guy','Sniglet','Boogaloo','Shrikhand']),
G('hand','Handwritten (English)','Good Morning',['Caveat','Kalam','Shadows Into Light','Patrick Hand','Indie Flower','Amatic SC','Permanent Marker','Covered By Your Grace','Gloria Hallelujah','Rock Salt']),
G('deva','हिन्दी · मराठी · नेपाली (Devanagari)','शुभ दीपावली',['Yatra One','Rozha One','Hind','Kalam','Tiro Devanagari Hindi','Baloo 2','Khand','Mukta','Poppins','Teko','Laila','Amita','Sahitya']),
G('beng','বাংলা · অসমীয়া (Bengali)','শুভ জন্মদিন',['Hind Siliguri','Noto Sans Bengali','Atma','Galada','Baloo Da 2','Noto Serif Bengali']),
G('guru','ਪੰਜਾਬੀ (Gurmukhi)','ਜਨਮਦਿਨ ਮੁਬਾਰਕ',['Noto Sans Gurmukhi','Baloo Paaji 2','Mukta Mahee','Anek Gurmukhi','Noto Serif Gurmukhi']),
G('gujr','ગુજરાતી (Gujarati)','જન્મદિવસની શુભેચ્છાઓ',['Noto Sans Gujarati','Hind Vadodara','Rasa','Baloo Bhai 2','Shrikhand','Noto Serif Gujarati']),
G('orya','ଓଡ଼ିଆ (Odia)','ଜନ୍ମଦିନର ଶୁଭେଚ୍ଛା',['Noto Sans Oriya','Baloo Bhaina 2','Noto Serif Oriya']),
G('taml','தமிழ் (Tamil)','பிறந்தநாள் வாழ்த்துகள்',['Noto Sans Tamil','Hind Madurai','Baloo Thambi 2','Catamaran','Mukta Malar','Noto Serif Tamil']),
G('telu','తెలుగు (Telugu)','పుట్టినరోజు శుభాకాంక్షలు',['Noto Sans Telugu','Hind Guntur','Mandali','Ramabhadra','Suranna','Noto Serif Telugu']),
G('knda','ಕನ್ನಡ (Kannada)','ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು',['Noto Sans Kannada','Baloo Tamma 2','Tiro Kannada','Noto Serif Kannada']),
G('mlym','മലയാളം (Malayalam)','ജന്മദിനാശംസകൾ',['Noto Sans Malayalam','Baloo Chettan 2','Manjari','Noto Serif Malayalam']),
G('sinh','සිංහල (Sinhala)','උපන්දින සුභ පැතුම්',['Noto Sans Sinhala','Noto Serif Sinhala']),
G('arab','اردو · عربی · فارسی (Urdu · Arabic · Persian)','عید مبارک',['Noto Nastaliq Urdu','Amiri','Cairo','Reem Kufi','Lateef','Aref Ruqaa','Tajawal','Lalezar']),
G('hebr','עברית (Hebrew)','יום הולדת שמח',['Heebo','Rubik','Frank Ruhl Libre','Secular One','Assistant','Suez One']),
G('hans','中文 (Chinese)','生日快乐',['Noto Sans SC','Noto Serif SC','Ma Shan Zheng','ZCOOL KuaiLe','Long Cang']),
G('jpan','日本語 (Japanese)','お誕生日おめでとう',['Noto Sans JP','Noto Serif JP','Yuji Syuku','Dela Gothic One','Kosugi Maru']),
G('kore','한국어 (Korean)','생일 축하해요',['Noto Sans KR','Nanum Pen Script','Black Han Sans','Gugi','Noto Serif KR']),
G('thai','ไทย (Thai)','สุขสันต์วันเกิด',['Prompt','Sarabun','Mali','Kanit','Noto Serif Thai']),
G('laoo','ລາວ (Lao)','ສຸກສັນວັນເກີດ',['Noto Sans Lao','Noto Serif Lao']),
G('khmr','ខ្មែរ (Khmer)','ជូនពរថ្ងៃកំណើត',['Noto Sans Khmer','Battambang','Moul','Noto Serif Khmer']),
G('mymr','မြန်မာ (Myanmar)','မွေးနေ့ပျော်ရွှင်ပါစေ',['Noto Sans Myanmar','Padauk','Noto Serif Myanmar']),
G('tibt','བོད་ཡིག (Tibetan)','བཀྲ་ཤིས་བདེ་ལེགས',['Noto Serif Tibetan']),
G('cyrl','Русский · Cyrillic','С днём рождения',['Montserrat','Playfair Display','Oswald','Russo One','Marck Script','Pacifico','Caveat','Comfortaa']),
G('grek','Ελληνικά (Greek)','Χρόνια πολλά',['Noto Sans','Noto Serif','Comfortaa','Cardo','Roboto Slab','Open Sans']),
G('geor','ქართული (Georgian)','გილოცავთ დაბადების დღეს',['Noto Sans Georgian','Noto Serif Georgian']),
G('armn','Հայերեն (Armenian)','Ծնունդդ շնորհավոր',['Noto Sans Armenian','Noto Serif Armenian']),
G('ethi','አማርኛ (Ethiopic)','መልካም ልደት',['Noto Sans Ethiopic','Noto Serif Ethiopic']),
G('viet','Tiếng Việt (Vietnamese)','Chúc mừng sinh nhật',['Be Vietnam Pro','Montserrat','Playfair Display','Lobster','Pacifico','Dancing Script'])
];
PW.groupOfFont=function(f){const g=PW.FONT_GROUPS.find(g=>g.fonts.includes(f));return g?g.id:'bold';};

const R=[['deva',/[ऀ-ॿ]/],['beng',/[ঀ-৿]/],['guru',/[਀-੿]/],['gujr',/[઀-૿]/],['orya',/[଀-୿]/],['taml',/[஀-௿]/],['telu',/[ఀ-౿]/],['knda',/[ಀ-೿]/],['mlym',/[ഀ-ൿ]/],['sinh',/[඀-෿]/],['thai',/[฀-๿]/],['laoo',/[຀-໿]/],['tibt',/[ༀ-࿿]/],['mymr',/[က-႟]/],['geor',/[Ⴀ-ჿ]/],['ethi',/[ሀ-፿]/],['khmr',/[ក-៿]/],['hebr',/[֐-׿]/],['arab',/[؀-ۿݐ-ݿ]/],['armn',/[԰-֏]/],['jpan',/[぀-ヿ]/],['kore',/[가-힯]/],['hans',/[一-鿿]/],['cyrl',/[Ѐ-ӿ]/],['grek',/[Ͱ-Ͽ]/]];
PW.detectScript=function(t){for(const [id,re] of R)if(re.test(t))return id;return null;};

const links={};
function addLink(name){
  if(links[name])return;links[name]=1;
  const l=document.createElement('link');l.rel='stylesheet';
  const ax=PW.FONT_AXES&&PW.FONT_AXES[name];l.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(name).replace(/%20/g,'+')+(ax?':wght@'+ax:'')+'&display=swap';
  document.head.appendChild(l);
}
PW.loadFont=function(name,text){
  if(!name)return Promise.resolve();
  addLink(name);
  const p=document.fonts?Promise.all([document.fonts.load('400 40px "'+name+'"',text||'Aa')].concat(PW.FONT_AXES&&PW.FONT_AXES[name]?[document.fonts.load('700 40px "'+name+'"',text||'Aa')]:[])):Promise.resolve();
  return Promise.race([p,new Promise(r=>setTimeout(r,5000))]).catch(()=>{});
};
PW.preloadGroup=function(id){const g=PW.FONT_GROUPS.find(g=>g.id===id);if(g)g.fonts.forEach(addLink);};
})();

(function(){
const PW=window.PW=window.PW||{};
const LATIN=['Poppins','Playfair Display','Pacifico','Montserrat','Great Vibes','Lobster','Cinzel','Dancing Script'];
PW.LANGS={
 en:{label:'English',fonts:['Poppins','Playfair Display','Bebas Neue','Pacifico','Great Vibes','Cinzel','Lobster','Montserrat'],sub:'Poppins'},
 hi:{label:'हिन्दी',fonts:['Yatra One','Rozha One','Hind','Kalam','Tiro Devanagari Hindi','Baloo 2','Khand','Mukta'],sub:'Hind',ind:1},
 pa:{label:'ਪੰਜਾਬੀ',fonts:['Baloo Paaji 2','Noto Sans Gurmukhi','Mukta Mahee'],sub:'Noto Sans Gurmukhi',ind:1},
 gu:{label:'ગુજરાતી',fonts:['Shrikhand','Baloo Bhai 2','Hind Vadodara','Rasa'],sub:'Hind Vadodara',ind:1},
 bn:{label:'বাংলা',fonts:['Galada','Atma','Hind Siliguri','Baloo Da 2'],sub:'Hind Siliguri',ind:1},
 ta:{label:'தமிழ்',fonts:['Baloo Thambi 2','Catamaran','Hind Madurai','Noto Sans Tamil'],sub:'Hind Madurai',ind:1},
 te:{label:'తెలుగు',fonts:['Mandali','Ramabhadra','Hind Guntur','Suranna'],sub:'Hind Guntur',ind:1},
 kn:{label:'ಕನ್ನಡ',fonts:['Baloo Tamma 2','Noto Sans Kannada','Tiro Kannada'],sub:'Noto Sans Kannada',ind:1},
 ml:{label:'മലയാളം',fonts:['Baloo Chettan 2','Manjari','Noto Sans Malayalam'],sub:'Manjari',ind:1},
 ur:{label:'اردو',fonts:['Noto Nastaliq Urdu','Aref Ruqaa','Lateef'],sub:'Noto Nastaliq Urdu',ind:1},
 ar:{label:'العربية',fonts:['Reem Kufi','Cairo','Amiri','Lalezar'],sub:'Cairo'},
 es:{label:'Español',fonts:LATIN,sub:'Poppins'},fr:{label:'Français',fonts:LATIN,sub:'Poppins'},de:{label:'Deutsch',fonts:LATIN,sub:'Poppins'},
 ru:{label:'Русский',fonts:['Montserrat','Playfair Display','Russo One','Marck Script','Pacifico'],sub:'Montserrat'},
 ja:{label:'日本語',fonts:['Dela Gothic One','Yuji Syuku','Noto Sans JP','Noto Serif JP'],sub:'Noto Sans JP'},
 zh:{label:'中文',fonts:['Ma Shan Zheng','ZCOOL KuaiLe','Noto Serif SC','Noto Sans SC'],sub:'Noto Sans SC'},
 ko:{label:'한국어',fonts:['Black Han Sans','Gugi','Nanum Pen Script','Noto Sans KR'],sub:'Noto Sans KR'},
 th:{label:'ไทย',fonts:['Prompt','Kanit','Mali','Sarabun'],sub:'Sarabun'}
};
const D='— Your Name',DH='— आपका नाम',BIZ='Call: +91 98765 43210';
// [id, category, name, {lang:[headline, sub, detail]}]
const O=[
['diwali','Festivals','Diwali',{en:['Happy Diwali','Wishing you light, joy & prosperity',D],hi:['दीपावली की हार्दिक शुभकामनाएँ','रोशनी, खुशियाँ और समृद्धि आपके जीवन में आए',DH]}],
['holi','Festivals','Holi',{en:['Happy Holi','May your life be full of colours',D],hi:['होली की हार्दिक शुभकामनाएँ','रंगों का त्योहार आपके जीवन में खुशियाँ भरे',DH]}],
['eid','Festivals','Eid',{en:['Eid Mubarak','May Allah bless you with peace and happiness',D],hi:['ईद मुबारक','अल्लाह आपको खुशियों से नवाज़े',DH],ur:['عید مبارک','اللہ آپ کو خوشیاں عطا فرمائے','— آپ کا نام'],ar:['عيد مبارك','كل عام وأنتم بخير','— اسمك']}],
['ramadan','Festivals','Ramadan',{en:['Ramadan Mubarak','May this month bring you peace and blessings',D],hi:['रमज़ान मुबारक','यह महीना आपको अमन और बरकत दे',DH],ur:['رمضان مبارک','یہ مہینہ آپ کے لیے برکتوں والا ہو','— آپ کا نام'],ar:['رمضان كريم','تقبل الله طاعاتكم','— اسمك']}],
['christmas','Festivals','Christmas',{en:['Merry Christmas','Wishing you peace, love & joy',D],hi:['क्रिसमस की शुभकामनाएँ','आपके जीवन में प्रेम और खुशियाँ बनी रहें',DH],es:['Feliz Navidad','Paz, amor y alegría',D],fr:['Joyeux Noël','Paix, amour et joie',D],de:['Frohe Weihnachten','Frieden, Liebe und Freude',D]}],
['newyear','Festivals','New Year',{en:['Happy New Year 2027','New year, new hopes, new beginnings',D],hi:['नववर्ष 2027 की हार्दिक शुभकामनाएँ','नया साल, नई उम्मीदें, नई शुरुआत',DH],es:['Feliz Año Nuevo 2027','Que este año traiga alegría',D],ja:['あけましておめでとうございます','2027年もよろしくお願いします',D],zh:['新年快乐 2027','万事如意',D],ko:['새해 복 많이 받으세요','2027년도 행복하세요',D],ru:['С Новым годом 2027','Счастья и здоровья',D]}],
['navratri','Festivals','Navratri',{en:['Happy Navratri','May Maa Durga bless you with strength',D],hi:['नवरात्रि की हार्दिक शुभकामनाएँ','माँ दुर्गा की कृपा आप पर बनी रहे',DH],gu:['નવરાત્રિની હાર્દિક શુભેચ્છાઓ','માતાજીના આશીર્વાદ સદા રહે','— તમારું નામ']}],
['dussehra','Festivals','Dussehra',{en:['Happy Dussehra','Victory of good over evil',D],hi:['दशहरा की हार्दिक शुभकामनाएँ','बुराई पर अच्छाई की जीत का पर्व',DH]}],
['ganesh','Festivals','Ganesh Chaturthi',{en:['Ganpati Bappa Morya','Happy Ganesh Chaturthi',D],hi:['गणपति बप्पा मोरया','गणेश चतुर्थी की हार्दिक शुभकामनाएँ',DH]}],
['rakhi','Festivals','Raksha Bandhan',{en:['Happy Raksha Bandhan','A bond of love that lasts forever',D],hi:['रक्षाबंधन की हार्दिक शुभकामनाएँ','भाई-बहन का प्यार सदा बना रहे',DH]}],
['janmashtami','Festivals','Janmashtami',{en:['Happy Janmashtami','Radhe Radhe',D],hi:['जन्माष्टमी की हार्दिक शुभकामनाएँ','जय श्री कृष्ण',DH]}],
['pongal','Festivals','Pongal',{en:['Happy Pongal','May the harvest bring prosperity',D],ta:['பொங்கல் வாழ்த்துகள்','மகிழ்ச்சி பொங்கட்டும்','— உங்கள் பெயர்']}],
['onam','Festivals','Onam',{en:['Happy Onam','Joy, flowers and feast',D],ml:['ഓണാശംസകൾ','എല്ലാവർക്കും സന്തോഷകരമായ ഓണം','— നിങ്ങളുടെ പേര്']}],
['baisakhi','Festivals','Baisakhi',{en:['Happy Baisakhi','Harvest of happiness for you',D],hi:['बैसाखी की हार्दिक शुभकामनाएँ','खुशियों की फसल लहलहाए',DH],pa:['ਵਿਸਾਖੀ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ','ਤੁਹਾਡੇ ਜੀਵਨ ਵਿੱਚ ਖੁਸ਼ੀਆਂ ਆਉਣ','— ਤੁਹਾਡਾ ਨਾਮ']}],
['lohri','Festivals','Lohri',{en:['Happy Lohri','Warmth, bonfire and joy',D],hi:['लोहड़ी की हार्दिक शुभकामनाएँ','अग्नि की गर्माहट और खुशियों की सौगात',DH],pa:['ਲੋਹੜੀ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ','ਖੁਸ਼ੀਆਂ ਤੇ ਖੁਸ਼ਹਾਲੀ ਬਣੀ ਰਹੇ','— ਤੁਹਾਡਾ ਨਾਮ']}],
['sankranti','Festivals','Makar Sankranti',{en:['Happy Makar Sankranti','Sweet tidings, soaring kites',D],hi:['मकर संक्रांति की शुभकामनाएँ','तिल-गुड़ की मिठास आपके जीवन में रहे',DH],te:['సంక్రాంతి శుభాకాంక్షలు','మీ ఇంట సంతోషం నిండాలి','— మీ పేరు']}],
['durga','Festivals','Durga Puja',{en:['Shubho Durga Puja','May Maa Durga bless everyone',D],bn:['শুভ দুর্গাপূজা','মা দুর্গার আশীর্বাদ সবার ওপর বর্ষিত হোক','— আপনার নাম']}],
['gurpurab','Festivals','Gurpurab',{en:['Happy Gurpurab','Waheguru Ji Ka Khalsa',D],hi:['गुरुपर्व की लख-लख बधाइयाँ','वाहेगुरु जी की कृपा बनी रहे',DH],pa:['ਗੁਰਪੁਰਬ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ','ਵਾਹਿਗੁਰੂ ਜੀ ਦੀ ਕਿਰਪਾ ਬਣੀ ਰਹੇ','— ਤੁਹਾਡਾ ਨਾਮ']}],
['independence','Festivals','Independence Day',{en:['Happy Independence Day','15 August • Jai Hind',D],hi:['स्वतंत्रता दिवस की शुभकामनाएँ','15 अगस्त • जय हिन्द',DH]}],
['republic','Festivals','Republic Day',{en:['Happy Republic Day','26 January • Proud to be Indian',D],hi:['गणतंत्र दिवस की शुभकामनाएँ','26 जनवरी • गर्व है भारतीय होने पर',DH]}],
['gandhi','Festivals','Gandhi Jayanti',{en:['Gandhi Jayanti','Truth • Non-violence • Peace',D],hi:['गांधी जयंती','सत्य • अहिंसा • शांति',DH]}],
['valentine','Festivals','Valentine\'s Day',{en:['Happy Valentine\'s Day','Love is in the air',D],hi:['वैलेंटाइन डे मुबारक','प्यार भरा दिन आपको मुबारक',DH],es:['Feliz San Valentín','El amor está en el aire',D]}],
['mothers','Festivals','Mother\'s Day',{en:['Happy Mother\'s Day','Thank you for everything, Maa',D],hi:['मातृ दिवस की शुभकामनाएँ','माँ, आपके बिना सब अधूरा है',DH]}],
['birthday','Celebrations','Birthday',{en:['Happy Birthday','Wishing you a day full of joy',D],hi:['जन्मदिन की हार्दिक शुभकामनाएँ','आपका हर दिन खुशियों से भरा हो',DH],pa:['ਜਨਮਦਿਨ ਮੁਬਾਰਕ','ਰੱਬ ਤੁਹਾਨੂੰ ਖੁਸ਼ ਰੱਖੇ','— ਤੁਹਾਡਾ ਨਾਮ'],gu:['જન્મદિવસની શુભેચ્છાઓ','તમારો દિવસ ખુશીઓથી ભરેલો રહે','— તમારું નામ'],bn:['শুভ জন্মদিন','আপনার দিনটি আনন্দে ভরে উঠুক','— আপনার নাম'],ta:['பிறந்தநாள் வாழ்த்துகள்','உங்கள் நாள் மகிழ்ச்சியாக அமையட்டும்','— உங்கள் பெயர்'],te:['పుట్టినరోజు శుభాకాంక్షలు','మీ రోజు ఆనందంగా సాగాలి','— మీ పేరు'],kn:['ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು','ನಿಮ್ಮ ದಿನ ಸಂತೋಷದಿಂದ ಕೂಡಿರಲಿ','— ನಿಮ್ಮ ಹೆಸರು'],ml:['ജന്മദിനാശംസകൾ','നിങ്ങളുടെ ദിവസം സന്തോഷം നിറഞ്ഞതാകട്ടെ','— നിങ്ങളുടെ പേര്'],ur:['سالگرہ مبارک','آپ کا دن خوشیوں سے بھرا ہو','— آپ کا نام'],ar:['عيد ميلاد سعيد','أجمل التمنيات لك','— اسمك'],es:['Feliz Cumpleaños','Que tengas un día lleno de alegría',D],fr:['Joyeux Anniversaire','Une journée pleine de joie',D],de:['Alles Gute zum Geburtstag','Einen wundervollen Tag!',D],ru:['С днём рождения','Счастья и радости!',D],ja:['お誕生日おめでとう','素敵な一日を',D],zh:['生日快乐','愿你天天开心',D],ko:['생일 축하해요','행복한 하루 보내세요',D],th:['สุขสันต์วันเกิด','ขอให้มีความสุขมากๆ',D]}],
['wedding','Celebrations','Wedding',{en:['Rahul weds Priya','Together with their families\nrequest the honour of your presence','Saturday, 20 Feb 2027 • Grand Palace'],hi:['शुभ विवाह','आपकी उपस्थिति हमारे लिए सम्मान की बात होगी','दिनांक • स्थान • समय']}],
['engagement','Celebrations','Engagement',{en:['We\'re Engaged!','Join us to celebrate our engagement','Date • Venue • Time'],hi:['सगाई समारोह','आप सादर आमंत्रित हैं','दिनांक • स्थान • समय']}],
['anniversary','Celebrations','Anniversary',{en:['Happy Anniversary','Cheers to your love story',D],hi:['शादी की सालगिरह मुबारक','आपका प्यार यूँ ही बना रहे',DH]}],
['babyshower','Celebrations','Baby Shower',{en:['Baby Shower','Join us to welcome our little one','Date • Venue • Time'],hi:['गोद भराई','आप सादर आमंत्रित हैं','दिनांक • स्थान • समय']}],
['housewarming','Celebrations','Housewarming',{en:['Griha Pravesh','You are invited to our new home','Date • Venue • Time'],hi:['गृह प्रवेश','आप सपरिवार सादर आमंत्रित हैं','दिनांक • स्थान • समय']}],
['congrats','Celebrations','Congratulations',{en:['Congratulations!','So proud of you',D],hi:['बहुत-बहुत बधाई','हमें आप पर गर्व है',DH],es:['¡Felicidades!','Estamos muy orgullosos de ti',D]}],
['thanks','Celebrations','Thank You',{en:['Thank You','With gratitude',D],hi:['धन्यवाद','दिल से आभार',DH],es:['Gracias','Con gratitud',D],fr:['Merci','Avec gratitude',D],ja:['ありがとう','感謝を込めて',D]}],
['farewell','Celebrations','Farewell',{en:['Farewell Party','Goodbye is not the end','Date • Venue • Time'],hi:['विदाई समारोह','यादें हमेशा साथ रहेंगी','दिनांक • स्थान • समय']}],
['getwell','Celebrations','Get Well Soon',{en:['Get Well Soon','Wishing you a speedy recovery',D],hi:['जल्दी स्वस्थ हो जाइए','आपके शीघ्र स्वस्थ होने की कामना',DH]}],
['sale','Business','Sale',{en:['MEGA SALE','Up to 50% OFF','Shop now • Limited period offer']}],
['opening','Business','Grand Opening',{en:['Grand Opening','Join us for the big day','Main Market • 10 AM onwards'],hi:['शुभ उद्घाटन','आप सादर आमंत्रित हैं','स्थान • दिनांक • समय']}],
['hiring','Business','We\'re Hiring',{en:['We\'re Hiring','Join our growing team','Send your CV: careers@yourbrand.in']}],
['offer','Business','Special Offer',{en:['Special Offer','Buy 1 Get 1 Free','Valid till stocks last']}],
['launch','Business','Product Launch',{en:['Now Launching','Something new is coming','Stay tuned']}],
['comingsoon','Business','Coming Soon',{en:['Coming Soon','Get ready for something amazing','Follow us for updates']}],
['restaurant','Business','Food & Restaurant',{en:['Delicious Food','Fresh • Tasty • Hygienic','Order now: +91 98765 43210'],hi:['स्वादिष्ट भोजन','ताज़ा • स्वादिष्ट • शुद्ध','ऑर्डर करें: +91 98765 43210']}],
['realestate','Business','Real Estate',{en:['Dream Home For Sale','3 BHK • Prime Location',BIZ]}],
['webinar','Business','Webinar',{en:['Free Webinar','Learn from experts • Register now','Date • Time • Online']}],
['admission','Education','Admissions Open',{en:['Admissions Open','Session 2027-28','Enroll today • Limited seats'],hi:['प्रवेश प्रारंभ','सत्र 2027-28','आज ही नामांकन करें']}],
['annualday','Education','Annual Day',{en:['Annual Day','A celebration of talent','Date • Time • School Auditorium'],hi:['वार्षिकोत्सव','प्रतिभा का उत्सव','दिनांक • समय • विद्यालय सभागार']}],
['topper','Education','Toppers',{en:['Congratulations Toppers','Pride of our institute',D],hi:['टॉपर्स को बधाई','हमारे संस्थान का गौरव',DH]}],
['workshop','Education','Workshop',{en:['Workshop','Hands-on learning experience','Date • Time • Venue']}],
['teachers','Education','Teachers\' Day',{en:['Happy Teachers\' Day','Thank you for guiding us',D],hi:['शिक्षक दिवस की शुभकामनाएँ','गुरु बिन ज्ञान कहाँ',DH]}],
['childrens','Education','Children\'s Day',{en:['Happy Children\'s Day','14 November',D],hi:['बाल दिवस की शुभकामनाएँ','14 नवंबर',DH]}],
['blood','Social','Blood Donation',{en:['Blood Donation Camp','Donate blood, save lives','Date • Venue • Time'],hi:['रक्तदान शिविर','रक्तदान करें, जीवन बचाएँ','दिनांक • स्थान • समय']}],
['water','Social','Save Water',{en:['Save Water','Every drop counts',D],hi:['जल बचाओ','जल है तो कल है',DH]}],
['trees','Social','Plant Trees',{en:['Plant Trees','Grow a greener tomorrow',D],hi:['पेड़ लगाओ','धरती को हरा-भरा बनाओ',DH]}],
['yoga','Social','Yoga Day',{en:['International Yoga Day','21 June • Healthy body, calm mind',D],hi:['अंतर्राष्ट्रीय योग दिवस','21 जून • स्वस्थ तन, शांत मन',DH]}],
['womens','Social','Women\'s Day',{en:['Happy Women\'s Day','Celebrating strength and grace',D],hi:['महिला दिवस की शुभकामनाएँ','नारी शक्ति को सलाम',DH]}],
['clean','Social','Swachh Bharat',{en:['Swachh Bharat','Keep your surroundings clean',D],hi:['स्वच्छ भारत','स्वच्छता अपनाएँ',DH]}],
['healthcamp','Social','Health Camp',{en:['Free Health Camp','Check-up • Consultation • Medicines','Date • Venue • Time'],hi:['निःशुल्क स्वास्थ्य शिविर','जाँच • परामर्श • दवाइयाँ','दिनांक • स्थान • समय']}],
['tournament','Sports','Sports Tournament',{en:['Sports Tournament','Play hard, win harder','Register now'],hi:['खेल प्रतियोगिता','खेलो दिल से, जीतो शान से','अभी पंजीकरण करें']}],
['cricket','Sports','Cricket Tournament',{en:['Cricket Tournament','Entry open • Cash prizes','Date • Ground • Time'],hi:['क्रिकेट टूर्नामेंट','प्रवेश खुला • नकद पुरस्कार','दिनांक • मैदान • समय']}],
['kabaddi','Sports','Kabaddi',{en:['Kabaddi Championship','Power • Speed • Strategy','Date • Ground • Time'],hi:['कबड्डी प्रतियोगिता','ताकत • रफ़्तार • रणनीति','दिनांक • मैदान • समय'],pa:['ਕਬੱਡੀ ਮੁਕਾਬਲਾ','ਤਾਕਤ • ਰਫ਼ਤਾਰ • ਰਣਨੀਤੀ','ਤਾਰੀਖ਼ • ਮੈਦਾਨ • ਸਮਾਂ']}],
['marathon','Sports','Marathon',{en:['City Marathon','Run for health • Run for a cause','Register today']}],
['gym','Sports','Gym & Fitness',{en:['Gym Membership','Get fit • Stay strong',BIZ]}],
['goodmorning','Quotes','Good Morning',{en:['Good Morning','Have a wonderful day',D],hi:['सुप्रभात','आपका दिन मंगलमय हो',DH],ur:['صبح بخیر','آپ کا دن اچھا گزرے','— آپ کا نام'],es:['Buenos días','Que tengas un lindo día',D]}],
['goodnight','Quotes','Good Night',{en:['Good Night','Sweet dreams',D],hi:['शुभ रात्रि','मीठे सपने',DH]}],
['motivation','Quotes','Motivation',{en:['Never Give Up','Your hard work will pay off',D],hi:['हार मत मानो','मेहनत का फल ज़रूर मिलता है',DH]}],
['satsang','Religious','Satsang',{en:['Satsang','Everyone is welcome','Date • Venue • Time'],hi:['सत्संग','सभी सादर आमंत्रित हैं','दिनांक • स्थान • समय']}],
['jagran','Religious','Jagran',{en:['Mata Ka Jagran','Jai Mata Di','Date • Venue • Time'],hi:['माता का जागरण','जय माता दी','दिनांक • स्थान • समय']}],
['bhandara','Religious','Bhandara',{en:['Bhandara','Join us for prasad','Date • Venue • Time'],hi:['भंडारा','प्रसाद ग्रहण करने अवश्य पधारें','दिनांक • स्थान • समय']}],
['shraddhanjali','Religious','Shraddhanjali',{en:['Shraddhanjali','May the departed soul rest in peace','With deepest condolences'],hi:['श्रद्धांजलि','ईश्वर दिवंगत आत्मा को शांति प्रदान करे','विनम्र श्रद्धांजलि']},[5,8]],
['djnight','Entertainment','DJ Night',{en:['DJ Night','Music • Dance • Fun','Date • Venue • Time'],hi:['डीजे नाइट','संगीत • नाच • मस्ती','दिनांक • स्थान • समय']}],
['concert','Entertainment','Live Concert',{en:['Live Concert','One night. Unlimited vibes.','Tickets available now']}],
['movie','Entertainment','Movie Night',{en:['Movie Night','Popcorn • Friends • Fun','Date • Venue • Time']}],
['garba','Entertainment','Garba Night',{en:['Garba Night','Dance to the rhythm of celebration','Date • Venue • Time'],gu:['ગરબા નાઈટ','ઉત્સવના તાલે ઝૂમો','તારીખ • સ્થળ • સમય']}]
];
PW.CATEGORIES=[['Festivals','🪔'],['Celebrations','🎂'],['Business','🛍️'],['Education','🎓'],['Social','🌱'],['Sports','🏏'],['Quotes','💬'],['Religious','🙏'],['Entertainment','🎶'],['YouTube Thumbnails','▶️'],['Photo Posters','📸'],['Profile Pictures','🙂'],['Flyers','📄'],['Social Media','📱'],['Logos','✒️'],['Link in Bio','🔗'],['Cards','💌'],['Flashcards','🧠'],['Anime','⚡'],['Sketch','✏️'],['Wallpapers','🌌']];

// palettes: c1,c2 background; main = headline, sub = body text, acc = accent, band/onBand = filled strips, pc = pattern colour
PW.PALETTES=[
 {n:'Saffron Sunrise',c1:'#FF8008',c2:'#E8590C',main:'#FFF8E7',sub:'#FFE2B8',acc:'#FFD54A',band:'#7A1F00',onBand:'#FFD54A',pc:'#FFFFFF'},
 {n:'Royal Midnight',c1:'#0B1B4D',c2:'#3A1C71',main:'#FFD76A',sub:'#F1ECFF',acc:'#FFD76A',band:'#FFD76A',onBand:'#1B1240',pc:'#FFD76A'},
 {n:'Emerald Garden',c1:'#0B6B3A',c2:'#064E2B',main:'#FFFFFF',sub:'#DDFBE3',acc:'#FFC93C',band:'#FFC93C',onBand:'#0B3D22',pc:'#FFFFFF'},
 {n:'Rose Blush',c1:'#FFE0EA',c2:'#FFC2D6',main:'#B0124A',sub:'#5A1030',acc:'#E8336D',band:'#B0124A',onBand:'#FFF0F5',pc:'#B0124A'},
 {n:'Ocean Teal',c1:'#0F766E',c2:'#0E4F73',main:'#FFFFFF',sub:'#D6FBFF',acc:'#5EEAD4',band:'#FFFFFF',onBand:'#0E4F73',pc:'#FFFFFF'},
 {n:'Black & Gold',c1:'#0A0A0A',c2:'#2B2B2B',main:'#F5C542',sub:'#F2F2F2',acc:'#F5C542',band:'#F5C542',onBand:'#111111',pc:'#F5C542'},
 {n:'Peacock',c1:'#5B0F8B',c2:'#00838F',main:'#FFFFFF',sub:'#FFE9A0',acc:'#FFD54A',band:'#FFD54A',onBand:'#3A0A5C',pc:'#FFFFFF'},
 {n:'Sunset Red',c1:'#E52D27',c2:'#FF7A18',main:'#FFFFFF',sub:'#FFE9C7',acc:'#FFD36E',band:'#7F0F0F',onBand:'#FFE9C7',pc:'#FFFFFF'},
 {n:'Cream Minimal',c1:'#FFF7E8',c2:'#FFE8C2',main:'#8A2B00',sub:'#3B2A1A',acc:'#E2711D',band:'#8A2B00',onBand:'#FFF1D6',pc:'#E2711D'}
];
const PATS=['mandala','dots','rays','petals','diamonds','confetti','waves','stripes','grid'];
const LAYOUTS=['Centered','Top band','Left aligned','Badge'];
PW.LAYOUT_NAMES=LAYOUTS;

const meta=[];
O.forEach((o,oi)=>{for(const lang in o[3])for(let l=0;l<4;l++)for(let p=0;p<9;p++){if(o[4]&&!o[4].includes(p))continue;meta.push({id:`${o[0]}:${lang}:${p}:${l}`,occ:o[0],name:o[2],cat:o[1],lang,pal:p,lay:l});}});
// deterministic shuffle so neighbours differ
(function(){let s=20261127;const r=()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;for(let i=meta.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[meta[i],meta[j]]=[meta[j],meta[i]];}})();
PW.TEMPLATES=meta;PW.BUILTIN=meta.slice();PW.CUSTOM={};PW.hiddenSet=new Set();
PW.filterTemplates=function(f){
  f=f||{};const q=(f.q||'').toLowerCase().trim();
  const r=meta.filter(m=>(!f.cat||m.cat===f.cat)&&(!f.lang||m.lang===f.lang)&&(f.sort!=='member'||m.custom)&&(!q||m.name.toLowerCase().includes(q)||m.cat.toLowerCase().includes(q)||m.occ.includes(q)||(m.tags&&m.tags.toLowerCase().includes(q))));
  if(f.sort==='liked'){const n=PW.likes.n;r.sort((a,b)=>(n[b.id]||0)-(n[a.id]||0));}
  return r;
};

function hsize(t,lay){const n=[...t].length;let s=n<=8?175:n<=14?150:n<=22?122:n<=32?98:80;if(lay===3)s=Math.min(s,n<=12?125:n<=22?100:84);return s;}
function T(o){return PW.newText(o);}
function S(type,o){return PW.newShape(type,o);}
PW.buildTemplate=function(id){
  if(id.indexOf('m:')===0&&PW.MK)return PW.MK.build(id);
  if(id.indexOf('k:')===0&&PW.CAR)return PW.CAR.build(id);
  if(id.indexOf('li:')===0&&PW.LI)return PW.LI.build(id);
  if(id.indexOf('c:')===0){const r=PW.CUSTOM[id];if(!r)return PW.buildTemplate('birthday:en:0:0');const d=JSON.parse(JSON.stringify(r.design));d.id=PW.uid();d.name=r.name;d.layers.forEach(l=>{if(!l.id)l.id=PW.uid();});return d;}
  const[occ,lang,pi,li]=id.split(':');const p=PW.PALETTES[+pi],lay=+li,o=O.find(x=>x[0]===occ),L=PW.LANGS[lang],tx=o[3][lang];
  const oi=O.indexOf(o),hf=L.fonts[(oi+lay*3+(+pi))%L.fonts.length],sf=L.sub,lh=L.ind?1.38:1.15;
  const hs=hsize(tx[0],lay),layers=[];
  const sh={on:true,color:'#00000055',blur:14,x:0,y:6};
  const head=(y,w,color,extra)=>T(Object.assign({text:tx[0],x:540,y:y,w:w,size:hs,font:hf,bold:!/Great Vibes|Pacifico|Dancing|Lobster|Marck|Ma Shan|Yuji|Galada|Aref/.test(hf),color:color,lh:lh,shadow:Object.assign({},sh,{on:color!==p.onBand})},extra||{}));
  const sub=(y,w,color,extra)=>T(Object.assign({text:tx[1],x:540,y:y,w:w,size:lang==='en'?50:46,font:sf,bold:false,color:color,lh:lh+.1},extra||{}));
  const det=(y,w,color,extra)=>T(Object.assign({text:tx[2],x:540,y:y,w:w,size:40,font:sf,bold:true,color:color,lh:lh},extra||{}));
  if(lay===0){
    layers.push(S('rect',{x:540,y:675,w:960,h:1230,fill:'none',radius:28,stroke:{on:true,color:p.acc,width:6},opacity:.9}));
    layers.push(S('rect',{x:540,y:675,w:916,h:1186,fill:'none',radius:20,stroke:{on:true,color:p.acc,width:2},opacity:.5}));
    layers.push(S('circle',{x:540,y:610,w:820,h:820,fill:p.acc,opacity:.13}));
    [-40,0,40].forEach(dx=>layers.push(S('circle',{x:540+dx*2,y:170,w:dx?16:26,h:dx?16:26,fill:p.acc})));
    layers.push(head(610,800,p.main));layers.push(sub(930,780,p.sub));
    layers.push(S('rect',{x:540,y:1045,w:260,h:6,fill:p.acc,radius:3}));layers.push(det(1150,800,p.sub,{opacity:.95}));
  }else if(lay===1){
    layers.push(S('rect',{x:540,y:310,w:1080,h:620,fill:p.band}));
    layers.push(S('rect',{x:540,y:632,w:1080,h:16,fill:p.acc}));
    layers.push(head(310,900,p.onBand));layers.push(sub(850,820,p.sub,{y:850}));
    layers.push(S('circle',{x:540,y:990,w:18,h:18,fill:p.acc}));
    layers.push(S('rect',{x:540,y:1200,w:880,h:112,fill:p.band,radius:56}));layers.push(det(1200,800,p.onBand));
  }else if(lay===2){
    layers.push(S('circle',{x:930,y:1180,w:760,h:760,fill:p.acc,opacity:.18}));
    layers.push(S('circle',{x:170,y:1250,w:200,h:200,fill:'none',stroke:{on:true,color:p.acc,width:8},opacity:.8}));
    layers.push(S('rect',{x:72,y:610,w:14,h:760,fill:p.acc,radius:7}));
    layers.push(head(480,820,p.main,{x:530,align:'left'}));layers.push(sub(870,780,p.sub,{x:510,align:'left'}));
    layers.push(S('rect',{x:240,y:1010,w:240,h:8,fill:p.acc,radius:4}));layers.push(det(1130,780,p.sub,{x:510,align:'left'}));
  }else{
    layers.push(S('circle',{x:540,y:560,w:920,h:920,fill:p.acc,opacity:.16}));
    layers.push(S('circle',{x:540,y:560,w:900,h:900,fill:'none',stroke:{on:true,color:p.acc,width:8}}));
    layers.push(S('circle',{x:540,y:560,w:820,h:820,fill:'none',stroke:{on:true,color:p.acc,width:2},opacity:.6}));
    layers.push(head(560,640,p.main));layers.push(sub(1105,860,p.sub));
    layers.push(S('rect',{x:540,y:1230,w:900,h:96,fill:p.band,radius:48}));layers.push(det(1230,820,p.onBand,{size:36}));
  }
  return{v:1,id:PW.uid(),name:o[2]+' poster',w:1080,h:1350,bg:{c1:p.c1,c2:p.c2,angle:160,pattern:{kind:PATS[(oi+li+(+pi))%PATS.length],color:p.pc,alpha:.12,scale:1}},layers:layers};
};

/* owner-published templates and hidden built-ins (needs the Supabase backend) */
PW.reloadCustom=async function(){
  if(!(PW.backend&&PW.backend.on))return;
  const sb=PW.backend.client;
  const[t,h]=await Promise.all([sb.from('templates').select('id,name,category,lang,design,published,created_at,created_by,author').order('created_at',{ascending:false}).limit(500),sb.from('hidden_templates').select('id')]);
  if(t.error&&h.error)return;
  PW.hiddenSet=new Set((h.data||[]).map(x=>x.id));PW.CUSTOM={};const custom=[];
  (t.data||[]).forEach(r=>{if(!PW.LANGS[r.lang])return;PW.CUSTOM['c:'+r.id]=r;custom.push({id:'c:'+r.id,occ:'custom',name:r.name,cat:r.category,lang:r.lang,pal:0,lay:0,w:(r.design&&r.design.w)||1080,h:(r.design&&r.design.h)||1350,custom:true,published:r.published,dbid:r.id,author:r.author||'',by:r.created_by});});
  meta.length=0;custom.filter(c=>c.published).forEach(c=>meta.push(c));PW.BUILTIN.forEach(m=>{if(!PW.hiddenSet.has(m.id))meta.push(m);});
  PW.myCustom=custom;
};
PW.myCustom=[];
PW.likes={n:{},mine:new Set()};
PW.loadLikes=async function(){
  if(!(PW.backend&&PW.backend.on))return;const sb=PW.backend.client;
  try{await sb.auth.getSession();}catch(e){}
  const[c,m]=await Promise.all([sb.rpc('template_like_counts'),PW.auth.current()?sb.from('template_likes').select('template_id'):Promise.resolve({data:[]})]);
  PW.likes.n={};(c.data||[]).forEach(r=>{PW.likes.n[r.template_id]=Number(r.n);});PW.likes.mine=new Set((m.data||[]).map(r=>r.template_id));
};
PW.toggleLike=async function(id){
  const u=PW.auth.current();if(!(PW.backend&&PW.backend.on)||!u){PW.toast('Log in to like templates.');return;}
  const L=PW.likes,on=!L.mine.has(id),sb=PW.backend.client;
  const paint=()=>PW.$$('.lk').forEach(b=>{if(b.dataset.id!==id)return;const m=L.mine.has(id),n=L.n[id]||0;b.classList.toggle('on',m);b.setAttribute('aria-pressed',m);b.firstChild.textContent=m?'♥':'♡';b.lastChild.textContent=n?String(n):'';});
  if(on){L.mine.add(id);L.n[id]=(L.n[id]||0)+1;}else{L.mine.delete(id);L.n[id]=Math.max(0,(L.n[id]||1)-1);}paint();
  const r=on?await sb.from('template_likes').insert({template_id:id}):await sb.from('template_likes').delete().eq('template_id',id);
  if(r.error&&!(on&&/duplicate/i.test(r.error.message))){if(on){L.mine.delete(id);L.n[id]=Math.max(0,(L.n[id]||1)-1);}else{L.mine.add(id);L.n[id]=(L.n[id]||0)+1;}paint();PW.toast('Could not save your like. Try again.');}
};
PW.customReady=Promise.all([PW.reloadCustom().catch(()=>{}),PW.loadLikes().catch(()=>{})]);
PW.onReady=fn=>Promise.all([PW.customReady,new Promise(r=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',r):r())]).then(fn);
PW.isAdmin=()=>{const u=PW.auth&&PW.auth.current();return !!(u&&u.admin&&PW.backend&&PW.backend.on);};
// small owner controls on a template card: edit / hide / delete
PW.adminTools=function(card,m,after){
  if(!PW.isAdmin())return card;
  const box=document.createElement('div');box.className='adm';
  const mk=(txt,title,fn)=>{const s=document.createElement('span');s.textContent=txt;s.title=title;s.setAttribute('role','button');s.tabIndex=0;s.onclick=e=>{e.stopPropagation();e.preventDefault();fn();};s.onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();fn();}};box.appendChild(s);};
  const sb=PW.backend.client;
  if(m.custom){
    mk('Edit','Edit this template',()=>{location.href='editor.html?tpl='+encodeURIComponent(m.dbid);});
    mk('Delete','Delete this template for everyone',async()=>{if(!confirm('Delete "'+m.name+'" for everyone? This cannot be undone.'))return;const r=await sb.from('templates').delete().eq('id',m.dbid);if(r.error)return PW.toast(r.error.message);await PW.reloadCustom();after&&after();});
  }else{
    mk('Hide','Hide this template from everyone (you can restore it in Admin)',async()=>{const r=await sb.from('hidden_templates').upsert({id:m.id});if(r.error)return PW.toast(r.error.message);await PW.reloadCustom();after&&after();PW.toast('Hidden. Restore it any time from the Admin page.');});
  }
  card.appendChild(box);return card;
};

/* lazy thumbnail cards */
const q=[];let busy=false;
const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);q.push(e.target);pump();}}),{rootMargin:'250px'}):null;
/* wait (up to 4s) for the pictures a template uses, so thumbnails are not drawn blank */
PW.preloadImages=async function(d){const L=d.layers.filter(l=>l.type==='image'&&l.src&&!/^data:/.test(l.src));if(!L.length)return;const t0=Date.now();while(Date.now()-t0<4000&&L.some(l=>!PW.getImage(l.src)))await new Promise(r=>setTimeout(r,40));};
async function pump(){if(busy)return;busy=true;
  while(q.length){const b=q.shift();try{const d=PW.buildTemplate(b._id);await PW.ensureFonts(d);d.layers.forEach(l=>{if(l.tsrc)l.src=l.tsrc;});await PW.preloadImages(d);PW.renderDesign(b.firstChild,d);b.classList.add('ready');}catch(e){}await new Promise(r=>setTimeout(r,0));}
  busy=false;}
PW.isWide=m=>!!(m.w&&m.h&&m.w/m.h>1.2);
PW.addBuiltin=function(list){PW.BUILTIN=list;meta.length=0;list.forEach(m=>meta.push(m));};
PW.thumb=function(m,onPick){
  const b=document.createElement('button');b.type='button';b.className='tcard';b._id=m.id;
  const mod=!!m.modern,pal=mod?PW.MPAL[m.pal]:PW.PALETTES[m.pal];
  b.setAttribute('aria-label',m.name+' template ('+PW.LANGS[m.lang].label+', '+(pal?pal.n:'')+')');
  const w=m.w||1080,h=m.h||1350,c=document.createElement('canvas');
  const cw=w>h?400:270;c.width=cw;c.height=Math.round(cw*h/w);b.style.aspectRatio=w+'/'+h;if(w/h>1.2)b.style.gridColumn='span 2';
  b.appendChild(c);
  const n=document.createElement('span');n.className='nm';n.textContent=m.name+(m.lang==='hi'&&mod?' · हिन्दी':mod?'':' · '+PW.LANGS[m.lang].label);b.appendChild(n);
  if(m.author)n.textContent+=' · by '+m.author;
  b.onclick=()=>onPick(m.id);
  if(PW.backend&&PW.backend.on){const k=document.createElement('span'),mine=PW.likes.mine.has(m.id),c=PW.likes.n[m.id]||0;k.className='lk'+(mine?' on':'');k.dataset.id=m.id;k.setAttribute('role','button');k.tabIndex=0;k.setAttribute('aria-pressed',mine);k.setAttribute('aria-label','Like '+m.name);
    k.innerHTML='<i>'+(mine?'♥':'♡')+'</i><b>'+(c||'')+'</b>';
    const go=e=>{e.stopPropagation();e.preventDefault();PW.toggleLike(m.id);};k.onclick=go;k.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')go(e);};b.appendChild(k);}
  if(PW.decorateCard)PW.decorateCard(b,m);
  if(io)io.observe(b);else q.push(b),pump();
  return b;
};
})();

// Magic Carpet Ride - İzmir WebAR Uygulama (p5.js) - İzmir Metro Edition

const FIREBASE_CONFIG = {
  databaseURL: ""
};

let dbRef = null;
let cloudSyncEnabled = false;

const BASE_W = 390;
const BASE_H = 780;
let uiScale = 1;
let offsetX = 0;
let offsetY = 0;

let capture;
let scannerVideo = null;
let camReady = false;
let camStarting = false;
let qrCanvas;
let qrCtx;
let qrScanCooldown = 0;
let lastQrRaw = "";

let charImages = [];
let charImageLoaded = [false, false, false, false, false, false];
let charSilhouetteImages = [];
let charSilhouetteLoaded = [false, false, false, false, false, false];

let activeChar = null;
let isScanningMode = false;
let currentMode = "trivia";
let currentCardIndex = 0;
let showAnswer = false;
let showDrawer = false;
let discovered = [false, false, false, false, false, false];
let voiceCursor = [0, 0, 0, 0, 0, 0];
let activeVoiceLine = "";
let firstScanHintShown = false;
let statusToast = "";
let statusToastTimer = 0;
let scanFlash = 0;

let sessionModVoted = false;
let votedModKey = null;

let isWritingNote = false;
let activeInputField = "note";
let noteAuthorInput = "";
let noteBodyInput = "";
let hiddenDomInput;

let locationStatus = "KONUM ARANIYOR...";
let locationPermissionDenied = false;

const STORAGE_KEY = "magic_carpet_ride_izmir_v2";

// Soldan sağa sıralama: 0: Vera, 1: Halid, 2: Kerem, 3: Osman, 4: Zıpır, 5: Canberk
const CHAR_SLUG_MAP = {
  vera: 0,
  halid: 1,
  kerem: 2,
  osman: 3,
  zipir: 4,
  "zıpır": 4,
  canberk: 5
};

// İzmir Metro (M1, M2) ve İzmir Tramvay (T1, T2, T3) Durakları
const IZMIR_STATIONS = [
  // M1 Metro Hattı
  { name: "FAHRETTİN ALTAY - M1", lat: 38.3935, lon: 27.0656 },
  { name: "POLİGON - M1", lat: 38.3962, lon: 27.0789 },
  { name: "GÖZTEPE - M1", lat: 38.3988, lon: 27.0928 },
  { name: "HATAY - M1", lat: 38.4015, lon: 27.1052 },
  { name: "İZMİRSPOR - M1", lat: 38.4042, lon: 27.1165 },
  { name: "ÜÇYOL - M1", lat: 38.4068, lon: 27.1252 },
  { name: "KONAK - M1", lat: 38.4189, lon: 27.1287 },
  { name: "ÇANKAYA - M1", lat: 38.4242, lon: 27.1368 },
  { name: "BASMANE - M1", lat: 38.4225, lon: 27.1458 },
  { name: "HİLAL - M1", lat: 38.4278, lon: 27.1545 },
  { name: "HALKAPINAR - M1", lat: 38.4368, lon: 27.1638 },
  { name: "SANAYİ - M1", lat: 38.4455, lon: 27.1765 },
  { name: "BÖLGE - M1", lat: 38.4522, lon: 27.1885 },
  { name: "BORNOVA - M1", lat: 38.4602, lon: 27.2045 },
  { name: "EGE ÜNİVERSİTESİ - M1", lat: 38.4578, lon: 27.2188 },
  { name: "EVKA 3 - M1", lat: 38.4545, lon: 27.2315 },
  { name: "STADYUM - M1", lat: 38.4518, lon: 27.1752 },

  // M2 Metro Hattı
  { name: "DEVRİM 75. YIL - M2", lat: 38.4021, lon: 27.1312 },
  { name: "GENERAL ASIM GÜNDÜZ - M2", lat: 38.3968, lon: 27.1384 },
  { name: "ŞİRİNYER - M2", lat: 38.3915, lon: 27.1476 },
  { name: "BUCA KOOP - M2", lat: 38.3854, lon: 27.1562 },
  { name: "DOKUZ EYLÜL TINAZTEPE - M2", lat: 38.3782, lon: 27.1678 },
  { name: "BUCA BELEDİYESİ - M2", lat: 38.3818, lon: 27.1764 },
  { name: "HASANAĞA BAHÇESİ - M2", lat: 38.3765, lon: 27.1845 },
  { name: "KOOP / ÇAMLIKULE - M2", lat: 38.3712, lon: 27.1932 },

  // T1 Karşıyaka Tramvay Hattı
  { name: "ATAKENT - T1", lat: 38.4638, lon: 27.0935 },
  { name: "MEDİL - T1", lat: 38.4622, lon: 27.1018 },
  { name: "MAVİ ŞEHİR - T1", lat: 38.4605, lon: 27.1088 },
  { name: "ÇEVRE YOLU - T1", lat: 38.4588, lon: 27.1152 },
  { name: "BOSTANLI İSKELE - T1", lat: 38.4572, lon: 27.1065 },
  { name: "BOSTANLI - T1", lat: 38.4568, lon: 27.1105 },
  { name: "KARŞIYAKA İSKELE - T1", lat: 38.4556, lon: 27.1168 },
  { name: "YALI - T1", lat: 38.4564, lon: 27.1128 },
  { name: "TUNA - T1", lat: 38.4561, lon: 27.1145 },
  { name: "YUNUSLAR - T1", lat: 38.4552, lon: 27.1205 },
  { name: "ALAYBEY - T1", lat: 38.4548, lon: 27.1268 },
  { name: "ATAKENT 2 - T1", lat: 38.4648, lon: 27.0862 },
  { name: "SELÇUK YAŞAR - T1", lat: 38.4654, lon: 27.0794 },
  { name: "ATAŞEHİR - T1", lat: 38.4662, lon: 27.0728 },

  // T2 Konak Tramvay Hattı
  { name: "FAHRETTİN ALTAY - T2", lat: 38.3938, lon: 27.0652 },
  { name: "UZUN YALI - T2", lat: 38.3958, lon: 27.0748 },
  { name: "ÇAĞDAŞ - T2", lat: 38.3982, lon: 27.0842 },
  { name: "GÜZELYALI - T2", lat: 38.4005, lon: 27.0935 },
  { name: "GÖZTEPE - T2", lat: 38.4028, lon: 27.1024 },
  { name: "KÖPRÜ - T2", lat: 38.4055, lon: 27.1112 },
  { name: "SADIK BEY - T2", lat: 38.4088, lon: 27.1195 },
  { name: "KARANTİNA - T2", lat: 38.4125, lon: 27.1232 },
  { name: "KONAK İSKELE - T2", lat: 38.4182, lon: 27.1275 },
  { name: "KONAK BELEDİYESİ - T2", lat: 38.4215, lon: 27.1318 },
  { name: "KEMERALTI - T2", lat: 38.4248, lon: 27.1355 },
  { name: "HALİL RIFAT PAŞA - T2", lat: 38.4285, lon: 27.1398 },
  { name: "GAZİ BULVARI - T2", lat: 38.4318, lon: 27.1432 },
  { name: "KÜLTÜRPARK - T2", lat: 38.4335, lon: 27.1455 },
  { name: "ATLIHAN - T2", lat: 38.4358, lon: 27.1478 },
  { name: "ALSANCAK GAR - T2", lat: 38.4386, lon: 27.1476 },
  { name: "ALSANCAK STADYUM - T2", lat: 38.4422, lon: 27.1525 },
  { name: "ÜNİVERSİTE - T2", lat: 38.4402, lon: 27.1578 },
  { name: "HAVAGAZI - T2", lat: 38.4384, lon: 27.1612 },
  { name: "HALKAPINAR - T2", lat: 38.4368, lon: 27.1638 },

  // T3 Çiğli Tramvay Hattı
  { name: "ATAKENT - T3", lat: 38.4638, lon: 27.0935 },
  { name: "ESER KENT - T3", lat: 38.4685, lon: 27.0785 },
  { name: "ÇİĞLİ EMLAK KONUT - T3", lat: 38.4742, lon: 27.0715 },
  { name: "ÇİĞLİ BÖLGE EĞİTİM HAST. - T3", lat: 38.4798, lon: 27.0668 },
  { name: "ATAŞEHİR - T3", lat: 38.4662, lon: 27.0728 },
  { name: "KATİP ÇELEBİ ÜNİ. - T3", lat: 38.4945, lon: 27.0445 },
  { name: "ATATÜRK ORGANİZE SANAYİ - T3", lat: 38.4865, lon: 27.0532 },
  { name: "ÇİĞLİ MERKEZ - T3", lat: 38.4775, lon: 27.0748 },
  { name: "ÇİĞLİ GAR - T3", lat: 38.4812, lon: 27.0792 }
];

const THEME = {
  paper: "#FFFFFF",
  ink: "#111827",
  mutedInk: "#4B5563",
  canvasBg: "#E5E7EB",
  stationBg: "#E5E7EB",
  stationGrid: "#D1D5DB",
  metroBlue: "#374151",
  metroRed: "#E11D2E",
  metroSilver: "#F3F4F6",
  metroGlass: "#FFFFFF",
  yellow: "#FFE600",
  mint: "#0D9488",
  orange: "#EA580C",
  blue: "#374151",
  red: "#E11D2E",
  answerBg: "#DCFCE7",
  displayFont: "Anton",
  bodyFont: "Inter",
  stroke: 3,
  shadowOffset: 3.5
};

let notes = [
  { place: "KONAK - M1", time: "18:20", text: "Konak İskelesi'nde gün batımına 10 dk kaldı! - Selin" },
  { place: "ÜÇYOL - M1", time: "17:45", text: "Zıpır'ın Zeki Müren kartına bakıp Durak Defteri'ne not bıraktık :) - Mert" },
  { place: "ALSANCAK GAR - T2", time: "16:10", text: "Vagon 2 çok sakin, kitap okumalık. - Ece" }
];

const MOD_OPTIONS = [
  { key: "kesif", icon: "🧭", label: "KEŞİF", count: 4 },
  { key: "kahve", icon: "☕", label: "KAHVE", count: 7 },
  { key: "sohbet", icon: "💬", label: "SOHBET", count: 3 },
  { key: "ritim", icon: "🎧", label: "RİTİM", count: 5 },
  { key: "acele", icon: "⚡", label: "ACELE", count: 2 },
  { key: "sakin", icon: "🌿", label: "SAKİN", count: 6 }
];

// Soldan sağa sıralama: VERA, HALİD, KEREM, OSMAN, ZIPIR, CANBERK
const CHARS = [
  {
    category: "SANAT",
    name: "VERA",
    focus: "RENK & İMAJ",
    img: "vera.png",
    silImg: "vera_siluet.png",
    color: "#A855F7",
    accent: "#38BDF8",
    icon: "🎨",
    voiceLines: [
      "Şey... şu akşam ışığının düşüşü çok sessiz, sanki birazdan bir resim olacakmış gibi.",
      "Kalabalıkta öne çıkmayı pek sevmem ama şu duvarın rengi içimde bir şey kıpırdattı.",
      "Belki çok yüksek sesle söylemem ama Körfez'in o yumuşak tonu bana hep uzak kıyıları fısıldar.",
      "Küçük bir eskiz defterim var, genelde kimseye göstermem... ama buradaki gölgeler çok güzel.",
      "Burada kendi hâlimde renklere bakıyorum; beş yol arkadaşım daha farklı seslerle hattın başka yerlerinde, sessizce duruyorlar.",
      "Bazen tek bir kelime bile fazla gelir; sadece ışığın cama değdiği anı tutmak istersin.",
      "Şehrin gürültüsü arasında kendi köşemi bulmak biraz zaman alıyor ama bulunca da bırakası gelmiyor.",
      "İçimden bir his bu durağın birazdan farklı bir hikâye açacağını söylüyor... ya da sadece rüzgâr öyle esti.",
      "Çizgilerim bazen titrek çıkar, belki biraz çekingenimdir; ama renklerim hiç yalan söylemez.",
      "Ben kendi sessizliğimde bir iz bıraktım; beş arkadaşım daha başka tonlarla bu yolculuğun bir yerlerinde."
    ],
    trivia: [
      { q: "İzmir'in kıyılarını ve akşam ışığını dizelerinde yaşatan ünlü şairimiz kimdir?", a: "Attilâ İlhan" },
      { q: "Tarihi Asansör semtiyle özdeşleşen Akdeniz müziği sanatçısı kimdir?", a: "Dario Moreno" },
      { q: "Konak'ta erken dönem İzmir fotoğrafçılık tarihine odaklanan kültür merkezi hangisidir?", a: "APİKAM / İzmir Fotoğrafhanesi" },
      { q: "Alsancak'ta tarihi bir un fabrikasından dönüştürülen büyük kültür-sanat kompleksi hangisidir?", a: "İzmir Kültür Sanat Fabrikası" },
      { q: "Konak Pier'in çelik konstrüksiyon tasarımında imzası bulunan ünlü Fransız mühendis kimdir?", a: "Gustave Eiffel" },
      { q: "Kültürpark içinde yer alan ve İzmir'in çağdaş sanat sergilerine ev sahipliği yapan yapı hangisidir?", a: "Atlas Pavyonu" },
      { q: "İzmir Devlet Opera ve Balesi'nin tarihi sahnesi olan Elhamra Sahnesi hangi semttedir?", a: "Konak (Millî Kütüphane Caddesi)" },
      { q: "Karşıyaka sahilinde yer alan ve ünlü şairin adını taşıyan edebiyat müzesi hangisidir?", a: "Attilâ İlhan Şiir Müzesi" },
      { q: "İzmir Büyükşehir Belediyesi'nin kent genelinde tasarım kültürünü buluşturduğu yıllık etkinlik dizisinin adı nedir?", a: "İyi Tasarım İzmir" },
      { q: "Güzelyalı sahilinde yer alan ve büyük konserlere ev sahipliği yapan sanat merkezi hangisidir?", a: "Ahmed Adnan Saygun Sanat Merkezi (AASSM)" }
    ],
    env: [
      { q: "ÇEVREYE BAK: Etrafındaki yolculara bak; bugün en canlı rengi giyen kişinin rengini durakta ara!", a: "Renk avı dikkati ekrandan gerçek mekâna taşır." },
      { q: "ÇEVREYE BAK: Bulunduğun alandaki en güçlü geometrik tekrarı (çizgi, kare veya kemer) bul.", a: "Mimari ritim şehir fotoğrafçılığının temelidir." },
      { q: "ÇEVREYE BAK: Gözünü birkaç saniye kıs ve önündeki sahneyi sadece açık-koyu lekeler olarak gör.", a: "Ton değeri (valor) ayrımı görsel algıyı keskinleştirir." },
      { q: "ÇEVREYE BAK: Yakınındaki bir yüzeyde zamanla oluşmuş doku, çatlak veya katman izini incele.", a: "Patina ve yüzey dokusu şehrin yaşanmışlığını anlatır." },
      { q: "ÇEVREYE BAK: Etrafındaki tabelalarda kullanılan yazı karakterlerinin kalın ve ince kontrastına bak.", a: "Tipografi şehrin sessiz görsel dilidir." },
      { q: "ÇEVREYE BAK: Şu an ışığın düştüğü en parlak nokta ile en derin gölge arasındaki geçişi izle.", a: "Kontrast bir sahneye derinlik ve dramatik etki katar." },
      { q: "ÇEVREYE BAK: Çevrende iki tamamlayıcı rengin (örneğin mavi-turuncu veya kırmızı-yeşil) yan yana geldiği bir yer bul.", a: "Tamamlayıcı renkler birbirinin canlılığını artırır." },
      { q: "ÇEVREYE BAK: Karşındaki bir pencere, cam veya metal yüzeydeki yansımayı bir tablo çerçevesi gibi izle.", a: "Yansımalar aynı anda iki farklı mekânı üst üste bindirir." },
      { q: "ÇEVREYE BAK: Duraktaki insanların ellerindeki çanta, kitap veya kulaklık detaylarından bir karakter hikâyesi kur.", a: "Gözlemsel eskiz küçük nesnelerden karakter yaratır." },
      { q: "ÇEVREYE BAK: Başını hafifçe yana eğ ve bulunduğun mekânın perspektif çizgilerinin nerede birleştiğine bak.", a: "Kaçış noktası bakış açısını değiştirdiğinde tamamen yenilenir." }
    ],
    social: [
      { q: "ORTAK AN & İZ: Bu durağın ışığı ve renkleri bir kare fotoğraf olsaydı nasıl bir ton paleti çıkardı? Gördüğün renkleri Durak Defteri'ne tek satır bırak.", a: "Defter'e bırakacağın kısa renk notu, bu istasyondaki anlık ışık izlenimini diğer yolcularla buluşturur." },
      { q: "ORTAK AN & İZ: Şu an etrafındaki en sessiz ama en etkileyici görsel detayı yakala ve kendi kelimelerinle Defter'e not düş.", a: "Sessiz bir gözlem, kalabalık hattın ortasında ortak bir durak hikâyesine dönüşür." },
      { q: "ORTAK AN & İZ: Bu duraktan geçen günün ışığı sana hangi rengi veya mevsimi hatırlattı? Durak Defteri'nde küçük bir imaj izi bırak.", a: "Kısa bir imaj notuyla bu durağın o anki atmosferini yolculuk defterine sabitleyebilirsin." },
      { q: "ORTAK AN & İZ: Peronda veya vagonda yakaladığın küçük bir kontrast anını (ışık-gölge, eski-yeni, hareket-durgunluk) Defter'e yaz.", a: "İki zıt tonu veya detayı not düşmek, mekâna çok katmanlı bir bakış ekler." },
      { q: "ORTAK AN & İZ: Bu durağa ait tek bir eskiz fikrin olsa neyi çizerdin? Fikrini Durak Defteri'ne kısa bir satır olarak bırak.", a: "Çizilmemiş bir eskizin fikri bile Defter'de ortak bir hayal gücü izi yaratır." },
      { q: "ORTAK AN & İZ: Camdan yansıyan şehir parçaları bugün nasıl bir kolaj oluşturuyor? Yakaladığın yansımayı Defter'e kaydet.", a: "Hareketli yansımaları not etmek, pencere kenarındaki yolculuk anını görünür kılar." },
      { q: "ORTAK AN & İZ: Duraktaki tabela, tipografi veya yüzey dokusu arasında gözüne çarpan ayrıntıyı tek cümleyle Defter'e ekle.", a: "Küçük görsel ayrıntılar, hattın günlük görsel günlüğünü zenginleştirir." },
      { q: "ORTAK AN & İZ: Bu anın sessizliğine eşlik eden bir renk veya doku notu seç ve Durak Defteri'ne bırak.", a: "Kısa bir dokunsal veya görsel not, durağın o saatteki ruhunu taşır." },
      { q: "ORTAK AN & İZ: Bugün bu durakta gördüğün en zarif veya beklenmedik ayrıntıyı bir notla yolculuk arşivine ekle.", a: "Durak Defteri'nde zaman ve istasyon bilgisiyle birlikte saklanır." },
      { q: "ORTAK AN & İZ: Bu durağın duvarında veya ekranında görmeyi seveceğin görsel hissi tek cümleyle Durak Defteri'ne yaz.", a: "Tek satırlık bir izlenim bile hattın ortak defterine yeni bir ton katar." }
    ]
  },
  {
    category: "COĞRAFYA",
    name: "HALİD",
    focus: "YÖN & TOPOGRAFYA",
    img: "halid.png",
    silImg: "halid_siluet.png",
    color: "#38BDF8",
    accent: "#FB923C",
    icon: "🧭",
    voiceLines: [
      "Acele etme evlat, tren de gelir vapur da; şehir kendi hızında akınca daha iyi anlaşılır.",
      "Yokuşun eğimi de kıyının düzlüğü de yerli yerinde; İzmir'in haritası insanı yormaz, yeter ki yönünü bil.",
      "Beklemek her zaman kayıp değildir; soluklanırsın, etrafına bakarsın, aklın yerine gelir.",
      "Körfez nerede duruyorsa kıble de oradadır; bu şehrin kıyısı insana hep sağlam bir dayanak verir.",
      "İzler sırayla birikir evlat; diğer beş yol arkadaşım da şehrin başka rotalarında sabırla yerini alıyor.",
      "İstasyon kalabalığı gelir geçer, asıl olan ayaklarının yere sağlam basması ve aceleye kapılmaması.",
      "Her aktarma iki yakayı birbirine bağlar; hayat da biraz öyle, sabırla bağlandıkça bütünlenir.",
      "Rüzgâr sert esse de kıyı çizgisi yerinden oynamaz; sen de kendi dengeni koru.",
      "Durağın adı değişir, saat ilerler ama bu şehrin topografyası hep aynı güveni verir.",
      "Benim rotam sakin ve net; diğer beş yolcunun izini de ağır ağır, keyfini çıkararak bulsun."
    ],
    trivia: [
      { q: "Kadifekale (Pagos) yamaçlarından bakıldığında İzmir'in kıyı-iç kesim yükselti farkı nasıl bir siluet oluşturur?", a: "Körfeze bakan katmanlı bir doğal amfi silueti." },
      { q: "Gediz Nehri'nin taşıdığı alüvyonlar İzmir kıyılarında hangi yaşam alanlarını besler?", a: "Kuş cennetleri, sazlıklar ve kıyı sulak alanlarını." },
      { q: "İzmir Körfezi'ni kuzey ve güney kıyıları boyunca birleştiren deniz ulaşımı hangi iki ana yakayı bağlar?", a: "Karşıyaka/Bostanlı kuzey kıyısı ile Konak/Alsancak/Üçkuyular güney kıyısını." },
      { q: "İzmir'in güneybatısında yer alan ve yarımada coğrafyasıyla bilinen rüzgârlı bölge hangisidir?", a: "Urla - Çeşme - Karaburun Yarımadası." },
      { q: "T1 ve T2 tramvay hatlarının büyük bölümünün kıyıya paralel ilerlemesinin temel coğrafi avantajı nedir?", a: "Düz kıyı şeridi sayesinde yüksek erişilebilirlik ve kesintisiz görüş hattı." },
      { q: "İzmir'i kuzeyden çevreleyen ve zirvesinde Karagöl'ü barındıran dağ kütlesi hangisidir?", a: "Yamanlar Dağı." },
      { q: "İzmir'in doğusunda yükselen ve zengin bitki örtüsüyle bilinen millî park statüsündeki dağ hangisidir?", a: "Spil Dağı." },
      { q: "Tarihi Asansör yapısının inşa edilme nedeni hangi coğrafi engeli aşmaktı?", a: "Mithatpaşa Caddesi ile Halil Rıfat Paşa semti arasındaki dik falez yükselti farkını." },
      { q: "İzmir Körfezi'nin iç, orta ve dış körfez olarak ayrılmasında belirleyici olan coğrafi unsur nedir?", a: "Kıyı girinti-çıkıntıları, derinlik değişimi ve burun daralmaları." },
      { q: "M1 metro hattının Üçyol'dan Narlıdere yönüne uzanırken izlediği güzergâh hangi kıyı aksına paraleldir?", a: "Güney Körfez kıyı hattına." }
    ],
    env: [
      { q: "ÇEVREYE BAK: Şu an yüzün hangi yöne dönük? Denizin (Körfez'in) ne tarafta kaldığını parmağınla işaret et!", a: "İzmir'de yön bulmanın en doğal pusulası Körfez'dir." },
      { q: "ÇEVREYE BAK: Bulunduğun noktanın deniz seviyesine yakın düz bir kıyı mı yoksa yamaç eteği mi olduğunu hisset.", a: "İzmir sokakları kıyı düzlüğünden hızla sırtlara tırmanır." },
      { q: "ÇEVREYE BAK: Güneşin gökyüzündeki konumuna bakarak doğu-batı hattını zihninde çiz.", a: "Güneşin açısı günün her saatinde doğal yön tayini sağlar." },
      { q: "ÇEVREYE BAK: Çevrendeki yönlendirme tabelalarında adı geçen en uzak semti bul ve mesafesini tahmin et.", a: "Durak tabelaları şehrin makro ölçeğini zihinde canlandırır." },
      { q: "ÇEVREYE BAK: Etrafındaki yollarda araç ve yaya akışının hangi eksende yoğunlaştığını izle.", a: "Kıyıya paralel arterler İzmir'in ana ulaşım omurgasını oluşturur." },
      { q: "ÇEVREYE BAK: Bulunduğun yerden ufuk çizgisini veya en yüksek tepe siluetini seçmeye çalış.", a: "Kadifekale ve Yamanlar siluetleri İzmir'in doğal nirengi noktalarıdır." },
      { q: "ÇEVREYE BAK: Yakınındaki bir kavşak veya aktarma noktasında kaç farklı ulaşım türünün kesiştiğini say.", a: "Çok modlu aktarma noktaları kent coğrafyasının düğüm yerleridir." },
      { q: "ÇEVREYE BAK: Kaldırım ve zemin eğiminin su akışını hangi yöne doğru yönlendirdiğine bak.", a: "Kent içi eğimler her zaman en yakın kıyı veya dere yatağına iner." },
      { q: "ÇEVREYE BAK: Şu an bulunduğun semtin komşu iki semtini gözünü kapatmadan yönleriyle eşleştir.", a: "Zihinsel harita kurmak şehirle bağ kurmayı güçlendirir." },
      { q: "ÇEVREYE BAK: Vapur düdüğü, martı sesi veya deniz kokusu ulaşıyorsa kıyının ne kadar yakın olduğunu ölç.", a: "Kıyı etkisi İzmir'de birkaç sokak içeriye kadar hissedilir." }
    ],
    social: [
      { q: "ORTAK AN & İZ: Bu duraktan inince hangi yöne adım atmak senin için en doğal rota? Rota notunu Durak Defteri'ne bırak.", a: "Kendi yön ve rota izlenimini Defter'e yazarak hattın güncel haritasına katkı sunabilirsin." },
      { q: "ORTAK AN & İZ: Bulunduğun durağın kıyıya, yokuşa veya aktarmaya yakınlığını nasıl hissettin? Kısa bir mekân notu düş.", a: "Durak Defteri'nde istasyon ve saat bilgisiyle birlikte kalıcı bir iz bırakır." },
      { q: "ORTAK AN & İZ: Bugün bu hatta yolculuk ederken hangi yaka veya semt aklına geldi? Defter'e tek satır ekle.", a: "Yakalar ve semtler arası çağrışımlar, şehrin zihinsel haritasını paylaşılır kılar." },
      { q: "ORTAK AN & İZ: Bu durakta beklerken yöne dair yakaladığın en net farkındalığı Durak Defteri'ne kaydet.", a: "Sakin bir yön gözlemi, aceleyle geçen yolculuğa kısa bir duraklama ekler." },
      { q: "ORTAK AN & İZ: Bir sonraki aktarma veya durak için kendine küçük bir rota notu bırak ve Defter'e yaz.", a: "Kendi rotana düşeceğin küçük bir not, yolculuğu daha bilinçli kılar." },
      { q: "ORTAK AN & İZ: İzmir'in kıyı düzlüğüyle tepeleri arasındaki bu geçişte nasıl bir his var? Durak Defteri'ne not et.", a: "Coğrafi geçiş hissini kelimelere dökmek mekân algısını derinleştirir." },
      { q: "ORTAK AN & İZ: Bugün bu durakta yavaşlamak mı daha iyi geldi, yoksa hızlı ilerlemek mi? Durak Defteri'nde işaretle.", a: "Notunla birlikte günün temposunu ve modunu kaydedebilirsin." },
      { q: "ORTAK AN & İZ: Bu istasyonun haritadaki yeri sana hangi komşu noktayı hatırlatıyor? Kısa bir çağrışım bırak.", a: "Durak Defteri'ndeki son izler arasında yerini alır." },
      { q: "ORTAK AN & İZ: Bugünkü yolculuğunda yönünü en çok ne belirledi: saat mi, hava mı, merak mı? Defter'e yaz.", a: "Tek cümlelik bir yön notu bile yolculuğun özetini çıkarır." },
      { q: "ORTAK AN & İZ: Bu duraktan geçen bir sonraki yolcu için küçük bir yön veya durak notu bırak.", a: "Durak Defteri'nde bırakılan notlar hattın ortak hafızasını büyütür." }
    ]
  },
  {
    category: "BİLİM",
    name: "KEREM",
    focus: "İMBAT & DOĞA İZİ",
    img: "kerem.png",
    silImg: "kerem_siluet.png",
    color: "#22C55E",
    accent: "#FFE600",
    icon: "🔬",
    voiceLines: [
      "Hava akımı buradan başka açıyla giriyor; notuma 0,4 derecelik bir şerh düşeyim, bilimsel ciddiyet şart.",
      "Çatlak betonun arasından çıkan o minik yeşil ot tamamen plan dışı bir başarı; saygım arttı.",
      "İmbat rüzgârı saatine sadık, ben sadık değilim ama ölçüm defterim son derece sadık.",
      "Körfez suyundaki en ufak ton farkı bile tesadüf değil; gözümün üstünde kaş var, suyun üstünde akıntı.",
      "Ben burada milimetrik hava ve doğa izi sürüyorum; diğer beş arkadaşım da hattın başka yerlerinde kendi verisini topluyor.",
      "Şu istasyon aydınlatmasının titremesini bir tek ben mi fark ettim, yoksa gözüm fazla mı keskin?",
      "Termometrem yok ama içimdeki sensör buranın esintisini çoktan etiketledi.",
      "Gözlem dediğin aceleye gelmez; önce bakarsın, sonra not alırsın, sonra da kendi kendine gülümsersin.",
      "Dışarıda rüzgâr yön değiştiriyor olabilir, benim espri kalitemin yönü ise tamamen keyfime bağlı.",
      "Bu duraktaki izi tam kaydettim; hattın geri kalan beş meraklısı da başka noktalarda kendi hesabını tutuyor."
    ],
    trivia: [
      { q: "Ödemiş çevresinde volkanik zeminlerde tanımlanan endemik göbek otu türünün adı nedir?", a: "İzmir göbek otu (Umbilicus choripetalus)." },
      { q: "Adını doğrudan İzmir'den alan endemik soğanlı bitki türünün bilimsel adı nedir?", a: "Allium izmirense." },
      { q: "İzmir Körfezi vapur rotalarında rüzgâr ve akıntıyı okumak hangi fizik alanıyla ilgilidir?", a: "Akışkanlar mekaniği ve meteoroloji." },
      { q: "İzmir'e özgü olan ve sığ, tuzcul/kumlu kıyı alanlarında yetişen endemik sığırkuyruğu türünün adı nedir?", a: "İzmir sığırkuyruğu (Verbascum smyrnaeum)." },
      { q: "İzmir Körfezi'nin yaz öğleden sonraları serinlemesini sağlayan yerel deniz melteminin adı nedir?", a: "İmbat rüzgârı." },
      { q: "Çamaltı Tuzlası ve Gediz Deltası'nda suyun buharlaşmasıyla kristalleşen temel mineral nedir?", a: "Sodyum klorür (deniz tuzu)." },
      { q: "Yamanlar Dağı çevresindeki volkanik kayaçların temel jeolojik kökeni nedir?", a: "Neojen dönem volkanizması (andezit ve dasit kayaçlar)." },
      { q: "İzmir Kuş Cenneti'nde flamingoların pembe rengini almasını sağlayan besin zinciri unsuru nedir?", a: "Karotenoid zengini su kabukluları ve algler." },
      { q: "Balçova ve Seferihisar çevresindeki sıcak su kaynakları hangi yerbilim enerjisine örnektir?", a: "Jeotermal enerji." },
      { q: "Tramvay ve metro hatlarının kent içi karbon salımını düşürmesindeki temel fiziksel etken nedir?", a: "Yüksek yolcu kapasitesi ve elektrikli raylı çekiş verimliliği." }
    ],
    env: [
      { q: "ÇEVREYE BAK: Başını kaldır ve istasyondaki esintiyi hisset. Rüzgâr denizden mi tepelerden mi esiyor?", a: "İzmir'in imbat rüzgârı kent içi hava koridorlarını belirler." },
      { q: "ÇEVREYE BAK: Bulunduğun yerdeki yapay ışık ile gün ışığının nerede kesiştiğine dikkat et.", a: "Yeraltı ve açık hat geçişleri ışık algısını anında değiştirir." },
      { q: "ÇEVREYE BAK: Etrafındaki taş, metal ve cam yüzeylerin hangisi ortam ısısını daha soğuk tutuyor?", a: "Isı iletkenliği farklı malzemeler aynı durakta farklı his verir." },
      { q: "ÇEVREYE BAK: Peron veya durak çevresinde rüzgârla hareket eden en küçük nesneyi bul.", a: "Hava akımları gözle görünmese de nesneler üzerinden okunabilir." },
      { q: "ÇEVREYE BAK: Yakınındaki bir ağaç, saksı veya yeşil dokuya bak; yaprakları güneşe nasıl dönmüş?", a: "Bitkiler gün ışığı açısına göre yönelim (fototropizm) gösterir." },
      { q: "ÇEVREYE BAK: Tren veya tramvay yaklaşırken raylardan gelen titreşimi ayak tabanında hisset.", a: "Ses dalgaları katı raylarda havadakinden çok daha hızlı ilerler." },
      { q: "ÇEVREYE BAK: Gökyüzüne bakabildiğin açıdan bulutların hareket yönünü ve hızını gözlemle.", a: "Üst atmosfer rüzgârı yer seviyesindeki esintiden farklı yönde olabilir." },
      { q: "ÇEVREYE BAK: İstasyon tavanı veya gölgelik tasarımının hava sirkülasyonunu nasıl yönlendirdiğine bak.", a: "Açık açıklıklar sıcak havanın yükselip tahliye olmasını sağlar." },
      { q: "ÇEVREYE BAK: Çevrendeki su birikintisi, sulama izi veya nemli bir yüzeyde yansıma açısını incele.", a: "Işığın geliş ve yansıma açısı baktığın noktaya göre değişir." },
      { q: "ÇEVREYE BAK: Bugün üzerinde taşıdığın en doğal malzemeyi (pamuk, ahşap, taş, deri) fark et.", a: "Gündelik eşyalarımız doğadaki ham maddelerin izini taşır." }
    ],
    social: [
      { q: "ORTAK AN & İZ: Bu duraktaki rüzgârı veya esintiyi tek bir kelimeyle tarif etsen ne yazardın? Notunu Durak Defteri'ne bırak.", a: "Kısa bir hava/esinti notu, durağın o anki fiziksel hissini diğer yolcularla paylaşır." },
      { q: "ORTAK AN & İZ: Körfez'den gelen serinliği mi, yoksa durağın içindeki ışık-gölge değişimini mi daha çok fark ettin? Defter'e yaz.", a: "Kendi gözlemini Defter'e not düşerek bu istasyona bilimsel bir merak izi bırak." },
      { q: "ORTAK AN & İZ: Bugün bu hatta gördüğün en dikkat çekici doğa veya hava detayını Durak Defteri'ne kaydet.", a: "Saat ve durak bilgisiyle birlikte küçük bir saha notu oluşturur." },
      { q: "ORTAK AN & İZ: Bu duraktan dışarı çıktığında ilk hangi yöne doğru hava almayı seçerdin? İzlenimini Defter'e ekle.", a: "Hava akımı ve yön tercihi, günün rota notlarına renk katar." },
      { q: "ORTAK AN & İZ: İstasyon kalabalığının içinde sessizce yakaladığın o küçük detayı not al ve Defter'e bırak.", a: "Kısa bir cümle bile Durak Defteri'nde hatırlanacak bir kayıt olur." },
      { q: "ORTAK AN & İZ: Bugün bu durağın havası sana sakinlik mi verdi, hareket mi? Gözlemini Defter'e yaz.", a: "Defterdeki mod seçimiyle birlikte anlık ortam hissini tamamlar." },
      { q: "ORTAK AN & İZ: Raylardan geçen aracın titreşimi ve rüzgâr birleşince nasıl bir his bıraktı? Durak Defteri'ne not et.", a: "Duyusal saha notlarını Defter'de biriktirebilirsin." },
      { q: "ORTAK AN & İZ: Bu istasyonda günün şu saatine ait en doğru doğa/ortam gözlemin nedir? Defter'e kaydet.", a: "Saat etiketiyle kaydedilen not, durağın günlük nabzını tutar." },
      { q: "ORTAK AN & İZ: Yanındaki boş koltuk veya peron köşesi bugün nasıl bir sahne kuruyor? Notunu bırak.", a: "Kendi kelimelerinle kısa bir durak gözlemi ekleyebilirsin." },
      { q: "ORTAK AN & İZ: Bugün bu hatta bırakacağın tek bir doğa veya mekân notu ne olurdu? Durak Defteri'ne yaz.", a: "Durak Defteri'nden hemen kaydedip hattın akışına ekleyebilirsin." }
    ]
  },
  {
    category: "TARİH",
    name: "OSMAN",
    focus: "KATMAN & HAFIZA",
    img: "osman.png",
    silImg: "osman_siluet.png",
    color: "#EF4444",
    accent: "#FFE600",
    icon: "🏛️",
    voiceLines: [
      "Bugünün betonunun altında eski limanların, çarşıların ve yüzyıllık adımların ağır bir yankısı vardır.",
      "Zaman herkes için aynı hızda akar ama şehrin hafızası kendi hikâyesini hiç unutmaz.",
      "Bir taş basamağa dokunduğunda yalnızca bugünü değil, o taşı oraya koyan çağın ağırlığını da hissedersin.",
      "Kemeraltı'nın kıvrımlı yolları eski iç limanın kıyısını takip eder; geçmiş bazen tam ayaklarının altındadır.",
      "Bu hafıza katmanı tek başına anlatılmaz; beş farklı bakış daha bu yolculuğun başka duraklarında söz alıyor.",
      "Her şehir kendi efsanesini taşır; İzmir'inki denizle tepelerin arasındaki o kadim buluşmada saklıdır.",
      "Acele edenler yalnızca tabelaları görür, durup dinleyenler ise duvarların ne anlattığını duyar.",
      "Saat Kulesi'nin gölgesinden geçen her adım, bu liman kentinin bitmeyen defterine bir satır ekler.",
      "İnsan unutur, kalabalık dağılır ama eski bir güzergâhın ruhu yerini daima korur.",
      "Tarih perdesini araladın; diğer beş yol arkadaşım da şehrin başka yüzlerini kendi vakitlerinde anlatıyor."
    ],
    trivia: [
      { q: "Antik Smyrna'nın kalbinde yer alan ve Roma depremi sonrası yeniden inşa edilen kamusal alan neresidir?", a: "İzmir Agorası." },
      { q: "İzmir Agorası'nın 2020'de UNESCO Dünya Mirası Geçici Listesi'ne giren başlığı nedir?", a: "İzmir Tarihi Liman Kenti." },
      { q: "Konak Meydanı'nın simgesi olan İzmir Saat Kulesi hangi yıl inşa edilmiştir?", a: "1901 (II. Abdülhamid'in tahta çıkışının 25. yılı anısına)." },
      { q: "Antik Smyrna'nın ilk yerleşim katmanlarının bulunduğu Bayraklı'daki arkeolojik alanın adı nedir?", a: "Eski Smyrna (Tepekule Höyüğü)." },
      { q: "Kemeraltı Çarşısı'nın kıvrımlı ana caddesi olan Anafartalar Caddesi'nin bu şekli almasının tarihsel nedeni nedir?", a: "Zamanla dolan eski antik iç limanın kıyı çizgisini takip etmesi." },
      { q: "18. yüzyılda inşa edilen ve Kemeraltı'ndaki en görkemli Osmanlı ticaret yapılarından biri olan han hangisidir?", a: "Kızlarağası Hanı." },
      { q: "İzmir'in kurtuluş günü olarak her yıl kutlanan tarih hangisidir?", a: "9 Eylül 1922." },
      { q: "Basmane Garı'nın açıldığı 19. yüzyıl ortasında İzmir'i iç Batı Anadolu'ya bağlayan hat hangisiydi?", a: "İzmir - Kasaba (Turgutlu) Demiryolu." },
      { q: "Kemeraltı girişinde yer alan ve 16. yüzyıl sonuna tarihlenen ünlü cami hangisidir?", a: "Hisar Camii." },
      { q: "İzmir Arkeoloji ve Tarih Müzesi'nin en bilinen antik eserlerinden biri hangi döneme/kültüre aittir?", a: "Antik Smyrna ve Roma dönemi heykel ve kabartmaları." }
    ],
    env: [
      { q: "ÇEVREYE BAK: Bastığın zemine bak ve bu hattın yüzlerce yıl önce kervanların geçtiği bir ticaret yolu olduğunu hayal et.", a: "Her modern durak eski bir güzergâhın üzerindedir." },
      { q: "ÇEVREYE BAK: Çevrendeki yapılarda eski taş işçiliği ile modern cam/betonun yan yana geldiği bir nokta ara.", a: "İzmir mimarisi farklı yüzyılların yan yana durduğu bir kolajdır." },
      { q: "ÇEVREYE BAK: Bulunduğun durak veya semt adının kökenini düşün; eski bir meslek, yapı veya kişiden mi geliyor?", a: "Yer adları şehrin sözlü tarih arşividir." },
      { q: "ÇEVREYE BAK: Yakınındaki bir saat, tabela veya anıtsal detaya bak; zamanın bu meydanda nasıl aktığını hisset.", a: "Kamusal meydanlar ortak zaman hafızası yaratır." },
      { q: "ÇEVREYE BAK: Etrafındaki insanların buluşma biçimlerine bak; yüzyıllar önce de bu aksta insanlar birbirini bekliyordu.", a: "Buluşma noktaları yüzyıllar değişse de aynı kalır." },
      { q: "ÇEVREYE BAK: Çevrende kemer, sütun, ferforje balkon veya ahşap cumba izi taşıyan bir cephe fark et.", a: "Levanten ve Osmanlı mimari izleri ara sokaklarda yaşamaya devam eder." },
      { q: "ÇEVREYE BAK: Şu an taşıdığın bir anahtar, para veya kitap gibi nesnenin yüzyıl önceki halini zihninde canlandır.", a: "Gündelik nesnelerin evrimi toplumsal tarihi anlatır." },
      { q: "ÇEVREYE BAK: Yolun veya rayın doğrultusuna bak; kervanlar ve eski trenler de aynı doğal geçitleri kullanıyordu.", a: "Ulaşım hatları coğrafyanın sunduğu kadim koridorları izler." },
      { q: "ÇEVREYE BAK: Duraktaki bir panoda veya haritada eski liman hattının bugün nerede kaldığını tahmin et.", a: "Bugünkü Kemeraltı'nın büyük bölümü bir zamanlar denizdi." },
      { q: "ÇEVREYE BAK: Etrafındaki sesleri dinle ve bunların üzerine bir pazar yeri veya tren düdüğü yankısı ekle.", a: "İşitsel hafıza mekânı zaman içinde canlandırır." }
    ],
    social: [
      { q: "ORTAK AN & İZ: Bu durakta zamanın üst üste binen hangi katmanını hissettin? Hafıza notunu Durak Defteri'ne bırak.", a: "Kısa bir hafıza notu, günümüzün durağına geçmişin katmanını ekler." },
      { q: "ORTAK AN & İZ: Bugün bu noktadan geçen adımların ardında nasıl bir kent hikâyesi canlandı? Defter'e yaz.", a: "Kendi kelimelerinle bir satır yazıp hattın güncel defterine ekleyebilirsin." },
      { q: "ORTAK AN & İZ: Bu durağın adını duyunca akla ilk gelen eski bir İzmir sahnesini Durak Defteri'ne not et.", a: "Küçük bir tarihsel çağrışım, yolculuğa derinlik katar." },
      { q: "ORTAK AN & İZ: Bugün bu durakta zaman hızlı mı aktı, yoksa biraz durulmuş gibi mi geldi? Defter'e kaydet.", a: "Anlık zaman algısını not düşerek bu durağın izini bırak." },
      { q: "ORTAK AN & İZ: Eski bir liman veya çarşı hattının yakınındayken bugünkü görüntüde ne dikkat çekici? Defter'e yaz.", a: "Gözlemini kısa bir cümleyle Durak Defteri'ne ekleyebilirsin." },
      { q: "ORTAK AN & İZ: Bu durağa bırakacağın küçük tarih veya hafıza notu ne olurdu? Durak Defteri'ne bırak.", a: "Saat etiketiyle birlikte yolculuk arşivinde yerini alır." },
      { q: "ORTAK AN & İZ: Bugün bu hatta gördüğün en kalıcı kent ayrıntısını tek cümlede Durak Defteri'ne özetle.", a: "Defterdeki son izler arasında görünür olur." },
      { q: "ORTAK AN & İZ: Bu durakta bekleyenlerin arasında geçmişin hangi küçük yankısını sezdin? Not düş.", a: "Kısa bir notla ortak yolculuk defterine katkı sağlayabilirsin." },
      { q: "ORTAK AN & İZ: Bugün bu semte dair aklında kalan en net hatıra veya izlenimi Durak Defteri'ne yaz.", a: "Kolayca kaydedip günün akışına ekleyebilirsin." },
      { q: "ORTAK AN & İZ: Bu durağın bugünkü hâline bırakacağın tek satırlık zaman notunu Defter'e bırak.", a: "Şehrin güncel hafızasına senin imzanla eklenir." }
    ]
  },
  {
    category: "POP",
    name: "ZIPIR",
    focus: "RİTİM & ŞEHİR HAVASI",
    img: "zipir.png",
    silImg: "zipir_siluet.png",
    color: "#D946EF",
    accent: "#FFE600",
    icon: "⭐",
    voiceLines: [
      "Hop, geldik! Rayların temposu tuttu mu durakta bile sahne kurulur, kimse sıkılmasın!",
      "Bir elde çay, diğer elde ritim — şu vagonun enerjisini iki saniyede yukarı çekerim!",
      "Sessiz durmak bana göre değil; selam ver, göz kırp, devam et, hayat zaten hızlı akıyor!",
      "Gevrek çıtırtısı bile bu şehirde ayrı bir nakarat, duyamayana bir daha çalalım!",
      "Tek kişilik şov kesmez tabii; beş kafadarım daha farklı durak ve vagonlarda sahneyi kızıştırıyor!",
      "Kulaklıktan taşan baslarla tramvay rayları aynı anda vuruyorsa gün boşa gitmemiş demektir!",
      "Şehrin en parlayan anı tam şu an, gözünü kırparsan kaçırırsın, benden söylemesi!",
      "Modun düşükse dert etme, iki durak sonra ritmi buluruz — ben hep buradayım!",
      "Her köşede ayrı bir hikâye dönüyor, ben de tam ortasında el sallıyorum!",
      "Beni yakaladın ama arka tarafta beş renkli karakter daha var, gözün açık olsun!"
    ],
    trivia: [
      { q: "Zeki Müren'in İzmir Fuarı sahne enerjisi bugün bu metro durağına inse ilk ne derdi?", a: "'Bu tünelde spot ışığı yok ama kalpler parlıyor!'" },
      { q: "İzmir'de vapurda gevrek ve çay eşliğinde yapılan molanın en ikonik anı hangisidir?", a: "Körfez rüzgârına karşı ilk yudum anı!" },
      { q: "İzmir Enternasyonal Fuarı'nın geleneksel olarak ev sahipliği yaptığı ikonik park hangisidir?", a: "Kültürpark." },
      { q: "İzmir mutfağında 'kumru' sandviçinin geleneksel ekmeğine rengini ve dokusunu veren malzeme nedir?", a: "Nohut mayası ve bol susam." },
      { q: "İzmir'de simide 'gevrek', çekirdeğe 'çiğdem' denmesi şehrin hangi kültürel özelliğini yansıtır?", a: "Kendine özgü yerel kent ağzı ve gündelik yaşam kültürünü." },
      { q: "Sezen Aksu'nun büyüdüğü ve şarkılarına ilham veren İzmir semti hangisidir?", a: "Üçkuyular / Göztepe çevresi." },
      { q: "İzmir'in sevilen rock gruplarından Vega ve Model gibi isimlerin beslendiği sahne kültürü hangi semtte yoğunlaşmıştır?", a: "Alsancak ve Bornova canlı müzik sahneleri." },
      { q: "Sabahın erken saatlerinde fırından çıkan boyozun yanında İzmir'de en klasik eşlikçi nedir?", a: "Fırınlanmış yumurta ve demli çay." },
      { q: "İzmir Körfezi'nde nostaljik gezi turları da yapan emektar vapurlardan birinin adı nedir?", a: "Bergama Vapuru." },
      { q: "Kordon'da gün batımında çimleri doldurma/oturma ritüelinin en vazgeçilmez iki eşlikçisi nedir?", a: "Çiğdem ve sohbet." }
    ],
    env: [
      { q: "ÇEVREYE BAK: Kulaklığını 10 saniyeliğine çıkar ve istasyonun ayak sesi, anons ve ray ritmini dinle.", a: "Her istasyonun kendine özgü bir şehir ritmi vardır." },
      { q: "ÇEVREYE BAK: Çevrendeki en enerjik yürüyen veya gülümseyen yolcuyu fark et ve modunu yükselt.", a: "Pozitif beden dili kalabalıkta bile hızla yayılır." },
      { q: "ÇEVREYE BAK: Kapı açılma-kapanma uyarısı ile adım sesleri arasında kendine gizli bir müzik ritmi kur.", a: "Gündelik şehir sesleri doğal bir perküsyon oluşturur." },
      { q: "ÇEVREYE BAK: Etrafındaki vitrin, afiş veya ekranlarda gözüne çarpan en iddialı kelimeyi seç.", a: "Şehir afişleri anlık ruh halini yakalayan sloganlarla doludur." },
      { q: "ÇEVREYE BAK: Vagonda veya durakta insanların en çok hangi yöne baktığını gözlemle.", a: "Ortak odak noktası mekânın enerjisini belirler." },
      { q: "ÇEVREYE BAK: Çevrendeki bir ayakkabı, çanta veya aksesuar detayından 80'ler/90'lar havası yakala.", a: "Retro detaylar sokak modasında her zaman geri döner." },
      { q: "ÇEVREYE BAK: Camdan dışarı akıp giden şehir ışıklarını bir klip sahnesi gibi izle.", a: "Hareket halindeki şehir görüntüsü anlık sinematik etki yaratır." },
      { q: "ÇEVREYE BAK: Durakta bekleyenlerin bekleme stillerine bak; kim sabırsız, kim tamamen keyfinde?", a: "Bekleme biçimleri şehrin temposunu ele verir." },
      { q: "ÇEVREYE BAK: Çevrende sıcak bir içecek ya da gevrek paketi taşıyan birini görürsen günün saatini tahmin et.", a: "Sokak lezzetleri İzmir'in biyolojik saatidir." },
      { q: "ÇEVREYE BAK: Bugün kendi kıyafetindeki veya eşyandaki en 'sahne ışığı' detayı bul.", a: "Küçük bir detay bile günlük enerjiyi değiştirir." }
    ],
    social: [
      { q: "ORTAK AN & İZ: Bu durağın şu anki temposunu tek bir satırla yakalasan ne yazardın? Durak Defteri'ne bırak.", a: "Defter'de hem ritim modunu işaretleyip hem kısa notunu bırakabilirsin." },
      { q: "ORTAK AN & İZ: Şu an kulağında çalan veya kafanda dönen şarkıyla bu durağın havası uyuştu mu? Defter'e yaz.", a: "Günün ritim izini kısa bir notla Durak Defteri'ne ekle." },
      { q: "ORTAK AN & İZ: Peron kalabalığı içinde en dikkat çekici enerji kıvılcımı nereden geliyor? Notunu bırak.", a: "Kendi gözlemini Defter'e yazarak bu ana bir iz bırak." },
      { q: "ORTAK AN & İZ: Bugün bu hatta yakaladığın en neşeli veya canlı anı Durak Defteri'ne kaydet.", a: "Defter'i açıp kısa bir yolculuk notu bırakabilirsin." },
      { q: "ORTAK AN & İZ: Vagon kapısı açıldığında içeri giren ilk rüzgâr ve ses nasıl bir tempo verdi? Defter'e yaz.", a: "Anlık şehir havasını kelimelere döküp Defter'e ekle." },
      { q: "ORTAK AN & İZ: Bu durakta günün hangi enerjisi baskın: acele mi, keyif mi, merak mı? Notunu bırak.", a: "Notunu bırakarak bu durağın o anki ruhunu kaydet." },
      { q: "ORTAK AN & İZ: Bugün bu hatta kendi modunu iki kelimede özetlesen ne olurdu? Durak Defteri'ne ekle.", a: "Kısa notun Durak Defteri'nde son izler arasında yer alır." },
      { q: "ORTAK AN & İZ: Duraktaki hareketliliğe bakınca aklına gelen ilk şehir sahnesini Defter'e yaz.", a: "Kendi kelimelerinle bir durak izi bırak." },
      { q: "ORTAK AN & İZ: Bugün yolculuğunun en parlayan anını tek cümlede topla ve Durak Defteri'ne bırak.", a: "Defter'den hemen kaydedip hattın akışına katabilirsin." },
      { q: "ORTAK AN & İZ: Bu duraktan geçerken geride bırakmak istediğin kısa bir selam notunu Defter'e yaz.", a: "Defter'e bırakacağın not diğer yolculara gülümseme bırakır." }
    ]
  },
  {
    category: "TEMPO",
    name: "CANBERK",
    focus: "ADIM & HAREKET",
    img: "canberk.png",
    silImg: "canberk_siluet.png",
    color: "#EAB308",
    accent: "#FF2A55",
    icon: "⚡",
    voiceLines: [
      "Harika gidiyorsun! Omuzları biraz geride tut, nefesini aç; tempoyu yakaladık mı kimse tutamaz!",
      "Sahil boyunca bir durak erken inmek gözünü korkutmasın, ben buradan seninle birlikte yürüyorum!",
      "Kendinle tatlı bir yarışa ne dersin? Bugünkü ilk adımı attın, devamı çok daha keyifli gelecek!",
      "Tempo dediğin illa koşmak değil dostum; doğru ritmi bulduğun an günün kontrolü sende demektir.",
      "İlk tempoyu birlikte yakaladık; diğer beş yol arkadaşım da hattın farklı noktalarında sana destek veriyor!",
      "Biraz yorulduysan hiç mesele değil, derin bir nefes al ve kaldığın yerden sağlam devam et!",
      "Kordon rüzgârı arkandan eserken adım sayacı da yüzünü güldürür — hadi, bozma şu ivmeyi!",
      "Yanında kim varsa ona da moral ver; iyi enerji bulaşıcıdır, özellikle bu hatta!",
      "Her küçük hareket günün ağırlığını hafifletir; şu an yaptığın en iyi şey devam etmek.",
      "Benim ritmim hazır, senin de enerjin tamamsa diğer beş izi toplamak çocuk oyuncağı!"
    ],
    trivia: [
      { q: "Kordon boyunca sabah koşusu ve bisiklet sürüşünü eşsiz kılan doğal avantaj nedir?", a: "Kesintisiz düz kıyı hattı ve deniz esintisi." },
      { q: "Vapur-tramvay aktarmasında günde ortalama 10 dakika yürümek haftada kaç dakikalık aktif hareket sağlar?", a: "Haftada 70 dakikalık ekstra şehir içi kardiyo!" },
      { q: "İzmir'de sahil hattı boyunca yaygın olarak kullanılan akıllı bisiklet paylaşım sisteminin adı nedir?", a: "BİSİM." },
      { q: "İzmir Körfezi kıyısında kesintisiz uzanan bisiklet yolu projesi hangi Avrupa bisiklet ağıyla bağlantılıdır?", a: "EuroVelo 8 (Akdeniz Rotası)." },
      { q: "İzmir'in iki köklü spor kulübü olan Karşıyaka ve Göztepe'nin rekabeti Türk spor tarihinde ne olarak anılır?", a: "İzmir Derbisi." },
      { q: "Alsancak'ta yenilenerek modern bir stadyuma dönüştürülen tarihi futbol mabedinin adı nedir?", a: "Alsancak Mustafa Denizli Stadyumu." },
      { q: "İzmir'de her yıl düzenlenen ve binlerce koşucuyu sahil hattında buluşturan uluslararası koşu etkinliği hangisidir?", a: "Maratonİzmir." },
      { q: "İnciraltı Kent Ormanı'nın şehir içi spor yapanlar için en büyük avantajı nedir?", a: "Trafikten arındırılmış toprak/gölgeli parkurlar ve deniz havası." },
      { q: "1971 yılında İzmir'de düzenlenen büyük uluslararası çok branşlı spor organizasyonu hangisidir?", a: "Akdeniz Oyunları (Halkapınar Spor Salonu ve Atatürk Stadyumu)." },
      { q: "Tempolu yürüyüşte omuzları geride tutmak ve derin diyafram nefesi almak neyi doğrudan iyileştirir?", a: "Oksijen alımını ve omurga duruşunu." }
    ],
    env: [
      { q: "ÇEVREYE BAK: Peronda beklerken omuzlarını geriye al, derin nefes çek ve duruşunu düzelt!", a: "Kısa durak esnemesi yolculuk yorgunluğunu alır." },
      { q: "ÇEVREYE BAK: Ayak tabanlarının yere nasıl bastığını fark et; ağırlığını iki ayağına eşit dağıt.", a: "Dengeli duruş uzun bekleyişlerde bel yükünü azaltır." },
      { q: "ÇEVREYE BAK: Çevrendeki bisiklet yolunu, yaya geçidini ve açık yürüyüş koridorunu gözünle takip et.", a: "Aktif ulaşım hatlarını fark etmek şehri daha yürünebilir kılar." },
      { q: "ÇEVREYE BAK: Gözlerini ekrandan 10 saniye uzaklaştırıp en uzaktaki sabit bir noktaya odakla.", a: "Uzaga odaklanmak göz kaslarını dinlendirir." },
      { q: "ÇEVREYE BAK: Çantanı tek omuzda taşıyorsan diğer omzuna al ve boynunu yavaşça iki yana esnet.", a: "Küçük denge değişiklikleri günlük kas gerginliğini önler." },
      { q: "ÇEVREYE BAK: İstasyon merdivenleri ile yürüyen merdiven arasındaki mesafeye bak; hangisi şu an daha akıcı?", a: "Hareketli seçenekler hem zaman hem enerji kazandırır." },
      { q: "ÇEVREYE BAK: 4 saniye burundan nefes al, 4 saniye tut, 4 saniyede ver; kalp ritmini sakinleştir.", a: "Kutu nefesi kalabalık ulaşım stresini hızla düşürür." },
      { q: "ÇEVREYE BAK: Çevrendeki en hızlı hareket eden nesneyi (tramvay, bisiklet, martı) gözünle takip et.", a: "Dinamik takip görsel refleksi canlı tutar." },
      { q: "ÇEVREYE BAK: İneceğin duraktan bir durak önce inip yürümeye uygun güvenli kaldırım hattını kontrol et.", a: "Kısa yürüyüş molaları gün içi adım hedefini kolaylaştırır." },
      { q: "ÇEVREYE BAK: Parmak uçlarında hafifçe yükselip inerek baldır kaslarını 5 saniye çalıştır.", a: "Ayakta beklerken yapılan mini hareket kan dolaşımını hızlandırır." }
    ],
    social: [
      { q: "ORTAK AN & İZ: Bugünkü hareket veya yürüyüş tempone göre kısa bir günlük not bırak ve Defter'e yaz.", a: "Durak Defteri'nde kendi adım ve tempo notunu kaydedebilirsin." },
      { q: "ORTAK AN & İZ: Bu durağa gelene kadar günün temposu seni nasıl etkiledi? Kısa bir iz bırak.", a: "Kısa bir notla bu anın izini Defter'e ekleyebilirsin." },
      { q: "ORTAK AN & İZ: Bugün bir durak erken inmek veya biraz yürümek için nasıl bir enerji var? Defter'e not düş.", a: "Kendi rota/tempo kararını Durak Defteri'ne yaz." },
      { q: "ORTAK AN & İZ: Derin bir nefes aldıktan sonra bu durakta hissettiğin ilk şeyi Durak Defteri'ne kaydet.", a: "Sade ve net bir not bırakmak için Defter'i aç." },
      { q: "ORTAK AN & İZ: Bugünkü hareket ritmini tek bir ifadeyle anlatsan ne derdin? Defter'e yaz.", a: "Durak Defteri'ne bırakacağın kısa not günün kaydı olur." },
      { q: "ORTAK AN & İZ: Durakta beklerken yakaladığın o küçük hareket veya denge anını Durak Defteri'ne bırak.", a: "Kendi kelimelerinle bir durak izi oluştur." },
      { q: "ORTAK AN & İZ: Bugün enerjini en çok tazeleyen anı tek cümleyle Defter'e sabitle.", a: "Gün içinde yakaladığın küçük enerji artışlarını not edebilirsin." },
      { q: "ORTAK AN & İZ: Bu duraktan sonra yola devam ederken kendine bırakacağın kısa motivasyon notunu yaz.", a: "Durak Defteri'nden hemen kaydedebilirsin." },
      { q: "ORTAK AN & İZ: Bugün adımlarınla birlikte aklının da açıldığı o kısa anı Durak Defteri'ne ekle.", a: "Kısa bir cümleyle yolculuk defterine kat." },
      { q: "ORTAK AN & İZ: Bu durakta bırakacağın tek satırlık hareket/enerji notunu Durak Defteri'ne yaz.", a: "Defter'deki son izler arasında görünür olur." }
    ]
  }
];

function updateViewportMetrics() {
  uiScale = min(width / BASE_W, height / BASE_H);
  offsetX = (width - BASE_W * uiScale) * 0.5;
  offsetY = (height - BASE_H * uiScale) * 0.5;
}

function getVirtualMouse() {
  return {
    x: (mouseX - offsetX) / uiScale,
    y: (mouseY - offsetY) / uiScale
  };
}

function initCloudNotes() {
  if (!FIREBASE_CONFIG.databaseURL || typeof firebase === "undefined") {
    return;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    const db = firebase.database();
    dbRef = db.ref("magicCarpetRide/izmir/notes");
    cloudSyncEnabled = true;

    dbRef.orderByKey().limitToLast(50).on("value", (snapshot) => {
      const val = snapshot.val();
      if (!val) return;
      const list = Object.values(val).filter((item) => item && item.text);
      if (list.length > 0) {
        notes = list.reverse();
        saveProgressToStorage();
      }
    });
  } catch (e) {
    cloudSyncEnabled = false;
  }
}

function loadAssetWithFallback(primaryPath, fallbackPath, onSuccess, onFail) {
  return loadImage(
    primaryPath,
    (img) => {
      if (onSuccess) onSuccess(img);
    },
    () => {
      loadImage(
        fallbackPath,
        (img) => {
          if (onSuccess) onSuccess(img);
        },
        () => {
          if (onFail) onFail();
        }
      );
    }
  );
}

function preload() {
  for (let i = 0; i < CHARS.length; i++) {
    charImageLoaded[i] = false;
    charSilhouetteLoaded[i] = false;

    if (CHARS[i].img) {
      charImages[i] = loadAssetWithFallback(
        "./" + CHARS[i].img,
        CHARS[i].img,
        () => {
          charImageLoaded[i] = true;
        },
        () => {
          charImageLoaded[i] = false;
        }
      );
    }

    if (CHARS[i].silImg) {
      charSilhouetteImages[i] = loadAssetWithFallback(
        "./" + CHARS[i].silImg,
        CHARS[i].silImg,
        () => {
          charSilhouetteLoaded[i] = true;
        },
        () => {
          charSilhouetteLoaded[i] = false;
        }
      );
    }
  }
}

function getActiveCharColor(fallbackCol) {
  if (activeChar !== null && CHARS[activeChar] && CHARS[activeChar].color) {
    return CHARS[activeChar].color;
  }
  return fallbackCol;
}

function getContrastingTextColor(hexCol) {
  if (!hexCol || typeof hexCol !== "string") return THEME.paper;
  let clean = hexCol.replace("#", "");
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  let r = parseInt(clean.slice(0, 2), 16) / 255;
  let g = parseInt(clean.slice(2, 4), 16) / 255;
  let b = parseInt(clean.slice(4, 6), 16) / 255;
  let luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.62 ? THEME.ink : THEME.paper;
}

function saveProgressToStorage() {
  try {
    const payload = {
      discovered,
      notes,
      modCounts: MOD_OPTIONS.map((m) => ({ key: m.key, count: m.count })),
      voiceCursor
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {}
}

function loadProgressFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);

    if (Array.isArray(saved.discovered) && saved.discovered.length === 6) {
      discovered = saved.discovered.map(Boolean);
    }
    if (Array.isArray(saved.notes) && saved.notes.length > 0) {
      notes = saved.notes;
    }
    if (Array.isArray(saved.modCounts)) {
      for (let item of saved.modCounts) {
        const target = MOD_OPTIONS.find((m) => m.key === item.key);
        if (target && typeof item.count === "number") {
          target.count = item.count;
        }
      }
    }
    if (Array.isArray(saved.voiceCursor) && saved.voiceCursor.length === 6) {
      voiceCursor = saved.voiceCursor.map((n) => Number(n) || 0);
    }
  } catch (e) {}
}

function drawPosterBox(x, y, w, h, fillCol, r = 12, shadow = THEME.shadowOffset) {
  noStroke();
  fill(THEME.ink);
  rect(x + shadow, y + shadow, w, h, r);

  fill(fillCol);
  stroke(THEME.ink);
  strokeWeight(THEME.stroke);
  rect(x, y, w, h, r);
}

function drawCenteredText(str, x, y, w, h, fontName, size, styleMode, col) {
  noStroke();
  fill(col);
  textFont(fontName);
  textStyle(styleMode);
  textSize(size);
  drawingContext.font = `${styleMode === BOLD ? "700" : "400"} ${size}px "${fontName}", sans-serif`;
  textAlign(CENTER, CENTER);
  text(str, x, y, w, h);
}

function drawLeftText(str, x, y, w, h, fontName, size, styleMode, col, leadingVal = null) {
  noStroke();
  fill(col);
  textFont(fontName);
  textStyle(styleMode);
  textSize(size);
  drawingContext.font = `${styleMode === BOLD ? "700" : "400"} ${size}px "${fontName}", sans-serif`;
  if (leadingVal !== null) textLeading(leadingVal);
  textAlign(LEFT, TOP);
  text(str, x, y, w, h);
}

function drawProportionalImage(img, cx, cy, maxW, maxH) {
  if (!img || !img.width || !img.height) return;
  let ratio = img.width / img.height;
  let drawW = maxW;
  let drawH = drawW / ratio;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * ratio;
  }
  push();
  imageMode(CENTER);
  image(img, cx, cy, drawW, drawH);
  pop();
}

function showToast(msg) {
  statusToast = msg;
  statusToastTimer = 150;
}

function nextCharacterVoiceLine(index) {
  let lines = CHARS[index].voiceLines;
  let pos = voiceCursor[index] % lines.length;
  activeVoiceLine = lines[pos];
  voiceCursor[index] = (pos + 1) % lines.length;
  saveProgressToStorage();
}

function padTwo(num) {
  return num < 10 ? "0" + num : String(num);
}

function formatCurrentClock() {
  return padTwo(hour()) + ":" + padTwo(minute());
}

function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.pow(Math.sin(dLat / 2), 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.pow(Math.sin(dLon / 2), 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function detectNearestPlace() {
  if (!navigator.geolocation) {
    locationPermissionDenied = true;
    locationStatus = "KONUMA ERİŞİLEMEDİ";
    return;
  }

  locationStatus = "KONUM ARANIYOR...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locationPermissionDenied = false;
      const { latitude, longitude } = pos.coords;
      let nearest = IZMIR_STATIONS[0];
      let minDist = getDistanceMeters(latitude, longitude, nearest.lat, nearest.lon);

      for (let i = 1; i < IZMIR_STATIONS.length; i++) {
        const st = IZMIR_STATIONS[i];
        const d = getDistanceMeters(latitude, longitude, st.lat, st.lon);
        if (d < minDist) {
          minDist = d;
          nearest = st;
        }
      }

      locationStatus = nearest.name;
    },
    () => {
      locationPermissionDenied = true;
      locationStatus = "KONUMA ERİŞİLEMEDİ";
    },
    { enableHighAccuracy: true, timeout: 7000, maximumAge: 0 }
  );
}

function parseCharacterFromQrText(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  const trimmed = rawText.trim().toLowerCase();

  if (Object.prototype.hasOwnProperty.call(CHAR_SLUG_MAP, trimmed)) {
    return CHAR_SLUG_MAP[trimmed];
  }

  try {
    const url = new URL(trimmed);
    const paramChar = url.searchParams.get("char");
    if (paramChar && Object.prototype.hasOwnProperty.call(CHAR_SLUG_MAP, paramChar.trim().toLowerCase())) {
      return CHAR_SLUG_MAP[paramChar.trim().toLowerCase()];
    }
  } catch (e) {}

  for (const slug of Object.keys(CHAR_SLUG_MAP)) {
    if (trimmed.includes("char=" + slug) || trimmed.includes("/" + slug) || trimmed.endsWith(slug)) {
      return CHAR_SLUG_MAP[slug];
    }
  }

  return null;
}

function getActiveVideoElement() {
  if (scannerVideo) return scannerVideo;
  if (capture && capture.elt) return capture.elt;
  return null;
}

function stopCameraStream() {
  try {
    const vid = getActiveVideoElement();
    if (vid && vid.srcObject) {
      const tracks = vid.srcObject.getTracks();
      tracks.forEach((t) => t.stop());
      vid.srcObject = null;
    }
  } catch (e) {}
  camReady = false;
  camStarting = false;
}

function ensureScannerVideoElement() {
  if (!scannerVideo) {
    scannerVideo = document.createElement("video");
    scannerVideo.setAttribute("playsinline", "");
    scannerVideo.setAttribute("webkit-playsinline", "");
    scannerVideo.playsInline = true;
    scannerVideo.muted = true;
    scannerVideo.autoplay = true;
    scannerVideo.style.position = "fixed";
    scannerVideo.style.top = "-9999px";
    scannerVideo.style.left = "-9999px";
    scannerVideo.style.width = "1px";
    scannerVideo.style.height = "1px";
    scannerVideo.style.opacity = "0";
    scannerVideo.style.pointerEvents = "none";
    document.body.appendChild(scannerVideo);
  }
  return scannerVideo;
}

function attachStreamToVideo(vid, stream) {
  return new Promise((resolve) => {
    vid.srcObject = stream;
    vid.playsInline = true;
    vid.muted = true;

    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      camReady = ok;
      resolve(ok);
    };

    const startPlayback = () => {
      if (vid.videoWidth > 0 && vid.videoHeight > 0) {
        vid
          .play()
          .then(() => finish(true))
          .catch(() => finish(vid.videoWidth > 0));
      }
    };

    vid.onloadedmetadata = startPlayback;
    vid.oncanplay = startPlayback;
    vid.onplaying = () => finish(true);

    setTimeout(() => {
      if (!settled) {
        if (vid.videoWidth > 0 && vid.videoHeight > 0) {
          vid.play().catch(() => {});
          finish(true);
        } else {
          finish(false);
        }
      }
    }, 2500);
  });
}

function processQrFrameFromCamera() {
  if (!isScanningMode || qrScanCooldown > 0) {
    if (qrScanCooldown > 0) qrScanCooldown--;
    return;
  }
  const vid = getActiveVideoElement();
  if (!camReady || !vid || vid.readyState < 2) return;
  if (typeof jsQR !== "function") return;

  try {
    const vw = vid.videoWidth || 640;
    const vh = vid.videoHeight || 480;
    if (!vw || !vh) return;

    if (!qrCanvas) {
      qrCanvas = document.createElement("canvas");
      qrCtx = qrCanvas.getContext("2d", { willReadFrequently: true });
    }

    const scale = min(1, 720 / max(vw, vh));
    const sw = max(1, Math.floor(vw * scale));
    const sh = max(1, Math.floor(vh * scale));
    qrCanvas.width = sw;
    qrCanvas.height = sh;

    qrCtx.drawImage(vid, 0, 0, sw, sh);
    const imgData = qrCtx.getImageData(0, 0, sw, sh);
    const code = jsQR(imgData.data, imgData.width, imgData.height, {
      inversionAttempts: "both"
    });

    if (code && code.data) {
      const charIdx = parseCharacterFromQrText(code.data);
      if (typeof charIdx === "number") {
        lastQrRaw = code.data;
        qrScanCooldown = 45;
        stopCameraStream();
        scanCharacter(charIdx);
        showToast(CHARS[charIdx].name + " QR kodu okundu ve keşfedildi!");
      } else if (code.data !== lastQrRaw) {
        lastQrRaw = code.data;
        qrScanCooldown = 30;
        showToast("Karakter QR kodu algılanamadı");
      }
    }
  } catch (e) {}
}

async function initBackCameraForQr() {
  if (camStarting) return;
  camStarting = true;
  camReady = false;

  try {
    const existingVid = getActiveVideoElement();
    if (existingVid && existingVid.srcObject) {
      existingVid.srcObject.getTracks().forEach((t) => t.stop());
    }
  } catch (e) {}

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    camStarting = false;
    camReady = false;
    showToast("Tarayıcı kamera desteklemiyor — TEST OKUT'u kullanabilirsin");
    return;
  }

  const vid = ensureScannerVideoElement();
  const constraintCandidates = [
    {
      audio: false,
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    },
    {
      audio: false,
      video: {
        facingMode: "environment"
      }
    },
    {
      audio: false,
      video: true
    }
  ];

  let opened = false;
  let lastErrorName = "";

  for (const constraints of constraintCandidates) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      const ok = await attachStreamToVideo(vid, stream);
      if (ok || (vid.srcObject && vid.srcObject.active)) {
        camReady = true;
        opened = true;
        break;
      } else {
        stream.getTracks().forEach((t) => t.stop());
      }
    } catch (err) {
      lastErrorName = (err && err.name) || "";
      if (lastErrorName === "NotAllowedError" || lastErrorName === "PermissionDeniedError") {
        break;
      }
    }
  }

  camStarting = false;

  if (!opened) {
    camReady = false;
    if (lastErrorName === "NotAllowedError" || lastErrorName === "PermissionDeniedError") {
      showToast("Kamera izni verilmedi — TEST OKUT ile devam edebilirsin");
    } else {
      showToast("Kamera açılamadı — TEST OKUT ile sıradaki karaktere geç");
    }
  }
}

function openCameraScanner() {
  isScanningMode = true;
  lastQrRaw = "";
  qrScanCooldown = 0;
  detectNearestPlace();

  const vid = getActiveVideoElement();
  if (vid && vid.srcObject && vid.srcObject.active) {
    vid
      .play()
      .then(() => {
        camReady = vid.videoWidth > 0;
      })
      .catch(() => {
        initBackCameraForQr();
      });
  } else {
    initBackCameraForQr();
  }
}

function closeCameraScanner() {
  isScanningMode = false;
  stopCameraStream();
}

function scanCharacter(index) {
  if (index < 0 || index >= CHARS.length) return;
  let wasAlreadyFound = discovered[index];
  activeChar = index;
  isScanningMode = false;
  stopCameraStream();
  discovered[index] = true;
  currentCardIndex = 0;
  showAnswer = false;
  scanFlash = 150;

  sessionModVoted = false;
  votedModKey = null;

  nextCharacterVoiceLine(index);
  saveProgressToStorage();
  detectNearestPlace();

  if (!firstScanHintShown && !wasAlreadyFound) {
    firstScanHintShown = true;
    showToast("İzmir hattında 6 yolcu izi var: 1'ini buldun, 5'i gizli!");
  }
}

function applyCharFromUrlQuery() {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawChar = params.get("char");
    if (!rawChar) return false;
    const idx = parseCharacterFromQrText(rawChar);
    if (typeof idx === "number") {
      scanCharacter(idx);
      return true;
    }
  } catch (e) {}
  return false;
}

window.onCharacterScanned = scanCharacter;

function openNoteComposer() {
  isWritingNote = true;
  activeInputField = "note";
  noteBodyInput = "";
  if (hiddenDomInput) {
    hiddenDomInput.value("");
    hiddenDomInput.elt.focus();
  }
}

function closeNoteComposer() {
  isWritingNote = false;
  if (hiddenDomInput) {
    hiddenDomInput.elt.blur();
  }
}

function savePassengerNote() {
  let cleanAuthor = noteAuthorInput.trim() || "Yolcu";
  let cleanBody = noteBodyInput.trim();
  if (!cleanBody) {
    showToast("Lütfen önce bir not yaz!");
    return;
  }

  const newNote = {
    place: locationStatus,
    time: formatCurrentClock(),
    text: cleanBody + " - " + cleanAuthor,
    createdAt: Date.now()
  };

  notes.unshift(newNote);
  saveProgressToStorage();

  if (cloudSyncEnabled && dbRef) {
    dbRef.push(newNote).catch(() => {});
  }

  noteBodyInput = "";
  closeNoteComposer();
  showToast(cloudSyncEnabled ? "Notun canlı deftere kaydedildi!" : "Notun Durak Defteri'ne eklendi!");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  updateViewportMetrics();
  textFont(THEME.bodyFont);
  window.onCharacterScanned = scanCharacter;
  loadProgressFromStorage();
  initCloudNotes();
  detectNearestPlace();
  applyCharFromUrlQuery();

  hiddenDomInput = createInput("");
  hiddenDomInput.position(-200, -200);
  hiddenDomInput.input(() => {
    if (!isWritingNote) return;
    if (activeInputField === "name") {
      noteAuthorInput = hiddenDomInput.value().slice(0, 22);
    } else {
      noteBodyInput = hiddenDomInput.value().slice(0, 80);
    }
  });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateViewportMetrics();
}

function keyPressed() {
  if (!showDrawer || !isWritingNote) return;

  if (keyCode === ENTER || keyCode === RETURN) {
    savePassengerNote();
    return false;
  }

  if (keyCode === ESCAPE) {
    closeNoteComposer();
    return false;
  }

  if (keyCode === BACKSPACE) {
    if (activeInputField === "name") {
      noteAuthorInput = noteAuthorInput.slice(0, -1);
    } else {
      noteBodyInput = noteBodyInput.slice(0, -1);
    }
    return false;
  }
}

function keyTyped() {
  if (!showDrawer || !isWritingNote) return;
  if (key && key.length === 1 && keyCode !== ENTER && keyCode !== RETURN && keyCode !== BACKSPACE) {
    if (activeInputField === "name") {
      if (noteAuthorInput.length < 22) noteAuthorInput += key;
    } else {
      if (noteBodyInput.length < 80) noteBodyInput += key;
    }
    return false;
  }
}

function draw() {
  processQrFrameFromCamera();

  const vid = getActiveVideoElement();
  if (isScanningMode && camReady && vid && vid.readyState >= 2 && vid.videoWidth > 0) {
    background(THEME.ink);
    let vidW = vid.videoWidth;
    let vidH = vid.videoHeight;
    let vidRatio = vidW / (vidH || 1);
    let scrRatio = width / (height || 1);
    let drawW = width;
    let drawH = height;
    let drawX = 0;
    let drawY = 0;
    if (scrRatio > vidRatio) {
      drawH = width / vidRatio;
      drawY = (height - drawH) * 0.5;
    } else {
      drawW = height * vidRatio;
      drawX = (width - drawW) * 0.5;
    }
    drawingContext.drawImage(vid, drawX, drawY, drawW, drawH);
  } else {
    noStroke();
    fill(isScanningMode ? THEME.ink : THEME.stationBg);
    rect(0, 0, width, height);
  }

  push();
  translate(offsetX, offsetY);
  scale(uiScale);

  // Izgaralı zemin karakter ekranında ve giriş ekranında arka planda yer alır
  if (!isScanningMode) {
    drawMetroBackdrop();
  }

  drawTopBar();
  drawScanStatusBar();

  if (isScanningMode) {
    drawCameraScannerOverlay();
  } else if (activeChar !== null) {
    drawARScene();
    drawSpeechCard();
  } else {
    drawScanPromptCard();
  }

  drawBottomNav();

  if (showDrawer) {
    drawStationDrawer();
  }

  if (statusToastTimer > 0 && statusToast) {
    drawPosterBox(28, 100, 334, 30, THEME.ink, 8, 2);
    drawCenteredText(statusToast, 28, 100, 334, 30, THEME.bodyFont, 10, BOLD, THEME.yellow);
    statusToastTimer--;
  }

  if (scanFlash > 0) {
    noFill();
    stroke(getActiveCharColor(THEME.metroBlue));
    strokeWeight(5);
    rect(5, 5, BASE_W - 10, BASE_H - 10, 14);
    scanFlash -= 8;
  }

  pop();
}

function drawMetroBackdrop() {
  noStroke();
  fill(THEME.stationBg);
  rect(0, 0, BASE_W, BASE_H);

  stroke(THEME.stationGrid);
  strokeWeight(1.2);
  for (let x = 0; x <= BASE_W; x += 39) line(x, 0, x, BASE_H);
  for (let y = 0; y <= BASE_H; y += 39) line(0, y, BASE_W, y);

  // Üstteki koyu gri-kırmızı şerit yalnızca giriş ekranında görünür
  if (activeChar === null) {
    noStroke();
    fill(THEME.metroBlue);
    rect(0, 100, BASE_W, 7);
    fill(THEME.metroRed);
    rect(0, 107, BASE_W, 4);
  }
}

function drawTopBar() {
  drawPosterBox(14, 14, 362, 36, THEME.metroSilver, 10, 3);

  noStroke();
  fill(
    locationPermissionDenied
      ? THEME.red
      : activeChar !== null
      ? CHARS[activeChar].color
      : THEME.metroBlue
  );
  circle(30, 32, 10);

  drawLeftText(
    "İZMİR METRO · " + locationStatus,
    43,
    23,
    320,
    20,
    THEME.bodyFont,
    11,
    BOLD,
    locationPermissionDenied ? THEME.red : THEME.ink
  );
}

function drawScanStatusBar() {
  drawPosterBox(14, 56, 244, 34, THEME.metroSilver, 9, 3);

  let statusLabel = isScanningMode
    ? camReady
      ? "QR KAMERA AÇIK"
      : camStarting
      ? "KAMERA AÇILIYOR..."
      : "QR / TEST MODU"
    : activeChar === null
    ? "QR BEKLENİYOR"
    : CHARS[activeChar].icon + " " + CHARS[activeChar].name + " · " + CHARS[activeChar].category;
  let statusColor = isScanningMode
    ? THEME.orange
    : activeChar === null
    ? THEME.mutedInk
    : CHARS[activeChar].color;

  drawLeftText(
    statusLabel,
    24,
    66,
    224,
    20,
    THEME.bodyFont,
    11,
    BOLD,
    statusColor
  );

  drawPosterBox(266, 56, 110, 34, isScanningMode ? THEME.mint : THEME.metroBlue, 9, 3);
  drawCenteredText(
    isScanningMode ? "✕ KAPAT" : "🎯 QR TARA",
    266,
    56,
    110,
    34,
    THEME.bodyFont,
    11,
    BOLD,
    THEME.paper
  );
}

// Sade, ekranı bloke etmeyen köşeli QR çerçevesi ve altında "QR OKUT" + "TEST OKUT"
function drawCameraScannerOverlay() {
  let pulse = sin(frameCount * 0.08) * 3;
  let boxSize = 210;
  let x1 = (BASE_W - boxSize) * 0.5;
  let y1 = 235 + pulse;
  let x2 = x1 + boxSize;
  let y2 = y1 + boxSize;
  let corner = 28;

  push();
  stroke(THEME.ink);
  strokeWeight(7);
  noFill();
  line(x1, y1 + corner, x1, y1);
  line(x1, y1, x1 + corner, y1);
  line(x2, y1 + corner, x2, y1);
  line(x2, y1, x2 - corner, y1);
  line(x1, y2 - corner, x1, y2);
  line(x1, y2, x1 + corner, y2);
  line(x2, y2 - corner, x2, y2);
  line(x2, y2, x2 - corner, y2);

  stroke(THEME.yellow);
  strokeWeight(4);
  line(x1, y1 + corner, x1, y1);
  line(x1, y1, x1 + corner, y1);
  line(x2, y1 + corner, x2, y1);
  line(x2, y1, x2 - corner, y1);
  line(x1, y2 - corner, x1, y2);
  line(x1, y2, x1 + corner, y2);
  line(x2, y2 - corner, x2, y2);
  line(x2, y2, x2 - corner, y2);
  pop();

  drawCenteredText(
    "QR OKUT",
    0,
    y2 + 10,
    BASE_W,
    24,
    THEME.displayFont,
    20,
    NORMAL,
    THEME.paper
  );

  let nextIdx = activeChar === null ? 0 : (activeChar + 1) % CHARS.length;
  let nextName = CHARS[nextIdx].name;

  fill(THEME.ink);
  stroke(THEME.yellow);
  strokeWeight(2);
  rect(85, y2 + 40, 220, 32, 8);
  drawCenteredText(
    "TEST OKUT → " + nextName,
    85,
    y2 + 40,
    220,
    32,
    THEME.bodyFont,
    10.5,
    BOLD,
    THEME.yellow
  );
}

function drawScanPromptCard() {
  let bob = sin(frameCount * 0.08) * 3;
  let y = 162 + bob;

  drawPosterBox(20, y, 350, 275, THEME.paper, 16, 5);

  stroke(THEME.metroBlue);
  strokeWeight(4);
  line(38, y + 48, 38, y + 22);
  line(38, y + 22, 66, y + 22);
  line(352, y + 48, 352, y + 22);
  line(352, y + 22, 324, y + 22);
  line(38, y + 227, 38, y + 253);
  line(38, y + 253, 66, y + 253);
  line(352, y + 227, 352, y + 253);
  line(352, y + 253, 324, y + 253);

  drawCenteredText(
    "QR TARA - KARAKTERİ KEŞFET",
    36,
    y + 52,
    318,
    38,
    THEME.displayFont,
    24,
    NORMAL,
    THEME.ink
  );

  drawCenteredText(
    "Üst sağdaki 'QR TARA' ile kamerayı aç ve\nkarakter altındaki QR'ı okutarak karakteri aç.",
    36,
    y + 102,
    318,
    54,
    THEME.bodyFont,
    12,
    BOLD,
    THEME.mutedInk
  );

  drawPosterBox(75, y + 176, 240, 34, THEME.metroSilver, 8, 2);
  drawCenteredText(
    "QR OKUMAK İÇİN 'QR TARA'YA BAS",
    75,
    y + 176,
    240,
    34,
    THEME.bodyFont,
    10,
    BOLD,
    THEME.metroBlue
  );
}

function drawARScene() {
  let c = CHARS[activeChar];
  let floatY = sin(frameCount * 0.08) * 4;

  push();
  translate(14, 108);

  drawPosterBox(0, 0, 362, 344, THEME.paper, 16, 4);

  // Sol karakter penceresi: statik zemin bembeyaz, alt şerit aktif karakter renginde
  let winX = 12;
  let winY = 14;
  let winW = 176;
  let winH = 316;

  fill(THEME.paper);
  stroke(THEME.ink);
  strokeWeight(3);
  rect(winX, winY, winW, winH, 14);

  fill(THEME.paper);
  stroke(THEME.ink);
  strokeWeight(2.5);
  rect(winX + 10, winY + 12, winW - 20, winH - 38, 10);

  fill(c.color);
  stroke(THEME.ink);
  strokeWeight(2);
  rect(winX + 10, winY + winH - 22, winW - 20, 12, 4);

  let img = charImages[activeChar];
  let isReady = Boolean(img && (charImageLoaded[activeChar] || (img.width > 0 && img.height > 0)));

  if (isReady && img.width > 0 && img.height > 0) {
    drawProportionalImage(img, winX + winW / 2, winY + 150 + floatY, winW - 22, winH - 54);
  } else {
    fill(c.accent);
    stroke(THEME.ink);
    strokeWeight(3);
    circle(winX + winW / 2, winY + 150 + floatY, 56);
    drawCenteredText(
      CHARS[activeChar].name,
      winX + 28,
      winY + 184 + floatY,
      120,
      20,
      THEME.bodyFont,
      10,
      BOLD,
      THEME.ink
    );
  }

  // Sağ panel: karakter bilgisi ve altta kutucuksuz 6'lı silüet / renkli karakter sırası
  fill(THEME.metroSilver);
  stroke(THEME.ink);
  strokeWeight(2.5);
  rect(196, 14, 154, 316, 12);

  noStroke();
  fill(c.color);
  rect(206, 24, 134, 24, 6);
  drawCenteredText(
    c.icon + " " + c.category,
    206,
    24,
    134,
    24,
    THEME.bodyFont,
    10.5,
    BOLD,
    getContrastingTextColor(c.color)
  );

  drawLeftText(
    c.name,
    206,
    56,
    134,
    30,
    THEME.displayFont,
    25,
    NORMAL,
    THEME.ink
  );

  drawLeftText(
    c.focus,
    206,
    88,
    134,
    18,
    THEME.bodyFont,
    9,
    BOLD,
    THEME.mutedInk
  );

  drawLeftText(
    activeVoiceLine || c.voiceLines[0],
    206,
    114,
    134,
    126,
    THEME.bodyFont,
    10.5,
    BOLD,
    THEME.ink,
    14
  );

  // Kutucuksuz, proporsiyonlu 6 karakter sırası (Vera -> Halid -> Kerem -> Osman -> Zıpır -> Canberk)
  let rowStartX = 202;
  let rowW = 142;
  let slotStep = rowW / 6;
  let slotBottomY = 296;
  let maxCharH = 44;
  let maxCharW = slotStep - 2;

  for (let i = 0; i < 6; i++) {
    let slotCenterX = rowStartX + i * slotStep + slotStep * 0.5;
    let isFound = Boolean(discovered[i]);

    let colorImg = charImages[i];
    let colorReady = Boolean(colorImg && (charImageLoaded[i] || (colorImg.width > 0 && colorImg.height > 0)));

    let silImg = charSilhouetteImages[i];
    let silReady = Boolean(silImg && (charSilhouetteLoaded[i] || (silImg.width > 0 && silImg.height > 0)));

    let chosenImg = isFound ? colorImg : silImg;
    let chosenReady = isFound ? colorReady : silReady;

    if (chosenReady && chosenImg.width > 0 && chosenImg.height > 0) {
      let ratio = chosenImg.width / chosenImg.height;
      let drawW = maxCharW;
      let drawH = drawW / ratio;
      if (drawH > maxCharH) {
        drawH = maxCharH;
        drawW = drawH * ratio;
      }

      push();
      imageMode(CENTER);
      if (!isFound && !silReady && colorReady) {
        tint(107, 114, 128, 175);
      } else {
        noTint();
      }
      image(chosenImg, slotCenterX, slotBottomY - drawH * 0.5, drawW, drawH);
      noTint();
      pop();
    } else if (colorReady && colorImg.width > 0 && colorImg.height > 0) {
      let ratio = colorImg.width / colorImg.height;
      let drawW = maxCharW;
      let drawH = drawW / ratio;
      if (drawH > maxCharH) {
        drawH = maxCharH;
        drawW = drawH * ratio;
      }

      push();
      imageMode(CENTER);
      if (!isFound) {
        tint(107, 114, 128, 165);
      } else {
        noTint();
      }
      image(colorImg, slotCenterX, slotBottomY - drawH * 0.5, drawW, drawH);
      noTint();
      pop();
    } else {
      noStroke();
      fill(isFound ? CHARS[i].color : "#9CA3AF");
      circle(slotCenterX, slotBottomY - 12, 12);
    }
  }

  let foundCount = discovered.filter(Boolean).length;
  drawLeftText(
    "Hat İzi: " + foundCount + "/6 keşfedildi",
    206,
    302,
    134,
    18,
    THEME.bodyFont,
    9.5,
    BOLD,
    THEME.mutedInk
  );

  pop();
}

function drawSpeechCard() {
  let c = CHARS[activeChar];
  let pool = c[currentMode];
  let item = pool[currentCardIndex % pool.length];

  drawPosterBox(14, 464, 362, 214, THEME.paper, 16, 3.5);

  let modeTitle =
    currentMode === "trivia"
      ? "İZMİR TRİVİA"
      : currentMode === "env"
      ? "ÇEVRE GÖZLEMİ"
      : "DURAK DEFTERİ AKIŞI";

  drawLeftText(
    modeTitle,
    26,
    477,
    240,
    24,
    THEME.bodyFont,
    11.5,
    BOLD,
    THEME.ink
  );

  fill(THEME.metroSilver);
  stroke(THEME.ink);
  strokeWeight(2);
  rect(284, 474, 78, 26, 6);
  drawCenteredText("🎲 YENİ", 284, 474, 78, 26, THEME.bodyFont, 10.5, BOLD, THEME.ink);

  drawLeftText(
    item.q,
    26,
    506,
    336,
    showAnswer ? 54 : 112,
    THEME.bodyFont,
    12.5,
    BOLD,
    THEME.ink,
    16
  );

  if (showAnswer) {
    fill(THEME.answerBg);
    stroke(THEME.ink);
    strokeWeight(2);
    rect(26, 564, 336, 52, 8);
    drawLeftText(
      "💡 " + item.a,
      34,
      570,
      320,
      40,
      THEME.bodyFont,
      10.5,
      BOLD,
      THEME.ink,
      14
    );
  }

  fill(THEME.metroSilver);
  stroke(THEME.ink);
  strokeWeight(2.5);
  rect(26, 624, 336, 42, 8);
  drawCenteredText(
    showAnswer ? "CEVABI GİZLE" : "CEVABI / DETAYI GÖR",
    26,
    624,
    336,
    42,
    THEME.bodyFont,
    11,
    BOLD,
    THEME.ink
  );
}

function drawBottomNav() {
  let charColor = getActiveCharColor(null);

  let btns = [
    {
      label: "👁️ ÇEVRE",
      mode: "env",
      col: THEME.metroSilver,
      activeCol: charColor || THEME.mint,
      fg: THEME.ink,
      activeFg: charColor ? getContrastingTextColor(charColor) : THEME.paper
    },
    {
      label: "💬 SOHBET",
      mode: "social",
      col: THEME.metroSilver,
      activeCol: charColor || THEME.orange,
      fg: THEME.ink,
      activeFg: charColor ? getContrastingTextColor(charColor) : THEME.paper
    },
    {
      label: "⚡ TRİVİA",
      mode: "trivia",
      col: THEME.metroSilver,
      activeCol: charColor || THEME.metroBlue,
      fg: THEME.ink,
      activeFg: charColor ? getContrastingTextColor(charColor) : THEME.paper
    },
    {
      label: "📒 DEFTER",
      mode: "drawer",
      col: THEME.metroBlue,
      activeCol: charColor || THEME.metroRed,
      fg: THEME.paper,
      activeFg: charColor ? getContrastingTextColor(charColor) : THEME.paper
    }
  ];

  let w = 86;
  let gap = 6;
  for (let i = 0; i < btns.length; i++) {
    let x = 14 + i * (w + gap);
    let isActive =
      (btns[i].mode === "drawer" && showDrawer) ||
      (currentMode === btns[i].mode && !showDrawer && activeChar !== null && !isScanningMode);

    let bg = isActive ? btns[i].activeCol : btns[i].col;
    let tc = isActive ? btns[i].activeFg : btns[i].fg;

    drawPosterBox(x, 692, w, 58, bg, 11, isActive ? 2 : 3.5);

    noStroke();
    fill(i === 3 ? charColor || THEME.metroRed : charColor || THEME.metroBlue);
    rect(x + 8, 695, w - 16, 4, 2);

    drawCenteredText(btns[i].label, x, 695, w, 55, THEME.bodyFont, 10, BOLD, tc);
  }
}

function drawStationDrawer() {
  fill(17, 24, 39, 175);
  noStroke();
  rect(0, 0, BASE_W, BASE_H);

  drawPosterBox(14, 150, 362, 540, THEME.paper, 16, 5);

  drawLeftText("DURAK DEFTERİ & MODLAR", 28, 168, 290, 26, THEME.displayFont, 20, NORMAL, THEME.ink);

  fill(THEME.metroRed);
  stroke(THEME.ink);
  strokeWeight(2.5);
  rect(328, 164, 34, 30, 7);
  drawCenteredText("✕", 328, 164, 34, 30, THEME.bodyFont, 13, BOLD, THEME.paper);

  let voteHint = sessionModVoted
    ? "Bu taramada '" + votedModKey.toUpperCase() + "' modunu seçtin (1 hak kullanıldı)"
    : "Bu taramada tek bir moda dokun (+1):";
  drawLeftText(voteHint, 28, 200, 334, 18, THEME.bodyFont, 10.5, BOLD, THEME.mutedInk);

  let colW = 106;
  let colGap = 8;
  let rowH = 28;
  let rowGap = 7;

  for (let i = 0; i < MOD_OPTIONS.length; i++) {
    let m = MOD_OPTIONS[i];
    let colIdx = i % 3;
    let rowIdx = floor(i / 3);
    let bx = 28 + colIdx * (colW + colGap);
    let by = 222 + rowIdx * (rowH + rowGap);

    let isPicked = votedModKey === m.key;
    let isLockedOut = sessionModVoted && !isPicked;

    let boxFill = isPicked ? THEME.metroBlue : isLockedOut ? THEME.metroSilver : THEME.paper;
    let txtCol = isPicked ? THEME.paper : isLockedOut ? "#6B7280" : THEME.ink;

    fill(boxFill);
    stroke(THEME.ink);
    strokeWeight(isPicked ? 3 : 2);
    rect(bx, by, colW, rowH, 10);
    drawCenteredText(
      m.icon + " " + m.label + " (" + m.count + ")",
      bx,
      by,
      colW,
      rowH,
      THEME.bodyFont,
      9.5,
      BOLD,
      txtCol
    );
  }

  if (isWritingNote) {
    drawLeftText("İsmin:", 28, 296, 334, 16, THEME.bodyFont, 10.5, BOLD, THEME.ink);
    fill(activeInputField === "name" ? "#F3F4F6" : THEME.metroSilver);
    stroke(THEME.ink);
    strokeWeight(activeInputField === "name" ? 2.5 : 2);
    rect(28, 314, 334, 30, 8);
    let cursorName = activeInputField === "name" && frameCount % 50 < 25 ? "|" : "";
    let displayAuthor = noteAuthorInput || "İsmini gir...";
    drawLeftText(
      displayAuthor + cursorName,
      36,
      322,
      318,
      18,
      THEME.bodyFont,
      10,
      noteAuthorInput ? BOLD : NORMAL,
      noteAuthorInput ? THEME.ink : "#6B7280"
    );

    drawLeftText("Yolcu Notun:", 28, 350, 334, 16, THEME.bodyFont, 10.5, BOLD, THEME.ink);
    fill(activeInputField === "note" ? "#F3F4F6" : THEME.metroSilver);
    stroke(THEME.ink);
    strokeWeight(activeInputField === "note" ? 2.5 : 2);
    rect(28, 368, 334, 62, 8);
    let cursorNote = activeInputField === "note" && frameCount % 50 < 25 ? "|" : "";
    let displayBody = noteBodyInput || "Durak, manzara veya yolculuk notunu yaz...";
    drawLeftText(
      displayBody + cursorNote,
      36,
      375,
      318,
      48,
      THEME.bodyFont,
      10.5,
      noteBodyInput ? BOLD : NORMAL,
      noteBodyInput ? THEME.ink : "#6B7280",
      14
    );

    fill(THEME.metroBlue);
    stroke(THEME.ink);
    strokeWeight(2.5);
    rect(28, 440, 224, 38, 9);
    drawCenteredText("✓ NOTU KAYDET", 28, 440, 224, 38, THEME.bodyFont, 11, BOLD, THEME.paper);

    fill(THEME.metroSilver);
    stroke(THEME.ink);
    strokeWeight(2.5);
    rect(260, 440, 102, 38, 9);
    drawCenteredText("VAZGEÇ", 260, 440, 102, 38, THEME.bodyFont, 10.5, BOLD, THEME.ink);

    drawLeftText("Son Yolcu İzleri:", 28, 488, 334, 18, THEME.bodyFont, 10.5, BOLD, THEME.ink);
    let n = notes[0];
    fill(THEME.metroSilver);
    stroke(THEME.ink);
    strokeWeight(2);
    rect(28, 508, 334, 52, 9);
    drawLeftText(n.place + " - " + n.time, 38, 514, 314, 14, THEME.bodyFont, 9, BOLD, THEME.mutedInk);
    drawLeftText(n.text, 38, 529, 314, 28, THEME.bodyFont, 10, NORMAL, THEME.ink, 13);
  } else {
    drawLeftText("Son Yolcu İzleri:", 28, 296, 334, 20, THEME.bodyFont, 11.5, BOLD, THEME.ink);

    let visibleNotes = notes.slice(0, 3);
    for (let i = 0; i < visibleNotes.length; i++) {
      let n = visibleNotes[i];
      let cardY = 320 + i * 68;
      fill(THEME.metroSilver);
      stroke(THEME.ink);
      strokeWeight(2);
      rect(28, cardY, 334, 58, 10);

      drawLeftText(n.place + " - " + n.time, 38, cardY + 7, 314, 15, THEME.bodyFont, 9.5, BOLD, THEME.mutedInk);
      drawLeftText(n.text, 38, cardY + 22, 314, 32, THEME.bodyFont, 10.5, NORMAL, THEME.ink, 13);
    }
  }

  fill(THEME.metroBlue);
  stroke(THEME.ink);
  strokeWeight(2.5);
  rect(28, 628, 334, 42, 10);
  drawCenteredText(
    isWritingNote ? "✎ İSİM & NOT YAZILIYOR..." : "+ YENİ YOLCU NOTU BIRAK",
    28,
    628,
    334,
    42,
    THEME.bodyFont,
    11.5,
    BOLD,
    THEME.paper
  );
}

function mousePressed() {
  const vm = getVirtualMouse();
  const mx = vm.x;
  const my = vm.y;

  if (showDrawer) {
    if (mx > 328 && mx < 362 && my > 164 && my < 194) {
      closeNoteComposer();
      showDrawer = false;
      return;
    }

    let colW = 106;
    let colGap = 8;
    let rowH = 28;
    let rowGap = 7;

    for (let i = 0; i < MOD_OPTIONS.length; i++) {
      let colIdx = i % 3;
      let rowIdx = floor(i / 3);
      let bx = 28 + colIdx * (colW + colGap);
      let by = 222 + rowIdx * (rowH + rowGap);

      if (mx > bx && mx < bx + colW && my > by && my < by + rowH) {
        if (sessionModVoted) {
          showToast("Bu taramada mod seçim hakkını zaten kullandın!");
          return;
        }
        MOD_OPTIONS[i].count++;
        sessionModVoted = true;
        votedModKey = MOD_OPTIONS[i].key;
        saveProgressToStorage();
        showToast(MOD_OPTIONS[i].label + " moduna +1 eklendi!");
        return;
      }
    }

    if (isWritingNote) {
      if (mx > 28 && mx < 362 && my > 314 && my < 344) {
        activeInputField = "name";
        if (hiddenDomInput) {
          hiddenDomInput.value(noteAuthorInput);
          hiddenDomInput.elt.focus();
        }
        return;
      }

      if (mx > 28 && mx < 362 && my > 368 && my < 430) {
        activeInputField = "note";
        if (hiddenDomInput) {
          hiddenDomInput.value(noteBodyInput);
          hiddenDomInput.elt.focus();
        }
        return;
      }

      if (mx > 28 && mx < 252 && my > 440 && my < 478) {
        savePassengerNote();
        return;
      }

      if (mx > 260 && mx < 362 && my > 440 && my < 478) {
        closeNoteComposer();
        return;
      }
    }

    if (mx > 28 && mx < 362 && my > 628 && my < 670) {
      openNoteComposer();
      return;
    }

    return;
  }

  if (mx > 14 && mx < 376 && my > 14 && my < 50) {
    detectNearestPlace();
    return;
  }

  if (mx > 266 && mx < 376 && my > 56 && my < 90) {
    if (isScanningMode) {
      closeCameraScanner();
    } else {
      openCameraScanner();
    }
    return;
  }

  if (isScanningMode) {
    let pulse = sin(frameCount * 0.08) * 3;
    let boxSize = 210;
    let y2 = 235 + pulse + boxSize;

    if (mx > 85 && mx < 305 && my > y2 + 40 && my < y2 + 72) {
      let nextIdx = activeChar === null ? 0 : (activeChar + 1) % CHARS.length;
      scanCharacter(nextIdx);
      return;
    }
    return;
  }

  if (activeChar !== null) {
    if (mx > 206 && mx < 340 && my > 222 && my < 364) {
      nextCharacterVoiceLine(activeChar);
      return;
    }

    if (mx > 284 && mx < 362 && my > 474 && my < 500) {
      currentCardIndex++;
      showAnswer = false;
      return;
    }

    if (mx > 26 && mx < 362 && my > 624 && my < 666) {
      showAnswer = !showAnswer;
      return;
    }
  }

  if (my > 692 && my < 750) {
    let btnIdx = floor((mx - 14) / 92);
    if (btnIdx === 0) {
      closeCameraScanner();
      currentMode = "env";
      currentCardIndex = 0;
      showAnswer = false;
    }
    if (btnIdx === 1) {
      closeCameraScanner();
      currentMode = "social";
      currentCardIndex = 0;
      showAnswer = false;
    }
    if (btnIdx === 2) {
      closeCameraScanner();
      currentMode = "trivia";
      currentCardIndex = 0;
      showAnswer = false;
    }
    if (btnIdx === 3) {
      showDrawer = true;
    }
  }
}
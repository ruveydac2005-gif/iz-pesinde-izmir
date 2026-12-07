// Magic Carpet Ride - Izmir WebAR Uygulama (p5.js) - Izmir Metro Edition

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
let camReady = false;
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

const STORAGE_KEY = "magic_carpet_ride_izmir_v1";

const CHAR_SLUG_MAP = {
  kerem: 0,
  vera: 1,
  zipir: 2,
  halid: 3,
  osman: 4,
  canberk: 5
};

// Izmir Metro (M1, M2) ve Izmir Tramvay (T1, T2, T3) Duraklari
const IZMIR_STATIONS = [
  // M1 Metro Hatti (Fahrettin Altay - Evka 3 / Bornova)
  { name: "FAHRETTIN ALTAY - M1", lat: 38.3935, lon: 27.0656 },
  { name: "POLIGON - M1", lat: 38.3962, lon: 27.0789 },
  { name: "GOZTEPE - M1", lat: 38.3988, lon: 27.0928 },
  { name: "HATAY - M1", lat: 38.4015, lon: 27.1052 },
  { name: "IZMIRSPOR - M1", lat: 38.4042, lon: 27.1165 },
  { name: "UCYOL - M1", lat: 38.4068, lon: 27.1252 },
  { name: "KONAK - M1", lat: 38.4189, lon: 27.1287 },
  { name: "CANKAYA - M1", lat: 38.4242, lon: 27.1368 },
  { name: "BASMANE - M1", lat: 38.4225, lon: 27.1458 },
  { name: "HILAL - M1", lat: 38.4278, lon: 27.1545 },
  { name: "HALKAPINAR - M1", lat: 38.4368, lon: 27.1638 },
  { name: "SANAYI - M1", lat: 38.4455, lon: 27.1765 },
  { name: "BOLGE - M1", lat: 38.4522, lon: 27.1885 },
  { name: "BORNOVA - M1", lat: 38.4602, lon: 27.2045 },
  { name: "EGE UNIVERSITESI - M1", lat: 38.4578, lon: 27.2188 },
  { name: "EVKA 3 - M1", lat: 38.4545, lon: 27.2315 },
  { name: "STADYUM - M1", lat: 38.4518, lon: 27.1752 },

  // M2 Metro Hatti (Ucuyol - Camlikule / Buca aksina dogru genisleyen duraklar)
  { name: "DEVRIM 75. YIL - M2", lat: 38.4021, lon: 27.1312 },
  { name: "GENERAL ASIM GUNDUZ - M2", lat: 38.3968, lon: 27.1384 },
  { name: "SIRINYER - M2", lat: 38.3915, lon: 27.1476 },
  { name: "BUCA KOOP - M2", lat: 38.3854, lon: 27.1562 },
  { name: "DOKUZ EYLUL TINAZTEPE - M2", lat: 38.3782, lon: 27.1678 },
  { name: "BUCA BELEDIYESI - M2", lat: 38.3818, lon: 27.1764 },
  { name: "HASANAGA BAHCESI - M2", lat: 38.3765, lon: 27.1845 },
  { name: "KOOP / CAMLIKE - M2", lat: 38.3712, lon: 27.1932 },

  // T1 Karsiyaka Tramvay Hatti (Atasehir - Alaybey)
  { name: "ATAKENT - T1", lat: 38.4638, lon: 27.0935 },
  { name: "MEDIL - T1", lat: 38.4622, lon: 27.1018 },
  { name: "MAVI SEHIR - T1", lat: 38.4605, lon: 27.1088 },
  { name: "CEVRE YOLU - T1", lat: 38.4588, lon: 27.1152 },
  { name: "BOSTANLI ISKELE - T1", lat: 38.4572, lon: 27.1065 },
  { name: "BOSTANLI - T1", lat: 38.4568, lon: 27.1105 },
  { name: "KARSIYAKA ISKELE - T1", lat: 38.4556, lon: 27.1168 },
  { name: "YALI - T1", lat: 38.4564, lon: 27.1128 },
  { name: "TUNA - T1", lat: 38.4561, lon: 27.1145 },
  { name: "YUNUSLAR - T1", lat: 38.4552, lon: 27.1205 },
  { name: "ALAYBEY - T1", lat: 38.4548, lon: 27.1268 },
  { name: "ATAKENT 2 - T1", lat: 38.4648, lon: 27.0862 },
  { name: "SELCOK YASAR - T1", lat: 38.4654, lon: 27.0794 },
  { name: "ATASEHIR - T1", lat: 38.4662, lon: 27.0728 },

  // T2 Konak Tramvay Hatti (Fahrettin Altay - Halkapinar)
  { name: "FAHRETTIN ALTAY - T2", lat: 38.3938, lon: 27.0652 },
  { name: "UZUN YALI - T2", lat: 38.3958, lon: 27.0748 },
  { name: "CAGTAS - T2", lat: 38.3982, lon: 27.0842 },
  { name: "GUZELYALI - T2", lat: 38.4005, lon: 27.0935 },
  { name: "GOZTEPE - T2", lat: 38.4028, lon: 27.1024 },
  { name: "KOPRU - T2", lat: 38.4055, lon: 27.1112 },
  { name: "SADIK BEY - T2", lat: 38.4088, lon: 27.1195 },
  { name: "KARANTINA - T2", lat: 38.4125, lon: 27.1232 },
  { name: "KONAK ISKELE - T2", lat: 38.4182, lon: 27.1275 },
  { name: "KONAK BELEDIYESI - T2", lat: 38.4215, lon: 27.1318 },
  { name: "KEMERALTI - T2", lat: 38.4248, lon: 27.1355 },
  { name: "HALIL RIFAT PASA - T2", lat: 38.4285, lon: 27.1398 },
  { name: "GAZI BULVARI - T2", lat: 38.4318, lon: 27.1432 },
  { name: "KULTURPARK - T2", lat: 38.4335, lon: 27.1455 },
  { name: "ATLIHAN - T2", lat: 38.4358, lon: 27.1478 },
  { name: "ALSANCAK GAR - T2", lat: 38.4386, lon: 27.1476 },
  { name: "ALSANCAK STADYUM - T2", lat: 38.4422, lon: 27.1525 },
  { name: "UNIVERSITE - T2", lat: 38.4402, lon: 27.1578 },
  { name: "HAVAGAZI - T2", lat: 38.4384, lon: 27.1612 },
  { name: "HALKAPINAR - T2", lat: 38.4368, lon: 27.1638 },

  // T3 Cigili Tramvay Hatti (Atasehir - Katip Celebi Universitesi - Cigili)
  { name: "ATAKENT - T3", lat: 38.4638, lon: 27.0935 },
  { name: "ESER KENT - T3", lat: 38.4685, lon: 27.0785 },
  { name: "CIGLI EMLAK KONUT - T3", lat: 38.4742, lon: 27.0715 },
  { name: "CIGLI BOLGE Egitim Hast. - T3", lat: 38.4798, lon: 27.0668 },
  { name: "ATASEHIR - T3", lat: 38.4662, lon: 27.0728 },
  { name: "KATIP CELEBI UNI - T3", lat: 38.4945, lon: 27.0445 },
  { name: "ATATUREK ORGANIZE SANAYI - T3", lat: 38.4865, lon: 27.0532 },
  { name: "CIGLI MERKEZ - T3", lat: 38.4775, lon: 27.0748 },
  { name: "CIGLI GAR - T3", lat: 38.4812, lon: 27.0792 }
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
  { place: "KONAK - M1", time: "18:20", text: "Konak iskelesinde gun batimina 10 dk kaldi! - Selin" },
  { place: "UCYOL - M1", time: "17:45", text: "Zipir'in Zeki Muren sorusunu yanindakiyle cozdük :) - Mert" },
  { place: "ALSANCAK GAR - T2", time: "16:10", text: "Vagon 2 cok sakin, kitap okumalik. - Ece" }
];

const MOD_OPTIONS = [
  { key: "kesif", icon: "🧭", label: "KESIF", count: 4 },
  { key: "kahve", icon: "☕", label: "KAHVE", count: 7 },
  { key: "sohbet", icon: "💬", label: "SOHBET", count: 3 },
  { key: "ritim", icon: "🎧", label: "RITIM", count: 5 },
  { key: "acele", icon: "⚡", label: "ACELE", count: 2 },
  { key: "sakin", icon: "🌿", label: "SAKIN", count: 6 }
];

const CHARS = [
  {
    category: "BILIM",
    name: "KEREM",
    focus: "IMBAT & DOGA IZI",
    img: "kerem.png",
    silImg: "kerem_siluet.png",
    color: "#22C55E",
    accent: "#FFE600",
    icon: "🔬",
    voiceLines: [
      "Hava akimi buradan baska aciyla giriyor; notuma 0,4 derecelik bir serh duseyim, bilimsel ciddiyet sart.",
      "Catlak betonun arasindan cikan o minik yesil ot tamamen plan disi bir basari; saygim artti.",
      "Imbat ruzgari saatine sadik, ben sadik degilim ama olcum defterim son derece sadik.",
      "Korfez suyundaki en ufak ton farki bile tesaduf degil; gozumun ustunde kas var, suyun ustunde akinti.",
      "Ben burada milimetrik hava ve doga izi suruyorum; diger bes arkadasim da hattin baska yerlerinde kendi verisini topluyor.",
      "Su istasyon aydinlatmasinin titremesini bir tek ben mi fark ettim, yoksa gozum fazla mi keskin?",
      "Termometrem yok ama icimdeki sensor buranin esintisini coktan etiketledi.",
      "Gozlem dedigin aceleye gelmez; once bakarsin, sonra not alirsin, sonra da kendi kendine gulumser sin.",
      "Disarida ruzgar yon degistiriyor olabilir, benim espri kalitemin yonu ise tamamen keyfime bagli.",
      "Bu duraktaki izi tam kaydettim; hattin geri kalan bes meraklisi da baska noktalarda kendi hesabini tutuyor."
    ],
    trivia: [
      { q: "Odemis cevresinde volkanik zeminlerde tanimlanan endemik gobek otu turunun adi nedir?", a: "Izmir gobek otu (Umbilicus choripetalus)" },
      { q: "Adini dogrudan Izmir'den alan endemik soganli bitki turunun bilimsel adi nedir?", a: "Allium izmirense" },
      { q: "Izmir Korfezi vapur rotalarinda ruzgar ve akintiyi okumak hangi fizik alanıyla ilgilidir?", a: "Akiskanlar mekanigi ve meteoroloji" },
      { q: "Izmir'e ozgu olan ve sig, tuzcul/kumlu kiyi alanlarinda yetisen endemik sigirkuyrugu turunun adi nedir?", a: "Izmir sigirkuyrugu (Verbascum smyrnaeum)" },
      { q: "Izmir Korfezi'nin yaz ogleden sonralari serinlemesini saglayan yerel deniz melteminin adi nedir?", a: "Imbat ruzgari" },
      { q: "Camalti Tuzlasi ve Gediz Deltasi'nda suyun buharlasmasiyla kristallesen temel mineral nedir?", a: "Sodyum klorur (deniz tuzu)" },
      { q: "Yamanlar Dagi cevresindeki volkanik kayaclarin temel jeolojik kokeni nedir?", a: "Neojen donem volkanizmasi (andezit ve dasit kayaclar)" },
      { q: "Izmir Kus Cenneti'nde flamingolarin pembe rengini almasini saglayan besin zinciri unsuru nedir?", a: "Karotenoid zengini su kabuklulari ve algler" },
      { q: "Balcova ve Seferihisar cevresindeki sicak su kaynaklari hangi yerbilim enerjisine ornektir?", a: "Jeotermal enerji" },
      { q: "Tramvay ve metro hatlarinin kent ici karbon salimini dusurmesindeki temel fiziksel etken nedir?", a: "Yuksek yolcu kapasitesi ve elektrikli rayli cekis verimliligi" }
    ],
    env: [
      { q: "CEVREYE BAK: Basini kaldir ve istasyondaki esintiyi hisset. Ruzgar denizden mi tepelerden mi esiyor?", a: "Izmir'in imbat ruzgari kent ici hava koridorlarini belirler." },
      { q: "CEVREYE BAK: Bulundugun yerdeki yapay isik ile gun isiginin nerede kesisitigine dikkat et.", a: "Yeralti ve acik hat gecisleri isik algisini aninda degistirir." },
      { q: "CEVREYE BAK: Etrafindaki tas, metal ve cam yuzeylerin hangisi ortam isisini daha soguk tutuyor?", a: "Isi iletkenligi farkli malzemeler ayni durakta farkli his verir." },
      { q: "CEVREYE BAK: Peron veya durak cevresinde ruzgarla hareket eden en kucuk nesneyi bul.", a: "Hava akimlari gozle gorunmese de nesneler uzerinden okunabilir." },
      { q: "CEVREYE BAK: Yakinindaki bir agac, saksi veya yesil dokuya bak; yapraklari gunese nasil donmus?", a: "Bitkiler gun isigi acisina gore yonelim (fototropizma) gosterir." },
      { q: "CEVREYE BAK: Tren veya tramvay yaklasirken raylardan gelen titresimi ayak tabaninda hisset.", a: "Ses dalgalari kati raylarda havadakinden cok daha hizli ilerler." },
      { q: "CEVREYE BAK: Gokyuzune bakabildigin acidan bulutlarin hareket yonunu ve hizini gozlemle.", a: "Ust atmosfer ruzgari yer seviyesindeki esintiden farkli yonde olabilir." },
      { q: "CEVREYE BAK: Istasyon tavani veya golgelik tasariminin hava sirkulasyonunu nasil yonlendirdigine bak.", a: "Acik acikliklar sicak havanin yukselip tahliye olmasini saglar." },
      { q: "CEVREYE BAK: Cevrendeki su birikintisi, sulama izi veya nemli bir yuzeyde yansima acisini incele.", a: "Isigin gelis ve yansima acisi baktigin noktaya gore degisir." },
      { q: "CEVREYE BAK: Bugun uzerinde tasidigin en dogal malzemeyi (pamuk, ahsap, tas, deri) fark et.", a: "Gundelik esyalarimiz dogadaki ham maddelerin izini tasir." }
    ],
    social: [
      { q: "DURAK IZI: Bu duraktaki ruzgari veya esintiyi tek bir kelimeyle tarif etsen ne yazardin?", a: "Notunu Durak Defteri'ne birakip hattin diger yolcularina kucuk bir hava notu dusebilirsin." },
      { q: "DURAK IZI: Korfez'den gelen serinligi mi, yoksa duragin icindeki isik-golge degisimini mi daha cok fark ettin?", a: "Kendi gozlemini Defter'e not duserek bu istasyona bir iz birak." },
      { q: "DURAK IZI: Bugun bu hatta gordugun en dikkat cekici doga veya hava detayini kaydet.", a: "Durak Defteri'ni acip saat ve durak bilgisiyle kisa bir gozlem birakabilirsin." },
      { q: "DURAK IZI: Bu duraktan disari ciktiginda ilk hangi yone dogru hava almayi secerdin?", a: "Kendi rota izlenimini Defter'e yazarak gunun akisina ekle." },
      { q: "DURAK IZI: Istasyon kalabaliginin icinde sessizce yakaladigin o kucuk detayi not al.", a: "Kisa bir cumle bile Durak Defteri'nde hatirlanacak bir iz olur." },
      { q: "DURAK IZI: Bugun bu duragin havasi sana sakinlik mi verdi, hareket mi?", a: "Defterdeki mod secimini ve kisa notunu birlestirerek iz birak." },
      { q: "DURAK IZI: Raylardan gecen aracin titresimi ve ruzgarla birlesince nasil bir his birakti?", a: "Duyusal notlarini Durak Defteri'ne ekleyebilirsin." },
      { q: "DURAK IZI: Bu istasyonda gunun su saatine ait en dogru gozlemin nedir?", a: "Saat etiketiyle birlikte Defter'e kaydedecegin not anlik bir kayit olur." },
      { q: "DURAK IZI: Yanimdaki bos koltuk ya da peron kosesi bugun nasil bir sahne kuruyor?", a: "Kendi kelimelerinle bir durak notu birak." },
      { q: "DURAK IZI: Bugun bu hatta birakacagin tek bir doga/mekan notu ne olurdu?", a: "Durak Defteri sekmesinden hemen yazip hattin akisina ekleyebilirsin." }
    ]
  },
  {
    category: "SANAT",
    name: "VERA",
    focus: "RENK & IMAJ",
    img: "vera.png",
    silImg: "vera_siluet.png",
    color: "#A855F7",
    accent: "#38BDF8",
    icon: "🎨",
    voiceLines: [
      "Sey... su aksam isiginin dususu cok sessiz, sanki birazdan bir resim olacakmis gibi.",
      "Kalabalikta one cikmayi pek sevmem ama su duvarin rengi icimde bir sey kipirdatti.",
      "Belki cok yuksek sesle soylemem ama Korfez'in o yumusak tonu bana hep uzak kiyilari fisildar.",
      "Kucuk bir eskiz defterim var, genelde kimseye gostermem... ama buradaki golgeler cok guzel.",
      "Burada kendi halimde renklere bakiyorum; bes yol arkadasim daha farkli seslerle hattin baska yerlerinde, sessizce duruyorlar.",
      "Bazen tek bir kelime bile fazla gelir; sadece isigin cama degdigi ani tutmak istersin.",
      "Sehrin gurultusu arasinda kendi kosemi bulmak biraz zaman aliyor ama bulunca da birakasi gelmiyor.",
      "Icimden bir his bu duragin birazdan farkli bir hikaye acacagini soyluyor... ya da sadece ruzgar oyle esti.",
      "Cizgilerim bazen titrek cikar, belki biraz cekingenimdir; ama renklerim hic yalan soylemez.",
      "Ben kendi sessizligimde bir iz biraktim; bes arkadasim daha baska tonlarla bu yolculugun bir yerlerinde."
    ],
    trivia: [
      { q: "Izmir'in kiyilarini ve aksam isigini dizelerinde yasatan unlu sairimiz kimdir?", a: "Attila Ilhan" },
      { q: "Tarihi Asansor semtiyle ozdeslesen Akdeniz muzigi sanatcisi kimdir?", a: "Dario Moreno" },
      { q: "Konak'ta erken donem Izmir fotografcilik tarihine odaklanan kultur merkezi hangisidir?", a: "APIKAM / Izmir Fotografhanesi" },
      { q: "Alsancak'ta tarihi bir un fabrikasindan donusturulen buyuk kultur-sanat kompleksi hangisidir?", a: "Izmir Kultur Sanat Fabrikasi" },
      { q: "Konak Pier'in celik konstruksiyon tasariminda imzasi bulunan unlu Fransiz muhendis kimdir?", a: "Gustave Eiffel" },
      { q: "Kulturpark icinde yer alan ve Izmir'in cagdas sanat sergilerine ev sahipligi yapan yapi hangisidir?", a: "Atlas Pavyonu" },
      { q: "Izmir Devlet Opera ve Balesi'nin tarihi sahnesi olan Elhamra Sahnesi hangi semttedir?", a: "Konak (Milli Kutuphane Caddesi)" },
      { q: "Karsiyaka sahilinde yer alan ve unlu sairin adini tasiyan edebiyat muzesi hangisidir?", a: "Attila Ilhan Siir Muzesi" },
      { q: "Izmir Buyuksehir Belediyesi'nin kent genelinde tasarim kulturunu bulusturdugu yillik etkinlik dizisinin adi nedir?", a: "Iyi Tasarim Izmir" },
      { q: "Guzelyali sahilinde yer alan ve buyuk konserlere ev sahipligi yapan sanat merkezi hangisidir?", a: "Ahmed Adnan Saygun Sanat Merkezi (AASSM)" }
    ],
    env: [
      { q: "CEVREYE BAK: Etrafindaki yolculara bak; bugun en canli rengi giyen kisinin rengini durakta ara!", a: "Renk avi dikkati ekrandan gercek mekana tasir." },
      { q: "CEVREYE BAK: Bulundugun alandaki en guclu geometrik tekrari (cizgi, kare veya kemer) bul.", a: "Mimari ritim sehir fotografciliginin temelidir." },
      { q: "CEVREYE BAK: Gozunu birkac saniye kis ve onundeki sahneyi sadece acik-koyu lekeler olarak gor.", a: "Ton degeri (valor) ayrimi gorsel algiyi keskinlestirir." },
      { q: "CEVREYE BAK: Yakinindaki bir yuzeyde zamanla olusmus doku, catlak veya katman izini incele.", a: "Patina ve yuzey dokusu sehrin yasanmisligini anlatir." },
      { q: "CEVREYE BAK: Etrafindaki tabelalarda kullanilan yazi karakterlerinin kalin ve ince kontrastina bak.", a: "Tipografi sehrin sessiz gorsel dilidir." },
      { q: "CEVREYE BAK: Su an isigin dustugu en parlak nokta ile en derin golge arasindaki gecisi izle.", a: "Kontrast bir sahneye derinlik ve dramatik etki katar." },
      { q: "CEVREYE BAK: Cevrende iki tamamlayici rengin (ornegin mavi-turuncu veya kirmizi-yesil) yan yana geldigi bir yer bul.", a: "Tamamlayici renkler birbirinin canliligini artirir." },
      { q: "CEVREYE BAK: Karsindaki bir pencere, cam veya metal yuzeydeki yansimayi bir tablo cercevesi gibi izle.", a: "Yansimalar ayni anda iki farkli mekani ust uste bindirir." },
      { q: "CEVREYE BAK: Duraktaki insanlarin ellerindeki canta, kitap veya kulaklik detaylarindan bir karakter hikayesi kur.", a: "Gozlemsel eskiz kucuk nesnelerden karakter yaratir." },
      { q: "CEVREYE BAK: Basini hafifce yana eg ve bulundugun mekanin perspektif cizgilerinin nerede birlestigine bak.", a: "Kacis noktasi bakis acisini degistirdiginde tamamen yenilenir." }
    ],
    social: [
      { q: "DURAK IZI: Bu duragin isigi ve renkleri bir kare fotograf olsaydi nasil bir ton paleti cikardi?", a: "Gordugun renkleri kisa bir not olarak Durak Defteri'ne birakabilirsin." },
      { q: "DURAK IZI: Su an etrafindaki en sessiz ama en etkileyici gorsel detay hangisi?", a: "Sessiz bir gozlem notu Defter'de kendi kosesini bulur." },
      { q: "DURAK IZI: Bu duraktan gecen gunun isigi sana hangi rengi veya mevsimi hatirlatti?", a: "Kisa bir imaj notu birakmak icin Durak Defteri'ni acabilirsin." },
      { q: "DURAK IZI: Peronda veya vagonda yakaladigin kucuk bir kontrast anini tarif et.", a: "Iki zıt tonu ya da detayi not duserek bu ana ekle." },
      { q: "DURAK IZI: Bu duraga ait tek bir eskiz fikrin olsa neyi cizerdin?", a: "Defter'e kisa bir satır birakarak anin goruntusunu kaydet." },
      { q: "DURAK IZI: Camdan yansiyan sehir parcalari bugun nasil bir kolaj olusturuyor?", a: "Gordugun yansimayi kisa bir cumleyle Durak Defteri'ne yaz." },
      { q: "DURAK IZI: Duraktaki tipografi, tabela veya yuzey dokusu arasinda gozune carpan ne oldu?", a: "Kucuk gorsel ayrintilari paylasmak Durak Defteri'ni zenginlestirir." },
      { q: "DURAK IZI: Bu anin sessizligine eslik eden bir renk ya da doku notu birak.", a: "Defter'deki not alanini kullanarak kendi izlenimini yaz." },
      { q: "DURAK IZI: Bugun bu durakta gordugun en zarif ya da beklenmedik ayrinti neydi?", a: "Kisa bir notla bu ani yolculuk arsivine ekle." },
      { q: "DURAK IZI: Bu duragin duvarinda veya ekraninda gormeyi sevecegin bir gorsel hissi yaz.", a: "Durak Defteri'ne birakacagin tek satir bile yeterli." }
    ]
  },
  {
    category: "POP",
    name: "ZIPIR",
    focus: "RITIM & SEHIR HAVASI",
    img: "zipir.png",
    silImg: "zipir_siluet.png",
    color: "#D946EF",
    accent: "#FFE600",
    icon: "⭐",
    voiceLines: [
      "Hop, geldik! Raylarin temposu tuttu mu durakta bile sahne kurulur, kimse sikilmasin!",
      "Bir elde cay, diger elde ritim — su vagonun enerjisini iki saniyede yukari cekerim!",
      "Sessiz durmak bana gore degil; selam ver, goz kirp, devam et, hayat zaten hizli akiyor!",
      "Gevrek citirtisi bile bu sehirde ayri bir nakarat, duyamayana bir daha calalim!",
      "Tek kisilik sov kesmez tabii; bes kafadarim daha farkli durak ve vagonlarda sahneyi kizistiriyor!",
      "Kulakliktan tasan baslarla tramvay raylari ayni anda vuruyorsa gun bosa gitmemis demektir!",
      "Sehrin en parlayan ani tam su an, gozunu kirparsan kacirirsin, benden soylemesi!",
      "Modun dusukse dert etme, iki durak sonra ritmi buluruz — ben hep buradayim!",
      "Her kosede ayri bir hikaye donuyor, ben de tam ortasinda el salliyorum!",
      "Beni yakaladin ama arka tarafta bes renkli karakter daha var, gozun acik olsun!"
    ],
    trivia: [
      { q: "Zeki Muren'in Izmir Fuari sahne enerjisi bugun bu metro duragina inse ilk ne derdi?", a: "'Bu tunelde spot isigi yok ama kalpler parluyor!'" },
      { q: "Izmir'de vapurda gevrek ve cay esliginde yapilan molanin en ikonik ani hangisidir?", a: "Korfez ruzgarina karsi ilk yudum ani!" },
      { q: "Izmir Enternasyonal Fuari'nin geleneksel olarak ev sahipligi yaptigi ikonik park hangisidir?", a: "Kulturpark" },
      { q: "Izmir mutfaginda 'kumru' sandvicinin geleneksel ekmegine rengini ve dokusunu veren malzeme nedir?", a: "Nohut mayasi ve bol susam" },
      { q: "Izmir'de simide 'gevrek', cekirdege 'cigdem' denmesi sehrin hangi kulturel ozelligini yansitir?", a: "Kendine ozgu yerel kent agzi ve gundelik yasam kulturunu" },
      { q: "Sezen Aksu'nun buyudugu ve sarkilarina ilham veren Izmir semti hangisidir?", a: "Uckuyular / Goztepe cevresi" },
      { q: "Izmir'in efsanevi rock gruplarindan Vega ve Model gibi isimlerin beslendigi sahne kulturu hangi semtte yogunlasmistir?", a: "Alsancak ve Bornova canli muzik sahneleri" },
      { q: "Sabahin erken saatlerinde firindan cikan boyozun yaninda Izmir'de en klasik eslikci nedir?", a: "Firinlanmis yumurta ve demli cay" },
      { q: "Izmir Korfezi'nde nostaljik gezi turlari da yapan emektar vapurlardan birinin adi nedir?", a: "Bergama Vapuru" },
      { q: "Kordon'da gun batiminda cimleri doldurma/oturma rituelinin en vazgecilmez iki eslikcisi nedir?", a: "Cigdem ve sohbet" }
    ],
    env: [
      { q: "CEVREYE BAK: Kulakligini 10 saniyeligine cikar ve istasyonun ayak sesi, anons ve ray ritmini dinle.", a: "Her istasyonun kendine ozgu bir sehir ritmi vardir." },
      { q: "CEVREYE BAK: Cevrendeki en enerjik yuruyen veya gulumseyen yolcuyu fark et ve modunu yukselt.", a: "Pozitif beden dili kalabalikta bile hizla yayilir." },
      { q: "CEVREYE BAK: Kapi acilma-kapanma uyarisi ile adim sesleri arasinda kendine gizli bir muzik ritmi kur.", a: "Gundelik sehir sesleri dogal bir perkusyon olusturur." },
      { q: "CEVREYE BAK: Etrafindaki vitrin, afis veya ekranlarda gozune carpan en iddiali kelimeyi sec.", a: "Sehir afisleri anlik ruh halini yakalayan sloganlarla doludur." },
      { q: "CEVREYE BAK: Vagonda veya durakta insanlarin en cok hangi yone baktigini gozlemle.", a: "Ortak odak noktasi mekanin enerjisini belirler." },
      { q: "CEVREYE BAK: Cevrendeki bir ayakkabi, canta veya aksesuar detayindan 80'ler/90'lar havasi yakala.", a: "Retro detaylar sokak modasinda her zaman geri doner." },
      { q: "CEVREYE BAK: Camdan disari akip giden sehir isiklarini bir klip sahnesi gibi izle.", a: "Hareket halindeki sehir goruntusu anlik sinematik etki yaratir." },
      { q: "CEVREYE BAK: Durakta bekleyenlerin bekleme stillerine bak; kim sabirsiz, kim tamamen keyfinde?", a: "Bekleme bicimleri sehrin temposunu ele verir." },
      { q: "CEVREYE BAK: Cevrende sicak bir icecek ya da gevrek paketi tasiyan birini gorursen gunun saatini tahmin et.", a: "Sokak lezzetleri Izmir'in biyolojik saatidir." },
      { q: "CEVREYE BAK: Bugun kendi kiyafetindeki veya esyandaki en 'sahne isigi' detayi bul.", a: "Kucuk bir detay bile gunluk enerjiyi degistirir." }
    ],
    social: [
      { q: "DURAK IZI: Bu duragin su anki temposunu tek bir satirla yakalasan ne yazardin?", a: "Durak Defteri'nde hem ritim modunu isaretleyip hem kisa notunu birakabilirsin." },
      { q: "DURAK IZI: Su an kulaginda calan ya da kafanda donen sarkiyla bu duragin havasi uyustu mu?", a: "Gunun ritim izini kisa bir notla Durak Defteri'ne ekle." },
      { q: "DURAK IZI: Peron kalabaligi icinde en dikkat cekici enerji patlamasi nereden geliyor?", a: "Kendi gozlemini Defter'e yazarak bu ana bir iz birak." },
      { q: "DURAK IZI: Bugun bu hatta yakaladigin en neseli ya da canli an hangisi?", a: "Durak Defteri'ni acip kisa bir yolculuk notu birakabilirsin." },
      { q: "DURAK IZI: Vagon kapisi acildiginda iceri giren ilk ruzgar ve ses nasil bir tempo verdi?", a: "Anlik sehir havasini kelimelere dokup Defter'e ekle." },
      { q: "DURAK IZI: Bu durakta gunun hangi enerjisi baskin: acele mi, keyif mi, merak mi?", a: "Notunu birakarak bu duragin o anki ruhunu kaydet." },
      { q: "DURAK IZI: Bugun bu hatta kendi modunu iki kelimede ozetlesen ne olurdu?", a: "Kisa notun Durak Defteri'nde son izler arasinda yer alir." },
      { q: "DURAK IZI: Duraktaki hareketlilige bakinca aklina gelen ilk sehir sahnesi ne?", a: "Kendi kelimelerinle bir durak izi birak." },
      { q: "DURAK IZI: Bugun yolculugunun en parlak anini tek cumlede topla.", a: "Durak Defteri'nden hemen kaydedip hattin akisina katabilirsin." },
      { q: "DURAK IZI: Bu duraktan gecerken geride birakmak istedigin kisa bir selam notu yaz.", a: "Defter'e birakacagin not diger yolculara gulumseme birakir." }
    ]
  },
  {
    category: "COGRAFYA",
    name: "HALID",
    focus: "YON & TOPOGRAFYA",
    img: "halid.png",
    silImg: "halid_siluet.png",
    color: "#38BDF8",
    accent: "#FB923C",
    icon: "🧭",
    voiceLines: [
      "Acele etme evlat, tren de gelir vapur da; sehir kendi hizinda akinca daha iyi anlasilir.",
      "Yokusun egimi de kiyinin duzlugu de yerli yerinde; Izmir'in haritasi insani yormaz, yeter ki yonunu bil.",
      "Beklemek her zaman kayip degildir; soluklanirsin, etrafina bakarsin, aklin yerine gelir.",
      "Korfez nerede duruyorsa kible de oradadir; bu sehrin kiyisi insana hep saglam bir dayanak verir.",
      "Ilk izi benden aldin evlat; geriye kalan bes iz de sehrin baska rotalarinda sabirla yolunu bekliyor.",
      "Istasyon kalabaligi gelir gecer, asil olan ayaklarinin yere saglam basmasi ve aceleye kapilmamasi.",
      "Her aktarma iki yakayi birbirine baglar; hayat da biraz oyle, sabirla baglandikca butunlenir.",
      "Ruzgar sert esse de kiyi cizgisi yerinden oynamaz; sen de kendi dengeni koru.",
      "Duragin adi degisir, saat ilerler ama bu sehrin topografyasi hep ayni guveni verir.",
      "Benim rotam sakin ve net; diger bes yolcunun izini de agir agir, keyfini cikararak bulsun."
    ],
    trivia: [
      { q: "Kadifekale (Pagos) yamaclarindan bakildiginda Izmir'in kiyi-ic kesim yukselti farki nasil bir siluet olusturur?", a: "Korfeze bakan katmanli bir dogal amfi silueti." },
      { q: "Gediz Nehri'nin tasidigi aluvyonlar Izmir kiyilarinda hangi yasam alanlarini besler?", a: "Kus cennetleri, sazliklar ve kiyi sulak alanlarini." },
      { q: "Izmir Korfezi'ni kuzey ve guney kiyilari boyunca birlestiren deniz ulasimi hangi iki ana yakayi baglar?", a: "Karsiyaka/Bostanli kuzey kiyisi ile Konak/Alsancak/Uckuyular guney kiyisini" },
      { q: "Izmir'in guneybatisinda yer alan ve yarimada cografyasiyla bilinen ruzgarli bolge hangisidir?", a: "Urla - Cesme - Karaburun Yarimadasi" },
      { q: "T2 Karsiyaka ve Konak tramvay hatlarinin buyuk bolumunun kiyiya paralel ilerlemesinin temel cografi avantaji nedir?", a: "Duz kiyi seridi sayesinde yuksek erisilebilirlik ve kesintisiz gorus hatti" },
      { q: "Izmir'i kuzeyden cevreyen ve zirvesinde Karagol'u barindiran dag kutlesi hangisidir?", a: "Yamanlar Dagi" },
      { q: "Izmir'in dogusunda yukselen ve zengin bitki ortusuyle bilinen milli park statusundeki dag hangisidir?", a: "Spil Dagi" },
      { q: "Tarihi Asansor yapisinin insa edilme nedeni hangi cografi engeli asmakti?", a: "Mithatpasa Caddesi ile Halil Rifat Pasa semti arasindaki dik falez yukselti farkini" },
      { q: "Izmir Korfezi'nin ic, orta ve dis korfez olarak ayrilmasinda belirleyici olan cografi unsur nedir?", a: "Kiyi girinti-cikintilari, derinlik degisimi ve burun daralmalari" },
      { q: "M1 metro hattinin Ucyol'dan Narlidere yonune uzanirken izledigi guzergah hangi kiyi aksina paraleldir?", a: "Guney Korfez kiyi hattina" }
    ],
    env: [
      { q: "CEVREYE BAK: Su an yuzun hangi yone donuk? Denizin (Korfez'in) ne tarafta kaldigini parmaginla isaret et!", a: "Izmir'de yon bulmanin en dogal pusulasi Korfez'dir." },
      { q: "CEVREYE BAK: Bulundugun noktanin deniz seviyesine yakin duz bir kiyi mi yoksa yamac etegi mi oldugunu hisset.", a: "Izmir sokaklari kiyi duzlugunden hizla sirtlara tirmanir." },
      { q: "CEVREYE BAK: Gunesin gokyuzundeki konumuna bakarak dogu-bati hattini zihninde ciz.", a: "Gunesin acisi gunun her saatinde dogal yon tayini saglar." },
      { q: "CEVREYE BAK: Cevrendeki yonlendirme tabelalarinda adi gecen en uzak semti bul ve mesafesini tahmin et.", a: "Durak tabelalari sehrin makro olcegini zihinde canlandirir." },
      { q: "CEVREYE BAK: Etrafindaki yollarda arac ve yaya akisinin hangi eksende yogunlastigini izle.", a: "Kiyiya paralel arterler Izmir'in ana ulasim omurgasini olusturur." },
      { q: "CEVREYE BAK: Bulundugun yerden ufuk cizgisini veya en yuksek tepe siluetini secmeye calis.", a: "Kadifekale ve Yamanlar siluetleri Izmir'in dogal nirengi noktalaridir." },
      { q: "CEVREYE BAK: Yakinindaki bir kavsak veya aktarma noktasinda kac farkli ulasim turunun kesisitigini say.", a: "Cok modlu aktarma noktalarinin kent cografyasindaki dugum yerleridir." },
      { q: "CEVREYE BAK: Kaldirim ve zemin egiminin su akisini hangi yone dogru yonlendirdigine bak.", a: "Kent ici egimler her zaman en yakin kiyi veya dere yatagina iner." },
      { q: "CEVREYE BAK: Su an bulundugun semtin komsu iki semtini gozunu kapatmadan yonleriyle eslestir.", a: "Zihinsel harita kurmak sehirle bag kurmayi guclendirir." },
      { q: "CEVREYE BAK: Vapur dudugu, marti sesi veya deniz kokusu ulasiyorsa kiyinin ne kadar yakin oldugunu olc.", a: "Kiyi etkisi Izmir'de birkac sokak iceriye kadar hissedilir." }
    ],
    social: [
      { q: "DURAK IZI: Bu duraktan inince hangi yone adim atmak senin icin en dogal rota?", a: "Kendi yon ve rota notunu Durak Defteri'ne birakabilirsin." },
      { q: "DURAK IZI: Bulundugun duragin kiyiya, yokusa ya da aktarmaya yakinligini nasil hissettin?", a: "Kisa bir mekan notu birakmak icin Defter sekmesini ac." },
      { q: "DURAK IZI: Bugun bu hatta yolculuk ederken hangi yaka ya da semt aklina geldi?", a: "Rota notunu Durak Defteri'ne yazarak gunun izlerine ekle." },
      { q: "DURAK IZI: Bu durakta beklerken yone dair yakaladigin en net farkindalik neydi?", a: "Sakin bir gozlem cumlesini Defter'e kaydet." },
      { q: "DURAK IZI: Bir sonraki aktarma veya durak icin kendine kucuk bir rota notu birak.", a: "Durak Defteri'nde zaman ve durak bilgisiyle birlikte saklanir." },
      { q: "DURAK IZI: Izmir'in kiyi duzluguyle tepeleri arasindaki bu geciste nasil bir his var?", a: "Kendi kelimelerinle bir durak notu birak." },
      { q: "DURAK IZI: Bugun bu durakta yavaslamak mi daha iyi geldi, yoksa hizli ilerlemek mi?", a: "Defter'de kendi notunu birakarak gunun rotani isaretle." },
      { q: "DURAK IZI: Bu istasyonun haritadaki yeri sana hangi komsu noktayi hatirlatiyor?", a: "Kisa bir cografi cagrism notu birakabilirsin." },
      { q: "DURAK IZI: Bugunku yolculugunda yonunu en cok ne belirledi: saat mi, hava mi, merak mi?", a: "Durak Defteri'ne tek satirlik bir iz birak." },
      { q: "DURAK IZI: Bu duraktan gecen bir sonraki yolcu icin kucuk bir yön/durak notu yaz.", a: "Defter'deki notlar hattin ortak haritasini kurar." }
    ]
  },
  {
    category: "TARIH",
    name: "OSMAN",
    focus: "KATMAN & HAFIZA",
    img: "osman.png",
    silImg: "osman_siluet.png",
    color: "#EF4444",
    accent: "#FFE600",
    icon: "🏛️",
    voiceLines: [
      "Bugunun betonunun altinda eski limanlarin, carsilarin ve yuzyillik adimlarin agir bir yankisi vardir.",
      "Zaman herkes icin ayni hizda akar ama sehrin hafizasi kendi hikayesini hic unutmaz.",
      "Bir tas basamaga dokundugunda yalnizca bugunu degil, o tasi oraya koyan cagin agirligini da hissedersin.",
      "Kemeralti'nin kivrimli yollari eski ic limanin kiyisini takip eder; gecmis bazen tam ayaklarinin altindadir.",
      "Bu hafiza katmani tek basina anlatilmaz; bes farkli bakis daha bu yolculugun baska duraklarinda soz aliyor.",
      "Her sehir kendi efsanesini tasir; Izmir'inki denizle tepelerin arasindaki o kadim bulusmada saklidir.",
      "Acele edenler yalnizca tabelalari gorur, durup dinleyenler ise duvarlarin ne anlattigini duyar.",
      "Saat Kulesi'nin golgesinden gecen her adim, bu liman kentinin bitmeyen defterine bir satir ekler.",
      "Insan unutur, kalabalik dagilir ama eski bir guzergahin ruhu yerini daima korur.",
      "Tarih perdesini araladin; diger bes yol arkadasim da sehrin baska yuzlerini kendi vakitlerinde anlatiyor."
    ],
    trivia: [
      { q: "Antik Smyrna'nin kalbinde yer alan ve Roma depremi sonrasi yeniden insa edilen kamusal alan neresidir?", a: "Izmir Agorasi" },
      { q: "Izmir Agorasi'nin 2020'de UNESCO Dunya Mirasi Gecici Listesi'ne giren basligi nedir?", a: "Izmir Tarihi Liman Kenti" },
      { q: "Konak Meydani'nin simgesi olan Izmir Saat Kulesi hangi yil insa edilmistir?", a: "1901 (II. Abdulhamid'in tahta cikisinin 25. yili anisina)" },
      { q: "Antik Smyrna'nin ilk yerlesim katmanlarinin bulundugu Bayrakli'daki arkeolojik alanin adi nedir?", a: "Eski Smyrna (Tepekule Hoyugu)" },
      { q: "Kemeralti Carsisi'nin kivrimli ana caddesi olan Anafartalar Caddesi'nin bu sekli almasinin tarihsel nedeni nedir?", a: "Zamanla dolan eski antik ic limanin kiyi cizgisini takip etmesi" },
      { q: "18. yuzyilda insa edilen ve Kemeralti'ndaki en gorkemli Osmanli ticaret yapilarindan biri olan han hangisidir?", a: "Kizlarağasi Hani" },
      { q: "Izmir'in kurtulus gunu olarak her yil kutlanan tarih hangisidir?", a: "9 Eylul 1922" },
      { q: "Basmane Gari'nin acildigi 19. yuzyil ortasinda Izmir'i ic Bati Anadolu'ya baglayan hat hangisiydi?", a: "Izmir - Kasaba (Turgutlu) Demiryolu" },
      { q: "Kemeralti girisinde yer alan ve 16. yuzyil sonuna tarihlenen unlu cami hangisidir?", a: "Hisar Camii" },
      { q: "Izmir Arkeoloji ve Tarih Muzesi'nin en bilinen antik heykel eserlerinden biri hangi tanri/figure aittir?", a: "Demeter veya Poseidon kabartma ve heykelleri" }
    ],
    env: [
      { q: "CEVREYE BAK: Bastigin zemine bak ve bu hattin yuzlerce yil once kervanlarin gectigi bir ticaret yolu oldugunu hayal et.", a: "Her modern durak eski bir guzergahin uzerindedir." },
      { q: "CEVREYE BAK: Cevrendeki yapilarda eski tas isciligi ile modern cam/betonun yan yana geldigi bir nokta ara.", a: "Izmir mimarisi farkli yuzyillarin yan yana durdugu bir kolajdir." },
      { q: "CEVREYE BAK: Bulundugun durak veya semt adinin kokenini dusun; eski bir meslek, yapi ya da kisiden mi geliyor?", a: "Yer adlari sehrin sozlu tarih arsividir." },
      { q: "CEVREYE BAK: Yakinindaki bir saat, tabela veya anitsal detaya bak; zamanin bu meydanda nasil aktigini hisset.", a: "Kamusal meydanlar ortak zaman hafizasi yaratir." },
      { q: "CEVREYE BAK: Etrafindaki insanlarin bulusma bicimlerine bak; yuzyillar once de bu aksta insanlar birbirini bekliyordu.", a: "Bulusma noktalari yuzyillar degisse de ayni kalir." },
      { q: "CEVREYE BAK: Cevrende kemer, sutun, ferforje balkon veya ahsap cumba izi tasiyan bir cephe fark et.", a: "Levanten ve Osmanli mimari izleri ara sokaklarda yasamaya devam eder." },
      { q: "CEVREYE BAK: Su an tasidigin bir anahtar, para veya kitap gibi nesnenin yuzyil onceki halini zihninde canlandir.", a: "Gundelik nesnelerin evrimi toplumsal tarihi anlatir." },
      { q: "CEVREYE BAK: Yolun veya rayin dogrultusuna bak; kervanlar ve eski trenler de ayni dogal gecitleri kullaniyordu.", a: "Ulasim hatlari cografyanin sundugu kadim koridorlari izler." },
      { q: "CEVREYE BAK: Duraktaki bir panoda veya haritada eski liman hattinin bugun nerede kaldigini tahmin et.", a: "Bugunku Kemeralti'nin buyuk bolumu bir zamanlar denizdi." },
      { q: "CEVREYE BAK: Etrafindaki sesleri dinle ve bunlarin uzerine bir pazar yeri ya da tren dudugu yankisi ekle.", a: "Isitsel hafiza mekani zaman icinde canlandirir." }
    ],
    social: [
      { q: "DURAK IZI: Bu durakta zamanin ust uste binen hangi katmanini hissettin?", a: "Kisa bir hafiza notu birakmak icin Durak Defteri'ne gec." },
      { q: "DURAK IZI: Bugun bu noktadan gecen adimlarin ardinda nasil bir kent hikayesi canlandi?", a: "Kendi kelimelerinle bir satir yazip Defter'e ekle." },
      { q: "DURAK IZI: Bu duragin adini duyunca akla ilk gelen eski bir Izmir sahnesi nedir?", a: "Hafiza notunu Durak Defteri'ne birakabilirsin." },
      { q: "DURAK IZI: Bugun bu durakta zaman hizli mi akti, yoksa biraz durulmus gibi mi geldi?", a: "Anlik zaman izlenimini Defter'e not dus." },
      { q: "DURAK IZI: Eski bir liman veya carsi hattinin yakinindayken bugunku goruntude ne dikkat cekici?", a: "Gozlemini kisa bir cumleyle Durak Defteri'ne kaydet." },
      { q: "DURAK IZI: Bu duraga birakacagin kucuk tarih/hafiza notu ne olurdu?", a: "Durak Defteri'ni acip saat etiketiyle birlikte birak." },
      { q: "DURAK IZI: Bugun bu hatta gordugun en kalici kent ayrintisini tek cumlede ozetle.", a: "Defterdeki son izler arasinda yerini alsin." },
      { q: "DURAK IZI: Bu durakta bekleyenlerin arasinda gecmisin hangi kucuk yankisini sezdin?", a: "Kisa bir notla yolculuk defterine katki sagla." },
      { q: "DURAK IZI: Bugun bu semte dair aklinda kalan en net hatira ya da izlenim nedir?", a: "Durak Defteri'nden kolayca kaydedebilirsin." },
      { q: "DURAK IZI: Bu duragin bugunku haline birakacagin tek satirlik zaman notunu yaz.", a: "Defter'e birakacagin not sehrin guncel hafizasina eklenir." }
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
      "Harika gidiyorsun! Omuzlari biraz geride tut, nefesini ac; tempoyu yakaladik mi kimse tutamaz!",
      "Sahil boyunca bir durak erken inmek gozunu korkutmasin, ben buradan seninle birlikte yuruyorum!",
      "Kendinle tatli bir yarisa ne dersin? Bugunku ilk adimi attin, devami cok daha keyifli gelecek!",
      "Tempo dedigin illa kosmak degil dostum; dogru ritmi buldugun an gunun kontrolu sende demektir.",
      "Ilk tempoyu birlikte yakaladik; diger bes yol arkadasim da hattin farkli noktalarinda sana destek veriyor!",
      "Biraz yorulduysan hic mesele degil, derin bir nefes al ve kaldigin yerden saglam devam et!",
      "Kordon ruzgari arkandan eserken adim sayaci da yuzunu guldurur — hadi, bozma su ivmeyi!",
      "Yaninda kim varsa ona da moral ver; iyi enerji bulasicidir, ozellikle bu hatta!",
      "Her kucuk hareket gunun agirligini hafifletir; su an yaptigin en iyi sey devam etmek.",
      "Benim ritmim hazir, senin de enerjin tamamsa diger bes izi toplamak cocuk oyuncagi!"
    ],
    trivia: [
      { q: "Kordon boyunca sabah kosusu ve bisiklet surusunu essiz kilan dogal avantaj nedir?", a: "Kesintisiz duz kiyi hatti ve deniz esintisi." },
      { q: "Vapur-tramvay aktarmasinda gunde ortalama 10 dakika yurumek haftada kac dakikalik aktif hareket saglar?", a: "Haftada 70 dakikalik ekstra sehir ici kardiyo!" },
      { q: "Izmir'de sahil hatti boyunca yaygin olarak kullanilan akilli bisiklet paylasim sisteminin adi nedir?", a: "BISIM" },
      { q: "Izmir Korfezi kiyisinda kesintisiz uzanan bisiklet yolu projesi hangi Avrupa bisiklet agiyla baglantilidir?", a: "EuroVelo 8 (Akdeniz Rotasi)" },
      { q: "Izmir'in iki koklu spor kulubu olan Karsiyaka ve Goztepe'nin rekabeti Turk spor tarihinde ne olarak anilir?", a: "Izmir Derbisi" },
      { q: "Alsancak'ta yenilenerek modern bir stadyuma donusturulen tarihi futbol mabedinin adi nedir?", a: "Alsancak Mustafa Denizli Stadyumu" },
      { q: "Izmir'de her yil duzenlenen ve binlerce kosucuyu sahil hattinda bulusturan uluslararasi kosu etkinligi hangisidir?", a: "MaratonIzmir" },
      { q: "Inciralti Kent Ormani'nin sehir ici spor yapanlar icin en buyuk avantaji nedir?", a: "Trafikten arindirilmis toprak/golgeli parkurlar ve deniz havasi" },
      { q: "1971 yilinda Izmir'de duzenlenen buyuk uluslararasi cok bransli spor organizasyonu hangisidir?", a: "Akdeniz Oyunlari (Halkapinar Spor Salonu ve Ataturk Stadyumu)" },
      { q: "Tempolu yuruyuste omuzlari geride tutmak ve derin diyafram nefesi almak neyi dogrudan iyilestirir?", a: "Oksijen alimini ve omurga durusunu" }
    ],
    env: [
      { q: "CEVREYE BAK: Peronda beklerken omuzlarini geriye al, derin nefes cek ve durusunu duzelt!", a: "Kisa durak esnemesi yolculuk yorgunlugunu alir." },
      { q: "CEVREYE BAK: Ayak tabanlarinin yere nasil bastigini fark et; agirligini iki ayagina esit dagit.", a: "Dengeli durus uzun bekleyislerde bel yukunu azaltir." },
      { q: "CEVREYE BAK: Cevrendeki bisiklet yolunu, yaya gecidini ve acik yuruyus koridorunu gozunle takip et.", a: "Aktif ulasim hatlarini fark etmek sehri daha yurune bilir kilar." },
      { q: "CEVREYE BAK: Gozlerini ekrandan 10 saniye uzaklastirip en uzaktaki sabit bir noktaya odakla.", a: "Uzaga odaklanmak goz kaslarini dinlendirir." },
      { q: "CEVREYE BAK: Cantani tek omuzda tasiyorsan diger omzuna al ve boynunu yavasca iki yana esnet.", a: "Kucuk denge degisiklikleri gunluk kas gerginligini onler." },
      { q: "CEVREYE BAK: Istasyon merdivenleri ile yuruyen merdiven arasindaki mesafeye bak; hangisi su an daha akici?", a: "Hareketli secenekler hem zaman hem enerji kazandirir." },
      { q: "CEVREYE BAK: 4 saniye burundan nefes al, 4 saniye tut, 4 saniyede ver; kalp ritmini sakinlestir.", a: "Kutu nefesi kalabalik ulasim stresini hizla dusurur." },
      { q: "CEVREYE BAK: Cevrendeki en hizli hareket eden nesneyi (tramvay, bisiklet, marti) gozunle takip et.", a: "Dinamik takip gorsel refleksi canli tutar." },
      { q: "CEVREYE BAK: Inecegin duraktan bir durak once inip yurumeye uygun guvenli kaldirim hattini kontrol et.", a: "Kisa yuruyus molalari gun ici adim hedefini kolaylastirir." },
      { q: "CEVREYE BAK: Parmak uclarinda hafifce yukselip inerek baldir kaslarini 5 saniye calistir.", a: "Ayakta beklerken yapilan mini hareket kan dolasimini hizlandirir." }
    ],
    social: [
      { q: "DURAK IZI: Bugunku hareket veya yuruyus tempone gore kisa bir gunluk not birak.", a: "Durak Defteri'nde kendi adim ve tempo notunu kaydedebilirsin." },
      { q: "DURAK IZI: Bu duraga gelene kadar gunun temposu seni nasil etkiledi?", a: "Kisa bir notla bu anin izini Defter'e birak." },
      { q: "DURAK IZI: Bugun bir durak erken inmek veya biraz yurumek icin nasil bir enerji var?", a: "Kendi rota/tempo kararini Durak Defteri'ne yaz." },
      { q: "DURAK IZI: Derin bir nefes aldiktan sonra bu durakta hissettigin ilk sey ne oldu?", a: "Sade ve net bir not birakmak icin Defter'i ac." },
      { q: "DURAK IZI: Bugunku hareket ritmini tek bir ifadeyle anlatirsan ne derdin?", a: "Durak Defteri'ne birakacagin kisa not gunun kaydi olur." },
      { q: "DURAK IZI: Durakta beklerken yakaladigin o kucuk hareket ya da denge anini yaz.", a: "Kendi kelimelerinle bir durak izi birak." },
      { q: "DURAK IZI: Bugun enerjini en cok tazeleyen an neydi?", a: "Defter'e kisa bir not duserek bu anı sabitle." },
      { q: "DURAK IZI: Bu duraktan sonra yola devam ederken kendine birakacagin kisa motivasyon notu ne?", a: "Durak Defteri'nden hemen kaydedebilirsin." },
      { q: "DURAK IZI: Bugun adimlarinla birlikte aklinin da acildigi o kisa ani kaydet.", a: "Kisa bir cumleyle Defter'e ekle." },
      { q: "DURAK IZI: Bu durakta birakacagin tek satirlik hareket/enerji notunu yaz.", a: "Defter'deki son izler arasinda gorunur." }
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
    locationStatus = "KONUMA ERISILEMEDI";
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
      locationStatus = "KONUMA ERISILEMEDI";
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

function processQrFrameFromCamera() {
  if (!isScanningMode || qrScanCooldown > 0) {
    if (qrScanCooldown > 0) qrScanCooldown--;
    return;
  }
  if (!camReady || !capture || !capture.elt || capture.elt.readyState < 2) return;
  if (typeof jsQR !== "function") return;

  try {
    const vid = capture.elt;
    const vw = vid.videoWidth || 390;
    const vh = vid.videoHeight || 780;
    if (!vw || !vh) return;

    if (!qrCanvas) {
      qrCanvas = document.createElement("canvas");
      qrCtx = qrCanvas.getContext("2d", { willReadFrequently: true });
    }

    const scale = min(1, 480 / max(vw, vh));
    const sw = max(1, Math.floor(vw * scale));
    const sh = max(1, Math.floor(vh * scale));
    qrCanvas.width = sw;
    qrCanvas.height = sh;

    qrCtx.drawImage(vid, 0, 0, sw, sh);
    const imgData = qrCtx.getImageData(0, 0, sw, sh);
    const code = jsQR(imgData.data, imgData.width, imgData.height, {
      inversionAttempts: "dontInvert"
    });

    if (code && code.data) {
      const charIdx = parseCharacterFromQrText(code.data);
      if (typeof charIdx === "number") {
        lastQrRaw = code.data;
        qrScanCooldown = 45;
        scanCharacter(charIdx);
        showToast(CHARS[charIdx].name + " QR kodu okundu ve kesfedildi!");
      } else if (code.data !== lastQrRaw) {
        lastQrRaw = code.data;
        qrScanCooldown = 30;
        showToast("Karakter QR kodu algilanamadi");
      }
    }
  } catch (e) {}
}

function openCameraScanner() {
  isScanningMode = true;
  lastQrRaw = "";
  qrScanCooldown = 0;
  detectNearestPlace();
  try {
    if (!camReady && capture && capture.elt && capture.elt.play) {
      capture.elt.play().catch(() => {});
    }
  } catch (e) {}
  showToast("Karakter altindaki QR kodu cerceveye tut");
}

function scanCharacter(index) {
  if (index < 0 || index >= CHARS.length) return;
  let wasAlreadyFound = discovered[index];
  activeChar = index;
  isScanningMode = false;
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
    showToast("Izmir hattinda 6 yolcu izi var: 1'ini buldun, 5'i gizli!");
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
    showToast("Lutfen once bir not yaz!");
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
  showToast(cloudSyncEnabled ? "Notun canli deftere kaydedildi!" : "Notun Durak Defteri'ne eklendi!");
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

  try {
    capture = createCapture(
      {
        audio: false,
        video: {
          facingMode: { ideal: "environment" }
        }
      },
      () => {
        camReady = true;
      }
    );
    capture.size(windowWidth, windowHeight);
    capture.hide();
  } catch (e) {
    try {
      capture = createCapture(VIDEO, () => {
        camReady = true;
      });
      capture.size(windowWidth, windowHeight);
      capture.hide();
    } catch (err) {
      camReady = false;
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateViewportMetrics();
  if (capture && capture.size) {
    try {
      capture.size(windowWidth, windowHeight);
    } catch (e) {}
  }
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

  if (isScanningMode && camReady && capture && capture.loadedmetadata) {
    background(THEME.canvasBg);
    let vidRatio = capture.width / (capture.height || 1);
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
    image(capture, drawX, drawY, drawW, drawH);
  } else if (activeChar !== null && !isScanningMode) {
    background(THEME.paper);
  } else {
    noStroke();
    fill(THEME.stationBg);
    rect(0, 0, width, height);
  }

  push();
  translate(offsetX, offsetY);
  scale(uiScale);

  if (!isScanningMode && activeChar === null) {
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

  noStroke();
  fill(THEME.metroBlue);
  rect(0, 100, BASE_W, 7);
  fill(THEME.metroRed);
  rect(0, 107, BASE_W, 4);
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
    "IZMIR METRO · " + locationStatus,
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
    ? "QR KAMERA ACIK"
    : activeChar === null
    ? "QR BEKLENIYOR"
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

function drawCameraScannerOverlay() {
  let pulse = sin(frameCount * 0.1) * 4;
  let y = 148 + pulse;

  drawPosterBox(20, y, 350, 330, THEME.paper, 16, 5);

  let camBadge = camReady ? "QR KAMERA AKTIF" : "KAMERA IZNI BEKLENIYOR";
  fill(camReady ? THEME.mint : THEME.yellow);
  stroke(THEME.ink);
  strokeWeight(2);
  rect(36, y + 16, 318, 24, 6);
  drawCenteredText(camBadge, 36, y + 16, 318, 24, THEME.bodyFont, 9.5, BOLD, camReady ? THEME.paper : THEME.ink);

  stroke(THEME.metroRed);
  strokeWeight(4);
  let vx1 = 85, vy1 = y + 54, vx2 = 305, vy2 = y + 194;
  line(vx1, vy1 + 22, vx1, vy1);
  line(vx1, vy1, vx1 + 22, vy1);
  line(vx2, vy1 + 22, vx2, vy1);
  line(vx2, vy1, vx2 - 22, vy1);
  line(vx1, vy2 - 22, vx1, vy2);
  line(vx1, vy2, vx1 + 22, vy2);
  line(vx2, vy2 - 22, vx2, vy2);
  line(vx2, vy2, vx2 - 22, vy2);

  drawCenteredText(
    "KARAKTER QR'INI CERCEVEYE TUT",
    36,
    y + 84,
    318,
    32,
    THEME.displayFont,
    21,
    NORMAL,
    THEME.ink
  );

  drawCenteredText(
    "Karakter altindaki QR okundugunda\nilgili karakter otomatik kesfedilir.",
    36,
    y + 122,
    318,
    46,
    THEME.bodyFont,
    11,
    BOLD,
    THEME.mutedInk
  );

  fill(THEME.metroBlue);
  stroke(THEME.ink);
  strokeWeight(2.5);
  rect(54, y + 216, 282, 42, 10);
  drawCenteredText(
    "📷 QR SIMULE ET (TEST)",
    54,
    y + 216,
    282,
    42,
    THEME.bodyFont,
    11,
    BOLD,
    THEME.paper
  );

  fill(THEME.metroSilver);
  stroke(THEME.ink);
  strokeWeight(2);
  rect(125, y + 268, 140, 32, 8);
  drawCenteredText("TARAMAYI KAPAT", 125, y + 268, 140, 32, THEME.bodyFont, 10, BOLD, THEME.ink);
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
    "QR TARA - KARAKTERI KESFET",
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
    "Ust sagdaki 'QR TARA' ile kamerayi ac ve\nkarakter altindaki QR'i okutarak karakteri ac.",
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
    "QR OKUMAK ICIN 'QR TARA'YA BAS",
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

  // Sol karakter penceresi: hareketli beyaz cam yansimasi kaldirildi, statik zemin bembeyaz
  let winX = 12;
  let winY = 14;
  let winW = 176;
  let winH = 316;

  fill(THEME.paper);
  stroke(THEME.ink);
  strokeWeight(3);
  rect(winX, winY, winW, winH, 14);

  noStroke();
  fill(THEME.metroBlue);
  rect(winX + 3, winY + 3, winW - 6, 16, 11);
  fill(THEME.metroRed);
  rect(winX + 3, winY + 19, winW - 6, 4);

  fill(THEME.paper);
  stroke(THEME.ink);
  strokeWeight(2.5);
  rect(winX + 10, winY + 30, winW - 20, winH - 56, 10);

  fill(c.color);
  stroke(THEME.ink);
  strokeWeight(2);
  rect(winX + 10, winY + winH - 22, winW - 20, 12, 4);

  let img = charImages[activeChar];
  let isReady = Boolean(img && (charImageLoaded[activeChar] || (img.width > 0 && img.height > 0)));

  if (isReady && img.width > 0 && img.height > 0) {
    drawProportionalImage(img, winX + winW / 2, winY + 158 + floatY, winW - 22, winH - 64);
  } else {
    fill(c.accent);
    stroke(THEME.ink);
    strokeWeight(3);
    circle(winX + winW / 2, winY + 158 + floatY, 56);
    drawCenteredText(
      CHARS[activeChar].name,
      winX + 28,
      winY + 192 + floatY,
      120,
      20,
      THEME.bodyFont,
      10,
      BOLD,
      THEME.ink
    );
  }

  // Sag panel: karakter bilgisi ve altta kutucuksuz 6'li siluet / renkli karakter sirasi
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

  // Kutucuksuz, proporsiyonlu 6 karakter sirasi (kesfedilmemisse siluet, kesfedilmisse renkli PNG)
  let rowStartX = 204;
  let rowW = 138;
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
    "Hat Izi: " + foundCount + "/6 kesfedildi",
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
      ? "IZMIR TRIVIA"
      : currentMode === "env"
      ? "CEVRE GOZLEMI"
      : "DURAK DEFTERI AKISI";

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
  drawCenteredText("🎲 YENI", 284, 474, 78, 26, THEME.bodyFont, 10.5, BOLD, THEME.ink);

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
    showAnswer ? "CEVABI GIZLE" : "CEVABI / DETAYI GOR",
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
      label: "👁️ CEVRE",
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
      label: "⚡ TRIVIA",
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
      activeCol: THEME.metroRed,
      fg: THEME.paper,
      activeFg: THEME.paper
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
    fill(i === 3 ? THEME.metroRed : charColor || THEME.metroBlue);
    rect(x + 8, 695, w - 16, 4, 2);

    drawCenteredText(btns[i].label, x, 695, w, 55, THEME.bodyFont, 10, BOLD, tc);
  }
}

function drawStationDrawer() {
  fill(17, 24, 39, 175);
  noStroke();
  rect(0, 0, BASE_W, BASE_H);

  drawPosterBox(14, 150, 362, 540, THEME.paper, 16, 5);

  drawLeftText("DURAK DEFTERI & MODLAR", 28, 168, 290, 26, THEME.displayFont, 20, NORMAL, THEME.ink);

  fill(THEME.metroRed);
  stroke(THEME.ink);
  strokeWeight(2.5);
  rect(328, 164, 34, 30, 7);
  drawCenteredText("✕", 328, 164, 34, 30, THEME.bodyFont, 13, BOLD, THEME.paper);

  let voteHint = sessionModVoted
    ? "Bu taramada '" + votedModKey.toUpperCase() + "' modunu sectin (1 hak kullanildi)"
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
    drawLeftText("Ismin:", 28, 296, 334, 16, THEME.bodyFont, 10.5, BOLD, THEME.ink);
    fill(activeInputField === "name" ? "#F3F4F6" : THEME.metroSilver);
    stroke(THEME.ink);
    strokeWeight(activeInputField === "name" ? 2.5 : 2);
    rect(28, 314, 334, 30, 8);
    let cursorName = activeInputField === "name" && frameCount % 50 < 25 ? "|" : "";
    let displayAuthor = noteAuthorInput || "Ismini gir...";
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
    drawCenteredText("VAZGEC", 260, 440, 102, 38, THEME.bodyFont, 10.5, BOLD, THEME.ink);

    drawLeftText("Son Yolcu Izleri:", 28, 488, 334, 18, THEME.bodyFont, 10.5, BOLD, THEME.ink);
    let n = notes[0];
    fill(THEME.metroSilver);
    stroke(THEME.ink);
    strokeWeight(2);
    rect(28, 508, 334, 52, 9);
    drawLeftText(n.place + " - " + n.time, 38, 514, 314, 14, THEME.bodyFont, 9, BOLD, THEME.mutedInk);
    drawLeftText(n.text, 38, 529, 314, 28, THEME.bodyFont, 10, NORMAL, THEME.ink, 13);
  } else {
    drawLeftText("Son Yolcu Izleri:", 28, 296, 334, 20, THEME.bodyFont, 11.5, BOLD, THEME.ink);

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
    isWritingNote ? "✎ ISIM & NOT YAZILIYOR..." : "+ YENI YOLCU NOTU BIRAK",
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
          showToast("Bu taramada mod secim hakkini zaten kullandın!");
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
      isScanningMode = false;
    } else {
      openCameraScanner();
    }
    return;
  }

  if (isScanningMode) {
    let pulse = sin(frameCount * 0.1) * 4;
    let y = 148 + pulse;

    if (mx > 54 && mx < 336 && my > y + 216 && my < y + 258) {
      let nextIdx = activeChar === null ? 0 : (activeChar + 1) % CHARS.length;
      scanCharacter(nextIdx);
      return;
    }

    if (mx > 125 && mx < 265 && my > y + 268 && my < y + 300) {
      isScanningMode = false;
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
      isScanningMode = false;
      currentMode = "env";
      currentCardIndex = 0;
      showAnswer = false;
    }
    if (btnIdx === 1) {
      isScanningMode = false;
      currentMode = "social";
      currentCardIndex = 0;
      showAnswer = false;
    }
    if (btnIdx === 2) {
      isScanningMode = false;
      currentMode = "trivia";
      currentCardIndex = 0;
      showAnswer = false;
    }
    if (btnIdx === 3) {
      showDrawer = true;
    }
  }
}
// Magic Carpet Ride - Izmir WebAR Uygulama (p5.js) - Izmir Metro Edition

// İsteğe bağlı: Canlı sitedeki tüm kullanıcıların yorumları ortak görmesi için
// Firebase Realtime Database URL'nizi buraya girin (ör. "https://proje-adi-default-rtdb.firebaseio.com")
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
let charImages = [];
let charImageLoaded = [false, false, false, false, false, false];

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

let locationStatus = "Konum araniyor...";
let manualPlaceIndex = 0;

const STORAGE_KEY = "magic_carpet_ride_izmir_v1";

const IZMIR_POINTS = [
  { name: "KONAK - M1", lat: 38.4189, lon: 27.1287 },
  { name: "UCYOL - M1", lat: 38.3976, lon: 27.1235 },
  { name: "F. ALTAY - M1", lat: 38.3935, lon: 27.0656 },
  { name: "ALSANCAK GAR - T2", lat: 38.4386, lon: 27.1476 }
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
  metroGlass: "#F8FAFC",
  yellow: "#FFE600",
  mint: "#0D9488",
  orange: "#EA580C",
  blue: "#374151",
  red: "#E11D2E",
  answerBg: "#DCFCE7",
  displayFont: "Impact",
  bodyFont: "Helvetica",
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
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Sence Izmir Korfezi'nin en guzel doga manzarasi hangi durakta?'", a: "Ortak cevaptan sonra bu duraktaki favori kosenizi paylasin!" },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'in imbat ruzgari sence en cok hangi saatte keyifli oluyor?'", a: "Hava durumu ve ruzgar Izmir'de en dogal sohbet kapisidir." },
      { q: "SOHBET BASLAT: Yanindaki yolcuya don ve sor: 'Gediz Deltasi'nda flamingolari hic yakindan gordun mu?'", a: "Sehir icindeki yaban hayati herkesi sasirtir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Sence Izmir'de deniz kenarinda yildizlari izlemek icin en iyi yer neresi?'", a: "Gece gokyuzu onerileri guzel rota fikirleri acar." },
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Yagmurlu bir Izmir gununde cam kenarinda gitmek mi, durakta beklemek mi?'", a: "Kucuk ikilemler hizli cevap getirir." },
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Izmir'de adini yeni duydugun ilginc bir bitki ya da doga kosesi var mi?'", a: "Merak paylasilinca yolculuk kisalir." },
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Sence bu sehrin en ferah agacli sokagi hangisi?'", a: "Herkesin gizli bir golge rotasi vardir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Vapur guvertesinde ruzgari karsina almayi mi, iceride oturmayi mi seversin?'", a: "Korfez aliskanliklari ortak anilari tetikler." },
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Izmir'de mevsim gecisini en cok hangi kokudan ya da esintiden anliyorsun?'", a: "Duyusal sorular samimi hikayeler cikarir." },
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Bir doga belgeseli ceksek Izmir'in hangi duragindan baslardik?'", a: "Hayal gucu sorulari ortama nese katar." }
    ]
  },
  {
    category: "SANAT",
    name: "VERA",
    focus: "RENK & IMAJ",
    img: "vera.png",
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
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Izmir'in bu duragini bir sarki veya renkle anlatsan hangisi olurdu?'", a: "Sanat herkesin farkli yorumuyla cogalir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Sence Izmir'de gun batiminin en guzel renk verdigi nokta neresi?'", a: "Renk hafizasi herkesi ayni goruntude bulusturur." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'de en son hangi sergiye, konsere ya da tiyatroya gittin?'", a: "Kultur onerileri keyifli bir sohbet acar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Bu vagondaki atmosfer bir film sahnesi olsaydi hangi yonetmen cekerdi?'", a: "Sinema benzetmeleri eglenceli cevaplar getirir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'de duvar resmini veya mimarisini en cok sevdigin sokak hangisi?'", a: "Sehir estetigi uzerine sohbet yeni duraklar kesfettirir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Bir Izmir kartpostali tasarlasan on plana neyi koyardin?'", a: "Gorsel secimler kisinin sehre bakisini yansitir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Bugun ruh halini bir renk paletine cevirsen hangi iki renk cikardi?'", a: "Kisa ve yaratici sorular buzlari kolayca eritir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'i anlatan en sevdigin siir dizesi veya sarki sozu hangisi?'", a: "Edebiyat ve muzik ortak duygulari hizla yakalar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Eski bir Izmir fotografinda hangi donemi canli gormek isterdin?'", a: "Gorsel nostalji herkesin ilgisini ceker." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Sence bu duragin duvarina kocaman bir mural cizilse konusu ne olmali?'", a: "Kamusal sanat fikri yolculari ayni hayalde bulusturur." }
    ]
  },
  {
    category: "POP",
    name: "ZIPIR",
    focus: "RITIM & SEHIR HAVASI",
    img: "zipir.png",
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
      { q: "SOHBET BASLAT: Yanindakine don ve sor: 'Bugun yolculuk modun hangi sarki? Benimki tam bir Izmir marsi!'", a: "Gulumsemek en hizli buz kiricidir." },
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Izmir'de en iyi boyoz veya gevrek sence hangi durakta yenir?'", a: "Lezzet tartismasi Izmir'de asla bitmez." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Kordon cimlerinde arkadaslarla otururken en sevdigin atistirmalik hangisi?'", a: "Ortak Kordon aliskanliklari aninda samimiyet kurar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'de unutamadigin en iyi konser veya acik hava gecesi hangisiydi?'", a: "Muzik anilari yolculugu keyifli hale getirir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Sence Izmir'in en neseli ve hareketli sokagi hangisi?'", a: "Sehir favorileri herkeste farkli hikayeler acar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Vapur mu, tramvay mi, metro mu; senin favori Izmir ulasim modun hangisi?'", a: "Ulasim tercihi bile karakter ipucu verir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Bugun calma listende tekrar tekrar dinledigin bir parca var mi?'", a: "Sarki onerisi istemek en kolay iletisim yoludur." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir Fuari'nin eski lunapark veya sahne gunlerinden aklinda kalan bir ani var mi?'", a: "Fuar anilari kusaklar arasi kopru kurar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Sence bir Izmir gunu kahvesiz mi gecmez, caysiz mi?'", a: "Klasik ikilem sorulari hemen sohbet baslatir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Bu yolculuk 10 dakika daha uzasa hangi sarkiyi acardin?'", a: "Hafif ve eglenceli sorular gulumsetir." }
    ]
  },
  {
    category: "COGRAFYA",
    name: "HALID",
    focus: "YON & TOPOGRAFYA",
    img: "halid.png",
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
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Izmir'de en sevdigin aktarma veya yuruyus rotasi neresi?'", a: "Yeni bir kestirme rota ogrenebilirsin!" },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Karsiyaka yakasi mi, Konak-Alsancak yakasi mi; senin favorin hangisi?'", a: "Klasik Izmir yakalar sohbeti her zaman tutar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'e tepeden bakmayi en cok sevdigin seyir noktasi neresi?'", a: "Kadifekale, Asansor veya Bayrakli sirtlari guzel oneriler acar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Hafta sonu sehirden biraz uzaklasmak istesen Izmir'de ilk hangi yone gidersin?'", a: "Urla, Foca, Karaburun veya Sirince rotalari sohbeti uzatir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'de hic kaybolup tesadufen cok sevdigin bir sokaga ciktin mi?'", a: "Kesif hikayeleri yolculugun en keyifli anlatilaridir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Sence Izmir'in en guzel vapur hatti hangi iki iskele arasinda?'", a: "Deniz yolculugu anilari herkesi gulumsetir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Bu duraktan inince yurumeye en sevdigin yer neresi?'", a: "Yerel durak bilgisi en pratik tavsiyedir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'de ruzgari en sert ama manzarasi en guzel kiyi noktasi sence neresi?'", a: "Kiyi deneyimleri ortak gozlemleri ortaya cikarir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Sehri ilk kez gezen birine tek bir rota cizsen nereden baslatirdin?'", a: "Rota onerileri kisinin kendi Izmir haritasini gosterir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'in yokuslu mahallelerinde mi yoksa sahil duzlugunde mi yurumek daha keyifli?'", a: "Sehir temposu tercihleri keyifli sohbet baslatir." }
    ]
  },
  {
    category: "TARIH",
    name: "OSMAN",
    focus: "KATMAN & HAFIZA",
    img: "osman.png",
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
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Zaman makinesiyle Antik Smyrna carsisina insek ilk neye bakardik?'", a: "Tarih sohbeti bekleme suresini kisaltir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Kemeralti'nda kaybolmadan mutlaka ugradigin tarihi bir durak veya han var mi?'", a: "Kemeralti rotalari Izmir'in en zengin sohbet konusudur." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'in en sevdigin tarihi yapisi hangisi; Saat Kulesi mi, Asansor mu, Agora mi?'", a: "Klasik simgeler herkesin anisini canlandirir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Ailenden veya buyuklerinden dinledigin eski bir Izmir hikayesi var mi?'", a: "Kisisel sehir hafizasi en sicak sohbetleri acar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Eski Izmir tramvaylariyla Kordon'da yolculuk yapma sansin olsa nereye giderdin?'", a: "Nostaljik ulasim hayali keyifli cevaplar getirir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Sence Izmir'de hikayesi yeterince bilinmeyen ama mutlaka gorulmesi gereken yer neresi?'", a: "Gizli tarih noktalari merak uyandirir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Kizlarağasi Hani'nda bir kahve molasi versen yanina kimi alirdin?'", a: "Sicak ve hayal gucu acik sorular muhabbeti kolaylastirir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'in hangi semti sence eski ruhunu en cok koruyor?'", a: "Semt karakterleri uzerine sohbet her zaman akar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Bir muze kuracak olsan Izmir'in gundelik hayatindan icine ne koyardin?'", a: "Yaratici sorular yolculuga renk katar." },
      { q: "SOHBET BASLAT: Yanindakine sor: '9 Eylul kutlamalarinda Izmir'de en unutamadigin an hangisiydi?'", a: "Ortak sehir coskusu guclu bag kurar." }
    ]
  },
  {
    category: "TEMPO",
    name: "CANBERK",
    focus: "ADIM & HAREKET",
    img: "canberk.png",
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
      { q: "SOHBET BASLAT: Yanindaki yolcuya sor: 'Izmir'de yurumekten veya bisiklet surmekten en keyif aldigin sahil hatti hangisi?'", a: "Ortak rota sohbeti her zaman tutar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'BISIM ile sahilde hic bastan sona tur attin mi?'", a: "Sahil bisikleti deneyimi keyifli hikayeler acar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Sabah sporu insani misin yoksa gun batimi yuruyuscusu mu?'", a: "Gunluk rutin sorulari kolayca ortak nokta buldurur." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'de hangi takimi tutuyorsun ya da en sevdigin mac anisi hangisi?'", a: "Izmir kulup kulturu her zaman heyecanli sohbet acar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Gunde ortalama kac adim atiyorsun; Izmir yokuslari sayaci hizlandiriyor mu?'", a: "Adim sayisi karsilastirmasi eglenceli bir rekabet baslatir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Inciralti Kent Ormani'nda mi yoksa Kordon'da mi yurumek daha iyi?'", a: "Doga ve sahil parkuru karsilastirmasi guzel oneriler getirir." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Toplu tasimada bir durak erken inip yurume aliskanligin var mi?'", a: "Kucuk sehir aliskanliklari samimi sohbet kurar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Izmir'de acik havada spor veya esneme yapmak icin en sevdigin park neresi?'", a: "Mahalle parki onerileri cok ise yarar." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'Yogun bir gunun ardindan enerjini en hizli ne toplar; sahil havasi mi kahve mi?'", a: "Kisa ve sicak sorular aninda karsilik bulur." },
      { q: "SOHBET BASLAT: Yanindakine sor: 'MaratonIzmir veya sahil kosularina hic katildin mi ya da izlemeye gittin mi?'", a: "Sehir etkinlikleri ortak heyecan yaratir." }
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

function preload() {
  for (let i = 0; i < CHARS.length; i++) {
    charImageLoaded[i] = false;
    if (CHARS[i].img) {
      let imgPath = "./" + CHARS[i].img;
      charImages[i] = loadImage(
        imgPath,
        () => {
          charImageLoaded[i] = true;
        },
        () => {
          charImages[i] = loadImage(
            CHARS[i].img,
            () => {
              charImageLoaded[i] = true;
            },
            () => {
              charImageLoaded[i] = false;
            }
          );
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
  textAlign(CENTER, CENTER);
  text(str, x, y, w, h);
}

function drawLeftText(str, x, y, w, h, fontName, size, styleMode, col, leadingVal = null) {
  noStroke();
  fill(col);
  textFont(fontName);
  textStyle(styleMode);
  textSize(size);
  if (leadingVal !== null) textLeading(leadingVal);
  textAlign(LEFT, TOP);
  text(str, x, y, w, h);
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

function cycleFallbackPlace() {
  manualPlaceIndex = (manualPlaceIndex + 1) % IZMIR_POINTS.length;
  locationStatus = IZMIR_POINTS[manualPlaceIndex].name;
}

function detectNearestPlace() {
  if (!navigator.geolocation) {
    cycleFallbackPlace();
    return;
  }

  locationStatus = "KONUM ARANIYOR...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      let nearest = IZMIR_POINTS[0];
      let minDist = getDistanceMeters(latitude, longitude, nearest.lat, nearest.lon);

      for (let i = 1; i < IZMIR_POINTS.length; i++) {
        const pt = IZMIR_POINTS[i];
        const d = getDistanceMeters(latitude, longitude, pt.lat, pt.lon);
        if (d < minDist) {
          minDist = d;
          nearest = pt;
          manualPlaceIndex = i;
        }
      }

      locationStatus =
        minDist < 800
          ? nearest.name + " - " + Math.round(minDist) + "M"
          : "IZMIR - " + nearest.name;
    },
    () => {
      cycleFallbackPlace();
    },
    { enableHighAccuracy: true, timeout: 5000 }
  );
}

function openCameraScanner() {
  isScanningMode = true;
  detectNearestPlace();
  try {
    if (!camReady && capture && capture.elt && capture.elt.play) {
      capture.elt.play().catch(() => {});
    }
  } catch (e) {}
  showToast("Arka kamerayi sticker'a dogrult");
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
  fill(activeChar !== null ? CHARS[activeChar].color : THEME.metroBlue);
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
    THEME.ink
  );
}

function drawScanStatusBar() {
  drawPosterBox(14, 56, 244, 34, THEME.metroSilver, 9, 3);

  let statusLabel = isScanningMode
    ? "ARKA KAMERA ACIK"
    : activeChar === null
    ? "HEDEF BEKLENIYOR"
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
    isScanningMode ? "✕ KAPAT" : "🎯 HEDEF TARA",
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

  let camBadge = camReady ? "ARKA KAMERA AKTIF" : "KAMERA IZNI / SIMULASYON";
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
    "STICKER'I CERCEVEYE HIZALA",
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
    "Karakter hedefi kamerada okundugunda\nkamera kapanir ve beyaz sahne acilir.",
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
    "📷 HEDEF OKUNDU (TEST ET)",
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
    "STICKER TARA - SAHNEYI AC",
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
    "Ust sagdaki 'HEDEF TARA' ile arka kamerayi ac,\nkarakteri okutunca sahne ve modlar acilsin.",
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
    "KAMERAYI ACMAK ICIN 'HEDEF TARA'YA BAS",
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
  let floatY = sin(frameCount * 0.08) * 5;

  push();
  translate(14, 108);

  drawPosterBox(0, 0, 362, 344, THEME.paper, 16, 4);

  let winX = 12;
  let winY = 14;
  let winW = 176;
  let winH = 316;

  fill(THEME.metroSilver);
  stroke(THEME.ink);
  strokeWeight(3);
  rect(winX, winY, winW, winH, 14);

  noStroke();
  fill(THEME.metroBlue);
  rect(winX + 3, winY + 3, winW - 6, 16, 11);
  fill(THEME.metroRed);
  rect(winX + 3, winY + 19, winW - 6, 4);

  fill(THEME.metroGlass);
  stroke(THEME.ink);
  strokeWeight(2.5);
  rect(winX + 10, winY + 30, winW - 20, winH - 56, 10);

  noStroke();
  fill(255, 255, 255, 160);
  quad(
    winX + 22, winY + 36,
    winX + 46, winY + 36,
    winX + 24, winY + 140,
    winX + 14, winY + 120
  );
  quad(
    winX + 54, winY + 36,
    winX + 64, winY + 36,
    winX + 32, winY + 150,
    winX + 26, winY + 142
  );

  fill(c.color);
  stroke(THEME.ink);
  strokeWeight(2);
  rect(winX + 10, winY + winH - 22, winW - 20, 12, 4);

  // Hareket eden karakter gorseli (Sol Pencere)
  push();
  translate(winX + winW / 2, winY + 158 + floatY);

  let img = charImages[activeChar];
  let isReady = Boolean(img && (charImageLoaded[activeChar] || (img.width > 0 && img.height > 0)));

  if (isReady && img.width > 0 && img.height > 0) {
    let maxW = winW - 22;
    let maxH = winH - 64;
    let ratio = img.width / img.height;

    let drawW = maxW;
    let drawH = drawW / ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * ratio;
    }

    imageMode(CENTER);
    image(img, 0, 0, drawW, drawH);
    imageMode(CORNER);
  } else {
    fill(c.accent);
    stroke(THEME.ink);
    strokeWeight(3);
    circle(0, 0, 56);
    drawCenteredText(
      CHARS[activeChar].name,
      -60,
      34,
      120,
      20,
      THEME.bodyFont,
      10,
      BOLD,
      THEME.ink
    );
  }

  pop();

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
    142,
    THEME.bodyFont,
    11,
    BOLD,
    THEME.ink,
    15
  );

  let slotStartX = 206;
  let slotY = 266;
  let slotSize = 19;
  let slotGap = 5.2;
  for (let i = 0; i < 6; i++) {
    let sx = slotStartX + i * (slotSize + slotGap);
    let slotImg = charImages[i];
    let slotReady = Boolean(slotImg && (charImageLoaded[i] || (slotImg.width > 0 && slotImg.height > 0)));

    if (discovered[i]) {
      fill(CHARS[i].color);
      stroke(THEME.ink);
      strokeWeight(2);
      rect(sx, slotY, slotSize, slotSize, 5);

      if (slotReady) {
        imageMode(CENTER);
        image(slotImg, sx + slotSize / 2, slotY + slotSize / 2, slotSize - 4, slotSize - 4);
        imageMode(CORNER);
      } else {
        drawCenteredText(
          "★",
          sx,
          slotY,
          slotSize,
          slotSize,
          THEME.bodyFont,
          10,
          BOLD,
          getContrastingTextColor(CHARS[i].color)
        );
      }
    } else {
      fill(THEME.paper);
      stroke("#9CA3AF");
      strokeWeight(1.5);
      rect(sx, slotY, slotSize, slotSize, 5);
      drawCenteredText("·", sx, slotY, slotSize, slotSize, THEME.bodyFont, 12, BOLD, "#6B7280");
    }
  }

  let foundCount = discovered.filter(Boolean).length;
  drawLeftText(
    "Hat Izi: " + foundCount + "/6 kesfedildi",
    206,
    294,
    134,
    20,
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
      : "SOHBET BASLATICI";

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
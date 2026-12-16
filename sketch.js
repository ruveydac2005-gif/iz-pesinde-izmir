// Magic Carpet Ride - İzmir Tramvay WebAR (p5.js · Eskiz Uyumlu Final Sürüm)
// 6 Durak & 6 Karakter Hikâyesi · Smooth Karakter Hareketi · Canlı Klavye Yazımı & Sesi · Yanıp Sönen Konum Noktası

const GEMINI_CONFIG = {
  // Yerel test için; GitHub'a pushlamadan önce boş bırak.
  apiKey: "",
  model: "gemini-2.5-flash"
};

const BASE_W = 420;
const BASE_H = 820;
let uiScale = 1;
let offsetX = 0;
let offsetY = 0;

let scannerVideo = null;
let camReady = false;
let camStarting = false;
let qrCanvas;
let qrCtx;
let qrScanCooldown = 0;
let lastQrRaw = "";

let charImages = [];
let charImageLoaded = [false, false, false, false, false, false];

let activeChar = 0; // 1. Adım: Fahrettin Altay · Vera ile başlar
let isScanningMode = false;
let isDemoMode = true;
let demoStepIndex = 1;

let discovered = [true, false, false, false, false, false];
let scanOrder = [0];
let lastScanTimestamp = null;
let storyChapters = [];

// Klavye yazım animasyonu ve klavye sesi
let fullTargetStory = "";
let displayedStory = "";
let typewriterIndex = 0;
let typewriterAccumulator = 0;
let soundEnabled = true;
let audioCtx = null;

let isGeneratingStory = false;
let storySourceLabel = "";

let finalStoryUnlocked = false;
let finalStoryText = "";
let finalNarratorIdx = null;
let showFinalModal = false;
let showCharPickerModal = false;

let statusToast = "";
let statusToastTimer = 0;
let scanFlash = 0;

// Senin belirlediğin 6 adımlı jüri demo rotası
const SIX_STOP_DEMO_PLAN = [
  { charIdx: 0, stationIdx: 0 },  // 1. Adım: Fahrettin Altay · Vera
  { charIdx: 1, stationIdx: 4 },  // 2. Adım: Göztepe · Halid
  { charIdx: 2, stationIdx: 8 },  // 3. Adım: Karataş · Kerem
  { charIdx: 3, stationIdx: 9 },  // 4. Adım: Konak İskele · Osman
  { charIdx: 4, stationIdx: 14 }, // 5. Adım: Alsancak Gar · Zıpır
  { charIdx: 5, stationIdx: 17 }  // 6. Adım: Halkapınar · Canberk
];

// Her bir karakter için senin yazdığın birebir 6 adımlı hikâyeler
const CURATED_STEP_STORIES = {
  0: "Rayların ilk titreşimi ayağımın altında uyanırken içimde bir sakinlik yerleşiyor; İnciraltı yönünden sızan sabah ışığı vagonun camlarına eğik düşüyor. Pencereden dışarı baktığında rayların hemen yanında uzanan o yeşil hat boyunca İnciraltı Kent Ormanı’nın ağaç sırasını, biraz beride Balçova’nın sabah uyanışında açılan sokaklarını ve elinde çantasıyla, defteriyle yürüyenlerin o ilk sessiz adımlarını göreceksin. Hemen şu hattın batısında uzanan İnciraltı’ndaki ağaç dokularının ve açık kıyı-orman geçişlerinin sabah ışığını nasıl süzüp kırdığı, günün ilk görsel eskizi gibi camlara yansıyor; insanın kendi içine çekilip baktığı o dingin sabah anında, dışarıdaki her ışık kırıntısı ayrı bir fısıltı gibi duruyor.\n\nKafanı camdan dışarı çevir; ağaç çizgisinin arkasından sızan ilk ışığın ray kenarındaki gölgeleri nasıl kıpırdattığına bak.",
  1: "Kıyı çizgisine vurduğunda sabahın o ilk ışığı, valla insanın içi bir ferahlıyor; Göztepe’deyiz evlat. Pencereden dışarı çevirirsen başını, Göztepe Sahili’nin o uzun yürüyüş ve bisiklet hattını, denize doğru uzanan Göztepe Vapur İskelesi’nin çizgisini ve hemen arkasında Mithatpaşa Caddesi’ne tırmanan eski apartmanların arkasından denize inen dar sokakları göreceksin. Körfez içindeki akıntıların, sığ kıyı tabanının ve rüzgarın nasıl birleşip bu hattın kıyı çizgisini şekillendirdiği, sahil boyunca yürürken her adımda hissedilen doğal bir harita gibi duruyor; kıyıya geldikçe nefesin de açılır, koca körfez kucak açar gibi karşılar seni.\n\nKaldırımda yürüyenlerin adım hızına ve sahil şeridindeki ağaçların rüzgarla aynı yöne yatmasına kısa bir bakış at.",
  2: "Sahilin o açık rüzgarından ayrılıp yokuşun ve taşın yanına girdiğimizde her ayrıntı daha keskin görünmeye başlıyor; Karataş’tayız. Kafanı kaldırıp dışarı baktığında yokuşun hemen üzerinde yükselen Tarihi Asansör’ün kule gövdesini, Dario Moreno Sokağı’na inen taş basamakların eğimini ve aşağıda Mithatpaşa ile sahil hattı arasında sıkışmış eski taş evlerin duvar dokusunu göreceksin. Bu kıyı ve yokuş hattı boyunca göçmen kuşların hava akımlarını ve kıyı çizgisini yön bulma ipucu olarak nasıl kullandığını, yükselen akımların kanat çırpışlarını nasıl kolaylaştırdığını dikkatle incelersen, dışarıdaki eğimle gökyüzü arasında ince bir doğal denge kurulduğunu tam olarak yakalarsın; taşların duruşundan rüzgarın yönüne kadar hiçbir şey tesadüf değil.\n\nBaşını biraz yukarı kaldır; yokuşun üstündeki kule yapısını, taş duvarların eğimini ve cephelerde kırılan ışığı yakala.",
  3: "Yokuşun ve o taşların düzeninden çıkıp meydanın açıklığına vardığımızda şehir bütün ağırlığıyla, bütün görkemiyle karşımıza dikiliyor; Konak’tayız. Dışarı baktığında Konak Meydanı’nın tam ortasında yükselen o ince taş oymalı Saat Kulesi’ni, hemen yanı başında duran Konak Yalı Camii’nin çini ve taş işçiliğini, beride Kemeraltı’na açılan girişleri ve Konak Pier ile vapur iskelesinin hareketini göreceksin. 1901’de dikilen Saat Kulesi’nin ve yanındaki Yalı Camii’nin tam bu kıyıda, gümrük ve iskele hayatının tam ortasında toplanması, şehrin yüzyıllardır denizden gelen ticareti ve gündelik telaşı tek bir meydanda nasıl buluşturduğunu gösteriyor; zaman burada acele etmez, yüzyıllar aynı taşın üzerinde durup seni izler.\n\nBakışını binaların üzerinden biraz uzağa, meydandaki taş kuleye ve iskele tarafındaki açıklığa çevir.",
  4: "Ayy o meydanın ağır taşlarından çıkıp Alsancak’a daldığımız an hop diye yerimizden fırlıyoruz, resmen kıpır kıpır oluyor içimiz! Pencereden dışarı baktığında Kıbrıs Şehitleri Caddesi’ne ve Alsancak sokaklarına açılan o canlı hareketi, vitrinlerdeki parlak renkleri, kafelerin önündeki kalabalığı ve sokakta hiç beklemediğin o anlık görüntüleri göreceksin. Konak’ın o ağır vakur havasından bir anda kopup bu cıvıltıya karışmak bile insana kanat takıyor; Alsancak’ın arka sokaklarında ve vitrin aralarında aniden beliren o renkli duvar işleri, neon ışıklar ve kalabalığın üstündeki beklenmedik stil sıçramaları, sokağın kendi içinde kurduğu o hızlı, şaşırtıcı ve anlık ritmin parçası gibi parlıyor, dur durak bilmiyor!\n\nDışarıda gözüne çarpan en canlı rengi ya da hiç beklemediğin küçük bir hareketi yakala.",
  5: "Tam gaz, hop hop derken hattın düğümlendiği Halkapınar’a geldik dostum, bütün bu yolun enerjisi şimdi burada toplanıyor! Dışarıya baktığında farklı yönlerden gelen rayların ve aktarma hatlarının burada buluştuğunu, geniş açık alanı, çevre yoluna ve stadyum/spor hattına uzanan o hareketli aksı ve tempolu adımlarla yürüyen insanları göreceksin. Halkapınar’ın hemen yanında uzanan spor tesisleri ve stadyum hattının, farklı güzergahlardan gelen hareketi tek bir geniş alanda toplaması, uzun bir yolu tamamlamanın bedende bıraktığı o diri ve açık nefesle birebir örtüşüyor; baştan sona ne güzel bir tur attık be, artık dışarıya baktığında bu şehir sadece geçilen bir rota değil, adım adım içinde yürüdüğün canlı bir alan olarak kalacak.\n\nDışarıya son bir kez bak ve gökyüzü ile şehrin birleştiği o çizgiyi aklında tut."
};

let currentStationIndex = 0;
let locationStatus = "FAHRETTİN ALTAY - T2";
let currentNearbyStructures = "İnciraltı Kent Ormanı, Balçova sokakları ve kıyı-orman geçişi";
let currentRouteHint = "Güney kıyı ucundan başlayan hat";

const STORAGE_KEY = "magic_carpet_ride_izmir_final_v3";

const CHAR_SLUG_MAP = {
  vera: 0,
  halid: 1,
  kerem: 2,
  osman: 3,
  zipir: 4,
  "zıpır": 4,
  canberk: 5
};

const TRAM_STATIONS = [
  { name: "FAHRETTİN ALTAY - T2", line: "T2", lat: 38.3938, lon: 27.0652, structures: "İnciraltı Kent Ormanı, Balçova sokakları ve kıyı-orman geçişi", routeNote: "Güney kıyı ucundan başlayan hat" },
  { name: "ÜÇKUYULAR - T2", line: "T2", lat: 38.3952, lon: 27.0695, structures: "Üçkuyular İskele, sahil yürüyüş aksı ve kıyı geçişi", routeNote: "Körfez güney kıyısı boyunca" },
  { name: "AHMED ADNAN SAYGUN SANAT MERKEZİ - T2", line: "T2", lat: 38.3970, lon: 27.0785, structures: "Ahmed Adnan Saygun Sanat Merkezi (AASSM) konser ve sergi salonları", routeNote: "Sanat ve kıyı aksında" },
  { name: "GÜZELYALI - T2", line: "T2", lat: 38.4005, lon: 27.0935, structures: "Güzelyalı kıyı şeridi ve sahil rekreasyonu", routeNote: "Kıyı boyunca ilerlerken" },
  { name: "GÖZTEPE - T2", line: "T2", lat: 38.4028, lon: 27.1024, structures: "Göztepe Sahili yürüyüş ve bisiklet hattı, Göztepe Vapur İskelesi ve Mithatpaşa Caddesi", routeNote: "Sahil hattı üzerinde" },
  { name: "SADIKBEY - T2", line: "T2", lat: 38.4088, lon: 27.1195, structures: "Kıyı boyu sokak dokusu ve sahil yürüyüş parkuru", routeNote: "Kıyı şeridini izlerken" },
  { name: "KÖPRÜ - T2", line: "T2", lat: 38.4055, lon: 27.1112, structures: "Rayların kıvrıldığı kentsel geçiş noktası ve sahil bağlantısı", routeNote: "Kıyı geçişinde" },
  { name: "KARANTİNA - T2", line: "T2", lat: 38.4125, lon: 27.1232, structures: "Karantina Vapur İskelesi, Körfez kıyısı ve kıyı taş hattı", routeNote: "Körfez kıyısı boyunca" },
  { name: "KARATAŞ - T2", line: "T2", lat: 38.4152, lon: 27.1252, structures: "Tarihi Asansör, Dario Moreno Sokağı ve Mithatpaşa taş evleri", routeNote: "Tarihi yamaç ve kıyı eşiğinde" },
  { name: "KONAK İSKELE - T2", line: "T2", lat: 38.4182, lon: 27.1275, structures: "Konak Meydanı, Saat Kulesi, Konak Yalı Camii, Kemeraltı ve Konak Pier", routeNote: "Kentin tarihi ve ticari merkezinde" },
  { name: "GAZİ BULVARI - T2", line: "T2", lat: 38.4318, lon: 27.1432, structures: "Kızlarağası Hanı, Hisar Camii, Basmane Garı ve Çankaya aksı", routeNote: "Tarihi çarşı ve bulvar aksında" },
  { name: "KÜLTÜRPARK - ATATÜRK LİSESİ - T2", line: "T2", lat: 38.4335, lon: 27.1455, structures: "Kültürpark, İzmir Enternasyonal Fuarı, İzmir Sanat ve İzmir Atatürk Lisesi", routeNote: "Fuar ve eğitim dokusu boyunca" },
  { name: "HOCAZADE CAMİİ - T2", line: "T2", lat: 38.4265, lon: 27.1378, structures: "Hocazade Camii ve Kıbrıs Şehitleri Caddesi", routeNote: "Alsancak merkezinde" },
  { name: "ATATÜRK SPOR SALONU - T2", line: "T2", lat: 38.4352, lon: 27.1492, structures: "İzmir Atatürk Spor Salonu ve çevresindeki spor/fuar kompleksi", routeNote: "Spor ve fuar çevresinde" },
  { name: "ALSANCAK GAR - T2", line: "T2", lat: 38.4386, lon: 27.1476, structures: "Kıbrıs Şehitleri Caddesi, Alsancak sokakları, vitrinler ve Tarihi Alsancak Garı", routeNote: "Liman, gar ve sokak ritmi hattında" },
  { name: "ALSANCAK STADYUMU / HAVAGAZI - T2", line: "T2", lat: 38.4402, lon: 27.1548, structures: "Alsancak Mustafa Denizli Stadyumu ve Tarihi Havagazı Fabrikası", routeNote: "Şehitler Cd. / Liman Cd. geçişinde" },
  { name: "ÜNİVERSİTE - T2", line: "T2", lat: 38.4402, lon: 27.1578, structures: "Yaşar Üniversitesi Kampüsü ve çevresindeki kentsel yerleşke", routeNote: "Üniversite aksında" },
  { name: "HALKAPINAR - T2", line: "T2", lat: 38.4368, lon: 27.1638, structures: "Halkapınar aktarma merkezi, rayların düğüm noktası ve stadyum/spor hattı", routeNote: "Aktarma ve spor aksı düğümünde" },
  { name: "ALAYBEY - T1", line: "T1", lat: 38.4548, lon: 27.1268, structures: "Alaybey İZBAN/kıyı aksı ve kuzey Körfez sahil şeridi", routeNote: "Körfezin kuzey kıyısında" },
  { name: "KARŞIYAKA İSKELE - T1", line: "T1", lat: 38.4556, lon: 27.1168, structures: "Karşıyaka Çarşısı, Osman Bey Parkı ve Karşıyaka İskele", routeNote: "Karşıyaka kıyı ve çarşı merkezinde" },
  { name: "NİKÂH SARAYI - T1", line: "T1", lat: 38.4562, lon: 27.1125, structures: "Karşıyaka Nikâh Sarayı ve kuzey sahil yürüyüş koridoru", routeNote: "Kuzey sahil hattı boyunca" },
  { name: "YUNUSLAR - T1", line: "T1", lat: 38.4568, lon: 27.1095, structures: "Yunuslar kıyı parkı ve sahil bisiklet/koşu hattı", routeNote: "Kıyı şeridi üzerinde" },
  { name: "BOSTANLI İSKELE - T1", line: "T1", lat: 38.4572, lon: 27.1065, structures: "Bostanlı Gün Batımı Terası, Yasemin Kafe ve Bostanlı İskele", routeNote: "Bostanlı sahil ve teras aksında" },
  { name: "ÇARŞI - T1", line: "T1", lat: 38.4584, lon: 27.1035, structures: "Bostanlı çarşı dokusu ve gündelik yaşam sokakları", routeNote: "Bostanlı iç aksında" },
  { name: "VİLAYET EVİ - T1", line: "T1", lat: 38.4594, lon: 27.1005, structures: "Vilayet Evi ve sahil rekreasyon hattı", routeNote: "Kıyı hattı boyunca" },
  { name: "SELÇUK YAŞAR - T1", line: "T1", lat: 38.4612, lon: 27.0972, structures: "Selçuk Yaşar aksı ve kuzey kıyı mahalle dokusu", routeNote: "Kuzey sahil şeridinde" },
  { name: "ATAKENT - T1", line: "T1", lat: 38.4638, lon: 27.0935, structures: "Atakent kıyı yerleşimi ve sahil yürüyüş/bisiklet hattı", routeNote: "Atakent kıyı aksında" },
  { name: "BİLİM MÜZESİ - T1", line: "T1", lat: 38.4655, lon: 27.0910, structures: "Karşıyaka Bilim Müzesi deney ve eğitim merkezi", routeNote: "Bilim ve kıyı hattında" },
  { name: "MUSTAFA KEMAL ATATÜRK SPOR SALONU - T1", line: "T1", lat: 38.4672, lon: 27.0885, structures: "Mustafa Kemal Atatürk Karşıyaka Spor Salonu, MaviBahçe ve Hilltown", routeNote: "Spor ve yaşam merkezi aksında" },
  { name: "MAVİŞEHİR - T1", line: "T1", lat: 38.4688, lon: 27.0860, structures: "Mavişehir aktarma noktası ve T1 şube/ring bağlantı hattı", routeNote: "Mavişehir kavşağında" },
  { name: "FLAMİNGO - T1/T3", line: "T1/T3", lat: 38.4735, lon: 27.0770, structures: "Sasalı Doğal Yaşam Parkı, Gediz Deltası eşiği ve T3 aktarması", routeNote: "Gediz Deltası ve Çiğli geçişinde" }
];

const THEME = {
  bgSoftGray: "#ECECEF",
  gridDarkGray: "#CFCFD6",
  gridMajorGray: "#B8B8C2",
  cardWhite: "#FFFFFF",
  storySurface: "#F3F2F6",
  ink: "#26262C",
  mutedInk: "#5A5A66",
  frameOuter: "#9B9BA5",
  frameInner: "#B6B6C0",
  fontFamily: "Urbanist",
  defaultAccent: "#7C3AED"
};

const CHARS = [
  {
    category: "Sanat",
    name: "VERA",
    dailyLine: "Şu an etrafındaki en sessiz ışığı fark et; küçük gölgeler bu ana derinlik katsın, belki yeni bir çizgi de tam orada saklıdır—hadi bakalım!",
    voiceGuide:
      "İçe dönük, sessiz, sezgisel ve bohem bir sanatçı gibi konuş. Önceki karakter adını anmadan geçilen yerlerin izini taşı; meta-etiket kelimeler kullanma.",
    img: "vera.png",
    silImg: "vera_siluet.png",
    color: "#7C3AED",
    softBg: "#F5F0FF"
  },
  {
    category: "Coğrafya",
    name: "HALİD",
    dailyLine: "Şu an rüzgârın geldiği yöne ve ufuktaki çizgiye bak; küçük kıyı kıpırtıları bu anı dengelesin, belki yeni bir yön duygusu da tam orada saklıdır—hadi bakalım!",
    voiceGuide:
      "Babacan, sıcak, sahiplenici ve yön bilgesi bir gezgin gibi konuş ('evlat' gibi doğal hitaplar kullanabilirsin). Önceki karakter adını anmadan geçilen yerlerin izini sürdür; meta-etiket kullanma.",
    img: "halid.png",
    silImg: "halid_siluet.png",
    color: "#0284C7",
    softBg: "#EEF8FF"
  },
  {
    category: "Bilim",
    name: "KEREM",
    dailyLine: "Şu an etrafındaki en ilginç düzeni ve sesi yakala; küçük merak kıvılcımları bu anı canlandırsın, belki yeni bir soru da tam orada saklıdır—hadi bakalım!",
    voiceGuide:
      "Titiz, dikkatli, gözlemci ve analitik bir araştırmacı gibi konuş. Önceki karakter adını anmadan kıyı rüzgârından yokuş ve taşın düzenine geçişi erit; meta-etiket kullanma.",
    img: "kerem.png",
    silImg: "kerem_siluet.png",
    color: "#15803D",
    softBg: "#EFFDF4"
  },
  {
    category: "Tarih",
    name: "OSMAN",
    dailyLine: "Şu an çevrendeki en eski taşın ya da sokağın izini hisset; küçük anı kırıntıları bu ana ağırlık katsın, belki yeni bir hikâye de tam orada saklıdır—hadi bakalım!",
    voiceGuide:
      "Karizmatik, kendinden emin, ağırbaşlı ve bilge bir tarihçi gibi konuş. Önceki karakter adını anmadan yokuştan meydanın ağırlığına geçişi hissettir; meta-etiket kullanma.",
    img: "osman.png",
    silImg: "osman_siluet.png",
    color: "#B91C1C",
    softBg: "#FFF2F2"
  },
  {
    category: "Pop",
    name: "ZIPIR",
    dailyLine: "Şu an etrafındaki en canlı renkle en tatlı kokuyu yakala; küçük kıpırtılar bu anı şenlendirsin, belki yeni bir fikir ya da gülümseme de tam orada saklıdır—hadi bakalım!",
    voiceGuide:
      "Coşkulu, kıpır kıpır, şaşkın ve hevesli bir sokak gezgini gibi konuş. Önceki karakter adını anmadan meydanın ağır taşlarından sokağın cıvıltısına sıçrayışı anlat; meta-etiket kullanma.",
    img: "zipir.png",
    silImg: "zipir_siluet.png",
    color: "#C25998",
    softBg: "#FDF2F8"
  },
  {
    category: "Spor",
    name: "CANBERK",
    dailyLine: "Şu an omuzlarını gevşetip yürüyüşün ya da nefesin ritmini yakala; küçük hareket kıvılcımları bu anı tazelesin, belki yeni bir tempo da tam orada saklıdır—hadi bakalım!",
    voiceGuide:
      "Hareketli, dostane, enerjik bir yol arkadaşı gibi konuş. Önceki karakter adını anmadan baştan sona geçilen yolun enerjisini düğüm noktasında topla; meta-etiket kullanma.",
    img: "canberk.png",
    silImg: "canberk_siluet.png",
    color: "#B45309",
    softBg: "#FFFBEB"
  }
];

function injectUrbanistFont() {
  if (document.getElementById("urbanist-font-link")) return;
  const link = document.createElement("link");
  link.id = "urbanist-font-link";
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Urbanist:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500;1,600&display=swap";
  document.head.appendChild(link);
}

// Dinamik ve canlı mekanik/yumuşak klavye tuş sesi
function ensureAudioContext() {
  if (!soundEnabled) return null;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch (e) {
    return null;
  }
}

function playKeyboardKeySound(ch) {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== "running") return;

  try {
    const now = ctx.currentTime;
    const isSpace = ch === " ";
    const isNewline = ch === "\n";
    const code = ch ? ch.charCodeAt(0) : 65;

    // 1. Kısa tok tuş gövdesi (oscillator)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = isNewline ? "sine" : "triangle";

    const basePitch = isNewline ? 420 : isSpace ? 320 : 580 + (code % 11) * 28;
    osc.frequency.setValueAtTime(basePitch, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + (isNewline ? 0.045 : 0.022));

    const peakGain = isNewline ? 0.05 : isSpace ? 0.032 : 0.038;
    oscGain.gain.setValueAtTime(peakGain, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0005, now + (isNewline ? 0.05 : 0.024));

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (isNewline ? 0.055 : 0.026));

    // 2. Hafif klavye click tınısı (kısa filtered noise burst)
    const bufferSize = Math.floor(ctx.sampleRate * 0.012);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(isSpace ? 1350 : 2100 + (code % 7) * 140, now);
    filter.Q.setValueAtTime(2.2, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(isSpace ? 0.035 : 0.045, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    whiteNoise.start(now);
  } catch (e) {}
}

function startTypewriterText(text) {
  fullTargetStory = text || "";
  displayedStory = "";
  typewriterIndex = 0;
  typewriterAccumulator = 0;
}

// Dinamik, canlı ve orta-yüksek hızda klavye yazımı + tuş sesi
function updateTypewriterAnimation() {
  if (typewriterIndex >= fullTargetStory.length) return;

  // Orta-yüksek hız: kare başına ~1.85 karakter (60fps'de ~110 karakter/sn; 650 karakter ~5.8 sn)
  typewriterAccumulator += 1.85;
  let steps = floor(typewriterAccumulator);
  typewriterAccumulator -= steps;

  let soundedThisFrame = false;
  for (let s = 0; s < steps && typewriterIndex < fullTargetStory.length; s++) {
    const ch = fullTargetStory[typewriterIndex];
    displayedStory += ch;
    typewriterIndex++;

    // Noktalama işaretlerinde çok kısa doğal es ver
    if (ch === "." || ch === "!" || ch === "?" || ch === ";") {
      typewriterAccumulator -= 2.2;
    } else if (ch === ",") {
      typewriterAccumulator -= 0.9;
    }

    if (!soundedThisFrame && (typewriterIndex % 2 === 1 || ch === " " || ch === "\n")) {
      playKeyboardKeySound(ch);
      soundedThisFrame = true;
    }
  }
}

function completeTypewriterImmediately() {
  if (typewriterIndex < fullTargetStory.length) {
    displayedStory = fullTargetStory;
    typewriterIndex = fullTargetStory.length;
  }
}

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

function showToast(msg) {
  statusToast = msg;
  statusToastTimer = 140;
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        activeChar,
        isDemoMode,
        demoStepIndex,
        discovered,
        scanOrder,
        lastScanTimestamp,
        storyChapters,
        finalStoryUnlocked,
        finalStoryText,
        finalNarratorIdx,
        currentStationIndex,
        currentNearbyStructures,
        currentRouteHint
      })
    );
  } catch (e) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw);
    if (Array.isArray(s.discovered) && s.discovered.length === 6) {
      discovered = s.discovered.map(Boolean);
    }
    if (Array.isArray(s.scanOrder)) scanOrder = s.scanOrder;
    if (typeof s.lastScanTimestamp === "number") lastScanTimestamp = s.lastScanTimestamp;
    if (Array.isArray(s.storyChapters)) storyChapters = s.storyChapters;
    if (typeof s.finalStoryUnlocked === "boolean") finalStoryUnlocked = s.finalStoryUnlocked;
    if (typeof s.finalStoryText === "string") finalStoryText = s.finalStoryText;
    if (typeof s.finalNarratorIdx === "number") finalNarratorIdx = s.finalNarratorIdx;
    if (typeof s.isDemoMode === "boolean") isDemoMode = s.isDemoMode;
    if (typeof s.demoStepIndex === "number") demoStepIndex = s.demoStepIndex;

    if (typeof s.currentStationIndex === "number" && TRAM_STATIONS[s.currentStationIndex]) {
      applyStationIndex(s.currentStationIndex, false);
    }

    if (typeof s.activeChar === "number" && CHARS[s.activeChar]) {
      activeChar = s.activeChar;
      const ch = storyChapters.find((item) => item.charIndex === activeChar);
      if (ch) {
        startTypewriterText(ch.text);
      } else {
        startTypewriterText(buildFallbackStory(activeChar));
      }
      return true;
    }
  } catch (e) {}
  return false;
}

function buildFallbackStory(charIdx) {
  if (CURATED_STEP_STORIES[charIdx]) {
    return CURATED_STEP_STORIES[charIdx];
  }
  const st = TRAM_STATIONS[currentStationIndex] || TRAM_STATIONS[0];
  return `Pencereden dışarıdaki ${st.structures} dokusuna bak; bu durakta inip çevreyi adım adım keşfedebilirsin.`;
}

function buildFallbackFinalStory(narratorIdx = null) {
  const narrator = typeof narratorIdx === "number" && CHARS[narratorIdx] ? CHARS[narratorIdx] : CHARS[5];
  const voices = [
    "İnciraltı’nın sabah ışığından başlayıp Göztepe kıyısına, Karataş’ın taş basamaklarından Konak’ın ağırlığına, Alsancak’ın kıpırtısından Halkapınar’ın geniş açıklığına uzanan bu hat, kentin altı farklı ruhunu tek bir eskizde birleştirdi. Şimdi pencereden dışarı baktığında her durak kendi ışığı ve iziyle seninle konuşmaya devam ediyor.",
    "Sabahın ilk ışığıyla İnciraltı kıyısından yola çıkıp Göztepe rüzgârını, Karataş yokuşunu, Konak meydanını ve Alsancak sokaklarını geçerek Halkapınar’da bütün hattı tamamladık evlat. Koca Körfez’in iki yakasını birbirine bağlayan bu rota, artık sadece haritada bir çizgi değil, adım adım tanıdığın kendi şehrin.",
    "Kıyıdaki ağaç dokularından rüzgâr akımlarına, Karataş’taki taş eğimlerden Konak’ın tarih katmanlarına ve Alsancak’ın ritminden Halkapınar’daki aktarma düğümüne kadar her durak bir diğerinin izini tamamladı. Dışarıdaki hiçbir ayrıntının tesadüf olmadığını fark ettiğin an şehir bütün mantığıyla açılıyor.",
    "Sabahın dingin kıyılarından başlayıp yokuşun taş düzenini aşarak Konak’ın yüzyıllık meydanına, oradan Alsancak’ın cıvıltısına ve Halkapınar’ın büyük buluşma alanına ulaştık. Geçilen her durak bir öncekini ağırbaşlı bir hafızayla tamamladı; şimdi dışarı baktığında İzmir bütün katmanlarıyla karşında duruyor.",
    "Ayy sabahın o sakin ağaç ışığından çıkıp sahil rüzgârını, taş yokuşları, Konak’ın dev saat kulesini ve Alsancak’ın neonlu sokak cıvıltısını arkamıza alarak Halkapınar’a kadar geldik! Her durak birbirine eklenip şehri kocaman, rengârenk bir sahneye çevirdi—şimdi dışarı bak ve bu ritmin tadını çıkar!",
    "Tam gaz başladığımız bu yolda kıyı rüzgârından yokuşlara, tarihi meydanlardan cıvıl cıvıl sokaklara uzanıp sonunda Halkapınar’da bütün enerjimizi topladık dostum! Baştan sona ne güzel bir tur attık be; artık dışarıya baktığında bu şehir sadece geçilen bir rota değil, adım adım içinde yürüdüğün canlı bir alan olarak kalacak."
  ];
  return voices[narratorIdx] || voices[5];
}

async function generateStoryWithGemini(promptText, fallbackText) {
  const apiKey = (GEMINI_CONFIG.apiKey || "").trim();
  if (!apiKey) {
    return { text: fallbackText, isAi: false };
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      GEMINI_CONFIG.model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 320
        }
      })
    });

    if (!res.ok) {
      return { text: fallbackText, isAi: false };
    }

    const data = await res.json();
    const outText =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;

    const clean = (outText || "").trim();
    return clean ? { text: clean, isAi: true } : { text: fallbackText, isAi: false };
  } catch (e) {
    return { text: fallbackText, isAi: false };
  }
}

async function createChapterStory(charIdx, dayGap = 0, forceText = null) {
  const c = CHARS[charIdx];
  const st = TRAM_STATIONS[currentStationIndex] || TRAM_STATIONS[0];

  if (typeof forceText === "string" && forceText.trim().length > 0) {
    const existingIdx = storyChapters.findIndex((ch) => ch.charIndex === charIdx);
    const chapterObj = {
      charIndex: charIdx,
      station: st.name,
      structures: st.structures,
      dayGap,
      text: forceText.trim(),
      timestamp: Date.now()
    };
    if (existingIdx >= 0) storyChapters[existingIdx] = chapterObj;
    else storyChapters.push(chapterObj);

    startTypewriterText(forceText.trim());
    storySourceLabel = `${c.category} · ${st.name}`;
    isGeneratingStory = false;
    saveState();
    return;
  }

  const fallbackText = buildFallbackStory(charIdx);
  isGeneratingStory = true;
  storySourceLabel = `${c.category} · ${st.name}`;
  startTypewriterText("...");

  const todayStr = new Date().toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long"
  });

  const previousChaptersList = storyChapters.map(
    (ch, i) => `${i + 1}. Durak (${ch.station}): "${ch.text}"`
  );

  const isFirstChapter = previousChaptersList.length === 0;

  const prompt = [
    "Sen İzmir Tramvayı (T1, T2, T3) yolculuğunda konuşan karakterin kendisisin.",
    "AMACIN: İzleyicinin dikkatini ekrandan alıp pencereden DIŞARIYA çekmek, somut yapıları ve o alana dair özgün bir bilgiyi anlatmak ve sonunda kısa bir dışarı bakış yönlendirmesi vermek.",
    "KESİN KURALLAR:",
    "- Türkçe yaz, 3 akıcı cümle kur ve en sona ayrı satırda 1 kısa dışarı bakış yönlendirmesi ekle.",
    "- ASLA önceki karakterlerin adını anma; yalnızca geçilen yerlerin ve sürecin izini cümlelerin içinde erit.",
    "- ASLA 'sanat penceresinden', 'arketip', 'istikamet' gibi meta/etiket kelimeler kullanma.",
    `- Tarih: ${todayStr}.`,
    `- KONUM (${st.name}): Yakındaki yapılar: ${st.structures}.`,
    `- KARAKTER SESİ (${c.name}): ${c.voiceGuide}`,
    isFirstChapter
      ? "- GEÇMİŞ: İlk duraktasın; sabahın ilk ışığı ve rayların ilk titreşimiyle hikâyeyi başlat."
      : [
          `- GEÇMİŞ (${previousChaptersList.length + 1}. adım): Önceki duraklarda yaşananlar:`,
          previousChaptersList.join("\n"),
          `Geçen gün: ${dayGap} gün.`,
          "Önceki karakter adını anmadan geçilen mekanların atmosferinden yeni durağa geçişi hissettir."
        ].join("\n")
  ].join("\n");

  const result = await generateStoryWithGemini(prompt, fallbackText);

  const existingIdx = storyChapters.findIndex((ch) => ch.charIndex === charIdx);
  const chapterObj = {
    charIndex: charIdx,
    station: st.name,
    structures: st.structures,
    dayGap,
    text: result.text,
    timestamp: Date.now()
  };

  if (existingIdx >= 0) {
    storyChapters[existingIdx] = chapterObj;
  } else {
    storyChapters.push(chapterObj);
  }

  startTypewriterText(result.text);
  storySourceLabel = `${c.category} · ${st.name}`;
  isGeneratingStory = false;
  saveState();

  if (discovered.every(Boolean)) {
    finalStoryUnlocked = true;
    saveState();
    if (!finalStoryText) {
      showCharPickerModal = true;
    }
  }
}

async function generateCompletedCityStoryForCharacter(narratorIdx) {
  const narrator = CHARS[narratorIdx] || CHARS[5];
  finalNarratorIdx = narratorIdx;
  showCharPickerModal = false;
  showFinalModal = true;

  const fallbackFinal = buildFallbackFinalStory(narratorIdx);
  finalStoryText = "...";
  startTypewriterText("...");

  const chaptersBrief = storyChapters
    .map((ch) => `${ch.station}: ${ch.text}`)
    .join("\n");

  const prompt = [
    "6 durak boyunca geçilen yerlerin iziyle İzmir'in bütünleşmiş hikâyesini şu karakterin ağzından tamamla:",
    `Anlatıcı: ${narrator.name}. Ses tonu: ${narrator.voiceGuide}`,
    `Geçilen duraklar ve anlatılar:\n${chaptersBrief}`,
    "Türkçe yaz, 3 kısa cümleyle şehrin ortak hikâyesini tamamla. Diğer karakter isimlerini anma, meta-etiket kullanma."
  ].join("\n");

  const res = await generateStoryWithGemini(prompt, fallbackFinal);
  finalStoryText = res.text;
  finalStoryUnlocked = true;
  startTypewriterText(res.text);
  saveState();
}

function loadAssetWithFallback(paths, onSuccess, onFail) {
  let idx = 0;
  const tryNext = () => {
    if (idx >= paths.length) {
      if (onFail) onFail();
      return null;
    }
    const currentPath = paths[idx++];
    return loadImage(
      currentPath,
      (img) => {
        if (onSuccess) onSuccess(img);
      },
      () => {
        tryNext();
      }
    );
  };
  return tryNext();
}

function preload() {
  for (let i = 0; i < CHARS.length; i++) {
    charImageLoaded[i] = false;
    const slug = CHARS[i].name.toLowerCase();
    const candidates = [
      "./" + CHARS[i].img,
      CHARS[i].img,
      "./" + CHARS[i].silImg,
      CHARS[i].silImg,
      `./${slug}.png`,
      `./${slug}_siluet.png`
    ];
    charImages[i] = loadAssetWithFallback(
      candidates,
      () => {
        charImageLoaded[i] = true;
      },
      () => {
        charImageLoaded[i] = false;
      }
    );
  }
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
  return scannerVideo || null;
}

function stopCameraStream() {
  try {
    const vid = getActiveVideoElement();
    if (vid && vid.srcObject) {
      vid.srcObject.getTracks().forEach((t) => t.stop());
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
        isDemoMode = false;
        stopCameraStream();
        scanCharacter(charIdx);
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
    showToast("Kamera açılamadı — alttaki Demo Modu ile devam edebilirsin");
    return;
  }

  const vid = ensureScannerVideoElement();
  const candidates = [
    { audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } },
    { audio: false, video: { facingMode: "environment" } },
    { audio: false, video: true }
  ];

  let opened = false;
  for (const constraints of candidates) {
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
    } catch (e) {}
  }

  camStarting = false;
  if (!opened) {
    camReady = false;
    showToast("Kamera izni yok — alttaki Demo Modu ile devam edebilirsin");
  }
}

function openCameraScanner() {
  isScanningMode = true;
  showFinalModal = false;
  showCharPickerModal = false;
  lastQrRaw = "";
  qrScanCooldown = 0;
  initBackCameraForQr();
}

function closeCameraScanner() {
  isScanningMode = false;
  stopCameraStream();
}

function applyStationIndex(idx, shouldSave = true) {
  const st = TRAM_STATIONS[idx] || TRAM_STATIONS[0];
  currentStationIndex = idx;
  locationStatus = st.name;
  currentNearbyStructures = st.structures;
  currentRouteHint = st.routeNote;
  if (shouldSave) saveState();
}

function computeDayGap(nowMs) {
  if (!lastScanTimestamp) return 0;
  return floor(max(0, nowMs - lastScanTimestamp) / (1000 * 60 * 60 * 24));
}

function scanCharacter(index, customStationIdx = null, forceText = null) {
  if (index < 0 || index >= CHARS.length) return;
  const nowMs = Date.now();
  const dayGap = computeDayGap(nowMs);

  activeChar = index;
  isScanningMode = false;
  showFinalModal = false;
  showCharPickerModal = false;
  stopCameraStream();

  discovered[index] = true;
  if (!scanOrder.includes(index)) {
    scanOrder.push(index);
  }
  lastScanTimestamp = nowMs;
  scanFlash = 130;

  if (typeof customStationIdx === "number" && TRAM_STATIONS[customStationIdx]) {
    applyStationIndex(customStationIdx, false);
  }
  saveState();
  createChapterStory(index, dayGap, forceText);
}

// 6 karakterin 6 farklı durakta sırayla avlandığı demo akışı
function runNextSixStopDemoStep() {
  ensureAudioContext();
  isDemoMode = true;
  isScanningMode = false;
  stopCameraStream();

  const step = SIX_STOP_DEMO_PLAN[demoStepIndex % SIX_STOP_DEMO_PLAN.length];
  demoStepIndex++;
  scanCharacter(step.charIdx, step.stationIdx, CURATED_STEP_STORIES[step.charIdx]);
}

// 6 karakteri 6 farklı durakta hazır zincirle oluşturup şehir hikâyesine geçer
function runFullSixStopDemoJourney() {
  ensureAudioContext();
  isDemoMode = true;
  isScanningMode = false;
  stopCameraStream();

  discovered = [false, false, false, false, false, false];
  scanOrder = [];
  storyChapters = [];
  finalStoryText = "";
  finalStoryUnlocked = false;
  demoStepIndex = 0;

  for (let i = 0; i < SIX_STOP_DEMO_PLAN.length; i++) {
    const item = SIX_STOP_DEMO_PLAN[i];
    applyStationIndex(item.stationIdx, false);
    discovered[item.charIdx] = true;
    scanOrder.push(item.charIdx);
    const lineText = CURATED_STEP_STORIES[item.charIdx] || buildFallbackStory(item.charIdx);
    storyChapters.push({
      charIndex: item.charIdx,
      station: TRAM_STATIONS[item.stationIdx].name,
      structures: TRAM_STATIONS[item.stationIdx].structures,
      dayGap: 0,
      text: lineText,
      timestamp: Date.now() + i * 1000
    });
  }

  const lastPlan = SIX_STOP_DEMO_PLAN[SIX_STOP_DEMO_PLAN.length - 1];
  activeChar = lastPlan.charIdx;
  applyStationIndex(lastPlan.stationIdx, false);
  finalStoryUnlocked = true;
  startTypewriterText(CURATED_STEP_STORIES[lastPlan.charIdx]);
  saveState();
  showCharPickerModal = true;
}

function selectExistingCharacterChapter(charIdx) {
  ensureAudioContext();
  if (!discovered[charIdx]) {
    showToast(`${CHARS[charIdx].name} henüz avlanmadı`);
    return;
  }
  activeChar = charIdx;
  const ch = storyChapters.find((item) => item.charIndex === charIdx);
  if (ch) {
    const stIdx = TRAM_STATIONS.findIndex((s) => s.name === ch.station);
    if (stIdx >= 0) applyStationIndex(stIdx, false);
    storySourceLabel = `${CHARS[charIdx].category} · ${ch.station}`;
    startTypewriterText(ch.text);
  } else {
    startTypewriterText(buildFallbackStory(charIdx));
  }
  saveState();
}

function setup() {
  injectUrbanistFont();
  createCanvas(windowWidth, windowHeight);
  updateViewportMetrics();
  textFont(THEME.fontFamily);
  window.onCharacterScanned = (idx) => scanCharacter(idx);

  const restored = loadState();
  if (!restored) {
    // 1. Adım: Fahrettin Altay · Vera ile başlar ve klavye yazımı akar
    const firstPlan = SIX_STOP_DEMO_PLAN[0];
    activeChar = firstPlan.charIdx;
    discovered = [true, false, false, false, false, false];
    scanOrder = [0];
    demoStepIndex = 1;
    applyStationIndex(firstPlan.stationIdx, false);

    const initialStory = CURATED_STEP_STORIES[0];
    storyChapters = [
      {
        charIndex: 0,
        station: TRAM_STATIONS[firstPlan.stationIdx].name,
        structures: TRAM_STATIONS[firstPlan.stationIdx].structures,
        dayGap: 0,
        text: initialStory,
        timestamp: Date.now()
      }
    ];
    startTypewriterText(initialStory);
    saveState();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateViewportMetrics();
}

function getActiveAccentColor() {
  if (typeof activeChar === "number" && CHARS[activeChar]) {
    return CHARS[activeChar].color;
  }
  return THEME.defaultAccent;
}

function drawCenteredText(str, x, y, w, h, size, weightNum, col) {
  noStroke();
  fill(col);
  textFont(THEME.fontFamily);
  textSize(size);
  drawingContext.font = `${weightNum} ${size}px "${THEME.fontFamily}", sans-serif`;
  textAlign(CENTER, CENTER);
  text(str, x, y, w, h);
}

function drawLeftText(str, x, y, w, h, size, weightNum, col, leadingVal = null, italicStyle = false) {
  noStroke();
  fill(col);
  textFont(THEME.fontFamily);
  textSize(size);
  const stylePrefix = italicStyle ? "italic " : "";
  drawingContext.font = `${stylePrefix}${weightNum} ${size}px "${THEME.fontFamily}", sans-serif`;
  if (leadingVal !== null) textLeading(leadingVal);
  textAlign(LEFT, TOP);
  text(str, x, y, w, h);
}

// Arka plan: Açık gri zemin üzerinde koyu gri teknik ızgara
function drawSketchGridBackground() {
  noStroke();
  fill(THEME.bgSoftGray);
  rect(0, 0, BASE_W, BASE_H);

  stroke(THEME.gridDarkGray);
  strokeWeight(1);
  for (let x = 0; x <= BASE_W; x += 24) {
    line(x, 0, x, BASE_H);
  }
  for (let y = 0; y <= BASE_H; y += 24) {
    line(0, y, BASE_W, y);
  }

  stroke(THEME.gridMajorGray + "70");
  strokeWeight(1.2);
  for (let x = 0; x <= BASE_W; x += 96) {
    line(x, 0, x, BASE_H);
  }
  for (let y = 0; y <= BASE_H; y += 96) {
    line(0, y, BASE_W, y);
  }
}

// Kamera ikonu çizimi (QR TARA butonundaki kare içinde)
function drawCameraIcon(cx, cy, size, col) {
  push();
  stroke(col);
  strokeWeight(2);
  noFill();
  const w = size;
  const h = size * 0.72;
  rect(cx - w * 0.5, cy - h * 0.5, w, h, 3);
  circle(cx, cy + 1, h * 0.42);
  line(cx - w * 0.22, cy - h * 0.5, cx - w * 0.08, cy - h * 0.72);
  line(cx - w * 0.08, cy - h * 0.72, cx + w * 0.1, cy - h * 0.72);
  line(cx + w * 0.1, cy - h * 0.72, cx + w * 0.22, cy - h * 0.5);
  pop();
}

// Kategori yanındaki karakter ikon alanı
function drawCharacterCategoryBadgeIcon(charIdx, x, y, boxSize, col) {
  noStroke();
  fill(col);
  rect(x, y, boxSize, boxSize, 4);
  fill("#FFFFFF");
  circle(x + boxSize * 0.5, y + boxSize * 0.38, boxSize * 0.24);
  arc(x + boxSize * 0.5, y + boxSize * 0.85, boxSize * 0.52, boxSize * 0.44, PI, TWO_PI);
}

// Büyük karakter kartında smooth yukarı-aşağı süzülme hareketi
function drawSmoothFloatingCharacterPortrait(charIdx, cx, cy, maxW, maxH, isRevealed) {
  const c = CHARS[charIdx];
  const img = charImages[charIdx];
  const ready = Boolean(img && (charImageLoaded[charIdx] || (img.width > 0 && img.height > 0)));

  // Smooth, akıcı yukarı-aşağı salınım (2 farklı harmonik ile çok yumuşak nefes/süzülme hissi)
  const floatY = sin(frameCount * 0.045) * 4.5 + sin(frameCount * 0.0225) * 1.2;

  push();
  drawingContext.save();
  if (ready) {
    const ratio = img.width / (img.height || 1);
    let drawW = maxW;
    let drawH = drawW / ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * ratio;
    }
    const drawX = cx - drawW * 0.5;
    const drawY = cy - drawH * 0.5 + floatY;

    drawingContext.imageSmoothingEnabled = true;
    drawingContext.imageSmoothingQuality = "high";
    drawingContext.filter = isRevealed ? "none" : "brightness(0) saturate(0)";
    drawingContext.drawImage(img.canvas || img.elt, drawX, drawY, drawW, drawH);
    drawingContext.filter = "none";
  } else {
    noStroke();
    fill(isRevealed ? c.color : "#1F2937");
    circle(cx, cy - 12 + floatY, 34);
    rect(cx - 20, cy + 8 + floatY, 40, 56, 10);
  }
  drawingContext.restore();
  pop();
}

function draw() {
  processQrFrameFromCamera();
  updateTypewriterAnimation();

  const vid = getActiveVideoElement();
  if (isScanningMode && camReady && vid && vid.readyState >= 2 && vid.videoWidth > 0) {
    background("#18181B");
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
    fill(THEME.bgSoftGray);
    rect(0, 0, width, height);
  }

  push();
  translate(offsetX, offsetY);
  scale(uiScale);

  if (!isScanningMode) {
    drawSketchGridBackground();
    drawTopLocationAndQrBar();
    drawCharacterInfoCard();
    drawMiddleStoryBox();
    drawBottomSilhouettesAndStopGauge();
  } else {
    drawScannerWithDemoOverlay();
  }

  if (showFinalModal) {
    drawFinalStoryModal();
  } else if (showCharPickerModal) {
    drawCharacterPickerModal();
  }

  if (statusToastTimer > 0 && statusToast) {
    noStroke();
    fill(THEME.ink);
    rect(36, 86, 348, 28, 10);
    drawCenteredText(statusToast, 36, 86, 348, 28, 11, 700, "#FFFFFF");
    statusToastTimer--;
  }

  if (scanFlash > 0) {
    noFill();
    stroke(getActiveAccentColor());
    strokeWeight(3);
    rect(4, 4, BASE_W - 8, BASE_H - 8, 18);
    scanFlash -= 10;
  }

  pop();
}

// En üst: Konum şeridi + yanıp sönen minik konum dairesi + yanında QR TARA butonu
function drawTopLocationAndQrBar() {
  const accent = getActiveAccentColor();

  // Sol: Konum hapı
  noStroke();
  fill(THEME.cardWhite);
  rect(18, 24, 246, 46, 23);

  // Konumun yanındaki minik dairenin canlı sensör gibi yanıp sönmesi
  const blinkWave = (sin(frameCount * 0.11) + 1) * 0.5; // 0..1 arası yumuşak yanıp sönme
  const dotAlpha = floor(75 + blinkWave * 180);
  const pulseRingRadius = 18 + blinkWave * 10;
  const ringAlpha = floor((1 - blinkWave) * 95);

  const cObj = color(accent);
  const r = red(cObj);
  const g = green(cObj);
  const b = blue(cObj);

  // Dış sinyal halesi
  noStroke();
  fill(r, g, b, ringAlpha);
  circle(44, 47, pulseRingRadius);

  // İç yanıp sönen minik daire
  fill(r, g, b, dotAlpha);
  circle(44, 47, 16);

  drawLeftText(locationStatus, 62, 38, 194, 20, 11.5, 800, THEME.ink);

  // Sağ: QR TARA butonu (karakter renginde)
  noStroke();
  fill(accent);
  rect(274, 24, 128, 46, 12);

  drawLeftText("QR TARA", 288, 38, 76, 20, 12.5, 800, "#FFFFFF");

  // Kamera ikonu için kare kutu
  fill("#FFFFFF");
  rect(368, 33, 28, 28, 4);
  drawCameraIcon(382, 47, 16, accent);
}

// Üst-orta: Çift çerçeveli karakter kartı
function drawCharacterInfoCard() {
  const c = typeof activeChar === "number" ? CHARS[activeChar] : CHARS[0];
  const isRev = typeof activeChar === "number" ? Boolean(discovered[activeChar]) : false;
  const accent = c.color;

  // Dış ikili gri çerçeve
  noFill();
  stroke(THEME.frameOuter);
  strokeWeight(4.5);
  rect(18, 92, 384, 270, 30);

  stroke(THEME.frameInner);
  strokeWeight(2);
  rect(25, 99, 370, 256, 25);

  // Beyaz iç kart
  noStroke();
  fill(THEME.cardWhite);
  rect(27, 101, 366, 252, 23);

  // Sol dikey karakter penceresi
  const winX = 41;
  const winY = 114;
  const winW = 148;
  const winH = 226;

  noFill();
  stroke(accent);
  strokeWeight(2.5);
  rect(winX, winY, winW, winH, 16);

  drawSmoothFloatingCharacterPortrait(activeChar, winX + winW * 0.5, winY + 98, 124, 150, isRev);

  // Pencere altındaki renkli şerit
  noStroke();
  fill(accent);
  rect(winX + 10, winY + winH - 21, winW - 20, 11, 5.5);

  // Sağ bilgi alanı: İSİM + KATEGORİ + GÜNLÜK MESAJ
  const infoX = 202;
  const infoW = 182;

  drawLeftText(c.name, infoX, 118, infoW, 36, 28, 800, accent);

  drawCharacterCategoryBadgeIcon(activeChar, infoX, 158, 19, accent);
  drawLeftText(c.category, infoX + 26, 158, infoW - 26, 22, 14.5, 700, THEME.mutedInk);

  drawLeftText(c.dailyLine, infoX, 190, infoW, 146, 12, 600, THEME.ink, 16.5);
}

// Orta alan: Klavye animasyonuyla yazılan hikâye + sonundaki dışarı yönlendirme cümlesi
function drawMiddleStoryBox() {
  const storyX = 18;
  const storyY = 378;
  const storyW = 384;
  const storyH = 248;

  noStroke();
  fill(THEME.storySurface);
  rect(storyX, storyY, storyW, storyH, 24);

  const isTyping = typewriterIndex < fullTargetStory.length;
  const cursor = isTyping && frameCount % 14 < 7 ? " ▍" : "";
  const rawVisible = displayedStory || "";
  const parts = rawVisible.split("\n\n");
  const mainBody = parts[0] || "";
  const outsidePrompt = parts.slice(1).join("\n\n");

  const padX = storyX + 20;
  const padY = storyY + 18;
  const innerW = storyW - 40;

  if (!outsidePrompt) {
    drawLeftText(mainBody + cursor, padX, padY, innerW, storyH - 36, 12.2, 500, THEME.ink, 17.2, false);
  } else {
    drawLeftText(mainBody, padX, padY, innerW, 156, 12.2, 500, THEME.ink, 17.2, false);
    drawLeftText(
      outsidePrompt + cursor,
      padX,
      storyY + storyH - 64,
      innerW,
      52,
      12,
      600,
      getActiveAccentColor(),
      16.5,
      true
    );
  }
}

// En alt: Kutulsuz yan yana 6 silüet (avlanan renkli) + sağda tramvay durak göstergesi ilhamlı keşif kadranı
function drawBottomSilhouettesAndStopGauge() {
  const accent = getActiveAccentColor();
  const baseLineY = 762;

  const silStartX = 18;
  const silTotalW = 248;
  const slotW = silTotalW / 6;

  for (let i = 0; i < CHARS.length; i++) {
    const c = CHARS[i];
    const isRev = Boolean(discovered[i]);
    const cx = silStartX + i * slotW + slotW * 0.5;
    const img = charImages[i];
    const ready = Boolean(img && (charImageLoaded[i] || (img.width > 0 && img.height > 0)));
    const floatOffset = activeChar === i ? sin(frameCount * 0.045) * 2.5 : 0;

    push();
    drawingContext.save();
    if (ready) {
      const ratio = img.width / (img.height || 1);
      const maxH = i === 4 ? 76 : 112;
      const maxW = slotW * 1.18;
      let drawW = maxW;
      let drawH = drawW / ratio;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * ratio;
      }
      const drawX = cx - drawW * 0.5;
      const drawY = baseLineY - drawH + floatOffset;

      drawingContext.imageSmoothingEnabled = true;
      drawingContext.imageSmoothingQuality = "high";
      drawingContext.filter = isRev ? "none" : "brightness(0) saturate(0)";
      drawingContext.drawImage(img.canvas || img.elt, drawX, drawY, drawW, drawH);
      drawingContext.filter = "none";
    } else {
      noStroke();
      fill(isRev ? c.color : "#18181B");
      ellipse(cx, baseLineY - 40 + floatOffset, 18, 64);
    }
    drawingContext.restore();
    pop();
  }

  // Sağ: Tramvay içindeki durak göstergesinden esinlenen 1-6 av göstergesi
  const gCx = 336;
  const gCy = 742;
  const gR = 54;
  const foundCount = discovered.filter(Boolean).length;

  noStroke();
  fill("#D4D4D8");
  arc(gCx, gCy, gR * 2, gR * 2, PI, TWO_PI, PIE);

  for (let n = 1; n <= 6; n++) {
    const t = (n - 1) / 5;
    const angle = PI + t * PI;
    const nx = gCx + cos(angle) * (gR + 14);
    const ny = gCy + sin(angle) * (gR + 14);
    const reached = n <= foundCount;
    drawCenteredText(String(n), nx - 9, ny - 9, 18, 18, 12.5, 800, reached ? accent : "#6B6B76");
  }

  const clampedCount = max(1, foundCount);
  const needleT = (clampedCount - 1) / 5;
  const needleAngle = PI + needleT * PI;
  const tipX = gCx + cos(needleAngle) * (gR - 6);
  const tipY = gCy + sin(needleAngle) * (gR - 6);

  stroke(accent);
  strokeWeight(4);
  line(gCx, gCy, tipX, tipY);

  noStroke();
  fill(accent);
  circle(tipX, tipY, 9);

  drawCenteredText(`${foundCount}/6 KEŞFEDİLDİ`, 272, 754, 128, 22, 12, 800, THEME.ink);
}

// Kamera ekranı + Alt kısımda 6 duraklı Demo Modu
function drawScannerWithDemoOverlay() {
  const accent = getActiveAccentColor();
  if (!camReady) {
    drawSketchGridBackground();
    drawTopLocationAndQrBar();
  }

  let pulse = sin(frameCount * 0.08) * 3;
  let boxSize = 176;
  let x1 = BASE_W * 0.5 - boxSize * 0.5;
  let y1 = 138 + pulse;
  let corner = 24;

  push();
  stroke(camReady ? "#FACC15" : accent);
  strokeWeight(4);
  noFill();
  line(x1, y1 + corner, x1, y1);
  line(x1, y1, x1 + corner, y1);
  line(x1 + boxSize, y1 + corner, x1 + boxSize, y1);
  line(x1 + boxSize, y1, x1 + boxSize - corner, y1);
  line(x1, y1 + boxSize - corner, x1, y1 + boxSize);
  line(x1, y1 + boxSize, x1 + corner, y1 + boxSize);
  line(x1 + boxSize, y1 + boxSize - corner, x1 + boxSize, y1 + boxSize);
  line(x1 + boxSize, y1 + boxSize, x1 + boxSize - corner, y1 + boxSize);
  pop();

  const planItem = SIX_STOP_DEMO_PLAN[demoStepIndex % SIX_STOP_DEMO_PLAN.length];
  const nextChar = CHARS[planItem.charIdx];
  const nextStop = TRAM_STATIONS[planItem.stationIdx];
  const foundCount = discovered.filter(Boolean).length;

  noStroke();
  fill(THEME.cardWhite);
  rect(18, 430, 384, 366, 24);

  drawLeftText("DEMO MODU · 6 DURAKTA AV RÖLESİ", 36, 450, 348, 24, 14, 800, accent);
  drawLeftText(
    `Keşfedilen: ${foundCount}/6\nSıradaki durak: ${nextStop.name}\nSıradaki karakter: ${nextChar.name} (${nextChar.category})`,
    36,
    482,
    348,
    76,
    12.5,
    600,
    THEME.mutedInk,
    20
  );

  fill(accent);
  rect(36, 574, 348, 48, 12);
  drawCenteredText(`SONRAKİ DURAKTA AVLA → ${nextChar.name}`, 36, 574, 348, 48, 12, 800, "#FFFFFF");

  fill(THEME.ink);
  rect(36, 634, 348, 46, 12);
  drawCenteredText("6 DURAK HİKÂYESİNİ TAMAMLA (JÜRİ DEMO)", 36, 634, 348, 46, 11, 800, "#FFFFFF");

  fill(THEME.storySurface);
  rect(36, 692, 348, 44, 12);
  drawCenteredText("GERİ DÖN", 36, 692, 348, 44, 11.5, 800, THEME.ink);
}

function drawCharacterPickerModal() {
  const accent = getActiveAccentColor();
  noStroke();
  fill(24, 24, 30, 190);
  rect(0, 0, BASE_W, BASE_H);

  fill(THEME.cardWhite);
  rect(20, 104, 380, 612, 24);

  drawCenteredText("6 DURAK TAMAMLANDI! ŞEHRİN HİKÂYESİNİ KİMDEN DİNLEYELİM?", 34, 124, 352, 42, 14, 800, THEME.ink);

  for (let i = 0; i < CHARS.length; i++) {
    const c = CHARS[i];
    const by = 180 + i * 74;
    fill(c.softBg);
    stroke(c.color);
    strokeWeight(2);
    rect(36, by, 348, 62, 14);

    noStroke();
    drawLeftText(`${c.name} · ${c.category}`, 54, by + 12, 310, 22, 14, 800, c.color);
    drawLeftText(c.dailyLine, 54, by + 34, 310, 22, 10, 500, THEME.mutedInk);
  }

  fill(accent);
  noStroke();
  rect(110, 646, 200, 42, 12);
  drawCenteredText("KAPAT", 110, 646, 200, 42, 12, 800, "#FFFFFF");
}

function drawFinalStoryModal() {
  const narrator = typeof finalNarratorIdx === "number" ? CHARS[finalNarratorIdx] : CHARS[5];
  const accent = narrator.color;

  noStroke();
  fill(24, 24, 30, 190);
  rect(0, 0, BASE_W, BASE_H);

  fill(THEME.cardWhite);
  rect(20, 120, 380, 580, 24);

  drawLeftText(`${narrator.name} · İZMİR'İN HİKÂYESİ`, 40, 142, 340, 28, 17, 800, accent);

  const isTyping = typewriterIndex < fullTargetStory.length;
  const shown = (displayedStory || buildFallbackFinalStory(finalNarratorIdx)) + (isTyping && frameCount % 14 < 7 ? " ▍" : "");
  drawLeftText(shown, 40, 182, 340, 320, 13.5, 500, THEME.ink, 21);

  fill(accent);
  rect(40, 530, 340, 46, 12);
  drawCenteredText("BAŞKA KARAKTERDEN DİNLE", 40, 530, 340, 46, 11.5, 800, "#FFFFFF");

  fill(THEME.storySurface);
  rect(40, 588, 340, 44, 12);
  drawCenteredText("KAPAT", 40, 588, 340, 44, 11.5, 800, THEME.ink);
}

function mousePressed() {
  ensureAudioContext();

  const vm = getVirtualMouse();
  const mx = vm.x;
  const my = vm.y;

  if (showFinalModal) {
    if (mx > 40 && mx < 380 && my > 530 && my < 576) {
      showFinalModal = false;
      showCharPickerModal = true;
      return;
    }
    if (mx > 40 && mx < 380 && my > 588 && my < 632) {
      showFinalModal = false;
      return;
    }
    return;
  }

  if (showCharPickerModal) {
    for (let i = 0; i < CHARS.length; i++) {
      const by = 180 + i * 74;
      if (mx > 36 && mx < 384 && my > by && my < by + 62) {
        generateCompletedCityStoryForCharacter(i);
        return;
      }
    }
    if (mx > 110 && mx < 310 && my > 646 && my < 688) {
      showCharPickerModal = false;
      return;
    }
    return;
  }

  // Üst konum şeridine tıklayınca durak değiştir
  if (mx > 18 && mx < 264 && my > 24 && my < 70) {
    const nextIdx = (currentStationIndex + 1) % TRAM_STATIONS.length;
    applyStationIndex(nextIdx, true);
    showToast(TRAM_STATIONS[nextIdx].name);
    return;
  }

  // QR TARA butonu
  if (mx > 274 && mx < 402 && my > 24 && my < 70) {
    if (isScanningMode) closeCameraScanner();
    else openCameraScanner();
    return;
  }

  // Kamera açıkken alt Demo Modu butonları
  if (isScanningMode) {
    if (mx > 36 && mx < 384 && my > 574 && my < 622) {
      runNextSixStopDemoStep();
      return;
    }
    if (mx > 36 && mx < 384 && my > 634 && my < 680) {
      runFullSixStopDemoJourney();
      return;
    }
    if (mx > 36 && mx < 384 && my > 692 && my < 736) {
      closeCameraScanner();
      return;
    }
    return;
  }

  // Hikâye kutusuna basınca yazıyı hemen bitir; bitmişse ve 6/6 tamamlandıysa şehir hikâyesi seçiciyi aç
  if (mx > 18 && mx < 402 && my > 378 && my < 626) {
    if (typewriterIndex < fullTargetStory.length) {
      completeTypewriterImmediately();
    } else if (discovered.every(Boolean)) {
      showCharPickerModal = true;
    }
    return;
  }

  // Sağ alttaki 1/6 KEŞFEDİLDİ göstergesine basınca: 6/6 ise karakter seçici, değilse sıradaki durak & karakter
  if (mx > 270 && mx < 405 && my > 678 && my < 782) {
    if (discovered.every(Boolean)) {
      showCharPickerModal = true;
    } else {
      runNextSixStopDemoStep();
    }
    return;
  }

  // En alttaki kutulsuz 6 silüete tıklama
  const silStartX = 18;
  const silTotalW = 248;
  const slotW = silTotalW / 6;
  for (let i = 0; i < CHARS.length; i++) {
    const x0 = silStartX + i * slotW;
    if (mx > x0 && mx < x0 + slotW && my > 645 && my < 775) {
      selectExistingCharacterChapter(i);
      return;
    }
  }
}
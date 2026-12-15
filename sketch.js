// Magic Carpet Ride - İzmir Tramvay WebAR (p5.js · Dikey Mobil Arayüz)
// 6 Arketip (Sanat, Coğrafya, Bilim, Tarih, Pop, Spor) · Kutulsuz Silüet Sırası · AI & Demo Motoru

const GEMINI_CONFIG = {
  // Yerel testte kullanmak üzere eklendi; GitHub'a yüklemeden önce temizle.

  model: "gemini-2.5-flash"
};

// Dikey mobil base canvas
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
let stripSilhouettesImg = null;
let stripSilhouettesLoaded = false;

let activeChar = null;
let isScanningMode = false;
let isDemoMode = false;
let demoStepIndex = 0;

let discovered = [false, false, false, false, false, false];
let scanOrder = [];
let lastScanTimestamp = null;
let storyChapters = [];

// Hızlı daktilo (typewriter) & ses durumu
let fullTargetStory = "";
let displayedStory = "";
let typewriterIndex = 0;
let typewriterTimer = 0;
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

let locationStatus = "FAHRETTİN ALTAY - T2";
let locationPermissionDenied = false;
let currentStationIndex = 0;
let currentNearbyStructures = "İstinyePark, İzmir Metro aktarması ve Körfez güney kıyı başlangıcı";
let currentRouteHint = "Güney kıyı ucundan başlayan T2 hattı";

const STORAGE_KEY = "magic_carpet_ride_izmir_vertical_v1";

const CHAR_SLUG_MAP = {
  vera: 0,
  halid: 1,
  kerem: 2,
  osman: 3,
  zipir: 4,
  "zıpır": 4,
  canberk: 5
};

const DEMO_STATION_ROUTE = [0, 8, 9, 14, 19, 22, 31];

const TRAM_STATIONS = [
  { name: "FAHRETTİN ALTAY - T2", line: "T2", lat: 38.3938, lon: 27.0652, structures: "İstinyePark, İzmir Metro aktarması ve Körfez güney kıyı başlangıcı", routeNote: "Güney kıyı ucundan başlayan hat" },
  { name: "ÜÇKUYULAR - T2", line: "T2", lat: 38.3952, lon: 27.0695, structures: "Üçkuyular İskele, sahil yürüyüş aksı ve kıyı geçişi", routeNote: "Körfez güney kıyısı boyunca" },
  { name: "AHMED ADNAN SAYGUN SANAT MERKEZİ - T2", line: "T2", lat: 38.3970, lon: 27.0785, structures: "Ahmed Adnan Saygun Sanat Merkezi (AASSM) konser ve sergi salonları", routeNote: "Sanat ve kıyı aksında" },
  { name: "GÜZELYALI - T2", line: "T2", lat: 38.4005, lon: 27.0935, structures: "Göztepe Vapur İskelesi, kıyı şeridi ve sahil rekreasyonu", routeNote: "Kıyı boyunca ilerlerken" },
  { name: "GÖZTEPE - T2", line: "T2", lat: 38.4028, lon: 27.1024, structures: "Göztepe sahil aksı, kıyı spor/yürüyüş hattı ve semt dokusu", routeNote: "Sahil hattı üzerinde" },
  { name: "SADIKBEY - T2", line: "T2", lat: 38.4088, lon: 27.1195, structures: "Kıyı boyu sokak dokusu ve sahil yürüyüş parkuru", routeNote: "Kıyı şeridini izlerken" },
  { name: "KÖPRÜ - T2", line: "T2", lat: 38.4055, lon: 27.1112, structures: "Rayların kıvrıldığı kentsel geçiş noktası ve sahil bağlantısı", routeNote: "Kıyı geçişinde" },
  { name: "KARANTİNA - T2", line: "T2", lat: 38.4125, lon: 27.1232, structures: "Karantina Vapur İskelesi, Körfez kıyısı ve kıyı taş hattı", routeNote: "Körfez kıyısı boyunca" },
  { name: "KARATAŞ - T2", line: "T2", lat: 38.4152, lon: 27.1252, structures: "Tarihi Asansör, Dario Moreno Sokağı, Beth Israel Sinagogu ve Karataş-Varyant falez dokusu", routeNote: "Tarihi yamaç ve kıyı eşiğinde" },
  { name: "KONAK İSKELE - T2", line: "T2", lat: 38.4182, lon: 27.1275, structures: "İzmir Saat Kulesi, Hükümet Konağı, Yalı Camii, Kemeraltı Çarşısı ve Konak İskele", routeNote: "Kentin tarihi ve ticari merkezinde" },
  { name: "GAZİ BULVARI - T2", line: "T2", lat: 38.4318, lon: 27.1432, structures: "Kızlarağası Hanı, Hisar Camii, Basmane Garı, Agora Ören Yeri ve Çankaya aksı", routeNote: "Tarihi çarşı ve bulvar aksında" },
  { name: "KÜLTÜRPARK - ATATÜRK LİSESİ - T2", line: "T2", lat: 38.4335, lon: 27.1455, structures: "Kültürpark, İzmir Enternasyonal Fuarı, İzmir Sanat ve İzmir Atatürk Lisesi", routeNote: "Fuar ve eğitim dokusu boyunca" },
  { name: "HOCAZADE CAMİİ - T2", line: "T2", lat: 38.4265, lon: 27.1378, structures: "Hocazade Camii ve Kıbrıs Şehitleri Caddesi / Alsancak sosyal yaşam aksı", routeNote: "Alsancak merkezinde" },
  { name: "ATATÜRK SPOR SALONU - T2", line: "T2", lat: 38.4352, lon: 27.1492, structures: "İzmir Atatürk Spor Salonu ve çevresindeki spor/fuar kompleksi", routeNote: "Spor ve fuar çevresinde" },
  { name: "ALSANCAK GAR - T2", line: "T2", lat: 38.4386, lon: 27.1476, structures: "Tarihi Alsancak Garı, İzmir Limanı, Kordonboyu ve Atatürk Müzesi", routeNote: "Liman, gar ve Kordon hattında" },
  { name: "ALSANCAK STADYUMU / HAVAGAZI - T2", line: "T2", lat: 38.4402, lon: 27.1548, structures: "Alsancak Mustafa Denizli Stadyumu ve Tarihi Havagazı Fabrikası", routeNote: "Şehitler Cd. / Liman Cd. geçişinde" },
  { name: "ÜNİVERSİTE - T2", line: "T2", lat: 38.4402, lon: 27.1578, structures: "Yaşar Üniversitesi Kampüsü ve çevresindeki kentsel yerleşke", routeNote: "Üniversite aksında" },
  { name: "HALKAPINAR - T2", line: "T2", lat: 38.4368, lon: 27.1638, structures: "Halkapınar aktarma merkezi, Meles Çayı havzası ve Halkapınar Su Fabrikası", routeNote: "Meles havzası ve aktarma düğümünde" },
  { name: "ALAYBEY - T1", line: "T1", lat: 38.4548, lon: 27.1268, structures: "Alaybey İZBAN/kıyı aksı ve kuzey Körfez sahil şeridi", routeNote: "Körfezin kuzey kıyısında" },
  { name: "KARŞIYAKA İSKELE - T1", line: "T1", lat: 38.4556, lon: 27.1168, structures: "Karşıyaka Çarşısı, Osman Bey Parkı, Zübeyde Hanım Anıt Mezarı ve Karşıyaka İskele", routeNote: "Karşıyaka kıyı ve çarşı merkezinde" },
  { name: "NİKÂH SARAYI - T1", line: "T1", lat: 38.4562, lon: 27.1125, structures: "Karşıyaka Nikâh Sarayı ve kuzey sahil yürüyüş koridoru", routeNote: "Kuzey sahil hattı boyunca" },
  { name: "YUNUSLAR - T1", line: "T1", lat: 38.4568, lon: 27.1095, structures: "Yunuslar kıyı parkı ve sahil bisiklet/koşu hattı", routeNote: "Kıyı şeridi üzerinde" },
  { name: "BOSTANLI İSKELE - T1", line: "T1", lat: 38.4572, lon: 27.1065, structures: "Bostanlı Gün Batımı Terası, Yasemin Kafe, Bostanlı Rekreasyon Alanı ve Bostanlı İskele", routeNote: "Bostanlı sahil ve teras aksında" },
  { name: "ÇARŞI - T1", line: "T1", lat: 38.4584, lon: 27.1035, structures: "Bostanlı çarşı dokusu ve gündelik yaşam sokakları", routeNote: "Bostanlı iç aksında" },
  { name: "VİLAYET EVİ - T1", line: "T1", lat: 38.4594, lon: 27.1005, structures: "Vilayet Evi ve sahil rekreasyon hattı", routeNote: "Kıyı hattı boyunca" },
  { name: "SELÇUK YAŞAR - T1", line: "T1", lat: 38.4612, lon: 27.0972, structures: "Selçuk Yaşar aksı ve kuzey kıyı mahalle dokusu", routeNote: "Kuzey sahil şeridinde" },
  { name: "ATAKENT - T1", line: "T1", lat: 38.4638, lon: 27.0935, structures: "Atakent kıyı yerleşimi ve sahil yürüyüş/bisiklet hattı", routeNote: "Atakent kıyı aksında" },
  { name: "BİLİM MÜZESİ - T1", line: "T1", lat: 38.4655, lon: 27.0910, structures: "Karşıyaka Bilim Müzesi deney ve eğitim merkezi", routeNote: "Bilim ve kıyı hattında" },
  { name: "MUSTAFA KEMAL ATATÜRK SPOR SALONU - T1", line: "T1", lat: 38.4672, lon: 27.0885, structures: "Mustafa Kemal Atatürk Karşıyaka Spor Salonu, MaviBahçe ve Hilltown", routeNote: "Spor ve yaşam merkezi aksında" },
  { name: "MAVİŞEHİR - T1", line: "T1", lat: 38.4688, lon: 27.0860, structures: "Mavişehir aktarma noktası ve T1 şube/ring bağlantı hattı", routeNote: "Mavişehir kavşağında" },
  { name: "ÇEVREYOLU - T1 ŞUBE", line: "T1", lat: 38.4705, lon: 27.0825, structures: "Mavişehir şube hattı ve Çevreyolu bağlantı aksı", routeNote: "Şube hattı üzerinde" },
  { name: "ATAŞEHİR - T1 ŞUBE", line: "T1", lat: 38.4722, lon: 27.0790, structures: "Ataşehir yerleşim dokusu ve şube hattı sonu", routeNote: "Ataşehir şube hattında" },
  { name: "FLAMİNGO - T1/T3", line: "T1/T3", lat: 38.4735, lon: 27.0770, structures: "Sasalı Doğal Yaşam Parkı, İzmir Kuş Cenneti / Gediz Deltası eşiği ve T3 aktarması", routeNote: "Gediz Deltası ve Çiğli geçişinde" },
  { name: "SEMRA AKSU - T3", line: "T3", lat: 38.4810, lon: 27.0695, structures: "Semra Aksu / Çiğli İZBAN aktarma ve Çiğli ring hattı", routeNote: "Çiğli ring hattında" },
  { name: "ESKİ HAVAALANI - T3", line: "T3", lat: 38.4840, lon: 27.0640, structures: "Eski Havaalanı aksı ve Çiğli kentsel dokusu", routeNote: "Çiğli ovası ve ring hattında" },
  { name: "YENİMAHALLE - T3", line: "T3", lat: 38.4875, lon: 27.0585, structures: "Yenimahalle yerleşim dokusu ve Çiğli ring güzergâhı", routeNote: "Çiğli ring aksında" },
  { name: "ÇİĞLİ BÖLGE HASTANESİ - T3", line: "T3", lat: 38.4905, lon: 27.0525, structures: "Çiğli Eğitim ve Araştırma Hastanesi sağlık kompleksi", routeNote: "Kuzey sağlık aksında" },
  { name: "ATA SANAYİ - T3", line: "T3", lat: 38.4925, lon: 27.0485, structures: "Ata Sanayi ve İAOSB üretim/sanayi bölgesi", routeNote: "Sanayi ve üretim kuşağında" },
  { name: "KÂTİP ÇELEBİ ÜNİVERSİTESİ - T3", line: "T3", lat: 38.4945, lon: 27.0445, structures: "İzmir Kâtip Çelebi Üniversitesi (İKÇÜ) ve İAOSB üretim tesisleri", routeNote: "Üniversite ve sanayi ringinde" },
  { name: "EVKA 5 - T3", line: "T3", lat: 38.4910, lon: 27.0405, structures: "Evka 5 mahalle dokusu ve Çiğli ring hattı", routeNote: "Çiğli ring güzergâhında" },
  { name: "İAOSB NEDİM UYSAL LİSESİ - T3", line: "T3", lat: 38.4875, lon: 27.0375, structures: "İAOSB Nedim Uysal Lisesi ve organize sanayi eğitim aksı", routeNote: "İAOSB eğitim/üretim aksında" },
  { name: "MUSTAFA KEMAL ATATÜRK BULVARI - T3", line: "T3", lat: 38.4845, lon: 27.0395, structures: "Mustafa Kemal Atatürk Bulvarı ve İAOSB ring hattı", routeNote: "Çiğli bulvar hattında" },
  { name: "İAOSB MÜDÜRLÜĞÜ - T3", line: "T3", lat: 38.4815, lon: 27.0425, structures: "Atatürk Organize Sanayi Bölgesi (İAOSB) Müdürlüğü ve üretim tesisleri", routeNote: "İAOSB üretim merkezinde" },
  { name: "KEMAL BAYSAK - T3", line: "T3", lat: 38.4785, lon: 27.0550, structures: "Kemal Baysak aksı ve Çiğli ring hattı", routeNote: "Çiğli ring bağlantısında" },
  { name: "NİHAT KARAKARTAL - T3", line: "T3", lat: 38.4765, lon: 27.0640, structures: "Nihat Karakartal durağı ve Çiğli geçiş hattı", routeNote: "Çiğli iç aksında" },
  { name: "NÂZIM HİKMET RAN - T3", line: "T3", lat: 38.4750, lon: 27.0715, structures: "Nâzım Hikmet Ran durağı ve Flamingo bağlantı hattı", routeNote: "Flamingo ring eşiğinde" }
];

const THEME = {
  bgLightGray: "#E5E7EB",
  gridDarkGray: "#CBD5E1",
  gridMajorGray: "#94A3B8",
  cardBg: "#FFFFFF",
  panelBg: "#F8FAFC",
  ink: "#1E293B",
  mutedInk: "#475569",
  borderCol: "#111827",
  accentBlue: "#2563EB",
  fontFamily: "Urbanist",
  stroke: 2.5,
  shadowOffset: 4
};

const CHARS = [
  {
    category: "SANAT",
    name: "VERA",
    traits: ["İçe dönük", "Sezgisel", "Bohem"],
    voiceGuide:
      "İçe dönük, sezgisel ve bohem bir sanatçı gibi konuş; çekingen ama içten bir ton kullan. Asla 'sanat penceresinden bakınca' veya 'içe dönük, sezgisel, bohem bir gözle' gibi meta-ifadeler yazma; doğrudan kendi duygusal ve estetik sezginle konuş.",
    img: "vera.png",
    silImg: "vera_siluet.png",
    color: "#7C3AED",
    softBg: "#F3E8FF"
  },
  {
    category: "COĞRAFYA",
    name: "HALİD",
    traits: ["Sakin", "Gözlemci", "Yön bilgesi"],
    voiceGuide:
      "Sakin, gözlemci ve yön bilgesi bir gezgin gibi konuş; Körfez'in kıyısını, rüzgârı, falezleri ve toprağın yönünü dingin ve samimi bir dille anlat. Meta-etiket kullanma.",
    img: "halid.png",
    silImg: "halid_siluet.png",
    color: "#0284C7",
    softBg: "#E0F2FE"
  },
  {
    category: "BİLİM",
    name: "KEREM",
    traits: ["Meraklı", "Esprili", "Analitik"],
    voiceGuide:
      "Meraklı, esprili ve analitik bir araştırmacı gibi konuş; çevredeki yapının veya doğanın ardındaki mantığı, gözlemi ve mühendislik/ekoloji ayrıntısını tatlı bir espriyle anlat. Meta-etiket kullanma.",
    img: "kerem.png",
    silImg: "kerem_siluet.png",
    color: "#15803D",
    softBg: "#DCFCE7"
  },
  {
    category: "TARİH",
    name: "OSMAN",
    traits: ["Ağırbaşlı", "Bilge", "Katmanlı"],
    voiceGuide:
      "Ağırbaşlı, bilge ve katmanlı düşünen bir tarihçi gibi konuş; bulunduğun semtin geçmişteki izlerini ve taşların/sokakların katmanlarını vakur ama samimi bir dille aktar. Meta-etiket kullanma.",
    img: "osman.png",
    silImg: "osman_siluet.png",
    color: "#B91C1C",
    softBg: "#FEE2E2"
  },
  {
    category: "POP",
    name: "ZIPIR",
    traits: ["Neşeli", "Enerjik", "Meraklı"],
    voiceGuide:
      "Neşeli, enerjik ve meraklı bir sokak gezgini gibi konuş; çevredeki hareketi, gündelik hayatı, çarşı/cadde enerjisini canlı ve sıcak bir dille anlat. Meta-etiket kullanma.",
    img: "zipir.png",
    silImg: "zipir_siluet.png",
    color: "#C026D3",
    softBg: "#FAE8FF"
  },
  {
    category: "SPOR",
    name: "CANBERK",
    traits: ["Dinamik", "Motive edici", "Disiplinli"],
    voiceGuide:
      "Dinamik, motive edici ve disiplinli bir sporcu gibi konuş; sahil hattındaki hareketi, mesafeyi, ritmi ve zindeliği sürükleyici bir dille anlat. Meta-etiket kullanma.",
    img: "canberk.png",
    silImg: "canberk_siluet.png",
    color: "#B45309",
    softBg: "#FEF3C7"
  }
];

function injectUrbanistFont() {
  if (document.getElementById("urbanist-font-link")) return;
  const link = document.createElement("link");
  link.id = "urbanist-font-link";
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600;700;800&display=swap";
  document.head.appendChild(link);
}

function playTypewriterTick(charCode) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    const baseFreq = 560 + (charCode % 8) * 32;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.02);

    gain.gain.setValueAtTime(0.026, now);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.022);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.024);
  } catch (e) {}
}

function startTypewriterText(text) {
  fullTargetStory = text || "";
  displayedStory = "";
  typewriterIndex = 0;
  typewriterTimer = 0;
}

// Hızlı daktilo yazım akışı
function updateTypewriterAnimation() {
  if (typewriterIndex >= fullTargetStory.length) return;
  typewriterTimer++;
  if (typewriterTimer % 1 === 0) {
    const step = 3;
    for (let s = 0; s < step && typewriterIndex < fullTargetStory.length; s++) {
      const ch = fullTargetStory[typewriterIndex];
      displayedStory += ch;
      typewriterIndex++;
      if (s === 0 && ch && ch.trim() !== "" && typewriterIndex % 4 === 1) {
        playTypewriterTick(ch.charCodeAt(0));
      }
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
  statusToastTimer = 150;
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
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
    if (!raw) return;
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

    if (typeof s.currentStationIndex === "number" && TRAM_STATIONS[s.currentStationIndex]) {
      currentStationIndex = s.currentStationIndex;
      locationStatus = TRAM_STATIONS[currentStationIndex].name;
      currentNearbyStructures = TRAM_STATIONS[currentStationIndex].structures;
      currentRouteHint = TRAM_STATIONS[currentStationIndex].routeNote;
    }

    if (storyChapters.length > 0) {
      const last = storyChapters[storyChapters.length - 1];
      if (typeof last.charIndex === "number" && CHARS[last.charIndex]) {
        activeChar = last.charIndex;
        startTypewriterText(last.text);
        storySourceLabel = `${CHARS[last.charIndex].category} · ${last.station}`;
      }
    }
  } catch (e) {}
}

function resetStoryForNewCycle(chosenCharIndex = null) {
  discovered = [false, false, false, false, false, false];
  scanOrder = [];
  lastScanTimestamp = null;
  storyChapters = [];
  finalStoryUnlocked = false;
  finalStoryText = "";
  finalNarratorIdx = null;
  showFinalModal = false;
  showCharPickerModal = false;
  demoStepIndex = 0;

  if (typeof chosenCharIndex === "number" && CHARS[chosenCharIndex]) {
    saveState();
    scanCharacter(chosenCharIndex);
  } else {
    activeChar = null;
    startTypewriterText("");
    saveState();
    showToast("Yeni İzmir anlatısı sıfırlandı");
  }
}

function computeDayGap(nowMs) {
  if (!lastScanTimestamp) return 0;
  const diffMs = max(0, nowMs - lastScanTimestamp);
  return floor(diffMs / (1000 * 60 * 60 * 24));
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

function applyStationIndex(idx) {
  const st = TRAM_STATIONS[idx] || TRAM_STATIONS[0];
  currentStationIndex = idx;
  locationStatus = st.name;
  currentNearbyStructures = st.structures;
  currentRouteHint = st.routeNote;
  saveState();
}

function detectNearestTramStop() {
  if (isDemoMode) return;
  if (!navigator.geolocation) {
    locationPermissionDenied = true;
    applyStationIndex(currentStationIndex);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      if (isDemoMode) return;
      locationPermissionDenied = false;
      const { latitude, longitude } = pos.coords;
      let bestIdx = 0;
      let minDist = getDistanceMeters(latitude, longitude, TRAM_STATIONS[0].lat, TRAM_STATIONS[0].lon);

      for (let i = 1; i < TRAM_STATIONS.length; i++) {
        const d = getDistanceMeters(latitude, longitude, TRAM_STATIONS[i].lat, TRAM_STATIONS[i].lon);
        if (d < minDist) {
          minDist = d;
          bestIdx = i;
        }
      }
      applyStationIndex(bestIdx);
    },
    () => {
      locationPermissionDenied = true;
      applyStationIndex(currentStationIndex);
    },
    { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 }
  );
}

function buildFallbackStory(charIdx) {
  const st = TRAM_STATIONS[currentStationIndex] || TRAM_STATIONS[0];
  const prevChapter = storyChapters.length > 0 ? storyChapters[storyChapters.length - 1] : null;
  const prevPrefix =
    prevChapter && prevChapter.charIndex !== charIdx
      ? `${CHARS[prevChapter.charIndex].name}'ın ${prevChapter.station} yakınında bıraktığı izi sürdürerek; `
      : "";

  if (charIdx === 0) {
    return (
      `${prevPrefix}Şey... ${st.name} çevresindeki ${st.structures} hattında camdan dışarı bakınca ` +
      `ışığın ve çizgilerin sessiz bir tablo gibi kıpırdadığını hissediyorum. Belki çok yüksek sesle değil ama ` +
      `bu kıyı ve yapı dokusu kendi rengini usulca fısıldıyor.`
    );
  }

  return (
    `${prevPrefix}${st.name} çevresindeki ${st.structures} dokusuna yakından bakınca ` +
    `${st.routeNote.toLowerCase()} İzmir'in bambaşka bir yüzü açılıyor.`
  );
}

function buildFallbackFinalStory(narratorIdx = null) {
  const narrator = typeof narratorIdx === "number" && CHARS[narratorIdx] ? CHARS[narratorIdx] : CHARS[0];
  return (
    `İzmir'in rayları boyunca biriken her durak ve her ses bir araya geldi. ` +
    `Kıyıdan çarşılara, sahilden sokak aralarına uzanan bu yolculukta ${narrator.name}'ın gözünden ` +
    `şehir artık tek tek anılardan değil, yaşayan ortak bir hikâyeden oluşuyor.`
  );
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
          temperature: 0.92,
          maxOutputTokens: 260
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
    if (!clean) {
      return { text: fallbackText, isAi: false };
    }
    return { text: clean, isAi: true };
  } catch (e) {
    return { text: fallbackText, isAi: false };
  }
}

async function createChapterStory(charIdx, dayGap) {
  const c = CHARS[charIdx];
  const st = TRAM_STATIONS[currentStationIndex] || TRAM_STATIONS[0];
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
    (ch, i) =>
      `${i + 1}. ${CHARS[ch.charIndex].name} (${ch.station}): "${ch.text}"`
  );

  const isFirstChapter = previousChaptersList.length === 0;

  const prompt = [
    "Sen İzmir Tramvayı (T1, T2, T3) yolculuğunda konuşan karakterin kendisisin.",
    "Kesin kurallar:",
    "- Türkçe yaz, 2-3 kısa ve doğal cümle kur.",
    "- ASLA 'sanat penceresinden bakınca', 'içe dönük, sezgisel ve bohem bir gözle', 'karakter olarak', 'arketip' veya 'istikamet' gibi meta/etiket ifadeler kullanma. Doğrudan o karakterin kendi iç sesiyle konuş.",
    `- Tarih: ${todayStr} (Her gün farklı ve özgün bir cümle üret).`,
    `- KONUM (${st.name}): Yakındaki yapılar/mekânlar: ${st.structures}. Bu durak/bölgeyle ilgili spesifik bir detayı (örneğin Fahrettin Altay ise Körfez güney kıyısının başlangıcı, İstinyePark ve metro geçişi gibi somut bir şeyi) kendi üslubunla anlat.`,
    `- KARAKTER (${c.name} — ${c.category}): ${c.voiceGuide}`,
    isFirstChapter
      ? "- GEÇMİŞ: İlk avlanan karakter sensin; yolculuğun ilk kıvılcımını başlat."
      : [
          `- GEÇMİŞ (${previousChaptersList.length + 1}. avlanan karakter): Daha önce anlatılanlar:`,
          previousChaptersList.join("\n"),
          `Geçen gün: ${dayGap} gün.`,
          "Önceki karakterin anlattığı hikâyeye açıkça değin; onun sözünün üzerine koyarak hikâyeyi tamamla ve pekiştir."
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
  const narrator = CHARS[narratorIdx] || CHARS[0];
  finalNarratorIdx = narratorIdx;
  showCharPickerModal = false;
  showFinalModal = true;

  const fallbackFinal = buildFallbackFinalStory(narratorIdx);
  finalStoryText = "...";

  const chaptersBrief = storyChapters
    .map((ch) => `${CHARS[ch.charIndex].name} (${ch.station}): ${ch.text}`)
    .join("\n");

  const prompt = [
    "6 karakterin tamamı avlandı ve kullanıcı İzmir'in bütünleşmiş hikâyesini şu karakterin ağzından dinlemek istiyor:",
    `Anlatıcı: ${narrator.name} (${narrator.category}). Üslup kuralı: ${narrator.voiceGuide}`,
    `Yolculukta anlatılanlar:\n${chaptersBrief}`,
    "Türkçe yaz, 3-4 kısa cümleyle yaşadığımız şehir İzmir'in ortak hikâyesini tamamla. 'İstikamet' ve meta-etiket ifadeler kullanma."
  ].join("\n");

  const res = await generateStoryWithGemini(prompt, fallbackFinal);
  finalStoryText = res.text;
  finalStoryUnlocked = true;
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

  stripSilhouettesImg = loadAssetWithFallback(
    ["./siluetler.png", "siluetler.png", "./image_7688fb.png", "image_7688fb.png"],
    () => {
      stripSilhouettesLoaded = true;
    },
    () => {
      stripSilhouettesLoaded = false;
    }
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
    showToast("Kamera açılamadı — alttaki Demo Modu ile gezebilirsin");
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
    showToast("Kamera izni yok — alttaki Demo Modu ile gezebilirsin");
  }
}

function openCameraScanner() {
  isScanningMode = true;
  showFinalModal = false;
  showCharPickerModal = false;
  lastQrRaw = "";
  qrScanCooldown = 0;
  detectNearestTramStop();
  initBackCameraForQr();
}

function closeCameraScanner() {
  isScanningMode = false;
  stopCameraStream();
}

function getNextUndiscoveredIndex(fromIdx = null) {
  const start = typeof fromIdx === "number" ? (fromIdx + 1) % CHARS.length : 0;
  for (let offset = 0; offset < CHARS.length; offset++) {
    const candidate = (start + offset) % CHARS.length;
    if (!discovered[candidate]) return candidate;
  }
  return typeof fromIdx === "number" ? (fromIdx + 1) % CHARS.length : 0;
}

function triggerDemoStepHunt() {
  isDemoMode = true;
  isScanningMode = false;
  stopCameraStream();

  const stationIdx = DEMO_STATION_ROUTE[demoStepIndex % DEMO_STATION_ROUTE.length];
  demoStepIndex++;
  applyStationIndex(stationIdx);

  const nextCharIdx = getNextUndiscoveredIndex(activeChar);
  scanCharacter(nextCharIdx, true);
}

function cycleDiscoveredCharacters(dir = 1) {
  const available = scanOrder.length > 0 ? scanOrder : discovered.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  if (available.length === 0) return;

  const pos = available.indexOf(activeChar);
  const nextPos = pos === -1 ? 0 : (pos + dir + available.length) % available.length;
  selectExistingCharacterChapter(available[nextPos]);
}

function selectExistingCharacterChapter(charIdx) {
  if (!discovered[charIdx]) return;
  activeChar = charIdx;
  const ch = storyChapters.find((item) => item.charIndex === charIdx);
  if (ch) {
    const stIdx = TRAM_STATIONS.findIndex((s) => s.name === ch.station);
    if (stIdx >= 0) applyStationIndex(stIdx);
    storySourceLabel = `${CHARS[charIdx].category} · ${ch.station}`;
    startTypewriterText(ch.text);
  }
}

function scanCharacter(index, fromDemo = false) {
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
  scanFlash = 140;

  if (!fromDemo && !isDemoMode) {
    detectNearestTramStop();
  }
  saveState();
  createChapterStory(index, dayGap);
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

function setup() {
  injectUrbanistFont();
  createCanvas(windowWidth, windowHeight);
  updateViewportMetrics();
  textFont(THEME.fontFamily);
  window.onCharacterScanned = scanCharacter;
  loadState();
  detectNearestTramStop();
  applyCharFromUrlQuery();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateViewportMetrics();
}

// Kalın siyah konturlu + yumuşak sert gölgeli kart (önceki versiyon estetiği)
function drawBoldOutlinedCard(x, y, w, h, fillCol, borderCol = THEME.borderCol, r = 16, strokeW = THEME.stroke, shadow = THEME.shadowOffset) {
  noStroke();
  fill(17, 24, 39, 32);
  rect(x + shadow, y + shadow, w, h, r);

  fill(fillCol);
  stroke(borderCol);
  strokeWeight(strokeW);
  rect(x, y, w, h, r);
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

function drawLeftText(str, x, y, w, h, size, weightNum, col, leadingVal = null) {
  noStroke();
  fill(col);
  textFont(THEME.fontFamily);
  textSize(size);
  drawingContext.font = `${weightNum} ${size}px "${THEME.fontFamily}", sans-serif`;
  if (leadingVal !== null) textLeading(leadingVal);
  textAlign(LEFT, TOP);
  text(str, x, y, w, h);
}

// Karakter kartındaki portre alanı (3. görseldeki formu korur)
function drawCharacterCardPortrait(charIdx, cx, cy, frameW, frameH, isRevealed) {
  const c = CHARS[charIdx];
  const img = charImages[charIdx];
  const ready = Boolean(img && (charImageLoaded[charIdx] || (img.width > 0 && img.height > 0)));

  push();
  const innerW = frameW;
  const innerH = frameH;
  const innerX = cx - innerW * 0.5;
  const innerY = cy - innerH * 0.5;

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.roundRect(innerX, innerY, innerW, innerH, 12);
  drawingContext.clip();

  if (ready) {
    const ratio = img.width / (img.height || 1);
    const drawW = innerW * 0.92;
    const drawH = drawW / ratio;
    const drawX = cx - drawW * 0.5;
    const drawY = cy - drawH * 0.45;

    drawingContext.imageSmoothingEnabled = true;
    drawingContext.imageSmoothingQuality = "high";
    drawingContext.filter = isRevealed ? "none" : "brightness(0) saturate(0)";
    drawingContext.drawImage(img.canvas || img.elt, drawX, drawY, drawW, drawH);
    drawingContext.filter = "none";
  } else {
    noStroke();
    fill(isRevealed ? c.color : "#111827");
    circle(cx, cy - 10, 44);
  }

  drawingContext.restore();
  pop();
}

// Açık gri arka plan + koyu gri ızgara
function drawLightGrayGridBackdrop() {
  noStroke();
  fill(THEME.bgLightGray);
  rect(0, 0, BASE_W, BASE_H);

  stroke(THEME.gridDarkGray);
  strokeWeight(1);
  for (let x = 0; x <= BASE_W; x += 20) {
    line(x, 0, x, BASE_H);
  }
  for (let y = 0; y <= BASE_H; y += 20) {
    line(0, y, BASE_W, y);
  }

  stroke(THEME.gridMajorGray + "7A");
  strokeWeight(1.2);
  for (let x = 0; x <= BASE_W; x += 80) {
    line(x, 0, x, BASE_H);
  }
  for (let y = 0; y <= BASE_H; y += 80) {
    line(0, y, BASE_W, y);
  }
}

function draw() {
  processQrFrameFromCamera();
  updateTypewriterAnimation();

  const vid = getActiveVideoElement();
  if (isScanningMode && camReady && vid && vid.readyState >= 2 && vid.videoWidth > 0) {
    background("#0F172A");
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
    fill(THEME.bgLightGray);
    rect(0, 0, width, height);
  }

  push();
  translate(offsetX, offsetY);
  scale(uiScale);

  if (!isScanningMode) {
    drawLightGrayGridBackdrop();
  }

  drawTopBar();

  if (isScanningMode) {
    drawScannerVerticalView();
  } else {
    drawVerticalStoryStage();
    drawBottomSilhouettesRowNoBoxes();
  }

  if (showFinalModal) {
    drawFinalStoryModal();
  } else if (showCharPickerModal) {
    drawCharacterPickerModal();
  }

  if (statusToastTimer > 0 && statusToast) {
    drawBoldOutlinedCard(30, 108, 360, 32, THEME.ink, THEME.borderCol, 10, 2, 3);
    drawCenteredText(statusToast, 30, 108, 360, 32, 11.5, 700, "#FFFFFF");
    statusToastTimer--;
  }

  if (scanFlash > 0) {
    noFill();
    stroke(activeChar !== null ? CHARS[activeChar].color : THEME.accentBlue);
    strokeWeight(4);
    rect(4, 4, BASE_W - 8, BASE_H - 8, 16);
    scanFlash -= 10;
  }

  pop();
}

// Üst çubuk: Durak + Ses + QR TARA (seçili karakterde butonlar karakter rengine döner)
function drawTopBar() {
  const accent = activeChar !== null ? CHARS[activeChar].color : THEME.accentBlue;

  // Durak şeridi
  drawBoldOutlinedCard(16, 14, 388, 42, THEME.cardBg, THEME.borderCol, 12, 2.2, 3);
  noStroke();
  fill(accent);
  circle(34, 35, 10);
  const demoTag = isDemoMode ? " · DEMO" : "";
  drawLeftText(`${locationStatus}${demoTag}`, 50, 25, 344, 22, 12, 800, THEME.ink);

  // İkinci satır: Ses tuşu + QR TARA tuşu
  drawBoldOutlinedCard(16, 62, 118, 38, soundEnabled ? THEME.cardBg : "#E2E8F0", THEME.borderCol, 11, 2.2, 3);
  drawCenteredText(soundEnabled ? "🔊 SES AÇIK" : "🔇 SESSİZ", 16, 62, 118, 38, 11, 800, THEME.ink);

  drawBoldOutlinedCard(144, 62, 260, 38, isScanningMode ? "#0F766E" : accent, THEME.borderCol, 11, 2.2, 3);
  drawCenteredText(
    isScanningMode ? "✕ KAMERAYI KAPAT" : "QR TARA",
    144,
    62,
    260,
    38,
    12,
    800,
    "#FFFFFF"
  );
}

// Kamera ekranı + Alt kısımda DEMO MODU
function drawScannerVerticalView() {
  if (!camReady) {
    drawLightGrayGridBackdrop();
    drawTopBar();
  }

  let pulse = sin(frameCount * 0.08) * 3;
  let boxSize = 180;
  let x1 = BASE_W * 0.5 - boxSize * 0.5;
  let y1 = 155 + pulse;
  let corner = 24;

  push();
  stroke(camReady ? "#FACC15" : THEME.ink);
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

  drawBoldOutlinedCard(50, 355, 320, 36, THEME.cardBg, THEME.borderCol, 10, 2, 3);
  drawCenteredText("QR kodu çerçeveye hizala", 50, 355, 320, 36, 12, 700, THEME.ink);

  // Alt kısım: DEMO MODU
  const nextDemoChar = CHARS[getNextUndiscoveredIndex(activeChar)];
  const nextDemoStop = TRAM_STATIONS[DEMO_STATION_ROUTE[demoStepIndex % DEMO_STATION_ROUTE.length]];
  const foundCount = discovered.filter(Boolean).length;
  const allFound = discovered.every(Boolean);

  drawBoldOutlinedCard(16, 440, 388, 356, THEME.cardBg, THEME.borderCol, 16, 2.5, 4);
  drawLeftText("DEMO MODU · İZMİR TRAMVAY ROTASI", 34, 458, 350, 24, 14, 800, THEME.accentBlue);
  drawLeftText(
    `Durak sırası: ${nextDemoStop.name}\nSıradaki karakter: ${nextDemoChar.name} (${nextDemoChar.category})\nAvlanan karakter: ${foundCount}/6`,
    34,
    488,
    350,
    72,
    12.5,
    600,
    THEME.mutedInk,
    19
  );

  // Demo Buton 1: Sıradaki Durakta Avla
  drawBoldOutlinedCard(34, 574, 352, 46, THEME.ink, THEME.borderCol, 12, 2.2, 3);
  drawCenteredText(`DURAKTA GEZ & AVLA → ${nextDemoChar.name}`, 34, 574, 352, 46, 12, 800, "#FFFFFF");

  // Demo Buton 2: Avlanan Karakterler Arasında Gez
  const canBrowse = foundCount > 0;
  drawBoldOutlinedCard(34, 632, 170, 44, canBrowse ? "#F8FAFC" : "#E2E8F0", THEME.borderCol, 11, 2, 3);
  drawCenteredText("‹ ÖNCEKİ", 34, 632, 170, 44, 11.5, 800, canBrowse ? THEME.ink : "#94A3B8");

  drawBoldOutlinedCard(216, 632, 170, 44, canBrowse ? "#F8FAFC" : "#E2E8F0", THEME.borderCol, 11, 2, 3);
  drawCenteredText("SONRAKİ ›", 216, 632, 170, 44, 11.5, 800, canBrowse ? THEME.ink : "#94A3B8");

  // Demo Buton 3: 6/6 tamamlandıysa Şehrin Hikâyesini Seç / Sıfırla
  drawBoldOutlinedCard(34, 688, 352, 46, allFound ? "#7C3AED" : "#F1F5F9", THEME.borderCol, 12, 2.2, 3);
  drawCenteredText(
    allFound ? "★ ŞEHRİN HİKÂYESİNİ SEÇ (6/6 TAMAM)" : "ROTAYI SIFIRLA",
    34,
    688,
    352,
    46,
    11.5,
    800,
    allFound ? "#FFFFFF" : THEME.ink
  );
}

// Ana dikey sahne: Üstte karakter kartı + hikâye kutusu
function drawVerticalStoryStage() {
  const c = activeChar !== null ? CHARS[activeChar] : null;
  const accent = c ? c.color : THEME.accentBlue;
  const isRev = activeChar !== null ? Boolean(discovered[activeChar]) : false;

  // Karakter kartı (3. görseldeki form korunarak)
  const charCardX = 16;
  const charCardY = 112;
  const charCardW = 152;
  const charCardH = 216;

  drawBoldOutlinedCard(
    charCardX,
    charCardY,
    charCardW,
    charCardH,
    isRev && c ? c.softBg : "#F1F5F9",
    isRev && c ? accent : THEME.borderCol,
    16,
    2.5,
    4
  );

  if (activeChar === null) {
    drawCharacterCardPortrait(0, charCardX + charCardW * 0.5, charCardY + 86, 124, 132, false);
    drawBoldOutlinedCard(charCardX + 10, charCardY + 162, charCardW - 20, 42, "#FFFFFF", THEME.borderCol, 10, 2, 2);
    drawCenteredText("KARAKTER BEKLENİYOR", charCardX + 10, charCardY + 162, charCardW - 20, 42, 10.5, 800, THEME.mutedInk);
  } else {
    drawCharacterCardPortrait(activeChar, charCardX + charCardW * 0.5, charCardY + 82, 124, 126, isRev);
    drawBoldOutlinedCard(charCardX + 10, charCardY + 154, charCardW - 20, 50, "#FFFFFF", accent, 10, 2, 2);
    drawCenteredText(`${c.name} · ${c.category}`, charCardX + 10, charCardY + 158, charCardW - 20, 20, 12, 800, THEME.ink);
    drawCenteredText(c.traits.join(" · "), charCardX + 10, charCardY + 179, charCardW - 20, 18, 9.5, 700, accent);
  }

  // Yanında / sağda hikâye kutusu
  const storyX = 178;
  const storyY = 112;
  const storyW = 226;
  const storyH = 216;

  drawBoldOutlinedCard(storyX, storyY, storyW, storyH, THEME.cardBg, activeChar !== null ? accent : THEME.borderCol, 16, 2.5, 4);

  if (activeChar === null) {
    drawLeftText("İZMİR TRAMVAYI", storyX + 14, storyY + 14, storyW - 28, 22, 15, 800, THEME.ink);
    drawLeftText(
      "Bir QR okut ya da Demo Modu ile duraklarda gezmeye başla. Avlanan karakter silüetten renge döner ve durağa göre kendi diliyle hikâyeyi anlatır.",
      storyX + 14,
      storyY + 42,
      storyW - 28,
      118,
      12,
      500,
      THEME.mutedInk,
      17.5
    );
    drawBoldOutlinedCard(storyX + 14, storyY + 166, storyW - 28, 36, accent, THEME.borderCol, 10, 2, 2.5);
    drawCenteredText("QR TARA / BAŞLA", storyX + 14, storyY + 166, storyW - 28, 36, 11, 800, "#FFFFFF");
  } else {
    const isTyping = typewriterIndex < fullTargetStory.length;
    const cursor = isTyping && frameCount % 16 < 8 ? " ▍" : "";
    const shown = (displayedStory || "...") + cursor;

    drawLeftText(
      shown,
      storyX + 14,
      storyY + 14,
      storyW - 28,
      156,
      12.2,
      600,
      THEME.ink,
      17.5
    );

    const foundCount = discovered.filter(Boolean).length;
    drawLeftText(`${foundCount}/6 KEŞİF`, storyX + 14, storyY + 182, 90, 20, 10.5, 800, accent);

    if (foundCount > 1) {
      drawBoldOutlinedCard(storyX + 114, storyY + 176, 46, 30, "#F8FAFC", THEME.borderCol, 8, 1.8, 2);
      drawCenteredText("‹", storyX + 114, storyY + 176, 46, 30, 15, 800, THEME.ink);

      drawBoldOutlinedCard(storyX + 166, storyY + 176, 46, 30, accent, THEME.borderCol, 8, 1.8, 2);
      drawCenteredText("›", storyX + 166, storyY + 176, 46, 30, 15, 800, "#FFFFFF");
    }
  }

  // Orta aksiyon kartı: 6/6 tamamlandıysa şehrin hikayesini seçtir, değilse yeni karakter / demo adımı sun
  const actionCardY = 340;
  const actionCardH = 128;
  const allFound = discovered.every(Boolean);

  drawBoldOutlinedCard(16, actionCardY, 388, actionCardH, THEME.cardBg, accent, 16, 2.5, 4);

  if (allFound) {
    drawLeftText("6 KARAKTER TAMAMLANDI", 32, actionCardY + 14, 356, 22, 13.5, 800, accent);
    drawLeftText(
      "İzmir'in tamamlanmış hikâyesini hangi karakterin sesinden dinlemek istersin?",
      32,
      actionCardY + 38,
      356,
      36,
      12,
      500,
      THEME.mutedInk,
      16.5
    );
    drawBoldOutlinedCard(32, actionCardY + 78, 356, 36, accent, THEME.borderCol, 10, 2, 2.5);
    drawCenteredText("★ ŞEHRİN HİKÂYESİNİ ANLATACAK KARAKTERİ SEÇ", 32, actionCardY + 78, 356, 36, 11, 800, "#FFFFFF");
  } else {
    drawLeftText(
      isDemoMode ? "DEMO ROTA DEVAM EDİYOR" : "YOLCULUKTA YENİ İZ ARA",
      32,
      actionCardY + 14,
      356,
      22,
      13.5,
      800,
      accent
    );
    drawLeftText(
      isDemoMode
        ? "Başka bir tramvay durağına geçip sıradaki karakteri avlamak veya kamera/QR ekranına dönmek için seç:"
        : "Başka bir QR okutarak hikayeyi büyüt veya kamera/demo ekranını aç:",
      32,
      actionCardY + 38,
      356,
      36,
      11.5,
      500,
      THEME.mutedInk,
      16
    );

    drawBoldOutlinedCard(32, actionCardY + 78, 172, 36, accent, THEME.borderCol, 10, 2, 2.5);
    drawCenteredText(isDemoMode ? "SONRAKİ DURAK ›" : "QR TARA", 32, actionCardY + 78, 172, 36, 11, 800, "#FFFFFF");

    drawBoldOutlinedCard(214, actionCardY + 78, 174, 36, "#F8FAFC", THEME.borderCol, 10, 2, 2.5);
    drawCenteredText(isDemoMode ? "QR KAMERA AÇ" : "DEMO MODU AÇ", 214, actionCardY + 78, 174, 36, 11, 800, THEME.ink);
  }
}

// En alt kısım: Kutulsuz, yan yana 6 karakter silüeti (image_7688fb.png düzeni; avlananlar renkli)
function drawBottomSilhouettesRowNoBoxes() {
  const rowY = 505;
  const rowH = 265;
  const marginX = 16;
  const totalW = BASE_W - marginX * 2;
  const slotW = totalW / 6;

  // İnce zemin çizgisi (kutu yok, sadece karakterlerin bastığı çizgi)
  stroke(THEME.gridMajorGray);
  strokeWeight(1.5);
  line(marginX, rowY + rowH - 28, BASE_W - marginX, rowY + rowH - 28);

  for (let i = 0; i < CHARS.length; i++) {
    const c = CHARS[i];
    const cx = marginX + i * slotW + slotW * 0.5;
    const isRev = Boolean(discovered[i]);
    const isSel = activeChar === i;
    const img = charImages[i];
    const ready = Boolean(img && (charImageLoaded[i] || (img.width > 0 && img.height > 0)));

    push();
    drawingContext.save();

    if (ready) {
      const maxH = 195;
      const maxW = slotW * 1.15;
      const ratio = img.width / (img.height || 1);
      let drawW = maxW;
      let drawH = drawW / ratio;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * ratio;
      }
      const drawX = cx - drawW * 0.5;
      const drawY = rowY + rowH - 30 - drawH;

      drawingContext.imageSmoothingEnabled = true;
      drawingContext.imageSmoothingQuality = "high";
      drawingContext.filter = isRev ? "none" : "brightness(0) saturate(0)";
      drawingContext.drawImage(img.canvas || img.elt, drawX, drawY, drawW, drawH);
      drawingContext.filter = "none";
    } else {
      noStroke();
      fill(isRev ? c.color : "#111827");
      ellipse(cx, rowY + 135, 28, 86);
      circle(cx, rowY + 82, 18);
    }

    drawingContext.restore();
    pop();

    // Alt isim / seçili göstergesi (kutsuz)
    drawCenteredText(
      isRev ? c.name : "",
      marginX + i * slotW,
      rowY + rowH - 22,
      slotW,
      20,
      9.5,
      800,
      isSel ? c.color : THEME.ink
    );
  }
}

function drawFinalStoryModal() {
  noStroke();
  fill(15, 23, 42, 195);
  rect(0, 0, BASE_W, BASE_H);

  const narrator = typeof finalNarratorIdx === "number" ? CHARS[finalNarratorIdx] : CHARS[0];
  const accent = narrator.color;

  drawBoldOutlinedCard(20, 110, 380, 590, THEME.cardBg, accent, 18, 2.5, 5);
  drawLeftText(`${narrator.name} · İZMİR'İN HİKÂYESİ`, 38, 130, 344, 28, 17, 800, accent);

  const isTyping = typewriterIndex < fullTargetStory.length;
  const shown = (fullTargetStory === finalStoryText ? displayedStory : finalStoryText) + (isTyping && frameCount % 16 < 8 ? " ▍" : "");

  drawLeftText(
    shown || buildFallbackFinalStory(finalNarratorIdx),
    38,
    168,
    344,
    360,
    13.5,
    600,
    THEME.ink,
    20
  );

  drawBoldOutlinedCard(38, 552, 344, 42, accent, THEME.borderCol, 11, 2, 3);
  drawCenteredText("BAŞKA KARAKTER SEÇ", 38, 552, 344, 42, 11.5, 800, "#FFFFFF");

  drawBoldOutlinedCard(38, 604, 166, 42, "#F8FAFC", THEME.borderCol, 11, 2, 3);
  drawCenteredText("YENİDEN BAŞLAT", 38, 604, 166, 42, 11, 800, THEME.ink);

  drawBoldOutlinedCard(216, 604, 166, 42, "#E2E8F0", THEME.borderCol, 11, 2, 3);
  drawCenteredText("KAPAT", 216, 604, 166, 42, 11, 800, THEME.ink);
}

function drawCharacterPickerModal() {
  noStroke();
  fill(15, 23, 42, 195);
  rect(0, 0, BASE_W, BASE_H);

  drawBoldOutlinedCard(20, 96, 380, 626, THEME.cardBg, THEME.borderCol, 18, 2.5, 5);
  drawCenteredText(
    "ŞEHRİN HİKÂYESİNİ KİMDEN DİNLEYELİM?",
    32,
    114,
    356,
    34,
    15,
    800,
    THEME.ink
  );

  for (let i = 0; i < CHARS.length; i++) {
    const c = CHARS[i];
    const by = 158 + i * 82;
    drawBoldOutlinedCard(36, by, 348, 72, c.softBg, c.color, 13, 2.2, 3);
    drawCharacterCardPortrait(i, 74, by + 36, 56, 60, true);
    drawLeftText(`${c.name} · ${c.category}`, 114, by + 14, 256, 22, 14, 800, THEME.ink);
    drawLeftText(c.traits.join(" · "), 114, by + 38, 256, 20, 11.5, 700, c.color);
  }

  drawBoldOutlinedCard(110, 666, 200, 40, "#F1F5F9", THEME.borderCol, 10, 2, 2.5);
  drawCenteredText("KAPAT", 110, 666, 200, 40, 11.5, 800, THEME.ink);
}

function mousePressed() {
  const vm = getVirtualMouse();
  const mx = vm.x;
  const my = vm.y;

  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }

  if (showFinalModal) {
    if (mx > 38 && mx < 382 && my > 552 && my < 594) {
      showFinalModal = false;
      showCharPickerModal = true;
      return;
    }
    if (mx > 38 && mx < 204 && my > 604 && my < 646) {
      resetStoryForNewCycle(null);
      return;
    }
    if (mx > 216 && mx < 382 && my > 604 && my < 646) {
      showFinalModal = false;
      return;
    }
    return;
  }

  if (showCharPickerModal) {
    for (let i = 0; i < CHARS.length; i++) {
      const by = 158 + i * 82;
      if (mx > 36 && mx < 384 && my > by && my < by + 72) {
        generateCompletedCityStoryForCharacter(i);
        return;
      }
    }
    if (mx > 110 && mx < 310 && my > 666 && my < 706) {
      showCharPickerModal = false;
      return;
    }
    return;
  }

  // Durak değiştirme (tıklayınca bir sonraki durağa geçer)
  if (mx > 16 && mx < 404 && my > 14 && my < 56) {
    const nextSt = (currentStationIndex + 1) % TRAM_STATIONS.length;
    applyStationIndex(nextSt);
    showToast(TRAM_STATIONS[nextSt].name);
    return;
  }

  // Ses aç/kapa
  if (mx > 16 && mx < 134 && my > 62 && my < 100) {
    soundEnabled = !soundEnabled;
    showToast(soundEnabled ? "Ses açık" : "Sessiz");
    return;
  }

  // QR TARA / KAPAT
  if (mx > 144 && mx < 404 && my > 62 && my < 100) {
    if (isScanningMode) {
      closeCameraScanner();
    } else {
      openCameraScanner();
    }
    return;
  }

  // Kamera ekranındaki alt DEMO MODU butonları
  if (isScanningMode) {
    if (mx > 34 && mx < 386 && my > 574 && my < 620) {
      triggerDemoStepHunt();
      return;
    }
    if (mx > 34 && mx < 204 && my > 632 && my < 676) {
      isDemoMode = true;
      closeCameraScanner();
      cycleDiscoveredCharacters(-1);
      return;
    }
    if (mx > 216 && mx < 386 && my > 632 && my < 676) {
      isDemoMode = true;
      closeCameraScanner();
      cycleDiscoveredCharacters(1);
      return;
    }
    if (mx > 34 && mx < 386 && my > 688 && my < 734) {
      if (discovered.every(Boolean)) {
        closeCameraScanner();
        showCharPickerModal = true;
      } else {
        resetStoryForNewCycle(null);
      }
      return;
    }
    return;
  }

  // Ana sahne butonları
  if (activeChar === null) {
    if (mx > 192 && mx < 390 && my > 278 && my < 314) {
      openCameraScanner();
      return;
    }
  } else {
    const foundCount = discovered.filter(Boolean).length;
    if (foundCount > 1) {
      if (mx > 292 && mx < 338 && my > 288 && my < 318) {
        cycleDiscoveredCharacters(-1);
        return;
      }
      if (mx > 344 && mx < 390 && my > 288 && my < 318) {
        cycleDiscoveredCharacters(1);
        return;
      }
    }

    // Hikâye kutusuna basınca yazıyı anında tamamla
    if (mx > 178 && mx < 404 && my > 112 && my < 285) {
      completeTypewriterImmediately();
      return;
    }
  }

  // Orta aksiyon kartı butonları
  const actionCardY = 340;
  const allFound = discovered.every(Boolean);
  if (allFound) {
    if (mx > 32 && mx < 388 && my > actionCardY + 78 && my < actionCardY + 114) {
      showCharPickerModal = true;
      return;
    }
  } else {
    if (mx > 32 && mx < 204 && my > actionCardY + 78 && my < actionCardY + 114) {
      if (isDemoMode) {
        triggerDemoStepHunt();
      } else {
        openCameraScanner();
      }
      return;
    }
    if (mx > 214 && mx < 388 && my > actionCardY + 78 && my < actionCardY + 114) {
      if (isDemoMode) {
        openCameraScanner();
      } else {
        triggerDemoStepHunt();
      }
      return;
    }
  }

  // En alttaki kutulsuz 6 silüet sırasına tıklama
  const rowY = 505;
  const rowH = 265;
  const marginX = 16;
  const totalW = BASE_W - marginX * 2;
  const slotW = totalW / 6;

  for (let i = 0; i < CHARS.length; i++) {
    const x0 = marginX + i * slotW;
    if (mx > x0 && mx < x0 + slotW && my > rowY && my < rowY + rowH) {
      if (discovered[i]) {
        selectExistingCharacterChapter(i);
      } else {
        showToast(`${CHARS[i].category} silüeti — QR okut veya Demo Modu kullan`);
      }
      return;
    }
  }
}
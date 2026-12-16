// İz Peşinde İzmir — T2 (Tam Kapsamlı DOM + WebAR + QR + Kişisel İzmir Hikâyesi + Klavye & Karakter Sesleri)
// 1. Fahrettin Altay · Vera -> 2. Göztepe · Halid -> 3. Karataş · Kerem -> 4. Konak İskele · Osman -> 5. Alsancak Gar · Zıpır -> 6. Halkapınar · Canberk

const GEMINI_CONFIG = {
  apiKey: "",
  model: "gemini-2.5-flash"
};

const STORAGE_KEY = "iz_pesinde_izmir_personal_v26";

const CHAR_SLUG_MAP = {
  vera: 0,
  halid: 1,
  kerem: 2,
  osman: 3,
  zipir: 4,
  "zıpır": 4,
  canberk: 5
};

function setImageWithFallbacks(imgEl, candidates) {
  if (!imgEl || !Array.isArray(candidates) || candidates.length === 0) return;
  let idx = 0;
  imgEl.onerror = () => {
    idx++;
    if (idx < candidates.length) {
      imgEl.src = candidates[idx];
    } else {
      imgEl.onerror = null;
    }
  };
  imgEl.src = candidates[0];
}

const TRAM_STATIONS = [
  { name: "FAHRETTİN ALTAY - T2", structures: "İnciraltı Kent Ormanı, Balçova sokakları ve kıyı-orman geçişi" },
  { name: "ÜÇKUYULAR - T2", structures: "Üçkuyular İskele ve sahil yürüyüş aksı" },
  { name: "AHMED ADNAN SAYGUN SANAT MERKEZİ - T2", structures: "AASSM konser ve sergi salonları" },
  { name: "GÜZELYALI - T2", structures: "Güzelyalı kıyı şeridi ve sahil rekreasyonu" },
  { name: "GÖZTEPE - T2", structures: "Göztepe Sahili yürüyüş ve bisiklet hattı, Göztepe Vapur İskelesi ve Mithatpaşa Caddesi" },
  { name: "SADIKBEY - T2", structures: "Kıyı boyu sokak dokusu ve sahil parkuru" },
  { name: "KÖPRÜ - T2", structures: "Rayların kıvrıldığı kentsel geçiş noktası" },
  { name: "KARANTİNA - T2", structures: "Karantina Vapur İskelesi ve Körfez kıyısı" },
  { name: "KARATAŞ - T2", structures: "Tarihi Asansör, Dario Moreno Sokağı ve Mithatpaşa taş evleri" },
  { name: "KONAK İSKELE - T2", structures: "Konak Meydanı, Saat Kulesi, Konak Yalı Camii, Kemeraltı ve Konak Pier" },
  { name: "GAZİ BULVARI - T2", structures: "Kızlarağası Hanı, Hisar Camii ve Basmane aksı" },
  { name: "KÜLTÜRPARK - ATATÜRK LİSESİ - T2", structures: "Kültürpark ve İzmir Atatürk Lisesi" },
  { name: "HOCAZADE CAMİİ - T2", structures: "Hocazade Camii ve Kıbrıs Şehitleri Caddesi" },
  { name: "ATATÜRK SPOR SALONU - T2", structures: "İzmir Atatürk Spor Salonu" },
  { name: "ALSANCAK GAR - T2", structures: "Kıbrıs Şehitleri Caddesi, Alsancak sokakları, vitrinler ve Tarihi Alsancak Garı" },
  { name: "ALSANCAK STADYUMU / HAVAGAZI - T2", structures: "Alsancak Mustafa Denizli Stadyumu ve Tarihi Havagazı Fabrikası" },
  { name: "ÜNİVERSİTE - T2", structures: "Yaşar Üniversitesi Kampüsü" },
  { name: "HALKAPINAR - T2", structures: "Halkapınar aktarma merkezi, rayların düğüm noktası ve stadyum/spor hattı" }
];

const SIX_STOP_STEPS = [
  {
    step: 1,
    station: "FAHRETTİN ALTAY - T2",
    stationIdx: 0,
    charIndex: 0,
    name: "VERA",
    category: "Sanat",
    categoryOffsetPx: -4,
    color: "#8576B1",
    softBg: "#F3F1FA",
    img: "vera.png",
    silImg: "vera_siluet.png",
    iconCandidates: ["vera_ikon.jpg", "vera_ikon_2.jpg", "vera_ikon_3.jpg", "vera_ikon.png", "vera_ikon.jpeg"],
    personalFragment: "İnciraltı’nın sabah ışığında gölgelerin sessiz çizgisini fark ederek",
    dailyQuotes: [
      "Gözünü yormayan en sessiz gölgeyi bul, o sessiz çizgi sana bugün ne aradığını fısıldar.",
      "Camdan sızan eğik ışığın bir yüzeye nasıl değdiğine bak; o sessiz çizgi sana yeni bir eskiz açar.",
      "Bugün etrafındaki en yumuşak gölgeyi seç; bazen en hafif ton bütün günün dengesini kurar."
    ],
    narrative:
      "Raylar ilk kez kıpırdarken içimdeki gürültü duruluyor; İnciraltı’nın sabah ışığı vagon camına eğik düşüyor. Pencereden dışarı çevirirsen bakışını, İnciraltı ağaç sırasının kenarında uzayan gölgeleri ve Balçova’nın uyanan sokaklarını görürsün; camın kenarına düşen o ilk ışık gölgesi, günün en sakin çizgisi gibi önümüzde akıyor.",
    lookOutside:
      "Kafanı camdan dışarı çevir; ağaç sırasının ardındaki ilk ışığın ray kenarında uzayan gölgesine bak."
  },
  {
    step: 2,
    station: "GÖZTEPE - T2",
    stationIdx: 4,
    charIndex: 1,
    name: "HALİD",
    category: "Coğrafya",
    categoryOffsetPx: 0,
    color: "#85C9DF",
    softBg: "#EFF9FC",
    img: "halid.png",
    silImg: "halid_siluet.png",
    iconCandidates: ["halid_ikon.jpg", "halid_ikon_2.jpg", "halid_ikon_3.jpg", "halid_ikon.png", "halid_ikon.jpeg"],
    personalFragment: "Göztepe kıyısında Körfez rüzgârının yönünü pusula edinerek",
    dailyQuotes: [
      "Rüzgârın hangi kıyıdan estiğine bir kulak ver evlat, yönünü şaşırmamak için ufka bakmak yeter.",
      "Deniz kokusunun geldiği yöne dön evlat; kıyı çizgisi sana her zaman yol gösterir.",
      "Bugün ufuktaki çizgiyi izle evlat; rüzgârın yönü bile yolculuğun doğal pusulasıdır."
    ],
    narrative:
      "Kıyı çizgisine indiğimizde sabah rüzgârı vagonu ferahlatıyor; Göztepe sahilinin uzun yürüyüş hattı ve vapur iskelesi hemen yanımızda uzanıyor. Başını camdan dışarı eğersen Körfez’in kıyı kıvrımını, iskele direklerinin suya düşen gölgesini ve sahil boyunca esen o açık rüzgârın yönünü yakalarsın.",
    lookOutside:
      "Kafanı camdan dışarı eğ; sahil hattındaki rüzgârın yönünü ve iskele çizgisini takip et."
  },
  {
    step: 3,
    station: "KARATAŞ - T2",
    stationIdx: 8,
    charIndex: 2,
    name: "KEREM",
    category: "Bilim",
    categoryOffsetPx: 0,
    color: "#6DB969",
    softBg: "#EFF9EE",
    img: "kerem.png",
    silImg: "kerem_siluet.png",
    iconCandidates: ["kerem_ikon.jpg", "kerem_ikon_2.jpg", "kerem_ikon_3.jpg", "kerem_ikon.png", "kerem_ikon.jpeg"],
    personalFragment: "Karataş’ın taş yokuşu ile gökyüzü arasındaki dengeyi okuyarak",
    dailyQuotes: [
      "Etrafındaki en küçük düzeni yakala; taşların eğiminde ve rüzgârın yönünde her şeyin bir nedeni vardır.",
      "Işığın taş yüzeylerdeki kırılma açısına bak; gözlemlediğin her desen bir neden-sonuç bağı taşır.",
      "Bugün yokuştaki taşların nasıl dizildiğini incele; doğada hiçbir eğim rastgele durmaz."
    ],
    narrative:
      "Kıyıdan ayrılıp Karataş’ın taş yokuşuna yaklaştığımızda eğim ve ışık çok daha net okunuyor; yukarıda Tarihi Asansör, aşağıda Dario Moreno taş dokusu beliriyor. Camdan dışarıdaki o taş eğime ve kuşların süzüldüğü hava akımına baktığında, dışarıdaki yapının gökyüzüyle kurduğu dengeyi doğrudan görürsün.",
    lookOutside:
      "Bakışını camdan dışarıdaki taş eğime ve yokuşun üstündeki kule çizgisine çevir."
  },
  {
    step: 4,
    station: "KONAK İSKELE - T2",
    stationIdx: 9,
    charIndex: 3,
    name: "OSMAN",
    category: "Tarih",
    categoryOffsetPx: -4,
    color: "#D55851",
    softBg: "#FDF2F1",
    img: "osman.png",
    silImg: "osman_siluet.png",
    iconCandidates: ["osman_ikon.png", "osman_ikon.jpg"],
    personalFragment: "Konak Meydanı’nda yüzyıllık taşın ve iskele hafızasının izini sürerek",
    dailyQuotes: [
      "Acele etme; en eski taşın üzerindeki gölge bile bu şehrin hangi yüzyıldan seslendiğini hatırlatır.",
      "Meydanın ortasında duran eski taş işçiliğine bak; zaman değişse de hafıza aynı yerde bekler.",
      "Bugün geçtiğin köşenin eski taş izini fark et; geçmiş her an yanı başımızda durur."
    ],
    narrative:
      "Yokuştan çıkıp Konak Meydanı’nın açıklığına vardığımızda Saat Kulesi, Yalı Camii ve iskele hareketi bir arada karşımıza çıkıyor. Bakışını camdan dışarı çevirip meydandaki o eski taş oymaya ve denize açılan açıklığa takıldığında, yılların bıraktığı gölge ağırlığıyla karşılaşırsın.",
    lookOutside:
      "Camdan dışarıdaki meydan açıklığına ve taş kule gölgesine doğru bak."
  },
  {
    step: 5,
    station: "ALSANCAK GAR - T2",
    stationIdx: 14,
    charIndex: 4,
    name: "ZIPIR",
    category: "Pop",
    categoryOffsetPx: -4,
    color: "#C55A9D",
    softBg: "#FCF1F8",
    img: "zipir.png",
    silImg: "zipir_siluet.png",
    iconCandidates: ["zipir_ikon.png", "zipir_ikon.jpg"],
    personalFragment: "Alsancak sokaklarının ani renk sıçramalarına ve cıvıltısına karışarak",
    dailyQuotes: [
      "Ayy durağan durma, sokakta patlayan en parlak rengi ya da en ani kıpırtıyı yakala!",
      "Vitrinlerin arasından sızan en canlı renge bak; sokak tam şu an kıpır kıpır uyanıyor!",
      "Bugün hiç beklemediğin o parlak detayı kap; ritim bir anda değişebilir!"
    ],
    narrative:
      "Meydanın ağır taşlarından çıkıp Alsancak’a girer girmez tempo zıplıyor; vitrinler, sokak hareketi ve canlı renkler arka arkaya diziliyor. Camdan dışarıya bir göz attığında vitrin ışıklarının ve sokağın o ani renk sıçramalarının gölgeleriyle anında yakalanırsın.",
    lookOutside:
      "Camdan dışarıya bakıp vitrinlerdeki en canlı rengi ve ani hareketi yakala."
  },
  {
    step: 6,
    station: "HALKAPINAR - T2",
    stationIdx: 17,
    charIndex: 5,
    name: "CANBERK",
    category: "Spor",
    categoryOffsetPx: -4,
    color: "#E3B92B",
    softBg: "#FFFBEB",
    img: "canberk.png",
    silImg: "canberk_siluet.png",
    iconCandidates: ["canberk_ikon.png", "canberk_ikon.jpg"],
    personalFragment: "Halkapınar’ın açık ufkunda kendi adım ritminle rayların enerjisini birleştirerek",
    dailyQuotes: [
      "Omuzlarını aç ve temponu bul dostum; yolun son düzlüğünde nefesin ritmi her şeyi toparlar.",
      "Derin bir nefes al ve adım temponu hisset dostum; hattın enerjisi tam burada toplanıyor!",
      "Bugün temponu koruyarak ufka bak dostum; ritim seni son durağa taşır."
    ],
    narrative:
      "Hatların düğümlendiği Halkapınar’a vardığımızda rayların kesişimi ve spor/stadyum hattının geniş açıklığı bütün yolculuğu topluyor. Pencereden dışarıya baktığında ray hatlarının uzandığı o açık ufuk çizgisi, adım ritminle birleşip hattı tamamlar.",
    lookOutside:
      "Pencereden dışarıdaki ray kesişimine ve açık ufuk çizgisine bak."
  }
];

let state = {
  currentStepIdx: 2,
  unlockedSteps: [true, true, true, false, false, false],
  discoveryOrder: [0, 1, 2],
  quoteIndices: [0, 0, 0, 0, 0, 0],
  customNarratives: {},
  customLookOutsides: {},
  finalStoryText: "",
  finalNarratorIdx: null
};

let typingTimer = null;
let modalTypingTimer = null;
let outsideRevealTimer = null;
let toastTimer = null;
let audioCtx = null;
let cameraStream = null;
let qrScanRaf = null;
let qrCanvas = null;
let qrCtx = null;
let lastQrRaw = "";

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (typeof parsed.currentStepIdx === "number") {
      state.currentStepIdx = Math.max(0, Math.min(5, parsed.currentStepIdx));
    }
    if (Array.isArray(parsed.unlockedSteps) && parsed.unlockedSteps.length === 6) {
      state.unlockedSteps = parsed.unlockedSteps.map(Boolean);
    }
    if (Array.isArray(parsed.discoveryOrder)) {
      state.discoveryOrder = parsed.discoveryOrder.filter((n) => typeof n === "number" && SIX_STOP_STEPS[n]);
    }
    if (Array.isArray(parsed.quoteIndices) && parsed.quoteIndices.length === 6) {
      state.quoteIndices = parsed.quoteIndices.map((n) => Number(n) || 0);
    }
    if (parsed.customNarratives && typeof parsed.customNarratives === "object") {
      state.customNarratives = parsed.customNarratives;
    }
    if (parsed.customLookOutsides && typeof parsed.customLookOutsides === "object") {
      state.customLookOutsides = parsed.customLookOutsides;
    }
    if (typeof parsed.finalStoryText === "string") {
      state.finalStoryText = parsed.finalStoryText;
    }
    if (typeof parsed.finalNarratorIdx === "number") {
      state.finalNarratorIdx = parsed.finalNarratorIdx;
    }
    return true;
  } catch (e) {
    return false;
  }
}

function ensureAudio() {
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  } catch (e) {}
}

function playKeyboardSound(ch) {
  ensureAudio();
  if (!audioCtx || audioCtx.state !== "running") return;
  try {
    const now = audioCtx.currentTime;
    const isSpace = ch === " ";
    const code = ch ? ch.charCodeAt(0) : 70;

    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isSpace ? 340 : 570 + (code % 11) * 28, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.02);

    oscGain.gain.setValueAtTime(isSpace ? 0.028 : 0.036, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.022);

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.024);

    const bufferSize = Math.floor(audioCtx.sampleRate * 0.01);
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(isSpace ? 1300 : 2100 + (code % 7) * 140, now);

    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.032, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.011);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioCtx.destination);
    noise.start(now);
  } catch (e) {}
}

function playCharacterSilhouetteSound(charIndex) {
  ensureAudio();
  if (!audioCtx) return;

  const startSound = () => {
    const now = audioCtx.currentTime;

    const createNoiseBuffer = (durationSec) => {
      const len = Math.max(1, Math.floor(audioCtx.sampleRate * durationSec));
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    };

    try {
      // 0: VERA — Fısıltı
      if (charIndex === 0) {
        const dur = 0.55;
        const src = audioCtx.createBufferSource();
        src.buffer = createNoiseBuffer(dur);

        const hp = audioCtx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(1400, now);

        const bp = audioCtx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(2600, now);
        bp.Q.setValueAtTime(2.2, now);

        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        src.connect(hp);
        hp.connect(bp);
        bp.connect(gain);
        gain.connect(audioCtx.destination);
        src.start(now);
        src.stop(now + dur);
      }

      // 1: HALİD — Deniz Sesi
      else if (charIndex === 1) {
        const dur = 1.1;
        const src = audioCtx.createBufferSource();
        src.buffer = createNoiseBuffer(dur);

        const lp = audioCtx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(320, now);
        lp.frequency.linearRampToValueAtTime(760, now + 0.45);
        lp.frequency.exponentialRampToValueAtTime(240, now + dur);

        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.42);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        src.connect(lp);
        lp.connect(gain);
        gain.connect(audioCtx.destination);
        src.start(now);
        src.stop(now + dur);
      }

      // 2: KEREM — Su Damlası
      else if (charIndex === 2) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(1180, now + 0.14);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.13, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
      }

      // 3: OSMAN — Ney Üfleme Sesi
      else if (charIndex === 3) {
        const dur = 0.78;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.linearRampToValueAtTime(554.37, now + dur);

        const vibrato = audioCtx.createOscillator();
        const vibGain = audioCtx.createGain();
        vibrato.frequency.setValueAtTime(5.2, now);
        vibGain.gain.setValueAtTime(7, now);
        vibrato.connect(vibGain);
        vibGain.connect(osc.frequency);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.07, now + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        const breathSrc = audioCtx.createBufferSource();
        breathSrc.buffer = createNoiseBuffer(dur);
        const bp = audioCtx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1600, now);
        bp.Q.setValueAtTime(1.4, now);
        const breathGain = audioCtx.createGain();
        breathGain.gain.setValueAtTime(0.001, now);
        breathGain.gain.linearRampToValueAtTime(0.045, now + 0.09);
        breathGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        breathSrc.connect(bp);
        bp.connect(breathGain);
        breathGain.connect(audioCtx.destination);

        osc.start(now);
        vibrato.start(now);
        breathSrc.start(now);
        osc.stop(now + dur);
        vibrato.stop(now + dur);
        breathSrc.stop(now + dur);
      }

      // 4: ZIPIR — Tiz Çan Sesi
      else if (charIndex === 4) {
        const freqs = [1760, 2637, 3520];
        freqs.forEach((f, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = idx === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(f, now);

          const amp = 0.08 / (idx + 1);
          const decay = 0.42 / (idx * 0.5 + 1);
          gain.gain.setValueAtTime(amp, now);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + decay);

          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + decay + 0.02);
        });
      }

      // 5: CANBERK — Tempolu Vuruş
      else if (charIndex === 5) {
        const beats = [0, 0.13, 0.26, 0.39];
        beats.forEach((offset, i) => {
          const t = now + offset;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "triangle";
          const startFreq = i % 2 === 0 ? 190 : 155;
          osc.frequency.setValueAtTime(startFreq, t);
          osc.frequency.exponentialRampToValueAtTime(55, t + 0.085);

          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t);
          osc.stop(t + 0.095);
        });
      }
    } catch (e) {}
  };

  if (audioCtx.state === "suspended") {
    audioCtx.resume().then(startSound).catch(() => {});
  } else {
    startSound();
  }
}

function showUnlockToast(charName, accentColor) {
  let toast = document.getElementById("charUnlockToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "charUnlockToast";
    toast.style.cssText = `
      position: fixed;
      top: 64px;
      left: 50%;
      transform: translateX(-50%) translateY(-16px);
      background: #222222;
      color: #ffffff;
      border: 2.5px solid #ffffff;
      border-radius: 999px;
      padding: 10px 18px;
      font-family: 'Urbanist', sans-serif;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.02em;
      z-index: 10000;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.24s ease, transform 0.24s ease;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
      white-space: nowrap;
    `;
    document.body.appendChild(toast);
  }

  toast.style.borderColor = accentColor || "#ffffff";
  toast.textContent = `Tebrikler ${charName} karakterinin kilidini açtın!`;

  if (toastTimer) clearTimeout(toastTimer);
  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(0)";
  });

  toastTimer = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(-14px)";
  }, 2600);
}

function injectDynamicStylesAndModals() {
  if (!document.getElementById("izmir-complete-style")) {
    const style = document.createElement("style");
    style.id = "izmir-complete-style";
    style.textContent = `
      @keyframes stationSensorBlink {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.3; transform: scale(0.78); }
      }
      @keyframes characterSmoothHover {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-4px); }
      }
      .station-dot {
        animation: stationSensorBlink 1.15s ease-in-out infinite;
      }
      #characterActiveImg {
        animation: characterSmoothHover 2.8s ease-in-out infinite;
      }
      .story-box-viewport {
        position: relative;
        flex: 1;
        min-height: 62px;
        overflow-y: auto;
        padding-right: 4px;
      }
      .look-outside-line {
        transition: opacity 0.4s ease;
      }
      .look-outside-line.hidden-cue {
        opacity: 0;
        pointer-events: none;
      }
      .look-outside-line.visible-cue {
        opacity: 1;
        pointer-events: auto;
      }

      .overlay-demo-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: 100%;
        max-width: 380px;
      }
      .secondary-demo-btn {
        width: 100%;
        padding: 12px 14px;
        border-radius: 14px;
        background: #222222;
        color: #ffffff;
        font-family: 'Urbanist', sans-serif;
        font-weight: 800;
        font-size: 12px;
        letter-spacing: 0.04em;
        cursor: pointer;
      }
      .ghost-close-btn {
        width: 100%;
        padding: 11px 14px;
        border-radius: 14px;
        background: #f4f4f6;
        color: #222222;
        font-family: 'Urbanist', sans-serif;
        font-weight: 700;
        font-size: 12px;
        cursor: pointer;
      }

      .city-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(20, 20, 26, 0.78);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        z-index: 9999;
      }
      .city-modal-backdrop.hidden {
        display: none;
      }
      .city-modal-card {
        width: 100%;
        max-width: 396px;
        background: #ffffff;
        border: 3px solid #222222;
        border-radius: 26px;
        padding: 20px;
        box-shadow: 6px 8px 0 #222222;
        font-family: 'Urbanist', sans-serif;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .congrats-badge {
        display: inline-block;
        align-self: flex-start;
        padding: 5px 11px;
        border-radius: 999px;
        background: #222222;
        color: #ffffff;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.05em;
      }
      .city-modal-title {
        font-size: 16px;
        font-weight: 800;
        line-height: 1.3;
        margin: 0;
        color: #222222;
      }
      .city-modal-subtitle {
        font-size: 12.5px;
        line-height: 1.45;
        color: #3f3f46;
        margin: 0;
      }
      .city-picker-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .city-picker-item {
        text-align: left;
        padding: 10px 12px;
        border-radius: 14px;
        border: 2px solid #222222;
        background: #f8f8fa;
        font-family: 'Urbanist', sans-serif;
        font-weight: 700;
        font-size: 12.5px;
        cursor: pointer;
      }
      .city-story-scroll-box {
        width: 100%;
        height: 220px;
        min-height: 220px;
        max-height: 220px;
        overflow-y: auto;
        padding: 14px;
        border: 2.5px solid #222222;
        border-radius: 16px;
        background: #fafafa;
        font-size: 13.5px;
        line-height: 1.58;
        color: #222222;
        font-weight: 600;
      }
      .hidden {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  const narrativeEl = document.getElementById("storyNarrative");
  if (narrativeEl && !narrativeEl.parentElement.classList.contains("story-box-viewport")) {
    const viewport = document.createElement("div");
    viewport.className = "story-box-viewport";
    viewport.id = "storyViewport";
    narrativeEl.parentNode.insertBefore(viewport, narrativeEl);
    viewport.appendChild(narrativeEl);
  }

  const finalSlot = document.getElementById("finalStorySlot");
  if (finalSlot && !document.getElementById("btnOpenFinalStory")) {
    const openFinalBtn = document.createElement("button");
    openFinalBtn.type = "button";
    openFinalBtn.id = "btnOpenFinalStory";
    openFinalBtn.className = "final-story-trigger-btn hidden";
    openFinalBtn.textContent = "6/6 • KİŞİSEL İZMİR HİKÂYEN";
    finalSlot.appendChild(openFinalBtn);
  }

  const qrOverlay = document.getElementById("qrCameraOverlay");
  const primaryDemoBtn = document.getElementById("btnDemoMode");
  if (qrOverlay && primaryDemoBtn && !document.getElementById("extraDemoActions")) {
    const wrap = document.createElement("div");
    wrap.id = "extraDemoActions";
    wrap.className = "overlay-demo-actions";

    const completeAllBtn = document.createElement("button");
    completeAllBtn.id = "btnCompleteAllDemo";
    completeAllBtn.type = "button";
    completeAllBtn.className = "secondary-demo-btn contour-box";
    completeAllBtn.textContent = "6 DURAK HİKÂYESİNİ TAMAMLA (JÜRİ DEMO)";

    const closeBtn = document.createElement("button");
    closeBtn.id = "btnCloseQrOverlay";
    closeBtn.type = "button";
    closeBtn.className = "ghost-close-btn contour-box";
    closeBtn.textContent = "GERİ DÖN";

    wrap.appendChild(completeAllBtn);
    wrap.appendChild(closeBtn);
    qrOverlay.appendChild(wrap);
  }

  if (!document.getElementById("cityStoryModal")) {
    const modal = document.createElement("div");
    modal.id = "cityStoryModal";
    modal.className = "city-modal-backdrop hidden";
    modal.innerHTML = `
      <div class="city-modal-card">
        <span class="congrats-badge">6 / 6 KARAKTER TAMAMLANDI</span>
        <h2 class="city-modal-title" id="cityModalTitle">TEBRİKLER! KİŞİSEL İZMİR HİKÂYEN HAZIR</h2>
        <p class="city-modal-subtitle" id="cityModalSubtitle">Kendi keşif sıranla oluşan ortak hikâyeyi açabilir veya bir karakter anlatıcısı seçebilirsin:</p>
        <div class="city-picker-list" id="cityPickerList"></div>
        <div class="city-story-scroll-box hidden" id="cityFinalBody"></div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="secondary-demo-btn hidden" id="btnSwitchNarrator">ANLATICI DEĞİŞTİR</button>
          <button type="button" class="ghost-close-btn" id="btnCloseCityModal">KAPAT</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }
}

function updateFinalTriggerButtonVisibility() {
  const btn = document.getElementById("btnOpenFinalStory");
  if (!btn) return;
  const allUnlocked = state.unlockedSteps.every(Boolean);
  btn.classList.toggle("hidden", !allUnlocked);
}

function applyAccentColor(hexColor) {
  document.documentElement.style.setProperty("--active-char-color", hexColor);

  const map = [
    ["stationDot", "backgroundColor"],
    ["stationDot", "color"],
    ["btnOpenQr", "backgroundColor"],
    ["portraitBar", "backgroundColor"],
    ["characterName", "color"],
    ["characterMessageText", "color"],
    ["storyStopLabel", "color"],
    ["dialNeedle", "backgroundColor"],
    ["btnDemoMode", "backgroundColor"],
    ["btnOpenFinalStory", "backgroundColor"]
  ];
  map.forEach(([id, prop]) => {
    const el = document.getElementById(id);
    if (el) el.style[prop] = hexColor;
  });

  document.querySelectorAll(".dial-center-dot").forEach((dot) => {
    dot.style.backgroundColor = hexColor;
  });
}

function updateDialGauge(stepNumber) {
  const needle = document.getElementById("dialNeedle");
  const clamped = Math.max(1, Math.min(6, stepNumber));
  const activeColor = SIX_STOP_STEPS[state.currentStepIdx]?.color || "#6DB969";
  const targetDeg = -72 + ((clamped - 1) / 5) * 144;

  if (needle) {
    needle.style.transform = `translateX(-50%) rotate(${targetDeg}deg)`;
    needle.style.backgroundColor = activeColor;
  }

  document.querySelectorAll(".dial-num").forEach((numEl) => {
    const num = Number(numEl.getAttribute("data-stop"));
    const isCurrent = num === clamped;
    numEl.classList.toggle("active", isCurrent);
    numEl.style.color = isCurrent ? activeColor : "#4a4d55";
  });
}

function updateSilhouettesRow() {
  const btns = document.querySelectorAll("#silhouettesRow .sil-btn");
  btns.forEach((btn, idx) => {
    const stepData = SIX_STOP_STEPS[idx];
    const img = btn.querySelector("img");
    const isUnlocked = Boolean(state.unlockedSteps[idx]);
    btn.classList.toggle("active", idx === state.currentStepIdx);
    if (img && stepData) {
      img.src = isUnlocked ? stepData.img : stepData.silImg;
    }
  });
}

function revealLookOutsideCue(text) {
  const oEl = document.getElementById("lookOutsideLine");
  if (!oEl) return;
  oEl.textContent = text;
  oEl.classList.remove("hidden-cue");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      oEl.classList.add("visible-cue");
    });
  });
}

function hideLookOutsideCue(text = "") {
  const oEl = document.getElementById("lookOutsideLine");
  if (!oEl) return;
  oEl.classList.remove("visible-cue");
  oEl.classList.add("hidden-cue");
  oEl.textContent = text;
}

function typeStoryThenRevealOutside(nEl, narrativeText, outsideText, speedMs = 13) {
  if (!nEl) return;
  let i = 0;
  nEl.textContent = "";
  hideLookOutsideCue(outsideText);

  function stepChar() {
    if (i < narrativeText.length) {
      const ch = narrativeText[i];
      nEl.textContent += ch;
      i++;
      if (i % 2 === 1 && ch.trim() !== "") {
        playKeyboardSound(ch);
      }
      const delay = ch === "." || ch === "!" || ch === "?" ? speedMs * 3.5 : speedMs;
      typingTimer = setTimeout(stepChar, delay);
    } else {
      outsideRevealTimer = setTimeout(() => {
        revealLookOutsideCue(outsideText);
      }, 220);
    }
  }

  stepChar();
}

function completeCurrentTypingImmediately() {
  if (typingTimer) {
    clearTimeout(typingTimer);
    typingTimer = null;
  }
  if (outsideRevealTimer) {
    clearTimeout(outsideRevealTimer);
    outsideRevealTimer = null;
  }
  const data = SIX_STOP_STEPS[state.currentStepIdx];
  const nEl = document.getElementById("storyNarrative");
  const narrative = state.customNarratives[state.currentStepIdx] || data.narrative;
  const lookOut = state.customLookOutsides[state.currentStepIdx] || data.lookOutside;

  if (nEl) nEl.textContent = narrative;
  revealLookOutsideCue(lookOut);
}

function cycleCharacterQuote() {
  const idx = state.currentStepIdx;
  const data = SIX_STOP_STEPS[idx];
  const quotes = data.dailyQuotes || [data.dailyQuote];
  state.quoteIndices[idx] = ((state.quoteIndices[idx] || 0) + 1) % quotes.length;
  const msgText = document.getElementById("characterMessageText");
  if (msgText) {
    msgText.textContent = quotes[state.quoteIndices[idx]];
  }
  saveState();
}

function renderStep(stepIdx, animateTyping = true, customStationName = null, notifyIfNewUnlock = false) {
  if (typingTimer) {
    clearTimeout(typingTimer);
    typingTimer = null;
  }
  if (outsideRevealTimer) {
    clearTimeout(outsideRevealTimer);
    outsideRevealTimer = null;
  }

  state.currentStepIdx = ((stepIdx % SIX_STOP_STEPS.length) + SIX_STOP_STEPS.length) % SIX_STOP_STEPS.length;
  const wasUnlocked = Boolean(state.unlockedSteps[state.currentStepIdx]);
  state.unlockedSteps[state.currentStepIdx] = true;

  if (!state.discoveryOrder.includes(state.currentStepIdx)) {
    state.discoveryOrder.push(state.currentStepIdx);
  }

  const data = SIX_STOP_STEPS[state.currentStepIdx];
  const quotes = data.dailyQuotes || [data.dailyQuote];
  const qIdx = (state.quoteIndices[state.currentStepIdx] || 0) % quotes.length;
  const activeQuote = quotes[qIdx];
  const activeStation = customStationName || data.station;

  applyAccentColor(data.color);
  updateDialGauge(data.step);
  updateSilhouettesRow();
  updateFinalTriggerButtonVisibility();

  const stationText = document.getElementById("stationText");
  const activeImg = document.getElementById("characterActiveImg");
  const charName = document.getElementById("characterName");
  const archIcon = document.getElementById("archetypeIcon");
  const archText = document.getElementById("characterArchetypeText");
  const msgText = document.getElementById("characterMessageText");
  const stopLabel = document.getElementById("storyStopLabel");
  const narrativeEl = document.getElementById("storyNarrative");

  if (stationText) stationText.textContent = activeStation;
  if (activeImg) {
    activeImg.src = data.img;
    activeImg.alt = data.name;
  }
  if (charName) charName.textContent = data.name;
  if (archIcon && data.iconCandidates) {
    archIcon.alt = `${data.category} ikonu`;
    setImageWithFallbacks(archIcon, data.iconCandidates);
    archIcon.style.backgroundColor = "transparent";
    archIcon.style.border = "none";
    archIcon.style.padding = "0";
    archIcon.style.borderRadius = "6px";
    archIcon.style.mixBlendMode = "multiply";
  }
  if (archText) {
    archText.textContent = data.category;
    archText.style.marginLeft = `${data.categoryOffsetPx || 0}px`;
  }
  if (msgText) msgText.textContent = activeQuote;
  if (stopLabel) stopLabel.textContent = `${data.step}. DURAK • ${data.name}`;

  const narrativeText = state.customNarratives[state.currentStepIdx] || data.narrative;
  const outsideText = state.customLookOutsides[state.currentStepIdx] || data.lookOutside;

  if (animateTyping && narrativeEl) {
    typeStoryThenRevealOutside(narrativeEl, narrativeText, outsideText, 13);
  } else {
    if (narrativeEl) narrativeEl.textContent = narrativeText;
    revealLookOutsideCue(outsideText);
  }

  if (notifyIfNewUnlock && !wasUnlocked) {
    showUnlockToast(data.name, data.color);
  }

  saveState();
}

function buildPersonalCityStory(narratorIdx = null) {
  const order = state.discoveryOrder && state.discoveryOrder.length
    ? state.discoveryOrder
    : [0, 1, 2, 3, 4, 5];

  const routeNames = order.map((i) => `${SIX_STOP_STEPS[i].name} (${SIX_STOP_STEPS[i].station.replace(" - T2", "")})`).join(" → ");
  const fragments = order.map((i) => SIX_STOP_STEPS[i].personalFragment);

  const sequenceSentence =
    `Tebrikler! İz Peşinde İzmir T2 hattında 6 karakterin tamamını topladın. ` +
    `Kişisel rotan (${routeNames}) boyunca ${fragments.slice(0, -1).join(", ")} ve son olarak ${fragments[fragments.length - 1]} kendi İzmir hikâyeni yazdın.`;

  if (narratorIdx === null || narratorIdx === undefined || !SIX_STOP_STEPS[narratorIdx]) {
    return `${sequenceSentence} Bu yolculukta camdan dışarı baktığın her durak, şehrin farklı bir katmanını senin gözlerinle tamamladı. Hat boyunca biriktirdiğin her ayrıntı, rayların ritmiyle birleşerek sana özgü bir kent hafızasına dönüştü.`;
  }

  const narrator = SIX_STOP_STEPS[narratorIdx];
  const voiceClosings = [
    "Benim gözümden İzmir, senin bu duraklarda yakaladığın o sessiz ışık ve gölge çizgilerinde birleşti; şimdi camdan dışarı baktığında şehrin kendi eskizi seninle yürüyor.",
    "Benim pusulamda İzmir, senin bu kıyı ve hat boyunca izlediğin rüzgârda ve ufukta bütünleşti evlat; artık bu rota sadece bir tramvay hattı değil, senin kendi haritan.",
    "Benim defterimde İzmir, senin bu duraklarda kurduğun o taş, eğim ve denge bağında anlam kazandı; dışarıdaki her ayrıntı senin dikkatinden geçerek tamamlandı.",
    "Benim hafızamda İzmir, senin bu duraklarda dokunduğun eski taş ve meydan izleriyle birleşti; zaman geçse de bu yolculuğun seninle kurduğu bağ kalıcı.",
    "Benim ritmimde İzmir, senin bu duraklarda yakaladığın o ani renk sıçramaları ve sokak hareketiyle coştu; dışarıya baktığında bu şehrin neşesi seninle devam ediyor!",
    "Benim tempomda İzmir, senin bu duraklarda topladığın bütün enerjinin tek bir ufukta buluşmasıyla tamamlandı dostum; artık kendi adım ritminle şehrin tam ortasındasın!"
  ];

  return `${sequenceSentence} ${voiceClosings[narratorIdx] || voiceClosings[0]} (${narrator.name})`;
}

function openCityStoryPickerModal() {
  const modal = document.getElementById("cityStoryModal");
  const titleEl = document.getElementById("cityModalTitle");
  const subEl = document.getElementById("cityModalSubtitle");
  const listEl = document.getElementById("cityPickerList");
  const bodyEl = document.getElementById("cityFinalBody");
  const switchBtn = document.getElementById("btnSwitchNarrator");
  if (!modal || !listEl || !titleEl || !bodyEl) return;

  if (modalTypingTimer) {
    clearTimeout(modalTypingTimer);
    modalTypingTimer = null;
  }

  titleEl.textContent = "TEBRİKLER! KİŞİSEL İZMİR HİKÂYEN HAZIR";
  titleEl.style.color = "#222222";
  if (subEl) {
    subEl.classList.remove("hidden");
    subEl.textContent = "Kendi keşif sıranla oluşan ortak hikâyeyi açabilir veya bir karakter anlatıcısı seçebilirsin:";
  }
  listEl.classList.remove("hidden");
  bodyEl.classList.add("hidden");
  bodyEl.textContent = "";
  if (switchBtn) switchBtn.classList.add("hidden");

  listEl.innerHTML = "";

  const personalBtn = document.createElement("button");
  personalBtn.type = "button";
  personalBtn.className = "city-picker-item";
  personalBtn.style.borderColor = "#222222";
  personalBtn.style.backgroundColor = "#f4f4f6";
  personalBtn.style.color = "#222222";
  personalBtn.textContent = "Kendi Keşif Sırama Göre Kişisel İzmir Hikâyem";
  personalBtn.addEventListener("click", () => {
    ensureAudio();
    showFinalCityStory(null);
  });
  listEl.appendChild(personalBtn);

  SIX_STOP_STEPS.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "city-picker-item";
    btn.style.borderColor = item.color;
    btn.style.backgroundColor = item.softBg;
    btn.style.color = item.color;
    btn.textContent = `${item.name} · ${item.category} Sesinden Dinle`;
    btn.addEventListener("click", () => {
      ensureAudio();
      showFinalCityStory(idx);
    });
    listEl.appendChild(btn);
  });

  modal.classList.remove("hidden");
}

function showFinalCityStory(narratorIdx) {
  const titleEl = document.getElementById("cityModalTitle");
  const subEl = document.getElementById("cityModalSubtitle");
  const listEl = document.getElementById("cityPickerList");
  const bodyEl = document.getElementById("cityFinalBody");
  const switchBtn = document.getElementById("btnSwitchNarrator");
  if (!titleEl || !listEl || !bodyEl) return;

  const isChar = typeof narratorIdx === "number" && SIX_STOP_STEPS[narratorIdx];
  const narrator = isChar ? SIX_STOP_STEPS[narratorIdx] : null;
  const storyText = buildPersonalCityStory(isChar ? narratorIdx : null);

  state.finalNarratorIdx = isChar ? narratorIdx : null;
  state.finalStoryText = storyText;
  saveState();

  titleEl.textContent = isChar
    ? `TEBRİKLER! ${narrator.name} ANLATIYOR`
    : "TEBRİKLER! KİŞİSEL İZMİR HİKÂYEN";
  titleEl.style.color = isChar ? narrator.color : "#222222";

  if (subEl) subEl.classList.add("hidden");
  listEl.classList.add("hidden");
  bodyEl.classList.remove("hidden");
  bodyEl.scrollTop = 0;

  if (switchBtn) {
    switchBtn.classList.remove("hidden");
    switchBtn.style.backgroundColor = isChar ? narrator.color : "#222222";
  }

  if (modalTypingTimer) {
    clearTimeout(modalTypingTimer);
    modalTypingTimer = null;
  }

  let i = 0;
  bodyEl.textContent = "";
  function stepModalChar() {
    if (i < storyText.length) {
      const ch = storyText[i];
      bodyEl.textContent += ch;
      i++;
      if (i % 2 === 1 && ch.trim() !== "") {
        playKeyboardSound(ch);
      }
      modalTypingTimer = setTimeout(stepModalChar, 13);
    }
  }
  stepModalChar();
}

function completeFullSixStopDemo() {
  state.unlockedSteps = [true, true, true, true, true, true];
  for (let i = 0; i < SIX_STOP_STEPS.length; i++) {
    if (!state.discoveryOrder.includes(i)) {
      state.discoveryOrder.push(i);
    }
  }
  renderStep(5, true, null, true);
}

function parseCharacterFromQr(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  const lower = rawText.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(CHAR_SLUG_MAP, lower)) {
    return CHAR_SLUG_MAP[lower];
  }
  try {
    const u = new URL(lower);
    const p = u.searchParams.get("char");
    if (p && Object.prototype.hasOwnProperty.call(CHAR_SLUG_MAP, p.trim().toLowerCase())) {
      return CHAR_SLUG_MAP[p.trim().toLowerCase()];
    }
  } catch (e) {}
  for (const slug of Object.keys(CHAR_SLUG_MAP)) {
    if (lower.includes("char=" + slug) || lower.includes("/" + slug) || lower.endsWith(slug)) {
      return CHAR_SLUG_MAP[slug];
    }
  }
  return null;
}

function stopCameraAndQrLoop() {
  if (qrScanRaf) {
    cancelAnimationFrame(qrScanRaf);
    qrScanRaf = null;
  }
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
  }
}

function startQrScanLoop(video) {
  if (typeof jsQR !== "function") return;
  if (!qrCanvas) {
    qrCanvas = document.createElement("canvas");
    qrCtx = qrCanvas.getContext("2d", { willReadFrequently: true });
  }

  const scanFrame = () => {
    const overlay = document.getElementById("qrCameraOverlay");
    if (!overlay || overlay.classList.contains("hidden")) return;

    if (video && video.readyState >= 2 && video.videoWidth > 0) {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const scale = Math.min(1, 640 / Math.max(vw, vh));
      const sw = Math.max(1, Math.floor(vw * scale));
      const sh = Math.max(1, Math.floor(vh * scale));
      qrCanvas.width = sw;
      qrCanvas.height = sh;
      qrCtx.drawImage(video, 0, 0, sw, sh);

      const imgData = qrCtx.getImageData(0, 0, sw, sh);
      const code = jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: "both" });
      if (code && code.data && code.data !== lastQrRaw) {
        const charIdx = parseCharacterFromQr(code.data);
        if (typeof charIdx === "number") {
          lastQrRaw = code.data;
          closeQrOverlay();
          renderStep(charIdx, true, null, true);
          return;
        }
      }
    }
    qrScanRaf = requestAnimationFrame(scanFrame);
  };

  qrScanRaf = requestAnimationFrame(scanFrame);
}

async function openQrOverlay() {
  const overlay = document.getElementById("qrCameraOverlay");
  const video = document.getElementById("cameraVideo");
  const fallback = document.getElementById("cameraFallback");
  lastQrRaw = "";
  if (overlay) overlay.classList.remove("hidden");

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && video) {
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false
      });
      video.srcObject = cameraStream;
      await video.play().catch(() => {});
      if (fallback) fallback.style.display = "none";
      startQrScanLoop(video);
    } catch (e) {
      if (fallback) {
        fallback.style.display = "block";
        fallback.textContent = "Kamera izni yok — alttaki DEMO MOD butonlarıyla devam edebilirsin.";
      }
    }
  }
}

function closeQrOverlay() {
  const overlay = document.getElementById("qrCameraOverlay");
  if (overlay) overlay.classList.add("hidden");
  stopCameraAndQrLoop();
}

function initApp() {
  injectDynamicStylesAndModals();
  loadState();

  const qrBtnIcon = document.getElementById("qrBtnIcon");
  if (qrBtnIcon) {
    setImageWithFallbacks(qrBtnIcon, ["qr_tarama_ikon.png", "qr_tarama_ikon.jpg", "qr_tarama_ikon.jpeg"]);
  }

  document.addEventListener("click", ensureAudio, { once: true });

  document.getElementById("stationPill")?.addEventListener("click", () => {
    ensureAudio();
    const curName = document.getElementById("stationText")?.textContent || "";
    const foundIdx = TRAM_STATIONS.findIndex((s) => s.name === curName);
    const nextStation = TRAM_STATIONS[(foundIdx + 1) % TRAM_STATIONS.length];
    const stEl = document.getElementById("stationText");
    if (stEl && nextStation) stEl.textContent = nextStation.name;
  });

  document.getElementById("btnOpenQr")?.addEventListener("click", () => {
    ensureAudio();
    openQrOverlay();
  });

  document.getElementById("btnDemoMode")?.addEventListener("click", () => {
    ensureAudio();
    closeQrOverlay();
    const nextIdx = (state.currentStepIdx + 1) % SIX_STOP_STEPS.length;
    renderStep(nextIdx, true, null, true);
  });

  document.getElementById("btnCompleteAllDemo")?.addEventListener("click", () => {
    ensureAudio();
    closeQrOverlay();
    completeFullSixStopDemo();
  });

  document.getElementById("btnCloseQrOverlay")?.addEventListener("click", () => {
    closeQrOverlay();
  });

  document.getElementById("portraitBox")?.addEventListener("click", () => {
    ensureAudio();
    const nextIdx = (state.currentStepIdx + 1) % SIX_STOP_STEPS.length;
    renderStep(nextIdx, true, null, true);
  });

  document.getElementById("characterMessageText")?.addEventListener("click", () => {
    ensureAudio();
    cycleCharacterQuote();
  });
  document.getElementById("messageCard")?.addEventListener("click", () => {
    ensureAudio();
    cycleCharacterQuote();
  });

  document.querySelectorAll("#silhouettesRow .sil-btn").forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      playCharacterSilhouetteSound(idx);
      renderStep(idx, true, null, true);
    });
  });

  document.getElementById("dialGauge")?.addEventListener("click", () => {
    ensureAudio();
    renderStep(state.currentStepIdx + 1, true, null, true);
  });

  document.getElementById("btnOpenFinalStory")?.addEventListener("click", () => {
    ensureAudio();
    openCityStoryPickerModal();
  });

  document.getElementById("storyNarrative")?.addEventListener("click", () => {
    completeCurrentTypingImmediately();
  });

  document.getElementById("btnSwitchNarrator")?.addEventListener("click", () => {
    openCityStoryPickerModal();
  });

  document.getElementById("btnCloseCityModal")?.addEventListener("click", () => {
    if (modalTypingTimer) {
      clearTimeout(modalTypingTimer);
      modalTypingTimer = null;
    }
    document.getElementById("cityStoryModal")?.classList.add("hidden");
  });

  const urlChar = new URLSearchParams(window.location.search).get("char");
  const urlCharIdx = urlChar ? parseCharacterFromQr(urlChar) : null;
  const startIdx = typeof urlCharIdx === "number" ? urlCharIdx : state.currentStepIdx;
  renderStep(startIdx, true, null, typeof urlCharIdx === "number");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

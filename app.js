import { appData } from "./data/data.js";
import { vocabGraphs } from "./data/vocab_graphs.js";
import { buildWordIndex, createTopicGraphFromWords, resolveGraph, slugifyWord } from "./features/vocabularyGraph/vocabGraph.utils.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const CHINESE_CACHE_KEY = "ecolingoChineseCacheToneV2";
const CHAT_SETTINGS_KEY = "ecolingoChatDisplaySettings";
const ENGLISH_PHONETIC_CACHE_KEY = "ecolingoEnglishPhoneticCacheV1";
const THEME_KEY = "ecolingoTheme";
const ENGLISH_STRESS_KEY = "ecolingoEnglishStressVisible";
const CHAT_INPUT_MODE_KEY = "ecolingoChatInputMode";
const HANZI_PRACTICE_KEY = "ecolingoHanziPracticeQueueV1";
const HANZI_BRUSH_KEY = "ecolingoHanziBrushSettingsV1";
const HANZI_CANVAS_MAX_RESOLUTION = 3000;
const MY_VOCAB_KEY = "ecolingoMyVocabularyV1";
const MY_VOCAB_DECK_KEY = "customDeckWords";
const VOCAB_GRAPH_STATUS_KEY = "vocab_learning_status";
const MY_VOCAB_ENRICH_MODEL = "qwen3:8b";
const PINYIN_CANDIDATES = {
  ai: ["爱"],
  nihao: ["你好"],
  ni: ["你"],
  hao: ["好"],
  wo: ["我"],
  women: ["我们"],
  nimen: ["你们"],
  ta: ["他", "她"],
  tamen: ["他们", "她们"],
  xiang: ["想"],
  yao: ["要"],
  keyi: ["可以"],
  neng: ["能"],
  hui: ["会"],
  he: ["喝", "和"],
  chi: ["吃"],
  shui: ["水"],
  kafei: ["咖啡"],
  cha: ["茶"],
  xiexie: ["谢谢"],
  zaijian: ["再见"],
  qing: ["请"],
  ma: ["吗"],
  le: ["了"],
  de: ["的"],
  zai: ["在"],
  qu: ["去"],
  lai: ["来"],
  kan: ["看"],
  shuo: ["说"],
  xue: ["学"],
  yingyu: ["英语"],
  zhongwen: ["中文"],
  hanyu: ["汉语"],
  bang: ["帮"],
  gei: ["给"],
  dai: ["带"],
  na: ["拿"],
  mai: ["买"],
  zhao: ["找"],
  gongzuo: ["工作"],
  diannao: ["电脑"],
  pengyou: ["朋友"],
  jintian: ["今天"],
  mingtian: ["明天"],
  zuotian: ["昨天"],
};

const COMMON_MY_VOCAB_EXPANSIONS = {
  "爱": {
    englishMeaning: "love; like",
    examples: [
      {
        zh: "我爱我的家人。",
        pinyin: "wǒ ài wǒ de jiā rén.",
        vi: "Tôi yêu gia đình của tôi.",
        structure: [
          { zh: "我", pinyin: "wǒ", vi: "tôi", role: "Chủ ngữ" },
          { zh: "爱", pinyin: "ài", vi: "yêu", role: "Động từ" },
          { zh: "我的家人", pinyin: "wǒ de jiā rén", vi: "gia đình của tôi", role: "Tân ngữ" },
        ],
      },
      {
        zh: "她很爱学习中文。",
        pinyin: "tā hěn ài xué xí zhōng wén.",
        vi: "Cô ấy rất thích học tiếng Trung.",
        structure: [
          { zh: "她", pinyin: "tā", vi: "cô ấy", role: "Chủ ngữ" },
          { zh: "很爱", pinyin: "hěn ài", vi: "rất thích", role: "Cụm động từ" },
          { zh: "学习中文", pinyin: "xué xí zhōng wén", vi: "học tiếng Trung", role: "Tân ngữ" },
        ],
      },
      {
        zh: "孩子需要爱和耐心。",
        pinyin: "hái zi xū yào ài hé nài xīn.",
        vi: "Trẻ em cần tình yêu thương và sự kiên nhẫn.",
        structure: [
          { zh: "孩子", pinyin: "hái zi", vi: "trẻ em", role: "Chủ ngữ" },
          { zh: "需要", pinyin: "xū yào", vi: "cần", role: "Động từ" },
          { zh: "爱和耐心", pinyin: "ài hé nài xīn", vi: "tình yêu và kiên nhẫn", role: "Tân ngữ" },
        ],
      },
      {
        zh: "我爱这首歌的旋律。",
        pinyin: "wǒ ài zhè shǒu gē de xuán lǜ.",
        vi: "Tôi thích giai điệu của bài hát này.",
        structure: [
          { zh: "我", pinyin: "wǒ", vi: "tôi", role: "Chủ ngữ" },
          { zh: "爱", pinyin: "ài", vi: "thích", role: "Động từ" },
          { zh: "这首歌的旋律", pinyin: "zhè shǒu gē de xuán lǜ", vi: "giai điệu của bài hát này", role: "Tân ngữ" },
        ],
      },
      {
        zh: "爱不是一句简单的话。",
        pinyin: "ài bú shì yí jù jiǎn dān de huà.",
        vi: "Tình yêu không phải là một câu nói đơn giản.",
        structure: [
          { zh: "爱", pinyin: "ài", vi: "tình yêu", role: "Chủ ngữ" },
          { zh: "不是", pinyin: "bú shì", vi: "không phải là", role: "Động từ phủ định" },
          { zh: "一句简单的话", pinyin: "yí jù jiǎn dān de huà", vi: "một câu nói đơn giản", role: "Bổ ngữ" },
        ],
      },
    ],
    components: [
      {
        char: "爱",
        pinyin: "ài",
        radical: "Bộ trảo/ái trong chữ giản thể",
        meaningVi: "yêu, thích, thương",
        components: ["爫: bàn tay, động tác nâng niu", "冖: che phủ", "友: bạn, tình cảm thân thiết"],
        strokeCount: 10,
        writingTip: "Viết phần trên gọn, giữ trục giữa thẳng, phần 友 bên dưới mở vừa phải.",
      },
    ],
    related: [
      { zh: "爱好", pinyin: "ài hào", englishMeaning: "hobby; to like", meaningVi: "sở thích, yêu thích", relation: "Ghép 爱 với 好 để nói điều mình thích" },
      { zh: "可爱", pinyin: "kě ài", englishMeaning: "cute; lovable", meaningVi: "dễ thương, đáng yêu", relation: "Cùng chữ 爱, chỉ cảm giác đáng yêu" },
      { zh: "热爱", pinyin: "rè ài", englishMeaning: "to love deeply", meaningVi: "yêu tha thiết, đam mê", relation: "Mức độ yêu thích mạnh hơn" },
      { zh: "爱情", pinyin: "ài qíng", englishMeaning: "romantic love", meaningVi: "tình yêu", relation: "爱 kết hợp 情 để chỉ tình cảm yêu đương" },
      { zh: "爱心", pinyin: "ài xīn", englishMeaning: "love; compassion", meaningVi: "lòng yêu thương", relation: "爱 kết hợp 心 để nói tấm lòng" },
    ],
    similar: [
      { zh: "喜欢", pinyin: "xǐ huān", englishMeaning: "to like", meaningVi: "thích", relation: "Gần nghĩa với 爱 nhưng nhẹ hơn" },
      { zh: "疼爱", pinyin: "téng ài", englishMeaning: "to dote on", meaningVi: "yêu chiều", relation: "Có 爱, dùng cho sự yêu thương chăm sóc" },
      { zh: "亲爱", pinyin: "qīn ài", englishMeaning: "dear; beloved", meaningVi: "thân yêu", relation: "Từ gần nghĩa trong cách xưng hô" },
    ],
  },
};

const VOCAB_NODE_POSITIONS = {
  top: { x: 50, y: 12 },
  right: { x: 79, y: 40 },
  bottomRight: { x: 68, y: 72 },
  bottom: { x: 50, y: 80 },
  bottomLeft: { x: 32, y: 72 },
  left: { x: 21, y: 42 },
  topLeft: { x: 34, y: 18 },
  topRight: { x: 66, y: 18 },
};

const VOCAB_NODE_POSITION_ORDER = Object.keys(VOCAB_NODE_POSITIONS);

const PINYIN_TONE_SIGNATURE_MAP = {
  "\u0101": "a1",
  "\u00e1": "a2",
  "\u01ce": "a3",
  "\u00e0": "a4",
  "\u0113": "e1",
  "\u00e9": "e2",
  "\u011b": "e3",
  "\u00e8": "e4",
  "\u012b": "i1",
  "\u00ed": "i2",
  "\u01d0": "i3",
  "\u00ec": "i4",
  "\u014d": "o1",
  "\u00f3": "o2",
  "\u01d2": "o3",
  "\u00f2": "o4",
  "\u016b": "u1",
  "\u00fa": "u2",
  "\u01d4": "u3",
  "\u00f9": "u4",
  "\u01d6": "v1",
  "\u01d8": "v2",
  "\u01da": "v3",
  "\u01dc": "v4",
  "\u00fc": "v",
};

const HANZI_STROKE_HINTS = {
  "\u4f60": 7,
  "\u597d": 6,
  "\u6211": 7,
  "\u4eec": 5,
  "\u8981": 9,
  "\u5b66": 8,
  "\u4e2d": 4,
  "\u6587": 4,
  "\u6c34": 4,
  "\u5417": 6,
  "\u7684": 8,
  "\u662f": 9,
  "\u8bf7": 10,
  "\u8c22": 12,
  "\u518d": 6,
  "\u89c1": 4,
};

const COMMON_PINYIN_ENTRIES = [
  ["你", "nǐ"],
  ["好", "hǎo"],
  ["你好", "nǐ hǎo"],
  ["我", "wǒ"],
  ["们", "men"],
  ["我们", "wǒ men"],
  ["你们", "nǐ men"],
  ["他", "tā"],
  ["她", "tā"],
  ["它", "tā"],
  ["是", "shì"],
  ["不", "bù"],
  ["有", "yǒu"],
  ["在", "zài"],
  ["的", "de"],
  ["了", "le"],
  ["吗", "ma"],
  ["请", "qǐng"],
  ["解释", "jiě shì"],
  ["解", "jiě"],
  ["释", "shì"],
  ["帮", "bāng"],
  ["谢谢", "xiè xie"],
  ["再见", "zài jiàn"],
  ["中文", "zhōng wén"],
  ["汉语", "hàn yǔ"],
  ["英语", "yīng yǔ"],
  ["学习", "xué xí"],
  ["学", "xué"],
  ["说", "shuō"],
  ["写", "xiě"],
  ["读", "dú"],
  ["看", "kàn"],
  ["去", "qù"],
  ["来", "lái"],
  ["想", "xiǎng"],
  ["要", "yào"],
  ["可以", "kě yǐ"],
  ["能", "néng"],
  ["会", "huì"],
  ["给", "gěi"],
  ["带", "dài"],
  ["点", "diǎn"],
  ["水", "shuǐ"],
  ["咖啡", "kā fēi"],
  ["茶", "chá"],
  ["工作", "gōng zuò"],
  ["电脑", "diàn nǎo"],
  ["笔记本电脑", "bǐ jì běn diàn nǎo"],
  ["朋友", "péng yǒu"],
  ["今天", "jīn tiān"],
  ["明天", "míng tiān"],
  ["昨天", "zuó tiān"],
  ["公司", "gōng sī"],
];

const COMMON_ENGLISH_WORDS = new Set([
  "a",
  "am",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "bring",
  "brought",
  "but",
  "by",
  "can",
  "could",
  "day",
  "do",
  "does",
  "drink",
  "eat",
  "english",
  "for",
  "from",
  "get",
  "give",
  "go",
  "good",
  "had",
  "has",
  "have",
  "happy",
  "he",
  "her",
  "here",
  "hello",
  "help",
  "him",
  "hi",
  "how",
  "i",
  "in",
  "is",
  "it",
  "learn",
  "like",
  "love",
  "make",
  "me",
  "my",
  "name",
  "need",
  "no",
  "not",
  "of",
  "on",
  "or",
  "please",
  "practice",
  "say",
  "some",
  "speak",
  "study",
  "take",
  "thanks",
  "thank",
  "that",
  "the",
  "them",
  "there",
  "they",
  "this",
  "to",
  "today",
  "tomorrow",
  "use",
  "us",
  "very",
  "want",
  "water",
  "we",
  "what",
  "when",
  "where",
  "will",
  "with",
  "work",
  "would",
  "yes",
  "yesterday",
  "you",
  "your",
]);
const VIETNAMESE_HINT_WORDS = new Set([
  "ban",
  "cau",
  "cho",
  "cua",
  "dich",
  "gi",
  "giup",
  "hoc",
  "hoi",
  "khong",
  "la",
  "minh",
  "mot",
  "muon",
  "nghia",
  "noi",
  "nuoc",
  "sai",
  "sua",
  "tieng",
  "toi",
  "trung",
  "va",
  "viet",
]);

const els = {
  searchForm: $("#searchForm"),
  searchInput: $("#searchInput"),
  topicFilter: $("#topicFilter"),
  posFilter: $("#posFilter"),
  wordList: $("#wordList"),
  listTitle: $("#listTitle"),
  wordCount: $("#wordCount"),
  learnedCount: $("#learnedCount"),
  bookmarkedCount: $("#bookmarkedCount"),
  wordText: $("#wordText"),
  wordIpa: $("#wordIpa"),
  posBadge: $("#posBadge"),
  wordMeaningVi: $("#wordMeaningVi"),
  wordChineseBox: $("#wordChineseBox"),
  wordChineseText: $("#wordChineseText"),
  wordPinyinText: $("#wordPinyinText"),
  speakWordChineseButton: $("#speakWordChineseButton"),
  wordMeta: $("#wordMeta"),
  usageNote: $("#usageNote"),
  sentenceCount: $("#sentenceCount"),
  contextSentenceForm: $("#contextSentenceForm"),
  contextSentenceInput: $("#contextSentenceInput"),
  contextSentenceButton: $("#contextSentenceButton"),
  contextSentenceResult: $("#contextSentenceResult"),
  sentenceList: $("#sentenceList"),
  speakWordButton: $("#speakWordButton"),
  bookmarkButton: $("#bookmarkButton"),
  markLearningButton: $("#markLearningButton"),
  markKnownButton: $("#markKnownButton"),
  randomWordButton: $("#randomWordButton"),
  miniWave: $("#miniWave"),
  dockWave: $("#dockWave"),
  dockPlayButton: $("#dockPlayButton"),
  dockTitle: $("#dockTitle"),
  dockSubtitle: $("#dockSubtitle"),
  sentencePractice: $("#sentencePractice"),
  nextSentenceButton: $("#nextSentenceButton"),
  reviewCount: $("#reviewCount"),
  reviewBox: $("#reviewBox"),
  aiStatus: $("#aiStatus"),
  chatForm: $("#chatForm"),
  chatInput: $("#chatInput"),
  chatPinyinPreview: $("#chatPinyinPreview"),
  chatMessages: $("#chatMessages"),
  sendChatButton: $("#sendChatButton"),
  chineseImePanel: $("#chineseImePanel"),
  chineseImePreview: $("#chineseImePreview"),
  chineseImeCandidates: $("#chineseImeCandidates"),
  aiModelSelect: $("#aiModelSelect"),
  chatToggleUser: $("#chatToggleUser"),
  chatToggleAi: $("#chatToggleAi"),
  chatToggleEnglish: $("#chatToggleEnglish"),
  chatToggleChinese: $("#chatToggleChinese"),
  englishStressToggle: $("#englishStressToggle"),
  themeToggleButton: $("#themeToggleButton"),
  themeToggleText: $("#themeToggleText"),
  aiContextWord: $("#aiContextWord"),
  aiContextMeaning: $("#aiContextMeaning"),
  aiContextExamples: $("#aiContextExamples"),
  myVocabView: $("#myVocabView"),
  myVocabCount: $("#myVocabCount"),
  myVocabGraphModule: $("#myVocabGraphModule"),
  myVocabGraphCanvas: $("#myVocabGraphCanvas"),
  myVocabDetailPanel: $("#myVocabDetailPanel"),
  myVocabForm: $("#myVocabForm"),
  myVocabPinyinInput: $("#myVocabPinyinInput"),
  myVocabMeaningInput: $("#myVocabMeaningInput"),
  myVocabTypingPreview: $("#myVocabTypingPreview"),
  myVocabSaveButton: $("#myVocabSaveButton"),
  myVocabSaveState: $("#myVocabSaveState"),
  myVocabSavedList: $("#myVocabSavedList"),
  newDictationButton: $("#newDictationButton"),
  playDictationButton: $("#playDictationButton"),
  checkDictationButton: $("#checkDictationButton"),
  showDictationButton: $("#showDictationButton"),
  dictationInput: $("#dictationInput"),
  dictationResult: $("#dictationResult"),
  progressKnown: $("#progressKnown"),
  progressLearning: $("#progressLearning"),
  progressSaved: $("#progressSaved"),
  progressCoverage: $("#progressCoverage"),
  copyAnkiButton: $("#copyAnkiButton"),
  ankiOutput: $("#ankiOutput"),
  streakDays: $("#streakDays"),
  weekStrip: $("#weekStrip"),
  hanziModule: $("#hanziModule"),
  hanziSelectedSource: $("#hanziSelectedSource"),
  hanziAddSelectedButton: $("#hanziAddSelectedButton"),
  hanziSearchForm: $("#hanziSearchForm"),
  hanziPinyinInput: $("#hanziPinyinInput"),
  hanziCandidates: $("#hanziCandidates"),
  hanziQueue: $("#hanziQueue"),
  hanziWriterTarget: $("#hanziWriterTarget"),
  hanziFallbackChar: $("#hanziFallbackChar"),
  hanziCurrentChar: $("#hanziCurrentChar"),
  hanziCurrentPinyin: $("#hanziCurrentPinyin"),
  hanziCurrentMeaning: $("#hanziCurrentMeaning"),
  hanziStrokeStrip: $("#hanziStrokeStrip"),
  hanziAnimateButton: $("#hanziAnimateButton"),
  hanziQuizButton: $("#hanziQuizButton"),
  hanziExplainButton: $("#hanziExplainButton"),
  hanziCanvas: $("#hanziCanvas"),
  hanziBrushColor: $("#hanziBrushColor"),
  hanziBrushSize: $("#hanziBrushSize"),
  hanziBrushSizeValue: $("#hanziBrushSizeValue"),
  hanziBrushSpacing: $("#hanziBrushSpacing"),
  hanziBrushSpacingValue: $("#hanziBrushSpacingValue"),
  hanziBrushPressure: $("#hanziBrushPressure"),
  hanziBrushPressureValue: $("#hanziBrushPressureValue"),
  hanziBrushStabilizer: $("#hanziBrushStabilizer"),
  hanziBrushStabilizerAmount: $("#hanziBrushStabilizerAmount"),
  hanziBrushStabilizerValue: $("#hanziBrushStabilizerValue"),
  hanziBrushSoftEdge: $("#hanziBrushSoftEdge"),
  hanziBrushSoftEdgeAmount: $("#hanziBrushSoftEdgeAmount"),
  hanziBrushSoftEdgeValue: $("#hanziBrushSoftEdgeValue"),
  hanziBrushCursor: $("#hanziBrushCursor"),
  hanziScoreText: $("#hanziScoreText"),
  hanziUndoButton: $("#hanziUndoButton"),
  hanziClearButton: $("#hanziClearButton"),
  hanziGradeButton: $("#hanziGradeButton"),
  hanziSpeakButton: $("#hanziSpeakButton"),
  hanziInsight: $("#hanziInsight"),
  hanziInsightContent: $("#hanziInsightContent"),
};

const words = appData.map((entry, index) => ({
  id: index,
  text: entry.word?.text || "",
  ipa: entry.word?.ipa || "",
  stress: entry.word?.stress || "",
  pos: entry.word?.partOfSpeech || "Other",
  meaningVi: entry.word?.meaningVi || "",
  meaningZh: entry.word?.meaningZh || "",
  pinyinZh: entry.word?.pinyinZh || "",
  topic: entry.word?.learningTopic || entry.word?.category || "Chưa phân loại",
  topicId: entry.word?.topicId || "",
  mainCategory: entry.word?.mainCategory || "",
  v2: entry.word?.v2 || "",
  v3: entry.word?.v3 || "",
  audio: entry.word?.audio || "",
  examples: entry.examples || [],
  searchText: [
    entry.word?.text,
    entry.word?.partOfSpeech,
    entry.word?.meaningVi,
    entry.word?.learningTopic,
    entry.word?.category,
    entry.word?.mainCategory,
    ...(entry.examples || []).flatMap((example) => [example.sentence, example.translationVi]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase(),
}));

const baseWordCount = words.length;
const wordIndex = buildWordIndex(appData);
let localPinyinDictionary = [];
let myVocabItems = loadMyVocabItems();
let vocabLearningStatus = loadVocabLearningStatus();
let activeMyVocabId = myVocabItems[0]?.id || "";
let activeMyVocabNodeKey = "";
let myVocabDraftHanzi = "";
let myVocabQuickSaveButton = null;
syncMyVocabWords();

const topics = [...new Set(words.map((word) => word.topic).filter(Boolean))].sort((a, b) =>
  a.localeCompare(b, "vi"),
);

const storage = loadStorage();
const chatSettings = loadChatSettings();
const chineseCache = loadChineseCache();
const englishPhoneticCache = loadEnglishPhoneticCache();
const hanziPracticeQueue = loadHanziPracticeQueue();
localPinyinDictionary = buildLocalPinyinDictionary();
let currentTheme = loadTheme();
let englishStressVisible = loadEnglishStressVisible();
let hanziBrushSettings = loadHanziBrushSettings();
let chatInputMode = loadChatInputMode();
let activeWord = words[0];
let filteredWords = words.slice(0, 120);
let activeView = "dictionary";
let currentAudio = null;
let currentUtterance = null;
let speechTimers = [];
let speechVoices = [];
let lastEnglishPartText = "";
let lastEnglishPartAt = 0;
let lastChinesePartText = "";
let lastChinesePartAt = 0;
let lastPinyinPartText = "";
let lastPinyinPartAt = 0;
let alignmentCounter = 0;
let activeAlignmentId = "";
let pinnedAlignmentId = "";
let pinnedAlignmentRoot = null;
let semanticHoverRequestId = 0;
let draftAssistTimer = null;
let draftAssistRequestId = 0;
let activeDraftAssist = null;
let draftAssistPendingSource = "";
let activeAiProvider = "ollama";
let cloudAiRateLimitedUntil = 0;
const draftAssistCache = new Map();
const semanticBlocks = new Map();
const semanticAlignmentCache = new Map();
let currentPlayable = { text: words[0]?.text || "", audio: words[0]?.audio || "", label: words[0]?.text || "" };
let playbackRate = 1;
let pauseDelay = 0;
let activeDictation = null;
let chatHistory = [];
let selectedHanziSource = null;
let activeHanziItem = null;
let hanziWriter = null;
let hanziWriterLoading = false;
let hanziStrokeCount = 0;
let hanziCanvasContext = null;
let hanziDrawStrokes = [];
let hanziCurrentDrawStroke = null;
let hanziPointerId = null;
let hanziBrushStabilizerState = null;
let hanziBrushAnimationFrame = null;
let hanziCanvasResizeObserver = null;
let fallbackHanziAnimationTimer = null;

init();

function init() {
  applyTheme(currentTheme);
  applyEnglishStressVisibility();
  applyHanziBrushSettings();
  renderWave(els.miniWave, 56);
  renderWave(els.dockWave, 120, 28);
  renderTopicFilter();
  renderWeekStrip();
  selectWord(words[0]);
  renderWordList();
  updateStats();
  setDictation(randomExample());
  renderReview();
  renderSentencePractice(randomExample());
  renderAiContext();
  renderHanziPracticeQueue();
  setupHanziCanvas();
  setActiveHanziItem(hanziPracticeQueue[0] || createHanziItem("字", { pinyin: "zì", meaning: "Chữ, ký tự" }));
  loadHanziWriterLibrary();
  syncChatOptionInputs();
  applyChatDisplaySettings();
  applyChatInputMode();
  renderChatIntro();
  renderMyVocabModule();
  bindEvents();
  warmSpeechVoices();
  markStudiedToday();
  checkAiStatus();
}

function bindEvents() {
  els.searchForm.addEventListener("submit", (event) => event.preventDefault());
  els.searchInput.addEventListener("input", renderWordList);
  els.topicFilter.addEventListener("change", renderWordList);
  els.posFilter.addEventListener("change", renderWordList);
  els.speakWordButton.addEventListener("click", () => playWord(activeWord));
  els.speakWordChineseButton.addEventListener("click", () => speakChinese(els.wordChineseText.textContent));
  els.bookmarkButton.addEventListener("click", toggleBookmark);
  els.markLearningButton.addEventListener("click", () => setStatus(activeWord.id, "learning"));
  els.markKnownButton.addEventListener("click", () => setStatus(activeWord.id, "known"));
  els.randomWordButton.addEventListener("click", () => selectWord(words[Math.floor(Math.random() * words.length)]));
  els.dockPlayButton.addEventListener("click", () => playCurrent());
  els.nextSentenceButton.addEventListener("click", () => renderSentencePractice(randomExample()));
  els.contextSentenceForm?.addEventListener("submit", sendContextSentence);
  els.themeToggleButton?.addEventListener("click", toggleTheme);
  els.englishStressToggle?.addEventListener("change", updateEnglishStressVisibilityFromInput);
  els.chatForm.addEventListener("submit", sendChatMessage);
  els.chatInput.addEventListener("input", handleChatInputChange);
  els.chatInput.addEventListener("keydown", handleChatInputKeydown);
  els.chineseImeCandidates?.addEventListener("click", handleChineseCandidateClick);
  els.myVocabForm?.addEventListener("submit", handleMyVocabSubmit);
  els.myVocabPinyinInput?.addEventListener("input", handleMyVocabPinyinInputChange);
  els.myVocabSavedList?.addEventListener("click", handleMyVocabSavedListClick);
  els.myVocabGraphModule?.addEventListener("click", handleMyVocabModuleClick);
  els.myVocabGraphModule?.addEventListener("click", handleChineseVoiceClick);
  els.newDictationButton.addEventListener("click", () => setDictation(randomExample()));
  els.playDictationButton.addEventListener("click", () => playExample(activeDictation));
  els.checkDictationButton.addEventListener("click", checkDictation);
  els.showDictationButton.addEventListener("click", showDictationAnswer);
  els.copyAnkiButton.addEventListener("click", copyAnkiTsv);
  els.sentenceList.addEventListener("click", handleChineseVoiceClick);
  els.sentencePractice.addEventListener("click", handleChineseVoiceClick);
  els.contextSentenceResult?.addEventListener("click", handleChineseVoiceClick);
  els.contextSentenceResult?.addEventListener("click", handleContextSentenceActionClick);
  els.chatMessages.addEventListener("click", handleChineseVoiceClick);
  els.chatMessages.addEventListener("click", handleChatFeedbackClick);
  els.hanziSearchForm?.addEventListener("submit", handleHanziSearchSubmit);
  els.hanziPinyinInput?.addEventListener("input", handleHanziPinyinInputChange);
  els.hanziCandidates?.addEventListener("click", handleHanziCandidateClick);
  els.hanziQueue?.addEventListener("click", handleHanziQueueClick);
  els.hanziAddSelectedButton?.addEventListener("click", addSelectedHanziToPractice);
  els.hanziAnimateButton?.addEventListener("click", animateActiveHanzi);
  els.hanziQuizButton?.addEventListener("click", startHanziQuiz);
  els.hanziExplainButton?.addEventListener("click", explainActiveHanzi);
  els.hanziUndoButton?.addEventListener("click", undoHanziStroke);
  els.hanziClearButton?.addEventListener("click", clearHanziCanvas);
  els.hanziGradeButton?.addEventListener("click", gradeHanziWriting);
  els.hanziSpeakButton?.addEventListener("click", () => speakChinese(activeHanziItem?.char || ""));
  els.hanziBrushColor?.addEventListener("input", updateHanziBrushSettingsFromInputs);
  els.hanziBrushSize?.addEventListener("input", updateHanziBrushSettingsFromInputs);
  els.hanziBrushSpacing?.addEventListener("input", updateHanziBrushSettingsFromInputs);
  els.hanziBrushPressure?.addEventListener("input", updateHanziBrushSettingsFromInputs);
  els.hanziBrushStabilizer?.addEventListener("change", updateHanziBrushSettingsFromInputs);
  els.hanziBrushStabilizerAmount?.addEventListener("input", updateHanziBrushSettingsFromInputs);
  els.hanziBrushSoftEdge?.addEventListener("change", updateHanziBrushSettingsFromInputs);
  els.hanziBrushSoftEdgeAmount?.addEventListener("input", updateHanziBrushSettingsFromInputs);
  document.addEventListener("keydown", handleGlobalShortcuts, true);
  document.addEventListener("click", handleEnglishAssistClick);
  document.addEventListener("click", handleAlignmentClick);
  document.addEventListener("click", handleHanziPracticeSourceClick);
  document.addEventListener("click", handleMyVocabQuickSaveClick);
  document.addEventListener("pointerover", handleSentencePartHover);
  document.addEventListener("pointerover", handleEnglishHoverVoice);
  document.addEventListener("pointerover", handleChinesePartHover);
  document.addEventListener("pointerover", handlePinyinPartHover);
  document.addEventListener("pointerover", handleAlignmentHover);
  document.addEventListener("pointerout", handleAlignmentOut);
  document.addEventListener("focusin", handleSentencePartHover);
  document.addEventListener("focusin", handleEnglishHoverVoice);
  document.addEventListener("focusin", handleChinesePartHover);
  document.addEventListener("focusin", handlePinyinPartHover);
  document.addEventListener("focusin", handleAlignmentHover);
  document.addEventListener("focusout", handleAlignmentOut);
  [els.chatToggleUser, els.chatToggleAi, els.chatToggleEnglish, els.chatToggleChinese].forEach((toggle) => {
    toggle?.addEventListener("change", updateChatSettingsFromInputs);
  });

  $$("[data-chat-input-mode]").forEach((button) => {
    button.addEventListener("click", () => setChatInputMode(button.dataset.chatInputMode));
  });

  $$("[data-view]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  $$(".speed-dial button").forEach((button) => {
    button.addEventListener("click", () => {
      playbackRate = Number(button.dataset.speed);
      $$(".speed-dial button").forEach((item) => item.classList.toggle("active", item === button));
      updateDockSubtitle();
      if (currentAudio) currentAudio.playbackRate = playbackRate;
    });
  });

  $$(".pause-dial button").forEach((button) => {
    button.addEventListener("click", () => {
      pauseDelay = Number(button.dataset.pause);
      $$(".pause-dial button").forEach((item) => item.classList.toggle("active", item === button));
      updateDockSubtitle();
    });
  });
}

function syncChatOptionInputs() {
  if (els.chatToggleUser) els.chatToggleUser.checked = chatSettings.userCards;
  if (els.chatToggleAi) els.chatToggleAi.checked = chatSettings.aiCards;
  if (els.chatToggleEnglish) els.chatToggleEnglish.checked = chatSettings.showEnglish;
  if (els.chatToggleChinese) els.chatToggleChinese.checked = chatSettings.showChinese;
}

function updateChatSettingsFromInputs() {
  chatSettings.userCards = !!els.chatToggleUser?.checked;
  chatSettings.aiCards = !!els.chatToggleAi?.checked;
  chatSettings.showEnglish = !!els.chatToggleEnglish?.checked;
  chatSettings.showChinese = !!els.chatToggleChinese?.checked;
  saveChatSettings();
  applyChatDisplaySettings();
}

function applyChatDisplaySettings() {
  if (!els.chatMessages) return;
  els.chatMessages.classList.toggle("hide-user-cards", !chatSettings.userCards);
  els.chatMessages.classList.toggle("hide-ai-cards", !chatSettings.aiCards);
  els.chatMessages.classList.toggle("hide-english", !chatSettings.showEnglish);
  els.chatMessages.classList.toggle("hide-chinese", !chatSettings.showChinese);
}

function loadChatInputMode() {
  const saved = localStorage.getItem(CHAT_INPUT_MODE_KEY);
  if (saved === "pinyin") return "chinese";
  return ["english", "chinese"].includes(saved) ? saved : "english";
}

function saveChatInputMode() {
  localStorage.setItem(CHAT_INPUT_MODE_KEY, chatInputMode);
}

function setChatInputMode(mode) {
  chatInputMode = mode === "pinyin" || mode === "chinese" ? "chinese" : "english";
  activeDraftAssist = null;
  draftAssistPendingSource = "";
  draftAssistRequestId += 1;
  window.clearTimeout(draftAssistTimer);
  saveChatInputMode();
  applyChatInputMode();
  scheduleDraftAssist();
  els.chatInput?.focus();
}

function applyChatInputMode() {
  $$("[data-chat-input-mode]").forEach((button) => {
    const active = button.dataset.chatInputMode === chatInputMode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  if (!els.chatInput) return;
  const isChinese = chatInputMode === "chinese";
  els.chatInput.lang = isChinese ? "zh-CN" : "vi";
  els.chatInput.spellcheck = !isChinese;
  els.chatInput.setAttribute("inputmode", "text");
  els.chatInput.placeholder = isChinese
    ? "Gõ pinyin tiếng Trung. Ví dụ: wǒ yào xué zhōng wén..."
    : "Type English or Vietnamese here. You can ask AI freely or write a sentence to be graded...";
  updateChineseIme();
  updateChatPinyinPreview();
}

function handleChatInputChange() {
  normalizeToneNumberAtCursor(els.chatInput, chatInputMode === "chinese");
  updateChineseIme();
  updateChatPinyinPreview();
  scheduleDraftAssist();
}

function normalizeToneNumberAtCursor(input = els.chatInput, enabled = chatInputMode === "chinese") {
  if (!enabled || !input) return false;
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  if (start !== end) return false;

  const value = input.value;
  const left = value.slice(0, start);
  const match = left.match(/([A-Za-züÜvV:]{1,24}[1-5])$/);
  if (!match) return false;

  const raw = match[1];
  const marked = numberedSyllableToMarked(raw);
  if (!marked || marked === raw) return false;

  const tokenStart = start - raw.length;
  const before = value.slice(0, tokenStart);
  const after = value.slice(start);
  input.value = `${before}${marked}${after}`;
  const cursor = before.length + marked.length;
  input.selectionStart = cursor;
  input.selectionEnd = cursor;
  return true;
}

function normalizeAllToneNumbersInInput(input, enabled = true) {
  if (!enabled || !input) return false;
  const value = input.value;
  const nextValue = value.replace(/([A-Za-züÜvV:]{1,24}[1-5])/g, (syllable) => numberedSyllableToMarked(syllable));
  if (nextValue === value) return false;

  const start = input.selectionStart ?? value.length;
  const end = input.selectionEnd ?? start;
  const nextStart = value.slice(0, start).replace(/([A-Za-züÜvV:]{1,24}[1-5])/g, (syllable) => numberedSyllableToMarked(syllable)).length;
  const nextEnd = value.slice(0, end).replace(/([A-Za-züÜvV:]{1,24}[1-5])/g, (syllable) => numberedSyllableToMarked(syllable)).length;
  input.value = nextValue;
  input.selectionStart = nextStart;
  input.selectionEnd = nextEnd;
  return true;
}

function updateChineseIme() {
  if (!els.chineseImePanel || !els.chatInput || !els.chineseImeCandidates) return;
  els.chineseImePanel.classList.add("hidden");
  els.chineseImeCandidates.innerHTML = "";
}

function getActivePinyinToken() {
  if (!els.chatInput) return null;
  const cursor = els.chatInput.selectionStart ?? els.chatInput.value.length;
  const left = els.chatInput.value.slice(0, cursor);
  const match = left.match(/([A-Za-züÜvV:]{1,24})$/);
  if (!match) return null;
  const raw = match[1];
  const key = normalizePinyinKey(raw);
  const candidates = PINYIN_CANDIDATES[key] || [];
  return {
    raw,
    key,
    candidates,
    start: cursor - raw.length,
    end: cursor,
  };
}

function normalizePinyinKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\u00fc\u01d6\u01d8\u01da\u01dc]/g, "v")
    .replace(/[\u00dc\u01d5\u01d7\u01d9\u01db]/g, "v")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/u:/g, "v")
    .replace(/[^a-zv]/g, "");
}

function handleChatInputKeydown(event) {
  if (chatInputMode !== "chinese") return;
  if (event.key === "Escape") {
    els.chineseImePanel?.classList.add("hidden");
  }
}

function handlePinyinInputKeydown(event) {
  const activeToken = getActiveTonePinyinToken();
  if (!activeToken) return false;
  if (event.key === " " || event.key === "Tab" || event.key === "Enter") {
    event.preventDefault();
    insertMarkedPinyinToken(activeToken, event.key === " " ? " " : "");
    return true;
  }
  return false;
}

function getActiveTonePinyinToken() {
  if (!els.chatInput) return null;
  const cursor = els.chatInput.selectionStart ?? els.chatInput.value.length;
  const left = els.chatInput.value.slice(0, cursor);
  const match = left.match(/([A-Za-züÜvV:]{1,24}[1-5])$/);
  if (!match) return null;
  const raw = match[1];
  return {
    raw,
    marked: numberedSyllableToMarked(raw),
    start: cursor - raw.length,
    end: cursor,
  };
}

function insertMarkedPinyinToken(activeToken, suffix = "") {
  if (!activeToken || !els.chatInput) return;
  const before = els.chatInput.value.slice(0, activeToken.start);
  const after = els.chatInput.value.slice(activeToken.end);
  const next = `${activeToken.marked}${suffix}`;
  els.chatInput.value = `${before}${next}${after}`;
  const cursor = before.length + next.length;
  els.chatInput.selectionStart = cursor;
  els.chatInput.selectionEnd = cursor;
  els.chatInput.dispatchEvent(new Event("input", { bubbles: true }));
  els.chatInput.focus();
}

function handleChineseCandidateClick(event) {
  const button = event.target.closest("[data-chinese-candidate]");
  if (!button) return;
  insertChineseCandidate(button.dataset.chineseCandidate || "");
}

function insertChineseCandidate(candidate, activeToken = getActivePinyinToken()) {
  if (!candidate || !els.chatInput) return;
  const start = activeToken?.start ?? els.chatInput.selectionStart ?? els.chatInput.value.length;
  const end = activeToken?.end ?? els.chatInput.selectionEnd ?? start;
  const before = els.chatInput.value.slice(0, start);
  const after = els.chatInput.value.slice(end);
  els.chatInput.value = `${before}${candidate}${after}`;
  const cursor = before.length + candidate.length;
  els.chatInput.selectionStart = cursor;
  els.chatInput.selectionEnd = cursor;
  els.chineseImePanel?.classList.add("hidden");
  els.chatInput.dispatchEvent(new Event("input", { bubbles: true }));
  els.chatInput.focus();
}

function updateChatPinyinPreview() {
  if (!els.chatPinyinPreview || !els.chatInput) return;
  const value = els.chatInput.value.trim();
  const hasAssist = activeDraftAssist?.source === value;
  const isPending = !!value && draftAssistPendingSource === value;
  const replacement = hasAssist ? activeDraftAssist.replacement || "" : "";
  const english = hasAssist ? activeDraftAssist.en || "" : "";
  const meaningVi = hasAssist ? activeDraftAssist.meaningVi || "" : "";
  const assistPinyin = hasAssist ? activeDraftAssist.pinyin || "" : "";
  const pinyin = getInputPinyinPreview(value) || assistPinyin;
  const canReplace = hasVietnamesePlaceholders(value);

  const rows = [];
  if (chatInputMode === "chinese") {
    if (english) rows.push(inputPreviewRowHtml("English", english));
    else if (isPending) rows.push(inputPreviewRowHtml("English", "Đang dịch..."));
    if (meaningVi) rows.push(inputPreviewRowHtml("Nghĩa", meaningVi));
    else if (isPending) rows.push(inputPreviewRowHtml("Nghĩa", "Đang dịch..."));
    if (containsHan(value) && pinyin) rows.push(inputPreviewRowHtml("Pinyin", pinyin));
  } else {
    if (meaningVi) rows.push(inputPreviewRowHtml("Nghĩa", meaningVi));
    else if (isPending) rows.push(inputPreviewRowHtml("Nghĩa", "Đang dịch..."));
    if (pinyin) rows.push(inputPreviewRowHtml("Pinyin", pinyin));
    else if (isPending) rows.push(inputPreviewRowHtml("Pinyin", "Đang tạo..."));
  }
  if (canReplace && replacement && replacement !== value) rows.push(inputPreviewRowHtml("Gợi ý", replacement));

  if (!rows.length) {
    els.chatPinyinPreview.classList.add("hidden");
    els.chatPinyinPreview.innerHTML = "";
    return;
  }

  els.chatPinyinPreview.innerHTML = rows.join("");
  els.chatPinyinPreview.classList.remove("hidden");
}

function inputPreviewRowHtml(label, value) {
  const hoverAttr = label === "English" && !/^Đang\b/i.test(String(value || "").trim()) ? englishHoverAttr(value) : "";
  return `
    <div class="chat-input-preview-row">
      <span>${escapeHtml(label)}</span>
      <strong ${hoverAttr}>${escapeHtml(value)}</strong>
    </div>
  `;
}

function getInputPinyinPreview(value) {
  if (!value) return "";
  if (containsHan(value)) return chineseTextToLocalPinyin(value);
  if (chatInputMode === "chinese" && (hasToneNumbers(value) || looksPinyinInput(value))) return normalizePinyinForDisplay(value);
  return "";
}

function scheduleDraftAssist() {
  window.clearTimeout(draftAssistTimer);
  const source = els.chatInput?.value.trim() || "";
  if (!shouldRequestDraftAssist(source)) {
    activeDraftAssist = null;
    draftAssistPendingSource = "";
    draftAssistRequestId += 1;
    updateChatPinyinPreview();
    return;
  }

  const cached = draftAssistCache.get(getDraftAssistCacheKey(source));
  if (cached) {
    activeDraftAssist = { ...cached, source };
    draftAssistPendingSource = "";
    draftAssistRequestId += 1;
    updateChatPinyinPreview();
    return;
  }

  draftAssistPendingSource = source;
  updateChatPinyinPreview();
  const delay = activeAiProvider === "cloud" ? 1200 : 450;
  draftAssistTimer = window.setTimeout(() => requestDraftAssistForInput(source), delay);
}

function shouldRequestDraftAssist(source) {
  if (!source) return false;
  if (activeAiProvider === "cloud" && Date.now() < cloudAiRateLimitedUntil) return false;
  if (hasVietnamesePlaceholders(source)) return true;
  if (containsHan(source)) return source.replace(/[^\u3400-\u9fff]/g, "").length >= 1;
  if (chatInputMode === "chinese") return splitPinyinSyllables(normalizePinyinForDisplay(source)).length >= 1;
  return latinTokens(source).length >= 1;
}

function hasVietnamesePlaceholders(source) {
  return /"[^"]+"/.test(String(source || ""));
}

async function requestDraftAssistForInput(source) {
  const normalizedSource = source.trim();
  const key = getDraftAssistCacheKey(normalizedSource);
  const cached = draftAssistCache.get(key);
  if (cached) {
    activeDraftAssist = { ...cached, source: normalizedSource };
    draftAssistPendingSource = "";
    updateChatPinyinPreview();
    return activeDraftAssist;
  }

  const requestId = (draftAssistRequestId += 1);
  draftAssistPendingSource = normalizedSource;
  updateChatPinyinPreview();
  try {
    const assist = await fetchDraftAssist(normalizedSource);
    if (requestId !== draftAssistRequestId || (els.chatInput?.value.trim() || "") !== normalizedSource) return;
    draftAssistPendingSource = "";
    activeDraftAssist = assist;
    draftAssistCache.set(key, assist);
    updateChatPinyinPreview();
    return assist;
  } catch (error) {
    if (String(error?.message || "").includes("429")) {
      cloudAiRateLimitedUntil = Date.now() + 60_000;
    }
    if (requestId === draftAssistRequestId) {
      draftAssistPendingSource = "";
      activeDraftAssist = null;
      updateChatPinyinPreview();
    }
    return null;
  }
}

function getDraftAssistCacheKey(source) {
  return `${chatInputMode}:${String(source || "").trim()}:${chatHistory.length}`;
}

async function fetchDraftAssist(source) {
  const normalizedSource = String(source || "").trim();
  const pinyin = getInputPinyinPreview(normalizedSource);
  const response = await fetch("/api/ai/draft-assist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      inputMode: chatInputMode,
      text: normalizedSource,
      pinyin,
      history: chatHistory.slice(-6),
    }),
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.error || "draft assist failed");
  const result = {
    source: normalizedSource,
    meaningVi: data.meaningVi || "",
    en: data.en || "",
    zh: data.zh || "",
    replacement: data.replacement || "",
    pinyin: normalizePinyinForDisplay(data.pinyin || ""),
    model: data.model || "",
  };
  if (chatInputMode === "chinese" && !containsHan(normalizedSource) && pinyin) {
    if (result.zh && !pinyinToneMatches(pinyin, result.pinyin)) {
      result.meaningVi = "";
      result.en = "";
      result.zh = "";
      result.replacement = "";
    }
    result.pinyin = pinyin;
  }
  return result;
}

async function readJsonResponse(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    const summary = text.trim().slice(0, 160) || `HTTP ${response.status}`;
    throw new Error(response.ok ? `Phản hồi server không phải JSON: ${summary}` : `Server trả ${response.status}: ${summary}`);
  }
}

async function prepareChatInputValue(value) {
  const raw = String(value || "").trim();
  return raw;
}

function getImmediateUserPinyin(message) {
  if (looksPinyinInput(message)) return normalizePinyinForDisplay(message);
  if (!containsHan(message)) return "";
  return chineseTextToLocalPinyin(message);
}

function focusHanziModule() {
  switchView("hanzi");
  window.setTimeout(() => els.hanziPinyinInput?.focus(), 0);
}

function handleHanziPracticeSourceClick(event) {
  if (!(event.target instanceof Element)) return;
  const chinesePart = event.target.closest("[data-zh-part]");
  const pinyinPart = event.target.closest("[data-pinyin-part]");
  if (!chinesePart && !pinyinPart) return;

  const part = chinesePart || pinyinPart;
  const root = part.closest("[data-semantic-id]");
  const block = root ? getSemanticBlock(root) : {};
  const text = chinesePart
    ? chinesePart.dataset.zhPart || chinesePart.textContent || ""
    : getLinkedPinyinSpeechText(pinyinPart) || pinyinPart.dataset.pinyinZh || "";
  const pinyin = chinesePart
    ? chineseTextToLocalPinyin(text)
    : normalizePinyinForDisplay(pinyinPart.dataset.pinyinPart || "");
  if (!containsHan(text)) return;

  document.querySelectorAll(".hanzi-practice-source").forEach((node) => node.classList.remove("hanzi-practice-source"));
  part.classList.add("hanzi-practice-source");
  selectedHanziSource = {
    text,
    pinyin,
    meaning: block.vi || "",
    source: block.en || block.zh || text,
  };
  renderSelectedHanziSource();
  showMyVocabQuickSave(part, selectedHanziSource);
}

function renderSelectedHanziSource() {
  if (!els.hanziSelectedSource || !els.hanziAddSelectedButton) return;
  if (!selectedHanziSource?.text) {
    els.hanziSelectedSource.textContent = "Chọn chữ Hán hoặc pinyin trong chat/câu dịch.";
    els.hanziAddSelectedButton.disabled = true;
    return;
  }
  els.hanziSelectedSource.innerHTML = `
    <strong>${escapeHtml(selectedHanziSource.text)}</strong>
    <span>${escapeHtml(selectedHanziSource.pinyin || "Pinyin đang cập nhật")}</span>
  `;
  els.hanziAddSelectedButton.disabled = false;
}

function addSelectedHanziToPractice() {
  if (!selectedHanziSource?.text) return;
  addHanziTextToPractice(selectedHanziSource.text, selectedHanziSource);
  focusHanziModule();
}

function handleHanziSearchSubmit(event) {
  event.preventDefault();
  const value = els.hanziPinyinInput?.value.trim() || "";
  const candidates = getHanziCandidatesFromInput(value);
  if (candidates[0]) {
    addHanziTextToPractice(candidates[0].text, {
      pinyin: candidates[0].pinyin,
      meaning: candidates[0].meaning,
      source: "pinyin-input",
    });
    els.hanziPinyinInput.value = "";
    renderHanziCandidates();
  }
}

function handleHanziPinyinInputChange() {
  normalizeToneNumberAtCursor(els.hanziPinyinInput, true);
  normalizeAllToneNumbersInInput(els.hanziPinyinInput, true);
  renderHanziCandidates();
}

function renderHanziCandidates() {
  if (!els.hanziCandidates || !els.hanziPinyinInput) return;
  const candidates = getHanziCandidatesFromInput(els.hanziPinyinInput.value);
  els.hanziCandidates.innerHTML = candidates
    .map(
      (candidate) =>
        `<button type="button" data-hanzi-candidate="${escapeHtml(candidate.text)}" data-hanzi-pinyin="${escapeHtml(candidate.pinyin || "")}">${escapeHtml(candidate.text)} <small>${escapeHtml(candidate.pinyin || "")}</small></button>`,
    )
    .join("");
}

function loadHanziWriterLibrary() {
  if (window.HanziWriter?.create || hanziWriterLoading) return;
  hanziWriterLoading = true;
  const script = document.createElement("script");
  script.src = "https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.min.js";
  script.async = true;
  script.onload = () => {
    hanziWriterLoading = false;
    renderHanziWriter();
  };
  script.onerror = () => {
    hanziWriterLoading = false;
    if (els.hanziScoreText) els.hanziScoreText.textContent = "Không tải được animation nét; bảng viết vẫn dùng được.";
  };
  document.head.append(script);
}

function handleHanziCandidateClick(event) {
  const button = event.target.closest("[data-hanzi-candidate]");
  if (!button) return;
  addHanziTextToPractice(button.dataset.hanziCandidate || "", {
    pinyin: button.dataset.hanziPinyin || "",
    source: "pinyin-input",
  });
  if (els.hanziPinyinInput) els.hanziPinyinInput.value = "";
  renderHanziCandidates();
}

function getHanziCandidatesFromInput(input) {
  const raw = String(input || "").trim();
  if (!raw) return [];
  if (containsHan(raw)) {
    return uniqueHanziTexts(raw).map((text) => ({
      text,
      pinyin: chineseTextToLocalPinyin(text),
      meaning: "",
    }));
  }

  const normalized = normalizePinyinForDisplay(raw);
  const key = normalizePinyinKey(normalized);
  const direct = PINYIN_CANDIDATES[key] || [];
  const spacedTokens = normalized.split(/\s+/).filter(Boolean);
  const combined = spacedTokens
    .map((token) => PINYIN_CANDIDATES[normalizePinyinKey(token)]?.[0] || "")
    .join("");
  const candidates = [...direct, combined].filter((item) => containsHan(item));
  return [...new Set(candidates)].slice(0, 8).map((text) => ({
    text,
    pinyin: chineseTextToLocalPinyin(text) || normalized,
    meaning: "",
  }));
}

function uniqueHanziTexts(text) {
  const chars = [...String(text || "")].filter((char) => containsHan(char));
  return [...new Set(chars)];
}

function addHanziTextToPractice(text, meta = {}) {
  const chars = uniqueHanziTexts(text);
  if (!chars.length) return;
  let firstItem = null;
  chars.forEach((char) => {
    const existing = hanziPracticeQueue.find((item) => item.char === char);
    if (existing) {
      firstItem ||= existing;
      return;
    }
    const item = createHanziItem(char, {
      pinyin: chineseTextToLocalPinyin(char) || meta.pinyin || "",
      meaning: meta.meaning || "",
      source: meta.source || "",
    });
    hanziPracticeQueue.unshift(item);
    firstItem ||= item;
  });
  saveHanziPracticeQueue();
  renderHanziPracticeQueue();
  setActiveHanziItem(firstItem || hanziPracticeQueue[0]);
}

function createHanziItem(char, meta = {}) {
  return {
    char: [...String(char || "").trim()].find((item) => containsHan(item)) || "字",
    pinyin: normalizePinyinForDisplay(meta.pinyin || ""),
    meaning: String(meta.meaning || "").trim(),
    source: String(meta.source || "").trim(),
    addedAt: Date.now(),
    strokeCount: Number(meta.strokeCount || 0),
  };
}

function renderHanziPracticeQueue() {
  if (!els.hanziQueue) return;
  if (!hanziPracticeQueue.length) {
    els.hanziQueue.innerHTML = `<button type="button" data-hanzi-char="字">字</button>`;
    return;
  }
  els.hanziQueue.innerHTML = hanziPracticeQueue
    .map(
      (item) =>
        `<button type="button" class="${activeHanziItem?.char === item.char ? "active" : ""}" data-hanzi-char="${escapeHtml(item.char)}">${escapeHtml(item.char)}</button>`,
    )
    .join("");
}

function handleHanziQueueClick(event) {
  const button = event.target.closest("[data-hanzi-char]");
  if (!button) return;
  const char = button.dataset.hanziChar || "";
  const item = hanziPracticeQueue.find((entry) => entry.char === char) || createHanziItem(char);
  setActiveHanziItem(item);
}

function setActiveHanziItem(item) {
  activeHanziItem = item || createHanziItem("字", { pinyin: "zì", meaning: "Chữ, ký tự" });
  activeHanziItem.strokeCount ||= estimateHanziStrokeCount(activeHanziItem.char);
  stopFallbackHanziAnimation();
  if (els.hanziCurrentChar) els.hanziCurrentChar.textContent = activeHanziItem.char;
  if (els.hanziCurrentPinyin) els.hanziCurrentPinyin.textContent = activeHanziItem.pinyin || chineseTextToLocalPinyin(activeHanziItem.char) || "pinyin";
  if (els.hanziCurrentMeaning) els.hanziCurrentMeaning.textContent = activeHanziItem.meaning || activeHanziItem.source || "Nhấn “Phân tích” để học cấu tạo chữ.";
  if (els.hanziFallbackChar) els.hanziFallbackChar.textContent = activeHanziItem.char;
  if (els.hanziScoreText) els.hanziScoreText.textContent = "Sẵn sàng viết";
  renderHanziPracticeQueue();
  clearHanziCanvas({ silent: true });
  renderHanziWriter();
}

async function renderHanziWriter() {
  const char = activeHanziItem?.char || "字";
  hanziWriter = null;
  hanziStrokeCount = activeHanziItem?.strokeCount || estimateHanziStrokeCount(char);
  renderHanziStrokeStrip(hanziStrokeCount);
  if (!els.hanziWriterTarget) return;
  els.hanziWriterTarget.innerHTML = "";
  const HanziWriter = window.HanziWriter;
  if (!HanziWriter?.create) {
    renderHanziStrokeStrip(hanziStrokeCount);
    window.setTimeout(() => {
      if (!hanziWriter && window.HanziWriter?.create) renderHanziWriter();
    }, 1500);
    return;
  }

  const writerRect = els.hanziWriterTarget.getBoundingClientRect();
  const size = Math.max(
    96,
    Math.floor(Math.min(writerRect.width || 180, writerRect.height || writerRect.width || 180)),
  );
  try {
    hanziWriter = HanziWriter.create(els.hanziWriterTarget, char, {
      width: size,
      height: size,
      padding: 18,
      showOutline: false,
      showCharacter: false,
      strokeColor: "#4da3ff",
      outlineColor: "rgba(244,244,245,0)",
      radicalColor: "#ff3b30",
      highlightColor: "#ff3b30",
      strokeAnimationSpeed: 1.15,
      delayBetweenStrokes: 420,
      delayBetweenLoops: 900,
    });
    if (HanziWriter.loadCharacterData) {
      const data = await HanziWriter.loadCharacterData(char);
      hanziStrokeCount = data?.strokes?.length || 0;
      activeHanziItem.strokeCount = hanziStrokeCount;
      saveHanziPracticeQueue();
      renderHanziPracticeQueue();
      renderHanziStrokeStrip(hanziStrokeCount);
    }
    animateActiveHanzi();
  } catch {
    hanziWriter = null;
    hanziStrokeCount = activeHanziItem?.strokeCount || estimateHanziStrokeCount(char);
    renderHanziStrokeStrip(hanziStrokeCount);
  }
}

function estimateHanziStrokeCount(char) {
  const first = [...String(char || "")].find((item) => containsHan(item));
  if (!first) return 8;
  return HANZI_STROKE_HINTS[first] || Math.max(4, Math.min(14, Math.round(5 + first.charCodeAt(0) % 7)));
}

function renderHanziStrokeStrip(count = 0, activeIndex = -1) {
  if (!els.hanziStrokeStrip) return;
  if (!count) {
    els.hanziStrokeStrip.innerHTML = `<span>?</span>`;
    return;
  }
  els.hanziStrokeStrip.innerHTML = Array.from({ length: count }, (_, index) =>
    `<span class="${index === activeIndex ? "active" : ""}">${index + 1}</span>`,
  ).join("");
}

function animateActiveHanzi() {
  if (hanziWriter?.loopCharacterAnimation) {
    stopFallbackHanziAnimation();
    hanziWriter.loopCharacterAnimation();
    if (els.hanziScoreText) els.hanziScoreText.textContent = "Đang lặp animation từng nét";
    return;
  }
  startFallbackHanziAnimation();
}

function startFallbackHanziAnimation() {
  const count = hanziStrokeCount || activeHanziItem?.strokeCount || estimateHanziStrokeCount(activeHanziItem?.char);
  let index = 0;
  stopFallbackHanziAnimation();
  els.hanziFallbackChar?.classList.add("is-animating");
  renderHanziStrokeStrip(count, index);
  if (els.hanziScoreText) {
    els.hanziScoreText.textContent = "Đang lặp số nét ước lượng. Khi Hanzi Writer tải được, app sẽ dùng animation nét thật.";
  }
  fallbackHanziAnimationTimer = window.setInterval(() => {
    index = (index + 1) % count;
    renderHanziStrokeStrip(count, index);
  }, 520);
}

function stopFallbackHanziAnimation() {
  if (fallbackHanziAnimationTimer) {
    window.clearInterval(fallbackHanziAnimationTimer);
    fallbackHanziAnimationTimer = null;
  }
  els.hanziFallbackChar?.classList.remove("is-animating");
}

function startHanziQuiz() {
  if (!hanziWriter?.quiz) {
    stopFallbackHanziAnimation();
    const count = hanziStrokeCount || activeHanziItem?.strokeCount || estimateHanziStrokeCount(activeHanziItem?.char);
    renderHanziStrokeStrip(count, Math.min(hanziDrawStrokes.length, count - 1));
    clearHanziCanvas({ silent: true });
    if (els.hanziScoreText) {
      els.hanziScoreText.textContent = `Quiz tạm: viết khoảng ${count} nét theo thứ tự trái-trên trước, rồi bấm Chấm.`;
    }
    return;
  }
  stopFallbackHanziAnimation();
  hanziWriter.quiz({
    showHintAfterMisses: 2,
    onCorrectStroke: (strokeData) => {
      renderHanziStrokeStrip(hanziStrokeCount, strokeData.strokeNum);
      if (els.hanziScoreText) els.hanziScoreText.textContent = `Đúng nét ${strokeData.strokeNum + 1}. Còn ${strokeData.strokesRemaining} nét.`;
    },
    onMistake: (strokeData) => {
      renderHanziStrokeStrip(hanziStrokeCount, strokeData.strokeNum);
      if (els.hanziScoreText) els.hanziScoreText.textContent = `Sai nét ${strokeData.strokeNum + 1}. Thử lại theo hướng nét gợi ý.`;
    },
    onComplete: (summaryData) => {
      if (els.hanziScoreText) els.hanziScoreText.textContent = `Hoàn thành ${summaryData.character}. Lỗi: ${summaryData.totalMistakes}.`;
    },
  });
}

function setupHanziCanvas() {
  if (!els.hanziCanvas) return;
  els.hanziCanvas.tabIndex = 0;
  hanziCanvasContext = els.hanziCanvas.getContext("2d");
  syncHanziCanvasResolution({ preserve: false });
  clearHanziCanvas({ silent: true });
  els.hanziCanvas.addEventListener("pointerdown", beginHanziStroke);
  els.hanziCanvas.addEventListener("pointermove", moveHanziStroke);
  els.hanziCanvas.addEventListener("pointerup", endHanziStroke);
  els.hanziCanvas.addEventListener("pointercancel", endHanziStroke);
  els.hanziCanvas.addEventListener("pointerleave", endHanziStroke);
  els.hanziCanvas.addEventListener("pointerenter", updateHanziBrushCursor);
  els.hanziCanvas.addEventListener("pointermove", updateHanziBrushCursor);
  els.hanziCanvas.addEventListener("pointerdown", updateHanziBrushCursor);
  els.hanziCanvas.addEventListener("pointerup", hideHanziBrushCursor);
  els.hanziCanvas.addEventListener("pointercancel", hideHanziBrushCursor);
  els.hanziCanvas.addEventListener("pointerleave", hideHanziBrushCursor);
  const resizeTarget = els.hanziCanvas.parentElement || els.hanziCanvas;
  if (window.ResizeObserver && resizeTarget) {
    hanziCanvasResizeObserver = new ResizeObserver(() => syncHanziCanvasResolution({ preserve: true }));
    hanziCanvasResizeObserver.observe(resizeTarget);
  } else {
    window.addEventListener("resize", () => syncHanziCanvasResolution({ preserve: true }));
  }
}

function syncHanziCanvasResolution(options = {}) {
  if (!els.hanziCanvas) return;
  const rect = els.hanziCanvas.getBoundingClientRect();
  const widthCss = Math.max(1, rect.width || els.hanziCanvas.parentElement?.clientWidth || 900);
  const heightCss = Math.max(1, rect.height || els.hanziCanvas.parentElement?.clientHeight || widthCss);
  const longestSide = Math.max(widthCss, heightCss);
  const nextWidth = Math.max(1, Math.round((widthCss / longestSide) * HANZI_CANVAS_MAX_RESOLUTION));
  const nextHeight = Math.max(1, Math.round((heightCss / longestSide) * HANZI_CANVAS_MAX_RESOLUTION));
  if (els.hanziCanvas.width === nextWidth && els.hanziCanvas.height === nextHeight) return;

  const previousWidth = els.hanziCanvas.width || nextWidth;
  const previousHeight = els.hanziCanvas.height || nextHeight;
  const shouldPreserve = Boolean(options.preserve && previousWidth && previousHeight);
  if (shouldPreserve) {
    scaleHanziCanvasStrokes(nextWidth / previousWidth, nextHeight / previousHeight);
  }
  els.hanziCanvas.width = nextWidth;
  els.hanziCanvas.height = nextHeight;
  hanziCanvasContext = els.hanziCanvas.getContext("2d");
  if (shouldPreserve) redrawHanziCanvas();
  applyHanziBrushSettings();
}

function scaleHanziCanvasStrokes(scaleX, scaleY) {
  const widthScale = Math.sqrt(Math.max(0.0001, scaleX * scaleY));
  const scalePoint = (point) => ({
    ...point,
    x: point.x * scaleX,
    y: point.y * scaleY,
    width: (point.width || 12) * widthScale,
  });
  hanziDrawStrokes = hanziDrawStrokes.map((stroke) => stroke.map(scalePoint));
  if (hanziCurrentDrawStroke) hanziCurrentDrawStroke = hanziCurrentDrawStroke.map(scalePoint);
  if (hanziBrushStabilizerState) {
    hanziBrushStabilizerState.brushX *= scaleX;
    hanziBrushStabilizerState.brushY *= scaleY;
    hanziBrushStabilizerState.targetX *= scaleX;
    hanziBrushStabilizerState.targetY *= scaleY;
    if (hanziBrushStabilizerState.lastPoint) {
      hanziBrushStabilizerState.lastPoint = scalePoint(hanziBrushStabilizerState.lastPoint);
    }
  }
}

function applyHanziBrushSettings() {
  hanziBrushSettings = normalizeHanziBrushSettings(hanziBrushSettings);
  syncHanziBrushSizeInputLimit();
  if (els.hanziBrushColor) els.hanziBrushColor.value = hanziBrushSettings.color;
  if (els.hanziBrushSize) els.hanziBrushSize.value = String(hanziBrushSettings.size);
  if (els.hanziBrushSizeValue) els.hanziBrushSizeValue.textContent = `${hanziBrushSettings.size}px`;
  if (els.hanziBrushSpacing) els.hanziBrushSpacing.value = String(hanziBrushSettings.dotSpacing);
  if (els.hanziBrushSpacingValue) els.hanziBrushSpacingValue.textContent = `Điểm ${hanziBrushSettings.dotSpacing}px`;
  if (els.hanziBrushPressure) els.hanziBrushPressure.value = String(hanziBrushSettings.pressureGrowth);
  if (els.hanziBrushPressureValue) els.hanziBrushPressureValue.textContent = `Lực ${hanziBrushSettings.pressureGrowth}%`;
  if (els.hanziBrushStabilizer) els.hanziBrushStabilizer.checked = hanziBrushSettings.stabilizerEnabled;
  if (els.hanziBrushStabilizerAmount) els.hanziBrushStabilizerAmount.value = String(hanziBrushSettings.stabilizerAmount);
  if (els.hanziBrushStabilizerValue) els.hanziBrushStabilizerValue.textContent = String(hanziBrushSettings.stabilizerAmount);
  if (els.hanziBrushSoftEdge) els.hanziBrushSoftEdge.checked = hanziBrushSettings.softEdgeEnabled;
  if (els.hanziBrushSoftEdgeAmount) els.hanziBrushSoftEdgeAmount.value = String(hanziBrushSettings.softEdgeAmount);
  if (els.hanziBrushSoftEdgeValue) els.hanziBrushSoftEdgeValue.textContent = String(hanziBrushSettings.softEdgeAmount);
  document.documentElement.style.setProperty("--hanzi-brush-color", hanziBrushSettings.color);
  document.documentElement.style.setProperty("--hanzi-cursor-size", `${getHanziVisualBrushSize()}px`);
}

function updateHanziBrushSettingsFromInputs(event = null) {
  const sliderValue = Number(els.hanziBrushStabilizerAmount?.value ?? hanziBrushSettings.stabilizerAmount);
  const changedStabilizerSlider = event?.target === els.hanziBrushStabilizerAmount;
  const softEdgeValue = Number(els.hanziBrushSoftEdgeAmount?.value ?? hanziBrushSettings.softEdgeAmount);
  const changedSoftEdgeSlider = event?.target === els.hanziBrushSoftEdgeAmount;
  hanziBrushSettings = normalizeHanziBrushSettings({
    color: els.hanziBrushColor?.value || hanziBrushSettings.color,
    sizePx: Number(els.hanziBrushSize?.value || hanziBrushSettings.size),
    unit: "px",
    dotSpacing: Number(els.hanziBrushSpacing?.value || hanziBrushSettings.dotSpacing || 4),
    pressureGrowth: Number(els.hanziBrushPressure?.value ?? hanziBrushSettings.pressureGrowth ?? 160),
    stabilizerEnabled: Boolean(els.hanziBrushStabilizer?.checked || (changedStabilizerSlider && sliderValue > 0)),
    stabilizerAmount: sliderValue,
    softEdgeEnabled: Boolean(els.hanziBrushSoftEdge?.checked || (changedSoftEdgeSlider && softEdgeValue > 0)),
    softEdgeAmount: softEdgeValue,
  });
  saveHanziBrushSettings();
  applyHanziBrushSettings();
}

function normalizeHanziBrushSettings(value = {}) {
  const fallbackColor = currentTheme === "light" ? "#11152d" : "#f4f4f5";
  const color = /^#[0-9a-f]{6}$/i.test(String(value.color || "")) ? value.color : fallbackColor;
  const rawSize = Number(value.sizePx ?? value.size ?? 18);
  const oldMultiplier = value.unit !== "px" && !("sizePx" in value) && rawSize > 0 && rawSize <= 3;
  const sizeCandidate = oldMultiplier ? Math.round(rawSize * 18) : rawSize;
  const size = Math.max(1, Math.min(getHanziMaxBrushSizePx(), Math.round(Number(sizeCandidate) || 18)));
  const dotSpacing = Math.max(1, Math.min(36, Math.round(Number(value.dotSpacing ?? value.spacing ?? 4) || 4)));
  const pressureGrowth = Math.max(0, Math.min(300, Math.round(Number(value.pressureGrowth ?? 160) || 0)));
  const stabilizerAmount = Math.max(0, Math.min(100, Number(value.stabilizerAmount || 0)));
  const softEdgeAmount = Math.max(0, Math.min(100, Number(value.softEdgeAmount ?? 35)));
  return {
    color,
    size,
    sizePx: size,
    unit: "px",
    dotSpacing,
    pressureGrowth,
    stabilizerEnabled: Boolean(value.stabilizerEnabled),
    stabilizerAmount,
    softEdgeEnabled: value.softEdgeEnabled !== false,
    softEdgeAmount,
  };
}

function syncHanziBrushSizeInputLimit() {
  const max = getHanziMaxBrushSizePx();
  if (els.hanziBrushSize) {
    els.hanziBrushSize.min = "1";
    els.hanziBrushSize.max = String(max);
  }
  if (hanziBrushSettings.size > max) hanziBrushSettings.size = max;
  if (hanziBrushSettings.size < 1) hanziBrushSettings.size = 1;
  hanziBrushSettings.sizePx = hanziBrushSettings.size;
}

function getHanziMaxBrushSizePx() {
  const canvasRect = els.hanziCanvas?.getBoundingClientRect();
  const parentRect = els.hanziCanvas?.parentElement?.getBoundingClientRect();
  const width = canvasRect?.width || parentRect?.width || 300;
  const height = canvasRect?.height || parentRect?.height || width || 300;
  return Math.max(1, Math.floor(Math.min(width, height)));
}

function updateHanziBrushCursor(event) {
  if (!els.hanziCanvas || !els.hanziBrushCursor) return;
  const wrap = els.hanziCanvas.parentElement;
  if (!wrap) return;
  const wrapRect = wrap.getBoundingClientRect();
  const brushPoint = hanziCurrentDrawStroke && hanziBrushStabilizerState ? getHanziBrushCursorPoint() : null;
  if (brushPoint) {
    placeHanziBrushCursorAtCanvasPoint(brushPoint);
  } else {
    els.hanziBrushCursor.style.left = `${event.clientX - wrapRect.left}px`;
    els.hanziBrushCursor.style.top = `${event.clientY - wrapRect.top}px`;
    els.hanziBrushCursor.style.width = `${getHanziVisualBrushSize(event)}px`;
    els.hanziBrushCursor.style.height = `${getHanziVisualBrushSize(event)}px`;
  }
  wrap.classList.add("brush-hover");
}

function placeHanziBrushCursorAtCanvasPoint(point) {
  if (!els.hanziCanvas || !els.hanziBrushCursor || !point) return;
  const wrap = els.hanziCanvas.parentElement;
  if (!wrap) return;
  const wrapRect = wrap.getBoundingClientRect();
  const canvasRect = els.hanziCanvas.getBoundingClientRect();
  const left = canvasRect.left - wrapRect.left + (point.x / els.hanziCanvas.width) * canvasRect.width;
  const top = canvasRect.top - wrapRect.top + (point.y / els.hanziCanvas.height) * canvasRect.height;
  const size = getHanziVisualBrushSizeFromPoint(point);
  els.hanziBrushCursor.style.left = `${left}px`;
  els.hanziBrushCursor.style.top = `${top}px`;
  els.hanziBrushCursor.style.width = `${size}px`;
  els.hanziBrushCursor.style.height = `${size}px`;
  wrap.classList.add("brush-hover");
}

function hideHanziBrushCursor() {
  els.hanziCanvas?.parentElement?.classList.remove("brush-hover");
}

function getHanziVisualBrushSize(event = null) {
  if (!els.hanziCanvas) return 18;
  const rect = els.hanziCanvas.getBoundingClientRect();
  const scale = els.hanziCanvas.width / Math.max(1, rect.width || 1);
  const pressure = event?.buttons ? getHanziPointerPressure(event) : 0;
  const pointerType = event?.pointerType || "mouse";
  return Math.max(8, Math.round(getHanziBrushWidth(pressure, pointerType) / scale));
}

function getHanziVisualBrushSizeFromPoint(point) {
  if (!els.hanziCanvas || !point) return getHanziVisualBrushSize();
  const rect = els.hanziCanvas.getBoundingClientRect();
  const scale = els.hanziCanvas.width / Math.max(1, rect.width || 1);
  return Math.max(8, Math.round((point.width || getHanziBrushWidth(point.pressure || 0, point.pointerType)) / scale));
}

function handleGlobalShortcuts(event) {
  if (activeView !== "hanzi" && !document.body.classList.contains("hanzi-view-active")) return;
  if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== "z") return;
  const target = event.target instanceof Element ? event.target : null;
  const isEditing = target?.closest("input, textarea, [contenteditable='true']");
  if (isEditing) return;
  event.preventDefault();
  event.stopPropagation();
  undoHanziStroke();
}

function getHanziCanvasPoint(event) {
  const rect = els.hanziCanvas.getBoundingClientRect();
  const scaleX = els.hanziCanvas.width / Math.max(1, rect.width);
  const scaleY = els.hanziCanvas.height / Math.max(1, rect.height);
  const pressure = getHanziPointerPressure(event);
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
    pressure,
    pointerType: event.pointerType || "mouse",
    width: getHanziBrushWidth(pressure, event.pointerType),
    opacity: getHanziBrushOpacity(pressure),
    blur: getHanziBrushBlur(getHanziBrushWidth(pressure, event.pointerType)),
    color: getHanziInkColor(),
  };
}

function getHanziPointerPressure(event) {
  const raw = Number(event.pressure);
  if (Number.isFinite(raw) && raw > 0 && event.pointerType !== "mouse") {
    return Math.max(0.12, Math.min(1, Math.pow(raw, 0.82)));
  }
  if (Number.isFinite(raw) && raw > 0 && raw !== 0.5 && event.pointerType !== "mouse") {
    return Math.max(0.18, Math.min(0.88, raw));
  }
  return event.pointerType === "touch" ? 0.16 : 0;
}

function getHanziBrushPressureRatio(force = 0, pointerType = "mouse") {
  const pressure = Math.max(0, Math.min(1, Number(force) || 0));
  if (pointerType === "pen") return Math.max(0, Math.min(1, (pressure - 0.12) / 0.88));
  if (pointerType === "touch") return Math.max(0, Math.min(1, (pressure - 0.16) / 0.84));
  return pressure;
}

function getHanziBrushWidth(force = 0, pointerType = "mouse") {
  const baseWidth = getHanziBrushBaseWidth();
  const pressureGrowth = Math.max(0, Math.min(3, Number(hanziBrushSettings.pressureGrowth ?? 160) / 100));
  const dynamicWidth = baseWidth * (1 + getHanziBrushPressureRatio(force, pointerType) * pressureGrowth);
  return Math.max(getHanziCanvasScale(), dynamicWidth);
}

function getHanziBrushBaseWidth() {
  return Math.max(1, Number(hanziBrushSettings.size || 18)) * getHanziCanvasScale();
}

function getHanziCanvasScale() {
  if (!els.hanziCanvas) return 1;
  const rect = els.hanziCanvas.getBoundingClientRect();
  return (els.hanziCanvas.width || 1) / Math.max(1, rect.width || els.hanziCanvas.width || 1);
}

function getHanziBrushPointSpacing() {
  return Math.max(1, Number(hanziBrushSettings.dotSpacing || 4)) * getHanziCanvasScale();
}

function getHanziBrushOpacity(force = 0.56) {
  return 0.6 + Math.max(0, Math.min(1, Number(force) || 0)) * 0.4;
}

function getHanziBrushBlur(width = getHanziBrushBaseWidth()) {
  if (!hanziBrushSettings.softEdgeEnabled || hanziBrushSettings.softEdgeAmount <= 0) return 0;
  return Math.max(0, (Number(width) || 1) * (hanziBrushSettings.softEdgeAmount / 100) * 0.55);
}

function smoothHanziPoint(previous, point) {
  if (!previous) return point;
  return {
    ...point,
    pressure: previous.pressure * 0.55 + point.pressure * 0.45,
    width: previous.width * 0.58 + point.width * 0.42,
    opacity: previous.opacity * 0.5 + point.opacity * 0.5,
    blur: previous.blur * 0.5 + point.blur * 0.5,
  };
}

function interpolateHanziBrushPoint(from, to, progress) {
  const t = Math.max(0, Math.min(1, Number(progress) || 0));
  const lerp = (start, end, fallback = 0) => {
    const a = Number.isFinite(Number(start)) ? Number(start) : fallback;
    const b = Number.isFinite(Number(end)) ? Number(end) : a;
    return a + (b - a) * t;
  };
  return {
    ...to,
    x: lerp(from?.x, to?.x),
    y: lerp(from?.y, to?.y),
    pressure: lerp(from?.pressure, to?.pressure, 0.56),
    force: lerp(from?.force, to?.force, 0.56),
    width: lerp(from?.width, to?.width, getHanziBrushBaseWidth()),
    opacity: lerp(from?.opacity, to?.opacity, 1),
    blur: lerp(from?.blur, to?.blur, 0),
  };
}

function isHanziBrushStabilizerActive() {
  return Boolean(hanziBrushSettings.stabilizerEnabled && hanziBrushSettings.stabilizerAmount > 0);
}

function getHanziBrushFollowSpeed() {
  const amount = Math.max(0, Math.min(100, Number(hanziBrushSettings.stabilizerAmount || 0)));
  if (!hanziBrushSettings.stabilizerEnabled || amount <= 0) return 1;
  return Math.max(0.02, 0.82 * Math.pow(1 - amount / 100, 1.7));
}

function getHanziBrushMaxLag() {
  const amount = Math.max(0, Math.min(100, Number(hanziBrushSettings.stabilizerAmount || 0)));
  if (!hanziBrushSettings.stabilizerEnabled || amount <= 0) return 0;
  const canvasShortSide = Math.min(els.hanziCanvas?.width || 3000, els.hanziCanvas?.height || 3000);
  return Math.min(canvasShortSide * 0.22, getHanziBrushBaseWidth() * (3 + amount * 0.28));
}

function resetHanziBrushStabilizer(point = null) {
  hanziBrushStabilizerState = point && isHanziBrushStabilizerActive()
    ? {
        brushX: point.x,
        brushY: point.y,
        targetX: point.x,
        targetY: point.y,
        lastPoint: point,
        targetPoint: point,
      }
    : null;
}

function getHanziStabilizedPoint(rawPoint) {
  if (!isHanziBrushStabilizerActive()) return rawPoint;
  if (!hanziBrushStabilizerState) resetHanziBrushStabilizer(rawPoint);
  setHanziBrushTarget(rawPoint);
  return advanceHanziBrushTowardTarget().point;
}

function setHanziBrushTarget(rawPoint) {
  if (!hanziBrushStabilizerState || !rawPoint) return;
  const state = hanziBrushStabilizerState;
  const previousTarget = state.targetPoint || rawPoint;
  rawPoint.pointerDistance = Math.hypot(rawPoint.x - previousTarget.x, rawPoint.y - previousTarget.y);
  state.targetX = rawPoint.x;
  state.targetY = rawPoint.y;
  state.targetPoint = rawPoint;
}

function advanceHanziBrushTowardTarget(speed = getHanziBrushFollowSpeed()) {
  const state = hanziBrushStabilizerState;
  if (!state) return { point: null, distance: 0 };
  const rawPoint = state.targetPoint || state.lastPoint;
  let distanceBefore = Math.hypot(state.targetX - state.brushX, state.targetY - state.brushY);
  const maxLag = getHanziBrushMaxLag();
  if (maxLag > 0 && distanceBefore > maxLag) {
    const ratio = maxLag / distanceBefore;
    state.brushX = state.targetX - (state.targetX - state.brushX) * ratio;
    state.brushY = state.targetY - (state.targetY - state.brushY) * ratio;
    distanceBefore = maxLag;
  }
  state.brushX += (state.targetX - state.brushX) * speed;
  state.brushY += (state.targetY - state.brushY) * speed;
  state.lastPoint = { ...rawPoint, x: state.brushX, y: state.brushY };
  return { point: state.lastPoint, distance: distanceBefore };
}

function scheduleHanziBrushFollow() {
  if (!isHanziBrushStabilizerActive() || !hanziBrushStabilizerState || !hanziCurrentDrawStroke || hanziBrushAnimationFrame) return;
  hanziBrushAnimationFrame = window.requestAnimationFrame(runHanziBrushFollowFrame);
}

function runHanziBrushFollowFrame() {
  hanziBrushAnimationFrame = null;
  if (!isHanziBrushStabilizerActive() || !hanziBrushStabilizerState || !hanziCurrentDrawStroke) return;
  const { point, distance } = advanceHanziBrushTowardTarget();
  appendHanziDrawPoint(point);
  placeHanziBrushCursorAtCanvasPoint(point);
  if (distance > 0.8) scheduleHanziBrushFollow();
}

function cancelHanziBrushFollow() {
  if (!hanziBrushAnimationFrame) return;
  window.cancelAnimationFrame(hanziBrushAnimationFrame);
  hanziBrushAnimationFrame = null;
}

function getHanziBrushCursorPoint() {
  return hanziBrushStabilizerState?.lastPoint || null;
}

function appendHanziDrawPoint(point) {
  if (!hanziCurrentDrawStroke || !point) return null;
  const previous = hanziCurrentDrawStroke[hanziCurrentDrawStroke.length - 1] || null;
  const drawPoint = smoothHanziPoint(previous, prepareHanziBrushPoint(point, previous));
  const distance = previous ? Math.hypot(drawPoint.x - previous.x, drawPoint.y - previous.y) : 0;
  if (previous && distance < 0.2) {
    return previous;
  }
  if (!previous) {
    hanziCurrentDrawStroke.push(drawPoint);
    drawHanziBrushDot(drawPoint);
    return drawPoint;
  }
  const spacing = getHanziBrushPointSpacing();
  const steps = Math.min(120, Math.max(1, Math.ceil(distance / spacing)));
  let lastPoint = previous;
  for (let step = 1; step <= steps; step += 1) {
    const nextPoint = step === steps ? drawPoint : interpolateHanziBrushPoint(previous, drawPoint, step / steps);
    hanziCurrentDrawStroke.push(nextPoint);
    drawHanziStrokeLine(lastPoint, nextPoint);
    lastPoint = nextPoint;
  }
  return lastPoint;
}

function prepareHanziBrushPoint(point, previous = null) {
  const baseWidth = getHanziBrushBaseWidth();
  const distance = previous ? Math.hypot(point.x - previous.x, point.y - previous.y) : Number(point.pointerDistance || 0);
  const pointerDistance = Number(point.pointerDistance || 0);
  const movementForce = Math.max(distance, pointerDistance) / Math.max(baseWidth * 0.85, 1);
  const pressureForce = point.pointerType === "mouse" ? 0 : Number(point.pressure || 0);
  const forceSource = point.pointerType === "pen" ? pressureForce : Math.max(pressureForce, movementForce);
  const force = Math.max(0, Math.min(1, forceSource));
  const width = getHanziBrushWidth(force, point.pointerType);
  return {
    ...point,
    force,
    width,
    opacity: getHanziBrushOpacity(force),
    blur: getHanziBrushBlur(width),
  };
}

function beginHanziStroke(event) {
  if (!hanziCanvasContext) return;
  event.preventDefault();
  syncHanziCanvasResolution({ preserve: true });
  els.hanziCanvas.focus({ preventScroll: true });
  hanziPointerId = event.pointerId;
  els.hanziCanvas.setPointerCapture?.(event.pointerId);
  const rawPoint = getHanziCanvasPoint(event);
  hanziCurrentDrawStroke = [];
  cancelHanziBrushFollow();
  resetHanziBrushStabilizer(rawPoint);
  appendHanziDrawPoint(rawPoint);
}

function moveHanziStroke(event) {
  if (hanziPointerId !== event.pointerId || !hanziCurrentDrawStroke) return;
  event.preventDefault();
  const pointerEvents = typeof event.getCoalescedEvents === "function" ? event.getCoalescedEvents() : [event];
  if (isHanziBrushStabilizerActive()) {
    const latestEvent = pointerEvents[pointerEvents.length - 1] || event;
    if (!hanziBrushStabilizerState) resetHanziBrushStabilizer(getHanziCanvasPoint(latestEvent));
    setHanziBrushTarget(getHanziCanvasPoint(latestEvent));
    scheduleHanziBrushFollow();
    return;
  }
  pointerEvents.forEach((pointerEvent) => appendHanziDrawPoint(getHanziCanvasPoint(pointerEvent)));
}

function endHanziStroke(event) {
  if (hanziPointerId !== event.pointerId || !hanziCurrentDrawStroke) return;
  event.preventDefault();
  cancelHanziBrushFollow();
  if (hanziCurrentDrawStroke.length > 1) hanziDrawStrokes.push(hanziCurrentDrawStroke);
  hanziCurrentDrawStroke = null;
  hanziPointerId = null;
  hanziBrushStabilizerState = null;
  els.hanziCanvas.releasePointerCapture?.(event.pointerId);
  renderHanziStrokeStrip(hanziStrokeCount || activeHanziItem?.strokeCount || 0, Math.min(hanziDrawStrokes.length, Math.max(0, (hanziStrokeCount || 1) - 1)));
  if (els.hanziScoreText) els.hanziScoreText.textContent = `${hanziDrawStrokes.length} nét đã viết`;
}

function drawHanziStrokeLine(from, to) {
  if (!hanziCanvasContext) return;
  const width = Math.max(1, ((from.width || 12) + (to.width || 12)) / 2);
  const opacity = Math.max(0.6, Math.min(1, ((from.opacity ?? 1) + (to.opacity ?? 1)) / 2));
  const blur = Math.max(0, ((from.blur || 0) + (to.blur || 0)) / 2);
  const color = to.color || from.color || getHanziInkColor();
  if (blur > 0) {
    strokeHanziLineSegment(from, to, {
      color,
      width: width + blur * 1.65,
      opacity: opacity * 0.28,
      blur,
    });
  }
  strokeHanziLineSegment(from, to, {
    color,
    width,
    opacity,
    blur: blur * 0.18,
  });
  drawHanziBrushDot(to);
}

function drawHanziBrushDot(point) {
  if (!hanziCanvasContext || !point) return;
  const color = point.color || getHanziInkColor();
  const width = Math.max(1, point.width || 12);
  const opacity = Math.max(0.6, Math.min(1, point.opacity ?? 1));
  const blur = Math.max(0, point.blur || 0);
  if (blur > 0) drawHanziBrushDotLayer(point, { color, width: width + blur * 1.5, opacity: opacity * 0.22, blur });
  drawHanziBrushDotLayer(point, { color, width, opacity, blur: blur * 0.16 });
}

function strokeHanziLineSegment(from, to, options = {}) {
  if (!hanziCanvasContext) return;
  hanziCanvasContext.save();
  hanziCanvasContext.lineCap = "round";
  hanziCanvasContext.lineJoin = "round";
  hanziCanvasContext.strokeStyle = options.color || getHanziInkColor();
  hanziCanvasContext.globalAlpha = Math.max(0, Math.min(1, options.opacity ?? 1));
  hanziCanvasContext.lineWidth = Math.max(1, options.width || 1);
  if (options.blur > 0) {
    hanziCanvasContext.shadowColor = options.color || getHanziInkColor();
    hanziCanvasContext.shadowBlur = options.blur;
  }
  hanziCanvasContext.beginPath();
  hanziCanvasContext.moveTo(from.x, from.y);
  hanziCanvasContext.lineTo(to.x, to.y);
  hanziCanvasContext.stroke();
  hanziCanvasContext.restore();
}

function drawHanziBrushDotLayer(point, options = {}) {
  if (!hanziCanvasContext || !point) return;
  hanziCanvasContext.save();
  hanziCanvasContext.fillStyle = options.color || getHanziInkColor();
  hanziCanvasContext.globalAlpha = Math.max(0, Math.min(1, options.opacity ?? 1));
  if (options.blur > 0) {
    hanziCanvasContext.shadowColor = options.color || getHanziInkColor();
    hanziCanvasContext.shadowBlur = options.blur;
  }
  hanziCanvasContext.beginPath();
  hanziCanvasContext.arc(point.x, point.y, Math.max(1, (options.width || point.width || 12) / 2), 0, Math.PI * 2);
  hanziCanvasContext.fill();
  hanziCanvasContext.restore();
}

function getHanziInkColor() {
  return hanziBrushSettings.color || getComputedStyle(document.body).getPropertyValue("--text-hi").trim() || "#f4f4f5";
}

function redrawHanziCanvas() {
  if (!hanziCanvasContext || !els.hanziCanvas) return;
  hanziCanvasContext.clearRect(0, 0, els.hanziCanvas.width, els.hanziCanvas.height);
  hanziDrawStrokes.forEach((stroke) => {
    drawHanziBrushDot(stroke[0]);
    for (let index = 1; index < stroke.length; index += 1) {
      drawHanziStrokeLine(stroke[index - 1], stroke[index]);
    }
  });
}

function undoHanziStroke() {
  hanziDrawStrokes.pop();
  redrawHanziCanvas();
  if (els.hanziScoreText) els.hanziScoreText.textContent = `${hanziDrawStrokes.length} nét đã viết`;
}

function clearHanziCanvas(options = {}) {
  hanziDrawStrokes = [];
  hanziCurrentDrawStroke = null;
  hanziPointerId = null;
  cancelHanziBrushFollow();
  hanziBrushStabilizerState = null;
  hideHanziBrushCursor();
  if (hanziCanvasContext && els.hanziCanvas) hanziCanvasContext.clearRect(0, 0, els.hanziCanvas.width, els.hanziCanvas.height);
  if (!options.silent && els.hanziScoreText) els.hanziScoreText.textContent = "Đã xóa bảng viết";
}

async function gradeHanziWriting() {
  const expected = hanziStrokeCount || activeHanziItem?.strokeCount || 0;
  const drawn = hanziDrawStrokes.length;
  const coverage = Math.min(1, getHanziDrawLength() / (els.hanziCanvas?.width || 900));
  const strokeScore = expected ? Math.max(0, 100 - Math.abs(expected - drawn) * 12) : 64;
  const localScore = Math.round(Math.min(98, Math.max(20, strokeScore * 0.75 + coverage * 25)));
  if (els.hanziScoreText) els.hanziScoreText.textContent = `Điểm tạm: ${localScore}/100 · ${drawn}/${expected || "?"} nét`;

  try {
    const response = await fetch("/api/ai/hanzi-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: els.aiModelSelect?.value,
        char: activeHanziItem?.char || "",
        pinyin: activeHanziItem?.pinyin || "",
        expectedStrokes: expected,
        drawnStrokes: drawn,
        localScore,
      }),
    });
    const data = await readJsonResponse(response);
    if (!response.ok || !data.ok) throw new Error(data.error || "score failed");
    if (els.hanziScoreText) els.hanziScoreText.textContent = `AI chấm: ${data.score ?? localScore}/100 · ${data.summary || "Tiếp tục luyện nét chuẩn."}`;
  } catch {
    // Keep local score when AI is unavailable.
  }
}

function getHanziDrawLength() {
  return hanziDrawStrokes.reduce((total, stroke) => {
    for (let index = 1; index < stroke.length; index += 1) {
      total += Math.hypot(stroke[index].x - stroke[index - 1].x, stroke[index].y - stroke[index - 1].y);
    }
    return total;
  }, 0);
}

async function explainActiveHanzi() {
  const target = getHanziInsightTarget();
  if (!activeHanziItem?.char || !target) return;
  target.innerHTML = `<p>AI đang phân tích ${escapeHtml(activeHanziItem.char)}...</p>`;
  try {
    const response = await fetch("/api/ai/hanzi-explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: els.aiModelSelect?.value,
        char: activeHanziItem.char,
        pinyin: activeHanziItem.pinyin || chineseTextToLocalPinyin(activeHanziItem.char),
        meaning: activeHanziItem.meaning || "",
      }),
    });
    const data = await readJsonResponse(response);
    if (!response.ok || !data.ok) throw new Error(data.error || "explain failed");
    renderHanziInsight(data);
  } catch (error) {
    target.innerHTML = `<p>Chưa phân tích được. ${escapeHtml(error.message || "")}</p>`;
  }
}

function renderHanziInsight(data) {
  const target = getHanziInsightTarget();
  if (!target) return;
  const list = (items) => (Array.isArray(items) && items.length ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "<p>Chưa có dữ liệu.</p>");
  target.innerHTML = `
    <h4>Bộ thủ / thành phần</h4>
    ${list(data.components)}
    <h4>Ý nghĩa</h4>
    <p>${escapeHtml(data.meaning || "Đang cập nhật.")}</p>
    <h4>Cách viết</h4>
    ${list(data.strokeTips)}
    <h4>Ghép từ thường gặp</h4>
    ${list(data.combinations)}
    <h4>Mẹo nhớ</h4>
    <p>${escapeHtml(data.memoryTip || "")}</p>
  `;
}

function getHanziInsightTarget() {
  return els.hanziInsightContent || els.hanziInsight;
}

function toggleTheme() {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  applyTheme(currentTheme);
  saveTheme();
}

function applyTheme(theme) {
  const nextTheme = theme === "light" ? "light" : "dark";
  document.body.dataset.theme = nextTheme;
  if (els.themeToggleButton) {
    els.themeToggleButton.setAttribute("aria-pressed", String(nextTheme === "light"));
  }
  if (els.themeToggleText) {
    els.themeToggleText.textContent = nextTheme === "light" ? "Light" : "Dark";
  }
}

function updateEnglishStressVisibilityFromInput() {
  englishStressVisible = Boolean(els.englishStressToggle?.checked);
  saveEnglishStressVisible();
  applyEnglishStressVisibility();
}

function applyEnglishStressVisibility() {
  document.body.classList.toggle("hide-english-stress", !englishStressVisible);
  if (els.englishStressToggle) {
    els.englishStressToggle.checked = englishStressVisible;
    els.englishStressToggle.setAttribute("aria-pressed", String(englishStressVisible));
  }
}

function renderTopicFilter() {
  els.topicFilter.innerHTML = [
    '<option value="all">Mọi chủ đề</option>',
    ...topics.map((topic) => `<option value="${escapeHtml(topic)}">${escapeHtml(topic)}</option>`),
  ].join("");
}

function renderWordList() {
  const query = normalize(els.searchInput.value);
  const pos = els.posFilter.value;
  const topic = els.topicFilter.value;
  const matches = words.filter((word) => {
    const posMatch = pos === "all" || posKey(word.pos) === pos;
    const topicMatch = topic === "all" || word.topic === topic;
    const queryMatch = !query || normalize(word.searchText).includes(query);
    return posMatch && topicMatch && queryMatch;
  });

  filteredWords = matches.slice(0, 180);
  els.listTitle.textContent = topic !== "all" ? `${matches.length} từ` : query ? `Kết quả: ${matches.length}` : "Tất cả từ";
  els.wordList.innerHTML = filteredWords
    .map(
      (word) => `
        <button class="word-row ${word.id === activeWord?.id ? "active" : ""}" type="button" data-word-id="${word.id}">
          <strong ${englishHoverAttr(word.text)}>${stressWordHtml(word)}</strong>
          <span class="tiny-pos">${escapeHtml(shortPos(word.pos))}</span>
          <small>${escapeHtml(word.meaningVi || word.ipa)}</small>
        </button>
      `,
    )
    .join("");

  els.wordList.querySelectorAll(".word-row").forEach((row) => {
    row.addEventListener("click", () => selectWord(words[Number(row.dataset.wordId)]));
  });
}

function selectWord(word) {
  if (!word) return;
  activeWord = word;
  seedChineseCache(word);
  currentPlayable = { text: word.text, audio: word.audio, label: word.text };
  els.wordText.innerHTML = stressWordHtml(word);
  if (looksEnglishText(word.text)) {
    els.wordText.dataset.enHover = word.text;
  } else {
    delete els.wordText.dataset.enHover;
  }
  els.wordIpa.textContent = word.ipa || "Chưa có IPA";
  els.posBadge.textContent = word.pos;
  els.posBadge.className = `pos-badge ${posKey(word.pos)}`;
  els.wordMeaningVi.textContent = word.meaningVi || "Chưa có nghĩa tiếng Việt";
  els.wordMeta.textContent = [word.topic, word.stress, verbForms(word)].filter(Boolean).join(" · ") || "Từ vựng";
  els.usageNote.textContent = usageFromWord(word);
  els.sentenceCount.textContent = `${word.examples.length} câu`;
  els.dockTitle.innerHTML = stressWordHtml(word);
  updateDockSubtitle();
  renderWordChinese(word);
  renderSentences(word);
  loadChineseTranslations(word);
  renderAiContext();
  resetContextSentenceComposer();
  updateActionStates();
  renderWordList();
}

function renderSentences(word) {
  els.sentenceList.innerHTML = word.examples
    .map((example, index) => {
      const alignPrefix = createAlignmentPrefix("sentence");
      const zhKey = sentenceChineseKey(word, example, index);
      const zhData = getChineseData(zhKey, example.translationZh, example.pinyinZh);
      registerSemanticBlock(alignPrefix, {
        en: example.sentence || "",
        vi: example.translationVi || "",
        zh: zhData?.zh || "",
        pinyin: zhData?.pinyin || "",
      });
      const sentence = interactiveSentenceHtml(example.sentence || "", { highlight: word.text, alignPrefix });
      const chunks = (example.breakdown || [])
        .map(
          (chunk) => `
            <div class="chunk">
              <strong ${englishHoverAttr(chunk.text || "")}>${stressEnglishTextHtml(chunk.text || "")}</strong>
              <small>${escapeHtml(chunk.function || "")}</small>
              <span>${escapeHtml(chunk.meaningVi || "")}</span>
            </div>
          `,
        )
        .join("");
      return `
        <article class="sentence-card ${index === 0 ? "open" : ""}" data-semantic-id="${escapeHtml(alignPrefix)}">
          <div class="sentence-toggle" role="button" tabindex="0" aria-expanded="${index === 0 ? "true" : "false"}">
            <div class="sentence-english-row">
              <p class="sentence-en">${sentence}</p>
              ${englishToolsHtml(example.sentence || "")}
            </div>
            <p class="sentence-vi">${alignedTranslationHtml(example.translationVi || "", example.sentence || "", alignPrefix)}</p>
          </div>
          ${chineseBoxHtml(zhKey, { alignPrefix, sourceText: example.sentence || "" })}
          <div class="sentence-tools">
            <button type="button" data-speak-example="${index}">Nghe câu</button>
            <button type="button" data-practice-example="${index}">Luyện câu này</button>
          </div>
          <div class="analysis">${chunks || emptyChunks(example.segmented)}</div>
        </article>
      `;
    })
    .join("");

  els.sentenceList.querySelectorAll(".sentence-toggle").forEach((button) => {
    const toggleSentence = () => {
      const card = button.closest(".sentence-card");
      card.classList.toggle("open");
      button.setAttribute("aria-expanded", String(card.classList.contains("open")));
    };
    button.addEventListener("click", (event) => {
      if (event.target.closest(".english-tools")) return;
      toggleSentence();
    });
    button.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggleSentence();
    });
  });

  els.sentenceList.querySelectorAll("[data-speak-example]").forEach((button) => {
    button.addEventListener("click", () => playExample(word.examples[Number(button.dataset.speakExample)], word));
  });

  els.sentenceList.querySelectorAll("[data-practice-example]").forEach((button) => {
    button.addEventListener("click", () => {
      renderSentencePractice({ word, example: word.examples[Number(button.dataset.practiceExample)] });
      switchView("sentences");
    });
  });
}

function renderSentencePractice(payload) {
  if (!payload?.example) return;
  const { word, example } = payload;
  const alignPrefix = createAlignmentPrefix("practice");
  const zhKey = sentenceChineseKey(word, example, example.id || 0);
  const zhData = getChineseData(zhKey, example.translationZh, example.pinyinZh);
  els.sentencePractice.dataset.semanticId = alignPrefix;
  registerSemanticBlock(alignPrefix, {
    en: example.sentence || "",
    vi: example.translationVi || "",
    zh: zhData?.zh || "",
    pinyin: zhData?.pinyin || "",
  });
  els.sentencePractice.innerHTML = `
    <span class="practice-word">${stressWordHtml(word)} · ${escapeHtml(word.meaningVi)}</span>
    <div class="sentence-english-row">
      <p class="sentence-en">${interactiveSentenceHtml(example.sentence || "", { highlight: word.text, alignPrefix })}</p>
      ${englishToolsHtml(example.sentence || "")}
    </div>
    <p class="sentence-vi">${alignedTranslationHtml(example.translationVi || "", example.sentence || "", alignPrefix)}</p>
    ${chineseBoxHtml(zhKey, { alignPrefix, sourceText: example.sentence || "" })}
    <div class="sentence-tools">
      <button type="button" id="practiceSpeak">Nghe câu</button>
      <button type="button" id="practiceWord">Mở từ này</button>
    </div>
    <div class="analysis">${renderBreakdown(example)}</div>
  `;
  $("#practiceSpeak").addEventListener("click", () => playExample(example, word));
  $("#practiceWord").addEventListener("click", () => {
    selectWord(word);
    switchView("dictionary");
  });
  loadChineseTranslations(word);
}

function resetContextSentenceComposer() {
  if (!els.contextSentenceInput || !els.contextSentenceResult) return;
  els.contextSentenceInput.value = "";
  els.contextSentenceInput.placeholder = `Mô tả ngữ cảnh muốn dùng "${activeWord.text}"...`;
  els.contextSentenceResult.innerHTML = "";
}

async function sendContextSentence(event) {
  event.preventDefault();
  const prompt = els.contextSentenceInput?.value.trim() || "";
  if (!prompt) {
    els.contextSentenceInput?.focus();
    return;
  }

  const selectedWord = activeWord;
  setContextSentenceBusy(true);
  renderContextSentenceLoading(selectedWord);

  try {
    const response = await fetch("/api/ai/context-sentence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: els.aiModelSelect.value,
        contextPrompt: prompt,
        word: {
          text: selectedWord.text,
          ipa: selectedWord.ipa,
          pos: selectedWord.pos,
          meaningVi: selectedWord.meaningVi,
          topic: selectedWord.topic,
          v2: selectedWord.v2,
          v3: selectedWord.v3,
        },
        learningContext: buildAiContext(),
      }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "AI chưa tạo được câu");
    renderContextSentenceResult(data, selectedWord);
  } catch (error) {
    renderContextSentenceError(error);
  } finally {
    setContextSentenceBusy(false);
    checkAiStatus();
  }
}

function setContextSentenceBusy(isBusy) {
  if (!els.contextSentenceButton || !els.contextSentenceInput) return;
  els.contextSentenceButton.disabled = isBusy;
  els.contextSentenceInput.disabled = isBusy;
  els.contextSentenceButton.textContent = isBusy ? "AI đang tạo..." : "Tạo câu bằng AI";
}

function renderContextSentenceLoading(word) {
  if (!els.contextSentenceResult) return;
  els.contextSentenceResult.innerHTML = `
    <div class="context-sentence-state">
      AI đang tạo một câu tự nhiên có chứa <strong ${englishHoverAttr(word.text)}>${stressWordHtml(word)}</strong>...
    </div>
  `;
}

function renderContextSentenceError(error) {
  if (!els.contextSentenceResult) return;
  els.contextSentenceResult.innerHTML = `
    <div class="context-sentence-state error">
      Chưa tạo được câu: ${escapeHtml(error.message || "AI chưa phản hồi")}
    </div>
  `;
}

function renderContextSentenceResult(data, word) {
  if (!els.contextSentenceResult) return;
  const sentence = String(data.en || data.sentence || "").trim();
  const vi = String(data.vi || data.translationVi || "").trim();
  const zh = String(data.zh || data.chinese || "").trim();
  const pinyin = normalizePinyinForDisplay(data.pinyin || "");
  const grammar = String(data.grammarVi || data.noteVi || "").trim();
  const alignPrefix = createAlignmentPrefix("generated");
  registerSemanticBlock(alignPrefix, { en: sentence, vi, zh, pinyin });

  els.contextSentenceResult.innerHTML = `
    <article class="sentence-card generated-sentence open" data-semantic-id="${escapeHtml(alignPrefix)}">
      <div class="generated-label">
        <span>AI sentence</span>
        <strong ${englishHoverAttr(word.text)}>${stressWordHtml(word)}</strong>
      </div>
      <div class="sentence-english-row">
        <p class="sentence-en">${interactiveSentenceHtml(sentence, { highlight: word.text, alignPrefix })}</p>
        ${englishToolsHtml(sentence, { voice: true })}
      </div>
      ${vi ? `<p class="sentence-vi">${alignedTranslationHtml(vi, sentence, alignPrefix)}</p>` : ""}
      ${
        zh
          ? `
            <div class="zh-box">
              <button class="zh-speak" type="button" data-zh-text="${escapeHtml(zh)}" title="Nghe tiếng Trung" aria-label="Nghe tiếng Trung">▶</button>
              <div>
                <strong>${interactiveChineseHtml(zh, { alignPrefix, sourceText: sentence })}</strong>
                <small>${alignedPinyinHtml(pinyin, { alignPrefix, sourceText: sentence, zhText: zh })}</small>
              </div>
            </div>
          `
          : ""
      }
      <div class="sentence-tools">
        <button type="button" data-context-sentence-speak="${escapeHtml(sentence)}">Nghe câu</button>
        <button type="button" data-context-sentence-practice="${escapeHtml(sentence)}">Đưa vào luyện câu</button>
      </div>
      ${grammar ? `<div class="generated-note">${escapeHtml(grammar)}</div>` : ""}
    </article>
  `;
}

function handleContextSentenceActionClick(event) {
  const speakButton = event.target.closest("[data-context-sentence-speak]");
  if (speakButton) {
    speakEnglish(speakButton.dataset.contextSentenceSpeak || "");
    return;
  }

  const practiceButton = event.target.closest("[data-context-sentence-practice]");
  if (!practiceButton) return;
  renderSentencePractice({
    word: activeWord,
    example: {
      sentence: practiceButton.dataset.contextSentencePractice || "",
      translationVi: els.contextSentenceResult?.querySelector(".sentence-vi")?.textContent || "",
      breakdown: [],
      segmented: [],
    },
  });
  switchView("sentences");
}

function renderReview() {
  const queue = words.filter((word) => storage.status[word.id] === "learning" || storage.bookmarks.includes(word.id));
  els.reviewCount.textContent = `${queue.length} từ`;
  if (!queue.length) {
    els.reviewBox.innerHTML = `
      <div class="review-front">
        <strong>Chưa có từ cần ôn</strong>
        <p>Đánh dấu “Cần ôn lại” hoặc lưu từ để tạo hàng chờ ôn tập.</p>
      </div>
    `;
    return;
  }

  const word = queue[Math.floor(Date.now() / 60000) % queue.length];
  els.reviewBox.innerHTML = `
    <div class="review-front">
      <strong ${englishHoverAttr(word.text)}>${stressWordHtml(word)}</strong>
      <span class="ipa">${escapeHtml(word.ipa)}</span>
      <p id="reviewAnswer" class="meaning-vi hidden">${escapeHtml(word.meaningVi)}</p>
    </div>
    <div class="review-actions">
      <button type="button" id="showReviewAnswer">Hiện nghĩa</button>
      <button type="button" id="reviewAgain">Ôn lại sau</button>
      <button type="button" id="reviewKnown">Đã thuộc</button>
      <button type="button" id="reviewSpeak">Nghe từ</button>
    </div>
  `;
  $("#showReviewAnswer").addEventListener("click", () => $("#reviewAnswer").classList.remove("hidden"));
  $("#reviewAgain").addEventListener("click", () => setStatus(word.id, "learning"));
  $("#reviewKnown").addEventListener("click", () => setStatus(word.id, "known"));
  $("#reviewSpeak").addEventListener("click", () => playWord(word));
}

function setDictation(payload) {
  if (!payload?.example) return;
  activeDictation = payload;
  els.dictationInput.value = "";
  els.dictationResult.textContent = "Sẵn sàng. Bấm nghe câu rồi gõ lại.";
}

function checkDictation() {
  if (!activeDictation?.example) return;
  const expected = cleanForCompare(activeDictation.example.sentence);
  const actual = cleanForCompare(els.dictationInput.value);
  const score = similarity(expected, actual);
  els.dictationResult.innerHTML = `
    <div><span class="${score > 0.82 ? "ok" : "miss"}">Độ khớp: ${Math.round(score * 100)}%</span></div>
    <div>Đáp án: ${escapeHtml(activeDictation.example.sentence)}</div>
    <div>${escapeHtml(activeDictation.example.translationVi || "")}</div>
  `;
}

function showDictationAnswer() {
  if (!activeDictation?.example) return;
  els.dictationResult.innerHTML = `
    <div>${escapeHtml(activeDictation.example.sentence)}</div>
    <div>${escapeHtml(activeDictation.example.translationVi || "")}</div>
  `;
}

function switchView(view) {
  activeView = view;
  const isHanziView = view === "hanzi";
  const isMyVocabView = view === "myVocab";
  const isChatView = view === "chat";
  document.body.classList.toggle("hanzi-view-active", isHanziView);
  document.body.classList.toggle("my-vocab-view-active", isMyVocabView);
  document.body.classList.toggle("chat-view-active", isChatView);
  $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  $$(".view").forEach((panel) => panel.classList.add("hidden"));
  if (!isHanziView) $(`#${view}View`)?.classList.remove("hidden");
  if (view === "review") renderReview();
  if (view === "chat") checkAiStatus();
  if (view === "progress") renderProgress();
  if (isMyVocabView) renderMyVocabModule();
  if (isHanziView) {
    renderHanziPracticeQueue();
    window.setTimeout(() => {
      renderHanziWriter();
      els.hanziPinyinInput?.focus();
    }, 0);
  }
}

async function checkAiStatus() {
  if (!els.aiStatus) return;
  els.aiStatus.textContent = "Đang kiểm tra...";
  els.aiStatus.className = "ai-status";
  try {
    const response = await fetch("/api/ai/status");
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "AI offline");
    activeAiProvider = data.provider || "ollama";
    els.aiStatus.textContent = `Online · ${data.models.length || 0} model`;
    els.aiStatus.classList.add("online");
    {
      const providerLabel = activeAiProvider === "cloud" ? "Cloud AI" : "Ollama";
      els.aiStatus.textContent = `Online · ${providerLabel} · ${data.models.length || 0} model`;
    }
    if (data.models?.length) {
      syncModelOptions(data.models);
    }
  } catch {
    els.aiStatus.textContent = "Offline · mở Ollama";
    els.aiStatus.textContent = "Offline · kiểm tra AI";
    els.aiStatus.classList.add("offline");
  }
}

function syncModelOptions(models) {
  const current = els.aiModelSelect.value;
  els.aiModelSelect.innerHTML = "";
  models.forEach((model) => {
    const option = document.createElement("option");
    option.value = model.name;
    option.textContent = model.name;
    els.aiModelSelect.append(option);
  });
  if (models.some((model) => model.name === current)) {
    els.aiModelSelect.value = current;
  } else if (models[0]?.name) {
    els.aiModelSelect.value = models[0].name;
  }
  els.aiModelSelect.disabled = !models.length;
  els.sendChatButton.disabled = !models.length;
}

function renderAiContext() {
  if (!els.aiContextWord) return;
  els.aiContextWord.textContent = "Chat tự do";
  els.aiContextMeaning.textContent = "Không dùng ngữ cảnh từ vựng đang mở.";
  els.aiContextExamples.innerHTML = `
    <div class="context-example">
      AI chỉ căn cứ nội dung bạn đang chat.
      <small>Các chức năng tạo câu trong phần từ vựng vẫn dùng từ đang chọn.</small>
    </div>
  `;
  return;
  els.aiContextWord.textContent = activeWord.text;
  els.aiContextMeaning.textContent = [activeWord.ipa, activeWord.pos, activeWord.meaningVi].filter(Boolean).join(" · ");
  els.aiContextExamples.innerHTML = activeWord.examples
    .slice(0, 2)
    .map(
      (example) => `
        <div class="context-example">
          ${escapeHtml(example.sentence || "")}
          <small>${escapeHtml(example.translationVi || "")}</small>
        </div>
      `,
    )
    .join("");
}

function renderChatIntro() {
  chatHistory = [];
  els.chatMessages.innerHTML = `
    <div class="chat-message system">Chat AI tự do. AI không lấy ngữ cảnh từ kho từ vựng; chỉ dựa vào nội dung bạn đang trao đổi.</div>
  `;
  return;
  els.chatMessages.innerHTML = `
    <div class="chat-message system">AI sẽ dùng từ đang mở, nghĩa tiếng Việt và câu ví dụ làm ngữ cảnh. Bạn có thể hỏi cách dùng, nhờ tạo quiz, hoặc yêu cầu giải thích ngữ pháp.</div>
  `;
}

function loadMyVocabItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(MY_VOCAB_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.map((item) => normalizeMyVocabItem(item)).filter((item) => item.pinyin || item.zh || item.meaningVi);
  } catch {
    return [];
  }
}

function saveMyVocabItems() {
  localStorage.setItem(MY_VOCAB_KEY, JSON.stringify(myVocabItems.slice(0, 400)));
  syncMyVocabWords();
  ensureMyVocabTopic();
  renderWordList();
  updateStats();
}

function loadVocabLearningStatus() {
  try {
    return JSON.parse(localStorage.getItem(VOCAB_GRAPH_STATUS_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveVocabLearningStatus() {
  localStorage.setItem(VOCAB_GRAPH_STATUS_KEY, JSON.stringify(vocabLearningStatus));
}

function normalizeMyVocabItem(item = {}) {
  const pinyin = normalizePinyinForDisplay(item.pinyin || item.pinyinZh || "");
  const zh = String(item.zh || item.textZh || item.meaningZh || "").trim();
  const meaningVi = String(item.meaningVi || item.vi || "").trim();
  const expansion = COMMON_MY_VOCAB_EXPANSIONS[zh] || {};
  const id = String(item.id || `my_${Date.now().toString(36)}_${slugifyWord(zh || pinyin || meaningVi)}`).trim();
  const rawExamples = (item.examples || []).filter((example) => {
    if (!containsHan(zh)) return true;
    return containsHan(example.zh || example.sentenceZh || example.sentence || "");
  });
  const normalized = {
    id,
    zh,
    pinyin,
    meaningVi,
    englishMeaning: String(item.englishMeaning || item.en || expansion.englishMeaning || "").trim(),
    source: String(item.source || "manual").trim(),
    savedAt: Number(item.savedAt || Date.now()),
    updatedAt: Number(item.updatedAt || Date.now()),
    aiState: item.aiState || "ready",
    examples: normalizeMyVocabExamples([...rawExamples, ...(expansion.examples || [])], { zh, pinyin, meaningVi }),
    components: normalizeMyVocabComponents(item.components || item.radicals || expansion.components || [], { zh }),
    related: [],
    similar: [],
  };
  normalized.related = filterValidatedMyVocabLinks(
    uniqueLinkedWords([...normalizeMyVocabLinkedWords(item.related || []), ...normalizeMyVocabLinkedWords(expansion.related || [])]),
    normalized,
    "related",
  );
  normalized.similar = filterValidatedMyVocabLinks(
    uniqueLinkedWords([...normalizeMyVocabLinkedWords(item.similar || []), ...normalizeMyVocabLinkedWords(expansion.similar || [])]),
    normalized,
    "similar",
  );
  normalized.examples = ensureFiveMyVocabExamples(normalized.examples, normalized);
  if (!normalized.components.length) normalized.components = createFallbackMyVocabComponents(normalized);
  return normalized;
}

function inferHanziFromPinyin(pinyin = "") {
  const normalized = normalizePinyinForDisplay(pinyin || "");
  if (!normalized) return "";
  const candidate = getHanziCandidatesFromInput(normalized)[0]?.text || "";
  return containsHan(candidate) ? candidate : "";
}

function ensureFiveMyVocabExamples(examples = [], item = {}) {
  const fallback = createFallbackMyVocabExamples(item);
  const seen = new Set();
  return [...examples, ...fallback]
    .filter((example) => example.zh || example.pinyin || example.vi)
    .filter((example) => {
      const key = cleanForCompare([example.zh, example.pinyin, example.vi].filter(Boolean).join(" "));
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, containsHan(item.zh || "") ? 5 : Math.max(1, examples.length || fallback.length));
}

function normalizeMyVocabExamples(examples = [], item = {}) {
  return examples
    .map((example) => {
      const zh = String(example.zh || example.sentenceZh || example.sentence || "").trim();
      const pinyin = normalizePinyinForDisplay(example.pinyin || example.pinyinZh || "");
      const vi = String(example.vi || example.translationVi || example.meaningVi || "").trim();
      const structure = normalizeMyVocabStructure(example.structure || example.breakdown || [], item);
      return { zh, pinyin, vi, structure };
    })
    .filter((example) => example.zh || example.pinyin || example.vi)
    .slice(0, 8);
}

function normalizeMyVocabStructure(parts = [], item = {}) {
  return parts
    .map((part) => ({
      zh: String(part.zh || part.textZh || part.text || "").trim(),
      pinyin: normalizePinyinForDisplay(part.pinyin || part.pinyinZh || ""),
      vi: String(part.vi || part.meaningVi || part.meaning || "").trim(),
      role: String(part.role || part.function || "Thành phần").trim(),
    }))
    .filter((part) => part.zh || part.pinyin || part.vi)
    .slice(0, 12);
}

function normalizeMyVocabComponents(components = [], item = {}) {
  return components
    .map((component) => ({
      char: String(component.char || component.textZh || component.zh || "").trim(),
      pinyin: normalizePinyinForDisplay(component.pinyin || component.pinyinZh || ""),
      radical: String(component.radical || "").trim(),
      meaningVi: String(component.meaningVi || component.meaning || "").trim(),
      components: Array.isArray(component.components)
        ? component.components.map(formatMyVocabComponentPart).filter(Boolean).slice(0, 6)
        : [],
      strokeCount: Number(component.strokeCount || component.strokes || 0),
      writingTip: String(component.writingTip || component.tip || "").trim(),
    }))
    .filter((component) => component.char || component.meaningVi)
    .slice(0, 12);
}

function normalizeMyVocabLinkedWords(items = []) {
  return items
    .map((item) => {
      const zh = String(item.zh || item.textZh || item.meaningZh || "").trim();
      const pinyin = normalizePinyinForDisplay(item.pinyin || item.pinyinZh || "");
      return {
        id: String(item.id || "").trim(),
        zh,
        pinyin,
        meaningVi: String(item.meaningVi || item.vi || "").trim(),
        englishMeaning: String(item.englishMeaning || item.en || item.english || "").trim(),
        relation: String(item.relation || item.relationType || "Liên quan").trim(),
        relationType: String(item.relationType || item.type || "").trim(),
        examples: normalizeMyVocabExamples(item.examples || [], { ...item, zh, pinyin }),
        components: normalizeMyVocabComponents(item.components || [], { ...item, zh, pinyin }),
        similar: [],
        related: [],
      };
    })
    .filter((item) => containsHan(item.zh))
    .slice(0, 12);
}

function filterValidatedMyVocabLinks(items = [], source = {}, group = "related") {
  if (!containsHan(source.zh || "")) return [];
  return uniqueLinkedWords(items)
    .filter((item) => isValidMyVocabLink(item, source, group))
    .slice(0, group === "similar" ? 8 : 10);
}

function formatMyVocabComponentPart(entry) {
  if (!entry) return "";
  if (typeof entry === "string") return entry.trim();
  if (typeof entry === "object") {
    return [
      entry.char || entry.zh || entry.textZh || entry.component || entry.name || "",
      entry.meaningVi || entry.meaning || entry.vi || "",
    ]
      .map((part) => String(part || "").trim())
      .filter(Boolean)
      .join(" - ");
  }
  return String(entry).trim();
}

function isValidMyVocabLink(item = {}, source = {}, group = "related") {
  if (!containsHan(item.zh || "")) return false;
  if (source.zh && cleanHanText(item.zh) === cleanHanText(source.zh)) return false;

  const relation = normalizeRelationText([item.relationType, item.relation, item.meaningVi, item.englishMeaning].filter(Boolean).join(" "));
  if (isWeakRelationText(relation)) return false;

  const hasMeaningProof = hasMeaningRelationProof(relation, item, source);
  const hasStructureProof = hasStructureRelationProof(relation, item, source);
  const hasUsageProof = /\b(usage|context|grammar|collocation|topic|same situation)\b/.test(relation) || /cách dùng|ngữ cảnh|ngữ pháp|chủ đề|tình huống/.test(relation);
  const hasSoundProof =
    /\b(sound|pronunciation|pinyin|tone)\b/.test(relation) || /âm|phát âm|pinyin|thanh điệu/.test(relation);

  if (group === "similar") return hasStructureProof || (hasSoundProof && relation.length > 18);
  return hasMeaningProof || hasStructureProof || hasUsageProof || (hasSoundProof && relation.length > 18);
}

function cleanHanText(text = "") {
  return [...String(text || "")].filter((char) => containsHan(char)).join("");
}

function normalizeRelationText(text = "") {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isWeakRelationText(text = "") {
  if (!text) return true;
  return /^(lien quan|gan giong|gan am|cung chu han|same pinyin|similar pinyin|related|similar)$/i.test(text.trim());
}

function hasMeaningRelationProof(relation, item = {}, source = {}) {
  if (/\b(meaning|semantic|synonym|antonym|opposite|same field|category)\b/.test(relation)) return true;
  if (/nghia|dong nghia|trai nghia|ngu nghia|truong nghia|nhom nghia/.test(relation)) return true;
  const sourceMeaning = cleanForCompare(source.meaningVi || "");
  const itemMeaning = cleanForCompare(item.meaningVi || "");
  return Boolean(sourceMeaning && itemMeaning && similarity(sourceMeaning, itemMeaning) >= 0.45);
}

function hasStructureRelationProof(relation, item = {}, source = {}) {
  if (/\b(structure|component|radical|character|same character|written form|writing)\b/.test(relation)) return true;
  if (/cau truc|bo thu|thanh phan|cung chu|chu han|mat chu|cach viet|net viet/.test(relation)) return true;
  if (!source.zh || !item.zh) return false;
  const sourceChars = new Set([...cleanHanText(source.zh)]);
  return [...cleanHanText(item.zh)].some((char) => sourceChars.has(char));
}

function syncMyVocabWords() {
  words.splice(baseWordCount, Math.max(0, words.length - baseWordCount));
  myVocabItems.forEach((item) => {
    words.push(createWordFromMyVocabItem(item, words.length));
  });
}

function createWordFromMyVocabItem(item, index) {
  const text = item.zh || item.pinyin || item.meaningVi || "Từ của tôi";
  const examples = item.examples.map((example, exampleIndex) => ({
    id: exampleIndex + 1,
    sentence: example.zh || item.zh || item.pinyin,
    translationVi: example.vi || item.meaningVi,
    translationZh: example.zh || item.zh,
    pinyinZh: example.pinyin || item.pinyin,
    segmented: (example.structure || []).map((part) => part.zh || part.pinyin || part.vi).filter(Boolean),
    breakdown: (example.structure || []).map((part) => ({
      text: part.zh || part.pinyin,
      function: part.role || "Thành phần",
      meaningVi: part.vi || "",
    })),
  }));

  return {
    id: index,
    customVocabId: item.id,
    isMyVocab: true,
    text,
    ipa: item.pinyin || "",
    stress: "Từ vựng tự lưu",
    pos: "中文",
    meaningVi: item.meaningVi || "",
    meaningZh: item.zh || "",
    pinyinZh: item.pinyin || "",
    topic: "Từ vựng của tôi",
    topicId: "my_vocabulary",
    mainCategory: "Tiếng Trung",
    v2: "",
    v3: "",
    audio: "",
    examples,
    searchText: [text, item.zh, item.pinyin, item.meaningVi, item.englishMeaning, ...examples.flatMap((example) => [example.sentence, example.translationVi])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  };
}

function ensureMyVocabTopic() {
  if (!myVocabItems.length || topics.includes("Từ vựng của tôi")) return;
  topics.push("Từ vựng của tôi");
  topics.sort((a, b) => a.localeCompare(b, "vi"));
  const currentTopic = els.topicFilter?.value || "all";
  renderTopicFilter();
  if ([...els.topicFilter.options].some((option) => option.value === currentTopic)) {
    els.topicFilter.value = currentTopic;
  }
}

function handleMyVocabPinyinInputChange() {
  normalizeToneNumberAtCursor(els.myVocabPinyinInput, true);
  normalizeAllToneNumbersInInput(els.myVocabPinyinInput, true);
  myVocabDraftHanzi = "";
  renderMyVocabTypingPreview();
}

function renderMyVocabTypingPreview() {
  if (!els.myVocabTypingPreview) return;
  const pinyin = normalizePinyinForDisplay(els.myVocabPinyinInput?.value || "");
  const meaning = String(els.myVocabMeaningInput?.value || "").trim();
  const candidate = myVocabDraftHanzi ? { text: myVocabDraftHanzi, pinyin } : null;
  if (!pinyin && !meaning && !candidate?.text) {
    els.myVocabTypingPreview.innerHTML = `<span>Gõ pinyin, thêm nghĩa Việt, rồi lưu.</span>`;
    return;
  }

  els.myVocabTypingPreview.innerHTML = `
    <div><strong>Pinyin</strong><span>${escapeHtml(pinyin || "Chưa có")}</span></div>
    <div><strong>Chữ Hán</strong><span>${escapeHtml(candidate?.text || "AI sẽ tạo khi lưu nếu đủ chắc")}</span></div>
    <div><strong>Nghĩa Việt</strong><span>${escapeHtml(meaning || "Bạn tự nhập nghĩa ở ô trên")}</span></div>
  `;
}

async function handleMyVocabSubmit(event) {
  event.preventDefault();
  const pinyin = normalizePinyinForDisplay(els.myVocabPinyinInput?.value || "");
  const meaningVi = String(els.myVocabMeaningInput?.value || "").trim();
  if (!pinyin || !meaningVi) {
    if (els.myVocabSaveState) els.myVocabSaveState.textContent = "Cần pinyin và nghĩa Việt";
    return;
  }

  const candidate = myVocabDraftHanzi ? { text: myVocabDraftHanzi } : null;
  const existing = findExistingMyVocabItem({ pinyin, meaningVi, zh: candidate?.text || "" });
  if (existing) {
    activeMyVocabId = existing.id;
    activeMyVocabNodeKey = "";
    myVocabDraftHanzi = "";
    if (els.myVocabSaveState) els.myVocabSaveState.textContent = "Từ này đã có, đang mở lại";
    renderMyVocabModule();
    return;
  }

  const item = createMyVocabItemFromInput({ pinyin, meaningVi, zh: candidate?.text || "" });
  upsertMyVocabItem(item);
  activeMyVocabId = item.id;
  activeMyVocabNodeKey = "";
  myVocabDraftHanzi = "";
  els.myVocabPinyinInput.value = "";
  els.myVocabMeaningInput.value = "";
  saveMyVocabItems();
  renderMyVocabModule();
  enrichMyVocabItem(item.id);
}

function createMyVocabItemFromInput({ pinyin, meaningVi, zh = "", source = "manual" }) {
  const normalizedPinyin = normalizePinyinForDisplay(pinyin || "");
  const normalizedZh = String(zh || "").trim();
  const existing = findExistingMyVocabItem({ pinyin: normalizedPinyin, zh: normalizedZh, meaningVi });
  const item = normalizeMyVocabItem({
    id: existing?.id || `my_${Date.now().toString(36)}_${slugifyWord(normalizedZh || normalizedPinyin || meaningVi)}`,
    zh: normalizedZh,
    pinyin: normalizedPinyin,
    meaningVi,
    source,
    savedAt: existing?.savedAt || Date.now(),
    updatedAt: Date.now(),
    aiState: "pending",
  });
  item.related = filterValidatedMyVocabLinks([...(item.related || []), ...(existing?.related || [])], item, "related");
  item.similar = filterValidatedMyVocabLinks([...(item.similar || []), ...(existing?.similar || [])], item, "similar");
  return item;
}

function findExistingMyVocabItem({ pinyin, zh, meaningVi }) {
  const pinyinKey = pinyinToneSignature(pinyin || "");
  const zhKey = cleanForCompare(zh || "");
  const meaningKey = cleanForCompare(meaningVi || "");
  return myVocabItems.find((item) => {
    if (zhKey && cleanForCompare(item.zh || "") === zhKey) return true;
    if (!pinyinKey || pinyinToneSignature(item.pinyin || "") !== pinyinKey) return false;
    const itemMeaningKey = cleanForCompare(item.meaningVi || "");
    if (!meaningKey || !itemMeaningKey) return true;
    return itemMeaningKey.includes(meaningKey) || meaningKey.includes(itemMeaningKey) || similarity(meaningKey, itemMeaningKey) >= 0.55;
  });
}

function upsertMyVocabItem(item) {
  const index = myVocabItems.findIndex((entry) => entry.id === item.id);
  if (index >= 0) {
    myVocabItems[index] = normalizeMyVocabItem({ ...myVocabItems[index], ...item, updatedAt: Date.now() });
  } else {
    myVocabItems.unshift(normalizeMyVocabItem(item));
  }
}

async function enrichMyVocabItem(itemId) {
  const item = myVocabItems.find((entry) => entry.id === itemId);
  if (!item) return;
  setMyVocabAiState(itemId, "Đang nhờ AI bổ sung...");
  try {
    const response = await fetch("/api/ai/my-vocab-enrich", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MY_VOCAB_ENRICH_MODEL,
        pinyin: item.pinyin,
        zh: item.zh,
        meaningVi: item.meaningVi,
      }),
    });
    const data = await readJsonResponse(response);
    if (!response.ok || !data.ok) throw new Error(data.error || "Không enrich được");
    mergeMyVocabEnrichment(itemId, data.item || data);
    const updated = myVocabItems.find((entry) => entry.id === itemId);
    setMyVocabAiState(itemId, updated?.zh ? "AI đã bổ sung" : "AI chưa đủ chắc để tạo chữ Hán");
  } catch {
    setMyVocabAiState(itemId, "Đã lưu, AI chưa bổ sung");
  }
}

function setMyVocabAiState(itemId, state) {
  const item = myVocabItems.find((entry) => entry.id === itemId);
  if (item) {
    item.aiState = state;
    saveMyVocabItems();
  }
  if (els.myVocabSaveState) els.myVocabSaveState.textContent = state;
  renderMyVocabModule();
}

function mergeMyVocabEnrichment(itemId, enrichment = {}) {
  const index = myVocabItems.findIndex((entry) => entry.id === itemId);
  if (index < 0) return;
  const current = myVocabItems[index];
  const incomingPinyin = normalizePinyinForDisplay(enrichment.pinyin || enrichment.pinyinZh || "");
  const pinyinMatches = !incomingPinyin || pinyinToneMatches(current.pinyin, incomingPinyin);
  const next = normalizeMyVocabItem({
    ...current,
    zh: current.zh || (pinyinMatches ? enrichment.zh || enrichment.textZh || "" : ""),
    pinyin: current.pinyin,
    meaningVi: current.meaningVi,
    englishMeaning: enrichment.englishMeaning || enrichment.en || current.englishMeaning,
    examples: normalizeMyVocabExamples(enrichment.examples || [], current).length
      ? normalizeMyVocabExamples(enrichment.examples || [], current)
      : current.examples,
    components: normalizeMyVocabComponents(enrichment.components || enrichment.radicals || [], current).length
      ? normalizeMyVocabComponents(enrichment.components || enrichment.radicals || [], current)
      : current.components,
    related: uniqueLinkedWords([...normalizeMyVocabLinkedWords(enrichment.related || []), ...current.related]),
    similar: uniqueLinkedWords([...normalizeMyVocabLinkedWords(enrichment.similar || []), ...current.similar]),
    aiState: "ready",
    updatedAt: Date.now(),
  });
  if (next.zh && incomingPinyin && !pinyinMatches) next.zh = current.zh;
  myVocabItems[index] = next;
  saveMyVocabItems();
  renderMyVocabModule();
}

function renderMyVocabModule() {
  renderMyVocabTypingPreview();
  renderMyVocabSavedList();
  renderMyVocabGraph();
  renderMyVocabDetail();
  if (els.myVocabCount) {
    els.myVocabCount.textContent = `${myVocabItems.length.toLocaleString("vi-VN")} từ đã lưu`;
  }
}

function renderMyVocabSavedList() {
  if (!els.myVocabSavedList) return;
  if (!myVocabItems.length) {
    els.myVocabSavedList.innerHTML = `<p class="empty-state">Chưa có từ nào. Hãy lưu từ đầu tiên bằng pinyin.</p>`;
    return;
  }

  els.myVocabSavedList.innerHTML = myVocabItems
    .map(
      (item) => `
        <div class="my-vocab-saved-row ${item.id === activeMyVocabId ? "active" : ""}">
          <button class="my-vocab-saved-item" type="button" data-my-vocab-id="${escapeHtml(item.id)}">
            <strong>${escapeHtml(item.zh || item.pinyin)}</strong>
            <span>${escapeHtml(item.pinyin || "Chưa có pinyin")}</span>
            <small>${escapeHtml(item.meaningVi || "Chưa có nghĩa")}</small>
          </button>
          <button
            class="my-vocab-delete-item"
            type="button"
            data-my-vocab-delete="${escapeHtml(item.id)}"
            title="Xóa từ"
            aria-label="Xóa ${escapeHtml(item.zh || item.pinyin || "từ này")}"
          >×</button>
        </div>
      `,
    )
    .join("");
}

function renderMyVocabGraph() {
  if (!els.myVocabGraphCanvas) return;
  const activeItem = getActiveMyVocabItem();
  if (!activeItem) {
    const starter = getStarterVocabGraph();
    els.myVocabGraphCanvas.innerHTML = renderStarterGraphHtml(starter);
    return;
  }

  const nodes = buildMyVocabGraphNodes(activeItem);
  const centerLabel = activeItem.zh || activeItem.pinyin || "词";
  const centerSub = [normalizePinyinForDisplay(activeItem.pinyin), activeItem.meaningVi].filter(Boolean).join(" · ");
  const edges = nodes
    .map((node) => {
      const pos = VOCAB_NODE_POSITIONS[node.position] || VOCAB_NODE_POSITIONS.right;
      const selected = node.key === activeMyVocabNodeKey;
      return `<path class="${selected ? "selected" : ""}" d="M50 46 Q${(50 + pos.x) / 2} ${(46 + pos.y) / 2 - 8} ${pos.x} ${pos.y}" />`;
    })
    .join("");
  const nodeHtml = nodes
    .map((node) => {
      const pos = VOCAB_NODE_POSITIONS[node.position] || VOCAB_NODE_POSITIONS.right;
      const item = node.item;
      return `
        <button
          class="vocab-graph-node ${node.key === activeMyVocabNodeKey ? "selected" : ""} ${node.locked ? "locked" : ""}"
          type="button"
          style="--x:${pos.x}%; --y:${pos.y}%;"
          data-my-vocab-node-key="${escapeHtml(node.key)}"
        >
          <span>${escapeHtml(item.zh || "Từ liên quan")}</span>
          <small>${escapeHtml([normalizePinyinForDisplay(item.pinyin), item.englishMeaning || item.meaningVi].filter(Boolean).join(" · "))}</small>
        </button>
      `;
    })
    .join("");

  els.myVocabGraphCanvas.innerHTML = `
    <svg class="vocab-graph-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>
    <button class="vocab-graph-center" type="button" data-my-vocab-id="${escapeHtml(activeItem.id)}">
      <strong>${escapeHtml(centerLabel)}</strong>
      <span>${escapeHtml(centerSub || "Từ trung tâm")}</span>
      <em>${escapeHtml(getMyVocabStatusLabel(activeItem.id))}</em>
    </button>
    ${nodeHtml}
  `;
}

function renderStarterGraphHtml(graph) {
  if (!graph) {
    return `
      <div class="my-vocab-empty-graph">
        <strong>词</strong>
        <span>Lưu từ đầu tiên để tạo bản đồ từ vựng của riêng bạn.</span>
      </div>
    `;
  }

  const nodes = (graph.nodes || []).slice(0, 8);
  const edges = nodes
    .map((node, index) => {
      const pos = VOCAB_NODE_POSITIONS[node.position] || VOCAB_NODE_POSITIONS[VOCAB_NODE_POSITION_ORDER[index % VOCAB_NODE_POSITION_ORDER.length]];
      return `<path d="M50 46 Q${(50 + pos.x) / 2} ${(46 + pos.y) / 2 - 8} ${pos.x} ${pos.y}" />`;
    })
    .join("");
  const nodeHtml = nodes
    .map((node, index) => {
      const pos = VOCAB_NODE_POSITIONS[node.position] || VOCAB_NODE_POSITIONS[VOCAB_NODE_POSITION_ORDER[index % VOCAB_NODE_POSITION_ORDER.length]];
      return `
        <button class="vocab-graph-node starter" type="button" style="--x:${pos.x}%; --y:${pos.y}%;" disabled>
          <span>${escapeHtml(node.meaningZh || node.text || node.wordId)}</span>
          <small>${escapeHtml(node.meaningVi || normalizePinyinForDisplay(node.pinyinZh || "") || node.relationType || "")}</small>
        </button>
      `;
    })
    .join("");
  const center = graph.center || {};
  return `
    <svg class="vocab-graph-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>
    <div class="vocab-graph-center starter">
      <strong>${escapeHtml(center.textZh || center.meaningZh || center.text || graph.title || "词")}</strong>
      <span>${escapeHtml(normalizePinyinForDisplay(center.pinyinZh || "") || center.meaningVi || "Graph mẫu")}</span>
      <em>Thêm từ của bạn để bắt đầu</em>
    </div>
    ${nodeHtml}
  `;
}

function getStarterVocabGraph() {
  const manual = resolveGraph(vocabGraphs[0], wordIndex);
  if (manual) return manual;
  const firstTopicId = words.find((word) => word.topicId)?.topicId || "";
  return resolveGraph(createTopicGraphFromWords(firstTopicId, appData), wordIndex);
}

function renderMyVocabDetail() {
  if (!els.myVocabDetailPanel) return;
  const detail = getMyVocabSelectedDetail();
  if (!detail) {
    els.myVocabDetailPanel.innerHTML = `
      <div class="my-vocab-empty-detail">
        <h3>Chưa có từ vựng của tôi</h3>
        <p>Nhập pinyin và nghĩa tiếng Việt ở panel bên phải. Sau khi lưu, app sẽ tạo graph, câu ví dụ, bộ thủ và từ liên quan.</p>
      </div>
    `;
    return;
  }

  const item = detail.item;
  const status = getMyVocabStatusLabel(item.id || detail.key || item.zh || item.pinyin);
  const components = renderMyVocabComponents(item);
  const examples = renderMyVocabExamples(item);
  const related = renderMyVocabLinkedSection("Từ liên quan", item.related || [], "related");
  const similar = renderMyVocabLinkedSection("Từ gần giống", item.similar || [], "similar");
  const canSpeak = containsHan(item.zh || "");
  const canSave = !item.id || !myVocabItems.some((entry) => entry.id === item.id);
  const isLinkedDetail = !!detail.type && detail.type !== "center";
  const pinyin = normalizePinyinForDisplay(item.pinyin || "");
  const meaningLine = [item.englishMeaning, item.meaningVi].filter(Boolean).join(" · ");

  els.myVocabDetailPanel.innerHTML = `
    <div class="my-vocab-detail-head ${isLinkedDetail ? "linked-detail" : ""}">
      <div class="my-vocab-word-hero">
        <div class="my-vocab-word-icon">
          <strong>${escapeHtml(item.zh || "词")}</strong>
          <button class="zh-speak" type="button" data-zh-text="${escapeHtml(item.zh || "")}" ${canSpeak ? "" : "disabled"} title="Nghe từ">▶</button>
        </div>
        <div class="my-vocab-word-info">
          <div class="my-vocab-title-row">
            <span class="my-vocab-pinyin-main">${escapeHtml(pinyin || "Chưa có pinyin")}</span>
            <h3>${escapeHtml(item.zh || item.pinyin || "Từ vựng")}</h3>
            <span class="my-vocab-status">${escapeHtml(status)}</span>
          </div>
          <p>${escapeHtml(meaningLine || "Chưa có nghĩa")}</p>
          ${item.relation ? `<small>${escapeHtml(item.relation)}</small>` : ""}
        </div>
      </div>
      <div class="my-vocab-actions">
        ${isLinkedDetail ? `<button class="my-vocab-close-detail" type="button" data-my-vocab-action="close-detail" title="Đóng">×</button>` : ""}
        <button type="button" data-my-vocab-action="explore">Khám phá tiếp</button>
        <button type="button" data-my-vocab-action="practice" ${canSpeak ? "" : "disabled"}>Luyện ngay</button>
        <button type="button" data-my-vocab-action="${canSave ? "save-detail" : "deck"}">${canSave ? "Lưu từ vựng" : "Thêm vào bộ"}</button>
        ${!isLinkedDetail && item.id ? `<button class="danger" type="button" data-my-vocab-action="delete-current">Xóa từ</button>` : ""}
      </div>
    </div>
    <div class="my-vocab-detail-grid">
      <section>
        <h4>Câu dài</h4>
        ${examples}
      </section>
      <section>
        <h4>Phân tích chữ Hán</h4>
        ${components}
      </section>
    </div>
    <div class="my-vocab-linked-grid">
      ${related}
      ${similar}
    </div>
  `;
}

function renderMyVocabComponents(item) {
  const components = item.components?.length ? item.components : createFallbackMyVocabComponents(item);
  if (!components.length) return `<p class="empty-state">Chưa có chữ Hán để phân tích bộ thủ.</p>`;
  return `
    <div class="my-vocab-components">
      ${components
        .map(
          (component, index) => `
            ${index ? `<span class="my-vocab-component-plus">+</span>` : ""}
            <article>
              <strong>${escapeHtml(component.char || item.zh || "字")}</strong>
              <div>
                <span>${escapeHtml(component.pinyin || "pinyin đang cập nhật")}</span>
                <small>${escapeHtml(component.meaningVi || "AI sẽ bổ sung nghĩa/bộ thủ")}</small>
              </div>
              <p>${escapeHtml([component.radical && `Bộ: ${component.radical}`, component.strokeCount && `${component.strokeCount} nét`, component.writingTip].filter(Boolean).join(" · "))}</p>
              ${
                component.components?.length
                  ? `<ul>${component.components.map((part) => `<li>${escapeHtml(part)}</li>`).join("")}</ul>`
                  : ""
              }
            </article>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderMyVocabExamples(item) {
  const examples = item.examples?.length ? item.examples.slice(0, 5) : createFallbackMyVocabExamples(item);
  return examples
    .map((example, index) => {
      const alignPrefix = createAlignmentPrefix("myvocab");
      registerSemanticBlock(alignPrefix, {
        en: item.englishMeaning || "",
        vi: example.vi || item.meaningVi || "",
        zh: example.zh || item.zh || "",
        pinyin: example.pinyin || item.pinyin || "",
      });
      const structure = (example.structure?.length ? example.structure : createFallbackStructureForExample(example, item))
        .map(
          (part) => `
            <button
              type="button"
              class="my-vocab-structure-chip"
              data-my-vocab-save-token
              data-token-zh="${escapeHtml(part.zh || "")}"
              data-token-pinyin="${escapeHtml(part.pinyin || "")}"
              data-token-meaning="${escapeHtml(part.vi || "")}"
              title="Lưu từ vựng"
            >
              <strong>${escapeHtml(part.zh || part.pinyin || "")}</strong>
              <span>${escapeHtml(part.pinyin || "")}</span>
              <small>${escapeHtml(part.vi || part.role || "")}</small>
            </button>
          `,
        )
        .join("");
      return `
        <article class="my-vocab-example" data-semantic-id="${escapeHtml(alignPrefix)}">
          <div class="zh-box my-vocab-example-zhbox">
            <button class="zh-speak" type="button" data-zh-text="${escapeHtml(example.zh || "")}" ${containsHan(example.zh || "") ? "" : "disabled"} title="Nghe câu">▶</button>
            <div>
              <small class="my-vocab-example-pinyin">${alignedPinyinHtml(example.pinyin || item.pinyin || "", { alignPrefix, zhText: example.zh || item.zh || "", sourceText: item.meaningVi || "" })}</small>
              <strong>${interactiveChineseHtml(example.zh || item.zh || "", { alignPrefix, sourceText: item.meaningVi || "" })}</strong>
              <p class="sentence-vi">${alignedTranslationHtml(example.vi || item.meaningVi || "", example.zh || item.zh || "", alignPrefix)}</p>
            </div>
          </div>
          <div class="my-vocab-structure">${structure}</div>
        </article>
      `;
    })
    .join("");
}

function renderMyVocabLinkedSection(title, items = [], group) {
  const chineseItems = items.filter((item) => containsHan(item.zh || ""));
  if (!chineseItems.length) {
    return `
      <section>
        <h4>${escapeHtml(title)}</h4>
        <p class="empty-state">Chưa có từ tiếng Trung liên quan. AI sẽ bổ sung khi nhận được phản hồi chắc chắn.</p>
      </section>
    `;
  }
  return `
    <section>
      <h4>${escapeHtml(title)}</h4>
      <div class="my-vocab-linked-list">
        ${chineseItems
          .map(
            (item, index) => `
              <button type="button" data-my-vocab-linked="${escapeHtml(group)}" data-linked-index="${index}">
                <strong>${escapeHtml(item.zh || item.pinyin || "")}</strong>
                <span>${escapeHtml(normalizePinyinForDisplay(item.pinyin || ""))}</span>
                ${item.englishMeaning ? `<em ${englishHoverAttr(item.englishMeaning)}>${escapeHtml(item.englishMeaning)}</em>` : ""}
                <small>${escapeHtml(item.meaningVi || item.relation || "")}</small>
              </button>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function getActiveMyVocabItem() {
  if (!myVocabItems.length) return null;
  return myVocabItems.find((item) => item.id === activeMyVocabId) || myVocabItems[0];
}

function getMyVocabSelectedDetail() {
  const activeItem = getActiveMyVocabItem();
  if (!activeItem) return null;
  if (!activeMyVocabNodeKey) return { key: activeItem.id, item: activeItem, saved: true, type: "center" };
  const node = buildMyVocabGraphNodes(activeItem).find((entry) => entry.key === activeMyVocabNodeKey);
  return node
    ? { key: node.key, item: node.item, saved: !!node.item.id, type: node.type }
    : { key: activeItem.id, item: activeItem, saved: true, type: "center" };
}

function buildMyVocabGraphNodes(activeItem) {
  const linked = [
    ...(activeItem.related || []).filter((item) => containsHan(item.zh || "")).map((item) => ({ item, type: "related" })),
    ...(activeItem.similar || []).filter((item) => containsHan(item.zh || "")).map((item) => ({ item, type: "similar" })),
  ];
  return uniqueGraphNodes(linked)
    .slice(0, 8)
    .map((entry, index) => ({
      key: createMyVocabNodeKey(entry.type, entry.item, index),
      item: entry.item,
      type: entry.type,
      position: VOCAB_NODE_POSITION_ORDER[index % VOCAB_NODE_POSITION_ORDER.length],
      locked: false,
    }));
}

function createMyVocabNodeKey(type, item = {}, index = "") {
  return `${type}:${cleanForCompare(item.id || item.zh || item.pinyin || item.meaningVi || index)}`;
}

function uniqueGraphNodes(entries) {
  const seen = new Set();
  return entries.filter((entry) => {
    const item = entry.item || {};
    const key = cleanForCompare(item.id || item.zh || item.pinyin || item.meaningVi || "");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function handleMyVocabSavedListClick(event) {
  const deleteButton = event.target.closest("[data-my-vocab-delete]");
  if (deleteButton) {
    deleteMyVocabItem(deleteButton.dataset.myVocabDelete || "");
    return;
  }

  const button = event.target.closest("[data-my-vocab-id]");
  if (!button) return;
  activeMyVocabId = button.dataset.myVocabId || "";
  activeMyVocabNodeKey = "";
  renderMyVocabModule();
}

function handleMyVocabModuleClick(event) {
  const action = event.target.closest("[data-my-vocab-action]");
  if (action) {
    handleMyVocabAction(action.dataset.myVocabAction);
    return;
  }

  const quickToken = event.target.closest("[data-my-vocab-save-token]");
  if (quickToken) {
    prefillMyVocabForm({
      text: quickToken.dataset.tokenZh || "",
      pinyin: quickToken.dataset.tokenPinyin || "",
      meaning: quickToken.dataset.tokenMeaning || "",
    });
    return;
  }

  const linked = event.target.closest("[data-my-vocab-linked]");
  if (linked) {
    const linkedItem = getLinkedMyVocabItem(linked.dataset.myVocabLinked, Number(linked.dataset.linkedIndex));
    activeMyVocabNodeKey = createMyVocabNodeKey(linked.dataset.myVocabLinked || "related", linkedItem || {}, linked.dataset.linkedIndex);
    renderMyVocabGraph();
    renderMyVocabDetail();
    return;
  }

  const node = event.target.closest("[data-my-vocab-node-key]");
  if (node) {
    activeMyVocabNodeKey = node.dataset.myVocabNodeKey || "";
    renderMyVocabGraph();
    renderMyVocabDetail();
    return;
  }

  const center = event.target.closest("[data-my-vocab-id]");
  if (center) {
    activeMyVocabId = center.dataset.myVocabId || activeMyVocabId;
    activeMyVocabNodeKey = "";
    renderMyVocabModule();
    return;
  }
}

function getLinkedMyVocabItem(group, index) {
  const active = getActiveMyVocabItem();
  const list = group === "similar" ? active?.similar || [] : active?.related || [];
  return list[index] || null;
}

function handleMyVocabAction(action) {
  const detail = getMyVocabSelectedDetail();
  const item = detail?.item;
  if (!item) return;
  if (action === "close-detail") {
    activeMyVocabNodeKey = "";
    renderMyVocabGraph();
    renderMyVocabDetail();
    return;
  }
  if (action === "practice") {
    if (containsHan(item.zh || "")) {
      addHanziTextToPractice(item.zh, { pinyin: item.pinyin, meaning: item.meaningVi, source: "my-vocab" });
      switchView("hanzi");
    }
    return;
  }
  if (action === "deck") {
    addMyVocabToDeck(item);
    return;
  }
  if (action === "save-detail") {
    prefillMyVocabForm({ text: item.zh || "", pinyin: item.pinyin || "", meaning: item.meaningVi || "" });
    return;
  }
  if (action === "delete-current") {
    deleteMyVocabItem(item.id || "");
    return;
  }
  if (action === "explore") {
    const nextNode = buildMyVocabGraphNodes(getActiveMyVocabItem()).find((node) => node.key !== activeMyVocabNodeKey);
    if (nextNode) {
      activeMyVocabNodeKey = nextNode.key;
      renderMyVocabGraph();
      renderMyVocabDetail();
    }
  }
}

function deleteMyVocabItem(itemId) {
  const item = myVocabItems.find((entry) => entry.id === itemId);
  if (!item) return;
  const label = item.zh || item.pinyin || item.meaningVi || "từ này";
  if (!window.confirm(`Xóa "${label}" khỏi Từ của tôi?`)) return;
  myVocabItems = myVocabItems.filter((entry) => entry.id !== itemId);
  if (activeMyVocabId === itemId) {
    activeMyVocabId = myVocabItems[0]?.id || "";
    activeMyVocabNodeKey = "";
  }
  if (els.myVocabSaveState) els.myVocabSaveState.textContent = `Đã xóa ${label}`;
  saveMyVocabItems();
  renderMyVocabModule();
}

function addMyVocabToDeck(item) {
  try {
    const saved = JSON.parse(localStorage.getItem(MY_VOCAB_DECK_KEY) || "[]");
    const key = item.id || item.zh || item.pinyin;
    localStorage.setItem(MY_VOCAB_DECK_KEY, JSON.stringify([...new Set([...saved, key])]));
    vocabLearningStatus[key] = "learning";
    saveVocabLearningStatus();
    if (els.myVocabSaveState) els.myVocabSaveState.textContent = "Đã thêm vào bộ";
    renderMyVocabModule();
  } catch {
    if (els.myVocabSaveState) els.myVocabSaveState.textContent = "Không lưu được bộ";
  }
}

function getMyVocabStatusLabel(id) {
  const status = vocabLearningStatus[id] || "new";
  return {
    new: "Chưa học",
    learning: "Đang học",
    learned: "Đã thuộc",
  }[status] || "Chưa học";
}

function prefillMyVocabForm(source = {}) {
  switchView("myVocab");
  myVocabDraftHanzi = source.text || source.zh || "";
  if (els.myVocabPinyinInput) els.myVocabPinyinInput.value = normalizePinyinForDisplay(source.pinyin || "");
  if (els.myVocabMeaningInput) els.myVocabMeaningInput.value = source.meaning || source.meaningVi || "";
  renderMyVocabTypingPreview();
  window.setTimeout(() => {
    (els.myVocabMeaningInput?.value ? els.myVocabPinyinInput : els.myVocabMeaningInput)?.focus();
  }, 0);
}

function showMyVocabQuickSave(anchor, source) {
  hideMyVocabQuickSave();
  if (!anchor || !source?.text) return;
  const rect = anchor.getBoundingClientRect();
  const button = document.createElement("button");
  button.type = "button";
  button.className = "my-vocab-quick-save";
  button.dataset.myVocabQuickSave = "true";
  button.textContent = "Lưu từ vựng";
  button.style.left = `${Math.min(window.innerWidth - 140, rect.left)}px`;
  button.style.top = `${Math.max(8, rect.bottom + 8)}px`;
  document.body.append(button);
  myVocabQuickSaveButton = button;
}

function hideMyVocabQuickSave() {
  myVocabQuickSaveButton?.remove();
  myVocabQuickSaveButton = null;
}

function handleMyVocabQuickSaveClick(event) {
  const button = event.target.closest("[data-my-vocab-quick-save]");
  if (button) {
    event.preventDefault();
    event.stopPropagation();
    prefillMyVocabForm(selectedHanziSource || {});
    hideMyVocabQuickSave();
    return;
  }
  if (!event.target.closest("[data-zh-part], [data-pinyin-part], .my-vocab-quick-save")) {
    hideMyVocabQuickSave();
  }
}

function createFallbackMyVocabExamples(item) {
  const zh = item.zh || "";
  const pinyin = item.pinyin || "";
  const vi = item.meaningVi || "từ này";
  if (!zh) {
    return [
      { zh: "", pinyin, vi: `Pinyin này được bạn lưu với nghĩa: ${vi}.`, structure: [{ zh: "", pinyin, vi, role: "Từ chính" }] },
    ];
  }

  const rows = [
    {
      zh: `我今天学了一个新词：${zh}。`,
      pinyin: `wǒ jīn tiān xué le yí gè xīn cí: ${pinyin}.`,
      vi: `Hôm nay tôi học một từ/cụm mới: "${vi}".`,
      structure: [
        { zh: "我今天", pinyin: "wǒ jīn tiān", vi: "hôm nay tôi", role: "Chủ ngữ + thời gian" },
        { zh: "学了", pinyin: "xué le", vi: "đã học", role: "Động từ" },
        { zh: "一个新词", pinyin: "yí gè xīn cí", vi: "một từ mới", role: "Tân ngữ" },
        { zh, pinyin, vi, role: "Từ chính" },
      ],
    },
    {
      zh: `请用${zh}造一个句子。`,
      pinyin: `qǐng yòng ${pinyin} zào yí gè jù zi.`,
      vi: `Hãy dùng "${vi}" để đặt một câu.`,
      structure: [
        { zh: "请用", pinyin: "qǐng yòng", vi: "hãy dùng", role: "Cụm yêu cầu" },
        { zh, pinyin, vi, role: "Từ chính" },
        { zh: "造一个句子", pinyin: "zào yí gè jù zi", vi: "đặt một câu", role: "Hành động" },
      ],
    },
    {
      zh: `这个词是${zh}。`,
      pinyin: `zhè gè cí shì ${pinyin}.`,
      vi: `Từ này là "${vi}".`,
      structure: [
        { zh: "这个词", pinyin: "zhè gè cí", vi: "từ này", role: "Chủ ngữ" },
        { zh: "是", pinyin: "shì", vi: "là", role: "Động từ" },
        { zh, pinyin, vi, role: "Từ chính" },
      ],
    },
    {
      zh: `我想记住${zh}。`,
      pinyin: `wǒ xiǎng jì zhù ${pinyin}.`,
      vi: `Tôi muốn ghi nhớ "${vi}".`,
      structure: [
        { zh: "我", pinyin: "wǒ", vi: "tôi", role: "Chủ ngữ" },
        { zh: "想记住", pinyin: "xiǎng jì zhù", vi: "muốn ghi nhớ", role: "Động từ" },
        { zh, pinyin, vi, role: "Từ chính" },
      ],
    },
    {
      zh: `${zh}是什么意思？`,
      pinyin: `${pinyin} shì shén me yì si?`,
      vi: `"${vi}" có nghĩa là gì?`,
      structure: [
        { zh, pinyin, vi, role: "Từ chính" },
        { zh: "是什么意思", pinyin: "shì shén me yì si", vi: "có nghĩa là gì", role: "Câu hỏi" },
      ],
    },
  ];
  return rows;
}

function createFallbackStructureForExample(example, item) {
  const source = example.zh || item.zh || "";
  if (!source) return [{ zh: "", pinyin: item.pinyin || example.pinyin || "", vi: item.meaningVi || example.vi || "", role: "Từ chính" }];
  return segmentChineseText(source).map((part) => ({
    zh: part.value,
    pinyin: chineseTextToLocalPinyin(part.value) || item.pinyin || "",
    vi: item.meaningVi || "",
    role: chinesePartLabel(classifyChinesePart(part.value, 0)),
  }));
}

function createFallbackMyVocabComponents(item) {
  const chars = [...String(item.zh || "")].filter((char) => containsHan(char));
  const syllables = splitPinyinSyllables(item.pinyin || "");
  return chars.map((char, index) => ({
    char,
    pinyin: chineseTextToLocalPinyin(char) || syllables[index] || "",
    radical: "AI sẽ phân tích",
    meaningVi: item.meaningVi || "",
    components: [],
    strokeCount: HANZI_STROKE_HINTS[char] || 0,
    writingTip: "Viết chậm, giữ đúng hướng nét và luyện bằng module Luyện chữ.",
  }));
}

function findLocalRelatedMyVocabWords(item) {
  if (!item.zh) return [];
  const chars = new Set([...item.zh].filter((char) => containsHan(char)));
  return words
    .slice(0, baseWordCount)
    .filter((word) => containsHan(word.meaningZh || "") && word.meaningZh !== item.zh && [...chars].some((char) => word.meaningZh.includes(char)))
    .slice(0, 6)
    .map((word) => ({
      zh: word.meaningZh,
      pinyin: normalizePinyinForDisplay(word.pinyinZh || ""),
      englishMeaning: word.text,
      meaningVi: word.meaningVi,
      relation: "Cùng chữ Hán",
      examples: word.examples
        .filter((example) => containsHan(example.translationZh || ""))
        .slice(0, 5)
        .map((example) => ({
          zh: example.translationZh || "",
          pinyin: normalizePinyinForDisplay(example.pinyinZh || ""),
          vi: example.translationVi || "",
          structure: [],
        })),
    }));
}

function findLocalSimilarMyVocabWords(item) {
  const key = normalizePinyinKey(item.pinyin || "");
  if (!key) return [];
  return words
    .slice(0, baseWordCount)
    .filter((word) => containsHan(word.meaningZh || "") && word.pinyinZh && normalizePinyinKey(word.pinyinZh).includes(key.slice(0, Math.min(4, key.length))))
    .slice(0, 6)
    .map((word) => ({
      zh: word.meaningZh,
      pinyin: normalizePinyinForDisplay(word.pinyinZh || ""),
      englishMeaning: word.text,
      meaningVi: word.meaningVi,
      relation: "Gần âm/pinyin",
      examples: word.examples
        .filter((example) => containsHan(example.translationZh || ""))
        .slice(0, 5)
        .map((example) => ({
          zh: example.translationZh || "",
          pinyin: normalizePinyinForDisplay(example.pinyinZh || ""),
          vi: example.translationVi || "",
          structure: [],
        })),
    }));
}

function uniqueLinkedWords(items = []) {
  const seen = new Set();
  return items.filter((item) => {
    if (!containsHan(item.zh || "")) return false;
    const key = cleanForCompare(item.zh || item.pinyin || item.meaningVi || "");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function sendChatMessage(event) {
  event.preventDefault();
  const rawInput = els.chatInput.value;
  if (!rawInput.trim()) return;
  els.sendChatButton.disabled = true;
  els.sendChatButton.textContent = "Đang chuẩn bị...";
  const message = await prepareChatInputValue(rawInput);
  if (!message) {
    els.sendChatButton.disabled = false;
    els.sendChatButton.textContent = "Gửi AI";
    return;
  }
  const userPinyin = getImmediateUserPinyin(message);

  els.chatInput.value = "";
  handleChatInputChange();
  els.sendChatButton.textContent = "Đang nghĩ...";

  const userBubble = appendUserMessage(message, createImmediateUserTranslation(message, userPinyin));
  let userTranslation = null;
  if (!chatSettings.userCards) {
    updateUserMessage(userBubble, message, createImmediateUserTranslation(message, userPinyin) || { en: message, vi: message, zh: "", pinyin: "" });
  }

  try {
    if (chatSettings.userCards) {
      try {
        userTranslation = mergeUserTranslationWithImmediate(message, await translateUserMessage(message, userPinyin), userPinyin);
        updateUserMessage(userBubble, message, userTranslation);
      } catch {
        updateUserMessage(userBubble, message, {
          en: "I want to say this:",
          vi: message,
          zh: containsHan(message) ? message : "",
          pinyin: userPinyin,
        });
      }
    }

    const response = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: els.aiModelSelect.value,
        message,
        userPinyin,
        inputLanguage: detectChatInputLanguage(message),
        history: chatHistory.slice(-8),
        context: buildFreeChatContext(),
      }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "AI chưa phản hồi");
    const blocks = data.blocks || [{ en: data.reply, vi: data.translation, zh: data.chinese, pinyin: data.pinyin }];
    if (chatSettings.aiCards) {
      appendAssistantBlocks(blocks);
    } else {
      appendChatMessage("assistant", blocks.map((block) => block.en).filter(Boolean).join("\n") || data.reply || "");
    }
    chatHistory.push({ role: "user", content: chatHistoryUserContent(message, userPinyin) }, { role: "assistant", content: data.reply });
  } catch (error) {
    if (String(error?.message || "").includes("429")) {
      cloudAiRateLimitedUntil = Date.now() + 60_000;
    }
    const aiErrorMessage =
      activeAiProvider === "cloud" || String(error?.message || "").includes("AI cloud")
        ? `Chưa gọi được Cloud AI. Có thể Gemini free tier đang bị giới hạn request/quota. Chờ khoảng 1 phút rồi thử lại, hoặc giảm thao tác realtime. Chi tiết: ${error.message}`
        : `Chưa gọi được AI local. Kiểm tra Ollama đang chạy ở 127.0.0.1:11434 và model "${els.aiModelSelect.value}" đã được tải. Chi tiết: ${error.message}`;
    appendChatMessage(
      "system",
      aiErrorMessage,
    );
  } finally {
    els.sendChatButton.disabled = false;
    els.sendChatButton.textContent = "Gửi AI";
    checkAiStatus();
  }
}

function createImmediateUserTranslation(message, pinyin = "") {
  if (looksPinyinInput(message)) {
    return {
      en: "Translating your message...",
      vi: "",
      zh: "",
      pinyin: pinyin || normalizePinyinForDisplay(message),
    };
  }
  if (!containsHan(message)) return null;
  return {
    en: "Translating your message...",
    vi: "",
    zh: message,
    pinyin,
  };
}

function mergeUserTranslationWithImmediate(message, translation, pinyin = "") {
  const safeTranslation = normalizeUserTranslationForDisplay(message, translation, pinyin);
  if (looksPinyinInput(message)) {
    return {
      ...safeTranslation,
      pinyin: pinyin || normalizePinyinForDisplay(message),
    };
  }
  if (!containsHan(message)) return safeTranslation;
  return {
    ...safeTranslation,
    zh: message,
    pinyin: pinyin || normalizePinyinForDisplay(safeTranslation?.pinyin || ""),
  };
}

function normalizeUserTranslationForDisplay(message, translation = {}, pinyin = "") {
  const original = String(message || "").trim();
  const inputLanguage = detectChatInputLanguage(original);
  const normalized = {
    en: String(translation?.en || "").trim(),
    vi: String(translation?.vi || "").trim(),
    zh: String(translation?.zh || "").trim(),
    pinyin: normalizePinyinForDisplay(translation?.pinyin || pinyin || ""),
  };

  if (inputLanguage === "english") {
    normalized.en = original;
    if (looksLikeAssistantAnswerText(normalized.vi) || sameDisplayText(normalized.vi, normalized.en)) normalized.vi = "";
    if (looksLikeAssistantAnswerText(normalized.zh)) {
      normalized.zh = "";
      normalized.pinyin = "";
    }
  }

  if (inputLanguage === "vietnamese") {
    normalized.vi = original;
    if (sameDisplayText(normalized.en, original)) normalized.en = "";
  }

  if (inputLanguage === "chinese" && containsHan(original)) {
    normalized.zh = original;
    normalized.pinyin = normalized.pinyin || chineseTextToLocalPinyin(original);
  }

  if (inputLanguage === "pinyin") {
    normalized.pinyin = pinyin || normalizePinyinForDisplay(original);
  }

  return normalized;
}

function looksLikeAssistantAnswerText(text) {
  const value = normalizeSemanticText(text || "");
  return /large language model|trained by google|do not have a name|dont have a name|khong co ten|mo hinh ngon ngu|google/.test(value);
}

function sameDisplayText(a, b) {
  return normalizeSemanticText(a || "") === normalizeSemanticText(b || "");
}

function chatHistoryUserContent(message, pinyin = "") {
  return pinyin ? `${message}\nPinyin: ${pinyin}` : message;
}

async function translateUserMessage(message, pinyin = "") {
  const response = await fetch("/api/ai/translate-user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: els.aiModelSelect.value,
      text: message,
      pinyin,
      inputLanguage: detectChatInputLanguage(message),
      history: chatHistory.slice(-8),
      context: buildFreeChatContext(),
    }),
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.error || "Không dịch được câu của bạn");
  if (detectChatInputLanguage(message) === "pinyin" && pinyin) {
    const resultPinyin = normalizePinyinForDisplay(data.pinyin || "");
    if (data.zh && !pinyinToneMatches(pinyin, resultPinyin)) {
      return {
        en: "",
        vi: "Chưa có nghĩa chắc chắn cho pinyin này.",
        zh: "",
        pinyin,
      };
    }
    return { ...data, pinyin };
  }
  return data;
}

function appendUserMessage(original, translation) {
  const safeTranslation = normalizeUserTranslationForDisplay(original, translation || {});
  const inputLanguage = detectChatInputLanguage(original);
  const canGrade = inputLanguage === "english" || inputLanguage === "chinese";
  const message = document.createElement("div");
  message.className = "chat-message user translated pending";
  message.dataset.originalText = original;
  message.dataset.alignPrefix = createAlignmentPrefix("user");
  message.dataset.semanticId = message.dataset.alignPrefix;
  message.dataset.inputLanguage = inputLanguage;
  message.dataset.gradable = String(canGrade);
  registerSemanticBlock(message.dataset.semanticId, {
    en: safeTranslation.en || "",
    vi: safeTranslation.vi || original,
    zh: safeTranslation.zh || "",
    pinyin: safeTranslation.pinyin || "",
  });

  const originalText = document.createElement("div");
  originalText.className = "chat-original";
  if (inputLanguage === "english") {
    originalText.classList.add("interactive-sentence");
    originalText.innerHTML = interactiveSentenceHtml(original, { alignPrefix: message.dataset.alignPrefix });
  } else {
    originalText.textContent = original;
  }
  message.append(originalText);

  const main = document.createElement("div");
  main.className = "chat-main";
  setEnglishContent(main, safeTranslation.en || "Translating your message...", { voice: true, alignPrefix: message.dataset.alignPrefix });
  message.append(main);

  const vi = document.createElement("div");
  vi.className = "chat-translation";
  vi.textContent = safeTranslation.vi || original;
  message.append(vi);

  const chineseBox = document.createElement("div");
  chineseBox.className = safeTranslation.zh ? "chat-chinese" : "chat-chinese pending";
  const speakButton = document.createElement("button");
  speakButton.className = "zh-speak";
  speakButton.type = "button";
  speakButton.dataset.zhText = safeTranslation.zh || "";
  speakButton.title = "Nghe tiếng Trung";
  speakButton.setAttribute("aria-label", "Nghe tiếng Trung");
  speakButton.disabled = !safeTranslation.zh;
  speakButton.textContent = "▶";
  const textWrap = document.createElement("div");
  const zhText = document.createElement("strong");
  setChineseContent(zhText, safeTranslation.zh || "Đang tạo tiếng Trung...", {
    alignPrefix: message.dataset.alignPrefix,
    sourceText: safeTranslation.en || "",
  });
  const pinyinText = document.createElement("small");
  setPinyinContent(pinyinText, safeTranslation.pinyin || "Đang tạo pinyin có dấu...", {
    alignPrefix: message.dataset.alignPrefix,
    sourceText: safeTranslation.en || "",
    zhText: safeTranslation.zh || "",
  });
  textWrap.append(zhText, pinyinText);
  chineseBox.append(speakButton, textWrap);
  message.append(chineseBox);

  if (canGrade) {
    const tools = document.createElement("div");
    tools.className = "chat-feedback-actions";
    const scoreButton = document.createElement("button");
    scoreButton.type = "button";
    scoreButton.dataset.feedbackAction = "score";
    scoreButton.textContent = "Chấm";
    const analyzeButton = document.createElement("button");
    analyzeButton.type = "button";
    analyzeButton.dataset.feedbackAction = "analyze";
    analyzeButton.textContent = "Phân tích";
    tools.append(scoreButton, analyzeButton);
    message.append(tools);

    const feedback = document.createElement("div");
    feedback.className = "chat-feedback";
    message.append(feedback);
  }

  els.chatMessages.append(message);
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  return message;
}

function updateUserMessage(message, original, translation) {
  if (!message) return;
  const safeTranslation = normalizeUserTranslationForDisplay(original, translation || {});
  const main = message.querySelector(".chat-main");
  const vi = message.querySelector(".chat-translation");
  const chineseBox = message.querySelector(".chat-chinese");
  const speakButton = chineseBox?.querySelector(".zh-speak");
  const zhText = chineseBox?.querySelector("strong");
  const pinyinText = chineseBox?.querySelector("small");

  const alignPrefix = message.dataset.alignPrefix || createAlignmentPrefix("user");
  message.dataset.alignPrefix = alignPrefix;
  const inputLanguage = message.dataset.inputLanguage || detectChatInputLanguage(original);
  const preservedPinyin = inputLanguage === "pinyin" ? normalizePinyinForDisplay(original) : normalizePinyinForDisplay(safeTranslation.pinyin || "");
  const vietnameseText = inputLanguage === "vietnamese" ? original : safeTranslation.vi || original;
  const englishText = safeTranslation.en || "I want to say this:";
  if (main) setEnglishContent(main, englishText, { voice: true, alignPrefix });
  if (vi) vi.innerHTML = alignedTranslationHtml(vietnameseText, englishText, alignPrefix);
  if (zhText) {
    setChineseContent(zhText, safeTranslation.zh || "Chưa tạo được tiếng Trung.", {
      alignPrefix,
      sourceText: englishText,
    });
  }
  if (pinyinText) {
    setPinyinContent(pinyinText, preservedPinyin || (safeTranslation.zh ? "Chưa tạo được pinyin có dấu." : ""), {
      alignPrefix,
      sourceText: englishText,
      zhText: safeTranslation.zh || "",
    });
  }

  message.classList.remove("pending");
  message.dataset.englishText = safeTranslation.en || "";
  message.dataset.vietnameseText = vietnameseText;
  message.dataset.chineseText = safeTranslation.zh || "";
  message.dataset.pinyinText = preservedPinyin;
  registerSemanticBlock(alignPrefix, {
    en: englishText,
    vi: vietnameseText,
    zh: safeTranslation.zh || "",
    pinyin: preservedPinyin,
  });
  chineseBox?.classList.toggle("pending", !translation?.zh);
  if (speakButton) {
    speakButton.disabled = !translation?.zh;
    speakButton.dataset.zhText = translation?.zh || "";
  }
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
}

async function handleChatFeedbackClick(event) {
  const button = event.target.closest("[data-feedback-action]");
  if (!button) return;

  const message = button.closest(".chat-message.user");
  if (!message) return;
  if (message.dataset.gradable !== "true" || !isGradableChatInput(message.dataset.originalText || "")) return;

  const action = button.dataset.feedbackAction === "analyze" ? "analyze" : "score";
  setFeedbackButtons(message, true);
  renderFeedbackLoading(message, action);

  try {
    const data = await requestUserFeedback(message, action);
    if (!data.ok) throw new Error(data.error || "AI chưa chấm được câu này");
    renderFeedbackResult(message, data, action);
  } catch (error) {
    const feedback = message.querySelector(".chat-feedback");
    if (feedback) {
      feedback.className = "chat-feedback error";
      feedback.textContent = `Chưa chấm được: ${error.message}`;
    }
  } finally {
    setFeedbackButtons(message, false);
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  }
}

function setFeedbackButtons(message, disabled) {
  message.querySelectorAll("[data-feedback-action]").forEach((button) => {
    button.disabled = disabled;
  });
}

async function requestUserFeedback(message, action) {
  const response = await fetch("/api/ai/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: els.aiModelSelect.value,
      action,
      original: message.dataset.originalText || message.textContent || "",
      inputLanguage: message.dataset.inputLanguage || detectChatInputLanguage(message.dataset.originalText || ""),
      english: message.dataset.englishText || "",
      vietnamese: message.dataset.vietnameseText || message.dataset.originalText || "",
      chinese: message.dataset.chineseText || "",
      pinyin: message.dataset.pinyinText || "",
      context: buildFreeChatContext(),
    }),
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.error || "AI chưa phản hồi");
  return data;
}

function renderFeedbackLoading(message, action) {
  const feedback = message.querySelector(".chat-feedback");
  if (!feedback) return;
  feedback.className = "chat-feedback loading";
  feedback.textContent = action === "analyze" ? "AI đang phân tích ngữ pháp..." : "AI đang chấm điểm...";
}

function renderFeedbackResult(message, data, action) {
  const feedback = message.querySelector(".chat-feedback");
  if (!feedback) return;

  const score = data.score || {};
  const english = data.english || {};
  const chinese = data.chinese || {};
  feedback.className = `chat-feedback ${action}`;
  feedback.innerHTML = `
    <div class="feedback-score-row">
      <span>Tổng <strong>${escapeHtml(score.overall ?? 0)}/100</strong></span>
      <span>English <strong>${escapeHtml(score.english ?? 0)}/100</strong></span>
      <span>中文 <strong>${escapeHtml(score.chinese ?? 0)}/100</strong></span>
    </div>
    <p>${escapeHtml(data.summaryVi || "AI đã chấm xong câu này.")}</p>
    ${
      action === "analyze"
        ? `
          <div class="feedback-detail-grid">
            <section>
              <h4>English</h4>
              ${feedbackLine("Tự nhiên", english.natural)}
              ${feedbackLine("Nên sửa", english.corrected)}
              ${feedbackList("Sai / chưa tự nhiên", english.issues)}
              ${feedbackList("Ngữ pháp", english.grammar)}
            </section>
            <section>
              <h4>中文</h4>
              ${feedbackLine("Tự nhiên", chinese.natural)}
              ${feedbackLine("Nên sửa", chinese.corrected)}
              ${feedbackLine("Pinyin", chinese.pinyin)}
              ${feedbackList("Sai / chưa tự nhiên", chinese.issues)}
              ${feedbackList("Ngữ pháp", chinese.grammar)}
            </section>
          </div>
          ${feedbackList("Nên luyện", data.advice)}
        `
        : ""
    }
  `;
}

function feedbackLine(label, value) {
  if (!value) return "";
  return `<div class="feedback-line"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`;
}

function feedbackList(label, values) {
  const items = Array.isArray(values) ? values.filter(Boolean) : [];
  if (!items.length) return "";
  return `
    <div class="feedback-list">
      <span>${escapeHtml(label)}</span>
      <ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
  `;
}

function interactiveSentenceHtml(text, options = {}) {
  const value = String(text || "");
  if (!looksEnglishText(value)) return escapeHtml(value);
  const tokens = tokenizeEnglishSentence(value);
  let wordIndex = 0;
  return tokens
    .map((token) => {
      if (token.type !== "word") return escapeHtml(token.value);
      wordIndex += 1;
      const safeWord = escapeHtml(token.value);
      const isTarget = options.highlight && cleanForCompare(token.value) === cleanForCompare(options.highlight);
      return `<span class="sentence-part${isTarget ? " is-target" : ""}" tabindex="0" data-semantic-field="en" data-semantic-text="${safeWord}" data-part-text="${safeWord}" data-part-role="Cụm tiếng Anh" data-ipa-display="IPA...">${stressTokenHtml(token.value)}</span>`;
    })
    .join("");
}

function englishHoverAttr(text = "") {
  const value = String(text || "").trim();
  if (!looksEnglishText(value) || looksPinyinInput(value) || /[\u00c0-\u1eff]/i.test(value)) return "";
  return `data-en-hover="${escapeHtml(value)}" tabindex="0"`;
}

function stressWordHtml(wordOrText, stress = "", ipa = "") {
  const text = typeof wordOrText === "object" && wordOrText ? wordOrText.text : wordOrText;
  const stressSource = typeof wordOrText === "object" && wordOrText ? wordOrText.stress : stress;
  const ipaSource = typeof wordOrText === "object" && wordOrText ? wordOrText.ipa : ipa;
  const value = String(text || "").trim();
  if (!value || !looksEnglishText(value)) return escapeHtml(value);

  const wordMatch = /[A-Za-z]+(?:'[A-Za-z]+)?/.exec(value);
  if (!wordMatch) return escapeHtml(value);

  const stressIndex = getStressSyllableIndex(stressSource, ipaSource, wordMatch[0]);
  const insertAt = wordMatch.index + stressInsertIndex(wordMatch[0], stressIndex, {
    startsWithVowel: ipaStressStartsWithVowel(ipaSource, stressIndex),
  });
  const before = value.slice(0, insertAt);
  const after = value.slice(insertAt);
  return `<span class="stress-word">${escapeHtml(before)}<span class="stress-mark" aria-label="trọng âm">'</span>${escapeHtml(after)}</span>`;
}

function stressTokenHtml(token = "") {
  const source = findStressSourceForEnglishToken(token);
  return stressWordHtml({ text: token, stress: source?.stress || "", ipa: source?.ipa || "" });
}

function stressEnglishTextHtml(text = "") {
  const value = String(text || "");
  if (!looksEnglishText(value)) return escapeHtml(value);
  return tokenizeEnglishSentence(value)
    .map((token) => (token.type === "word" ? stressTokenHtml(token.value) : escapeHtml(token.value)))
    .join("");
}

function findStressSourceForEnglishToken(token = "") {
  const key = cleanForCompare(token);
  if (!key) return null;
  return (
    words.find((word) => cleanForCompare(word.text) === key) ||
    words.find((word) => cleanForCompare(word.v2) === key || cleanForCompare(word.v3) === key) ||
    null
  );
}

function getStressSyllableIndex(stress = "", ipa = "", word = "") {
  const explicit = String(stress || "").match(/\d+/);
  if (explicit) return Math.max(1, Number(explicit[0]) || 1);
  return inferStressSyllableFromIpa(ipa) || guessEnglishStressSyllable(word) || 1;
}

function guessEnglishStressSyllable(word = "") {
  const value = String(word || "").toLowerCase().replace(/[^a-z']/g, "");
  if (!value) return 1;
  const commonStress = {
    hello: 2,
    today: 2,
    tonight: 2,
    tomorrow: 2,
    yesterday: 1,
    because: 2,
    about: 2,
    above: 2,
    again: 2,
    around: 2,
    before: 2,
    between: 2,
    computer: 2,
    laptop: 1,
    water: 1,
    english: 1,
    chinese: 2,
    vietnamese: 3,
    people: 1,
    question: 1,
    answer: 1,
    sentence: 1,
    practice: 1,
    language: 1,
  };
  if (commonStress[value]) return commonStress[value];
  const syllables = countEnglishSyllableGroups(value);
  if (syllables <= 1) return 1;

  if (/(?:eer|ese|ette|oon|ade)$/i.test(value)) return syllables;
  if (/(?:ity|ety|ify|ogy|graphy|ical)$/i.test(value)) return Math.max(1, syllables - 2);
  if (/(?:tion|sion|cian|ician|ic|ial|ian|ious|eous)$/i.test(value)) return Math.max(1, syllables - 1);
  if (/^(?:a|be|de|re|in|im|un|pre|pro|com|con)[a-z]{3,}$/i.test(value) && syllables >= 2) return 2;
  return 1;
}

function countEnglishSyllableGroups(word = "") {
  let value = String(word || "").toLowerCase().replace(/[^a-z]/g, "");
  if (!value) return 1;
  value = value.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/i, "");
  const groups = value.match(/[aeiouy]+/gi) || [];
  return Math.max(1, groups.length);
}

function inferStressSyllableFromIpa(ipa = "") {
  const value = String(ipa || "").replace(/[\/\[\]]/g, "");
  const markIndex = value.search(/[ˈ']/u);
  if (markIndex < 0) return 0;
  const beforeStress = value.slice(0, markIndex);
  const vowelGroups = beforeStress.match(/[aeiouæɑɒɔəɜɚɝɪiʊuʌɛɐɞøœɶɨʉɯɤɘɵ]+/giu) || [];
  return vowelGroups.length + 1;
}

function ipaStressStartsWithVowel(ipa = "", stressIndex = 1) {
  const value = String(ipa || "").replace(/[\/\[\]]/g, "");
  const markerPattern = /[ˈ']/gu;
  let marker;
  while ((marker = markerPattern.exec(value))) {
    const beforeStress = value.slice(0, marker.index);
    const syllableIndex = (beforeStress.match(/[aeiouæɑɒɔəɜɚɝɪiʊuʌɛɐɞøœɶɨʉɯɤɘɵ]+/giu) || []).length + 1;
    if (syllableIndex !== stressIndex) continue;
    const nextSound = value.slice(markerPattern.lastIndex).replace(/^[\s.ː:]+/u, "").charAt(0);
    return /[aeiouæɑɒɔəɜɚɝɪiʊuʌɛɐɞøœɶɨʉɯɤɘɵ]/iu.test(nextSound);
  }
  return false;
}

function stressInsertIndex(word = "", stressIndex = 1, options = {}) {
  const value = String(word || "");
  if (stressIndex <= 1) return 0;

  const vowelGroups = [];
  const vowelPattern = /[aeiouy]+/gi;
  let match;
  while ((match = vowelPattern.exec(value))) {
    vowelGroups.push({ start: match.index, end: vowelPattern.lastIndex });
  }

  if (vowelGroups.length < stressIndex) return 0;
  const previous = vowelGroups[stressIndex - 2];
  const current = vowelGroups[stressIndex - 1];
  if (options.startsWithVowel) return current.start;
  return chooseSyllableOnset(value, previous.end, current.start);
}

function chooseSyllableOnset(word, from, to) {
  if (to <= from) return to;
  const cluster = word.slice(from, to);
  const onsetSet = new Set([
    "b",
    "c",
    "ch",
    "cl",
    "cr",
    "d",
    "dr",
    "f",
    "fl",
    "fr",
    "g",
    "gl",
    "gr",
    "h",
    "j",
    "k",
    "l",
    "m",
    "n",
    "p",
    "pl",
    "pr",
    "qu",
    "r",
    "s",
    "sc",
    "sh",
    "sk",
    "sl",
    "sm",
    "sn",
    "sp",
    "st",
    "str",
    "sw",
    "t",
    "th",
    "tr",
    "tw",
    "v",
    "w",
    "wh",
    "wr",
    "y",
    "z",
  ]);

  for (let size = Math.min(3, cluster.length); size >= 1; size -= 1) {
    const candidate = cluster.slice(cluster.length - size).toLowerCase();
    if (onsetSet.has(candidate)) return to - size;
  }
  return Math.max(from, to - 1);
}

function tokenizeEnglishSentence(text) {
  const matches = String(text || "").match(/[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^A-Za-z0-9\s]+|\s+/g) || [];
  return matches.map((value) => ({
    value,
    type: /^[A-Za-z]+(?:'[A-Za-z]+)?$/.test(value) ? "word" : "other",
  }));
}

function classifySentencePart(word, index) {
  const value = cleanForCompare(word);
  const modals = new Set(["can", "could", "may", "might", "must", "shall", "should", "will", "would"]);
  const auxiliaries = new Set(["am", "is", "are", "was", "were", "be", "been", "being", "do", "does", "did", "have", "has", "had"]);
  const verbs = new Set([
    "ask",
    "answer",
    "become",
    "bring",
    "buy",
    "call",
    "choose",
    "come",
    "create",
    "do",
    "explain",
    "feel",
    "find",
    "get",
    "give",
    "go",
    "help",
    "keep",
    "know",
    "learn",
    "like",
    "look",
    "make",
    "mean",
    "need",
    "practice",
    "read",
    "say",
    "see",
    "send",
    "speak",
    "study",
    "take",
    "talk",
    "tell",
    "think",
    "try",
    "use",
    "want",
    "work",
    "write",
  ]);
  const irregularVerbs = new Set([
    "became",
    "began",
    "bought",
    "brought",
    "built",
    "came",
    "chose",
    "done",
    "drank",
    "driven",
    "drove",
    "eaten",
    "felt",
    "found",
    "gave",
    "given",
    "gone",
    "got",
    "had",
    "kept",
    "knew",
    "known",
    "left",
    "made",
    "met",
    "put",
    "read",
    "said",
    "saw",
    "seen",
    "sent",
    "spoke",
    "spoken",
    "studied",
    "taken",
    "taught",
    "thought",
    "told",
    "tried",
    "used",
    "went",
    "woke",
    "woken",
    "wrote",
    "written",
  ]);
  const pronouns = new Set(["i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them"]);
  const determiners = new Set(["a", "an", "the", "this", "that", "these", "those", "my", "your", "his", "her", "our", "their"]);
  const prepositions = new Set(["about", "after", "at", "before", "by", "for", "from", "in", "into", "of", "on", "over", "to", "under", "with", "without"]);
  const connectors = new Set(["and", "but", "or", "because", "so", "if", "when", "while"]);

  if (modals.has(value) || auxiliaries.has(value) || verbs.has(value) || irregularVerbs.has(value) || value.endsWith("ed") || value.endsWith("ing")) return "verb";
  if (prepositions.has(value)) return "preposition";
  if (connectors.has(value)) return "connector";
  if (pronouns.has(value) && index <= 2) return "subject";
  if (determiners.has(value)) return "modifier";
  if (index <= 1) return "subject";
  return "object";
}

function sentencePartLabel(role) {
  return {
    subject: "Chủ ngữ",
    verb: "Động từ",
    object: "Bổ ngữ",
    modifier: "Bổ nghĩa",
    preposition: "Giới từ",
    connector: "Liên kết",
  }[role] || "Thành phần";
}

function createAlignmentPrefix(scope = "align") {
  alignmentCounter += 1;
  return `${scope}-${Date.now().toString(36)}-${alignmentCounter}`;
}

function alignedTranslationHtml(text, sourceText, alignPrefix) {
  const value = String(text || "");
  if (!value) return escapeHtml(value);
  const parts = tokenizeTranslationText(value);
  return parts
    .map((part) => {
      if (part.type !== "word") return escapeHtml(part.value);
      return `<span class="translation-part" tabindex="0" data-semantic-field="vi" data-semantic-text="${escapeHtml(part.value)}">${escapeHtml(part.value)}</span>`;
    })
    .join("");
}

function alignedPinyinHtml(text, options = {}) {
  const value = normalizePinyinForDisplay(text || "");
  if (!value) return escapeHtml(value);
  if (!containsHan(options.zhText || "")) return escapeHtml(value);

  const tokens = tokenizePinyinText(value);
  const zhChars = [...String(options.zhText || "")].filter((char) => containsHan(char));
  let pinyinIndex = 0;
  let html = "";
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.type !== "word") {
      html += escapeHtml(token.value);
      continue;
    }

    let trailingSpace = "";
    if (tokens[index + 1]?.type === "space") {
      trailingSpace = tokens[index + 1].value;
      index += 1;
    }

    const safeValue = escapeHtml(token.value);
    const safeDisplay = escapeHtml(`${token.value}${trailingSpace}`);
    const safeZh = escapeHtml(zhChars[pinyinIndex] || "");
    html += `<span class="pinyin-part" tabindex="0" data-semantic-field="pinyin" data-semantic-text="${safeValue}" data-pinyin-part="${safeValue}" data-pinyin-index="${pinyinIndex}" data-pinyin-zh="${safeZh}">${safeDisplay}</span>`;
    pinyinIndex += 1;
  }
  return html;
}

function setPinyinContent(container, text, options = {}) {
  container.innerHTML = alignedPinyinHtml(text || "", options);
}

function tokenizePinyinText(text) {
  const matches = String(text || "").match(/[\p{L}\p{M}\u0300-\u036f]+|[^\p{L}\p{M}\u0300-\u036f\s]+|\s+/gu) || [];
  return matches.map((value) => ({
    value,
    type: /^\s+$/u.test(value) ? "space" : /[\p{L}\p{M}\u0300-\u036f]/u.test(value) ? "word" : "other",
  }));
}

function tokenizeTranslationText(text) {
  const matches = String(text || "").match(/[\p{L}\p{N}]+|[^\p{L}\p{N}\s]+|\s+/gu) || [];
  return matches.map((value) => ({
    value,
    type: /[\p{L}\p{N}]/u.test(value) ? "word" : "other",
  }));
}

function countEnglishWords(text) {
  return tokenizeEnglishSentence(text).filter((token) => token.type === "word").length;
}

function countChineseParts(text) {
  return segmentChineseText(text).filter((part) => part.type === "han").length;
}

function proportionalAlignIndex(targetIndex, targetCount, sourceCount) {
  if (sourceCount <= 1 || targetCount <= 1) return 0;
  return Math.min(sourceCount - 1, Math.floor((targetIndex * sourceCount) / targetCount));
}

function setChineseContent(container, text, options = {}) {
  container.innerHTML = interactiveChineseHtml(text || "", options);
}

function interactiveChineseHtml(text, options = {}) {
  const value = String(text || "");
  if (!containsHan(value)) return escapeHtml(value);
  const parts = segmentChineseText(value);
  let wordIndex = 0;
  return parts
    .map((part) => {
      if (part.type !== "han") return escapeHtml(part.value);
      wordIndex += 1;
      const safePart = escapeHtml(part.value);
      return `<span class="chinese-part" tabindex="0" data-semantic-field="zh" data-semantic-text="${safePart}" data-zh-part="${safePart}">${safePart}</span>`;
    })
    .join("");
}

function segmentChineseText(text) {
  const chunks = String(text || "").match(/[\u3400-\u9fff]+|[^\u3400-\u9fff]+/g) || [];
  return chunks.flatMap((chunk) => {
    if (!containsHan(chunk)) return [{ type: "text", value: chunk }];
    return segmentHanChunk(chunk).map((value) => ({ type: "han", value }));
  });
}

function segmentHanChunk(chunk) {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    try {
      const segmenter = new Intl.Segmenter("zh-CN", { granularity: "word" });
      const segments = [...segmenter.segment(chunk)]
        .map((segment) => segment.segment)
        .filter(Boolean);
      if (segments.length) return segments;
    } catch {
      // Fall back to simple chunking below.
    }
  }

  const chars = [...chunk];
  const result = [];
  for (let index = 0; index < chars.length; index += 1) {
    const current = chars[index];
    const next = chars[index + 1] || "";
    if (next && !isChineseParticle(current) && !isChineseParticle(next)) {
      result.push(current + next);
      index += 1;
    } else {
      result.push(current);
    }
  }
  return result;
}

function classifyChinesePart(part, index) {
  const value = String(part || "");
  const subjects = new Set(["我", "你", "他", "她", "它", "我们", "你们", "他们", "她们"]);
  const particles = new Set(["吗", "呢", "吧", "了", "的", "地", "得", "着", "过"]);
  const prepositions = new Set(["给", "在", "从", "到", "对", "向", "跟", "和", "为", "把", "被"]);
  const measureHints = /[一二两三四五六七八九十几半\d].*[个杯本件张次天年月分钟]/;
  const verbHints = /[是有想要能会可以请带给喝吃看说学写读做去来用帮问答买拿找]/;

  if (subjects.has(value)) return "subject";
  if (particles.has(value)) return "particle";
  if (prepositions.has(value)) return "preposition";
  if (measureHints.test(value)) return "measure";
  if (verbHints.test(value) || value.endsWith("了") || value.endsWith("着")) return "verb";
  if (index <= 1 && value.length <= 2) return "subject";
  return "object";
}

function chinesePartLabel(role) {
  return {
    subject: "Chủ ngữ",
    verb: "Động từ",
    object: "Bổ ngữ",
    measure: "Lượng từ",
    preposition: "Giới từ",
    particle: "Trợ từ",
  }[role] || "Thành phần";
}

function isChineseParticle(value) {
  return ["吗", "呢", "吧", "了", "的", "地", "得", "着", "过"].includes(value);
}

async function handleSentencePartHover(event) {
  if (!(event.target instanceof Element)) return;
  const part = event.target.closest("[data-part-text]");
  if (!part) return;
  speakEnglishPart(part);
  if (part.dataset.ipa || part.dataset.ipaLoading) return;

  part.dataset.ipaLoading = "true";
  part.dataset.ipaDisplay = "Loading IPA...";
  try {
    const ipa = await getEnglishPhonetic(part.dataset.partText || "", { partOnly: true });
    part.dataset.ipa = ipa;
    part.dataset.ipaDisplay = ipa || "IPA unavailable";
  } catch {
    part.dataset.ipaDisplay = "IPA unavailable";
  } finally {
    delete part.dataset.ipaLoading;
  }
}

function handleEnglishHoverVoice(event) {
  if (!(event.target instanceof Element)) return;
  if (event.target.closest("[data-part-text]")) return;
  const part = event.target.closest("[data-en-hover]");
  if (!part) return;
  speakEnglishPart(part);
}

function speakEnglishPart(part, options = {}) {
  const text = String(part.dataset.partText || part.dataset.enHover || part.dataset.enSpeak || part.textContent || "").trim();
  if (!looksEnglishText(text)) return;

  const now = Date.now();
  if (!options.force && text === lastEnglishPartText && now - lastEnglishPartAt < 1000) return;
  lastEnglishPartText = text;
  lastEnglishPartAt = now;

  part.classList.add("speaking");
  window.setTimeout(() => part.classList.remove("speaking"), 650);
  speakEnglish(text);
}

function handleChinesePartHover(event) {
  if (!(event.target instanceof Element)) return;
  const part = event.target.closest("[data-zh-part]");
  if (!part) return;
  speakChinesePart(part);
}

function speakChinesePart(part, options = {}) {
  const text = part.dataset.zhPart || "";
  if (!text || !containsHan(text)) return;

  const now = Date.now();
  if (!options.force && text === lastChinesePartText && now - lastChinesePartAt < 1200) return;
  lastChinesePartText = text;
  lastChinesePartAt = now;

  part.classList.add("speaking");
  window.setTimeout(() => part.classList.remove("speaking"), 700);
  speakChinese(text);
}

function handlePinyinPartHover(event) {
  if (!(event.target instanceof Element)) return;
  const part = event.target.closest("[data-pinyin-part]");
  if (!part) return;
  speakPinyinPart(part);
}

function speakPinyinPart(part, options = {}) {
  const linkedSpeech = getLinkedPinyinSpeechText(part);
  const text = linkedSpeech || part.dataset.pinyinZh || part.dataset.pinyinPart || "";
  if (!text.trim()) return;

  const now = Date.now();
  if (!options.force && text === lastPinyinPartText && now - lastPinyinPartAt < 1200) return;
  lastPinyinPartText = text;
  lastPinyinPartAt = now;

  part.classList.add("speaking");
  window.setTimeout(() => part.classList.remove("speaking"), 700);
  speakChinese(text);
}

function getLinkedPinyinSpeechText(part) {
  if (!part.classList.contains("linked-active")) return "";
  const root = part.closest("[data-semantic-id]");
  const spans = root ? [...root.querySelectorAll(".pinyin-part")] : [];
  const index = spans.indexOf(part);
  if (index < 0) return "";

  let start = index;
  let end = index;
  while (start > 0 && spans[start - 1].classList.contains("linked-active")) start -= 1;
  while (end < spans.length - 1 && spans[end + 1].classList.contains("linked-active")) end += 1;

  return spans
    .slice(start, end + 1)
    .map((span) => span.dataset.pinyinZh || "")
    .join("")
    .trim();
}

function handleAlignmentHover(event) {
  if (!(event.target instanceof Element)) return;
  if (pinnedAlignmentId) return;
  const part = event.target.closest("[data-semantic-field]");
  if (!part) return;
  activateSemanticAlignment(part);
}

function handleAlignmentOut(event) {
  if (!(event.target instanceof Element)) return;
  if (pinnedAlignmentId) return;
  const part = event.target.closest("[data-semantic-field]");
  if (!part) return;
  const next = event.relatedTarget instanceof Element ? event.relatedTarget.closest("[data-semantic-field]") : null;
  if (next && next.closest("[data-semantic-id]") === part.closest("[data-semantic-id]")) return;
  semanticHoverRequestId += 1;
  clearAlignment();
}

function handleAlignmentClick(event) {
  if (!(event.target instanceof Element)) return;
  const part = event.target.closest("[data-semantic-field]");
  if (part) {
    activateSemanticAlignment(part, { pinned: true });
    if (part.dataset.semanticField === "zh") speakChinesePart(part, { force: true });
    if (part.dataset.semanticField === "pinyin") speakPinyinPart(part, { force: true });
    return;
  }

  if (pinnedAlignmentRoot && !pinnedAlignmentRoot.contains(event.target)) {
    semanticHoverRequestId += 1;
    clearAlignment({ force: true });
  }
}

function activateSemanticAlignment(part, options = {}) {
  const root = part.closest("[data-semantic-id]");
  const field = part.dataset.semanticField || "";
  const phrase = (part.dataset.semanticText || part.textContent || "").trim();
  if (!root || !field || !phrase) return;

  const semanticId = root.dataset.semanticId || "";
  const hoverKey = `${semanticId}:${field}:${normalizeSemanticText(phrase, field)}`;
  if (hoverKey === activeAlignmentId) {
    if (options.pinned) pinSemanticAlignment(root, hoverKey);
    return;
  }

  clearAlignment({ force: options.pinned });
  activeAlignmentId = hoverKey;
  if (options.pinned) pinSemanticAlignment(root, hoverKey);
  const requestId = (semanticHoverRequestId += 1);
  const block = getSemanticBlock(root);
  const fallback = fallbackSemanticAlignment(block, field, phrase);
  applySemanticAlignment(root, part, fallback);

  const cached = semanticAlignmentCache.get(hoverKey);
  if (cached) {
    applySemanticAlignment(root, part, cached);
    return;
  }

  part.classList.add("semantic-loading");
  requestSemanticAlignment({ field, phrase, block })
    .then((alignment) => {
      if (requestId !== semanticHoverRequestId || activeAlignmentId !== hoverKey) return;
      const normalized = normalizeSemanticAlignment(alignment, field, phrase);
      semanticAlignmentCache.set(hoverKey, normalized);
      applySemanticAlignment(root, part, normalized);
    })
    .catch(() => {
      // Keep the local fallback highlight when AI is unavailable.
    })
    .finally(() => {
      part.classList.remove("semantic-loading");
    });
}

function pinSemanticAlignment(root, key) {
  document.querySelectorAll(".semantic-pinned-root").forEach((node) => node.classList.remove("semantic-pinned-root"));
  pinnedAlignmentId = key;
  pinnedAlignmentRoot = root;
  root.classList.add("semantic-pinned-root");
}

function applySemanticAlignment(root, sourcePart, alignment) {
  root.querySelectorAll(".linked-active").forEach((part) =>
    part.classList.remove("linked-active", "semantic-source-active", "linked-group-start", "linked-group-middle", "linked-group-end"),
  );
  sourcePart.classList.add("linked-active", "semantic-source-active");
  const sourceField = sourcePart.dataset.semanticField || "";
  if (sourceField === "pinyin") sourcePart.classList.add("linked-group-start", "linked-group-end");
  ["en", "vi", "zh", "pinyin"].forEach((field) => {
    if (field === sourceField) return;
    const phrases = Array.isArray(alignment[field]) ? alignment[field] : [];
    phrases.forEach((phrase) => markSemanticPhrase(root, field, phrase));
  });
}

function clearAlignment(options = {}) {
  if (pinnedAlignmentId && !options.force) return;
  if (!activeAlignmentId && !pinnedAlignmentId) return;
  document.querySelectorAll(".linked-active").forEach((part) =>
    part.classList.remove("linked-active", "semantic-source-active", "linked-group-start", "linked-group-middle", "linked-group-end"),
  );
  document.querySelectorAll(".semantic-loading").forEach((part) => part.classList.remove("semantic-loading"));
  document.querySelectorAll(".semantic-pinned-root").forEach((node) => node.classList.remove("semantic-pinned-root"));
  activeAlignmentId = "";
  pinnedAlignmentId = "";
  pinnedAlignmentRoot = null;
}

function registerSemanticBlock(id, data = {}) {
  if (!id) return;
  const current = semanticBlocks.get(id) || {};
  semanticBlocks.set(id, {
    ...current,
    ...Object.fromEntries(
      Object.entries(data).map(([key, value]) => [key, key === "pinyin" ? normalizePinyinForDisplay(value || "") : String(value || "")]),
    ),
  });
}

function getSemanticBlock(root) {
  const id = root.dataset.semanticId || root.closest("[data-semantic-id]")?.dataset.semanticId || "";
  const stored = semanticBlocks.get(id) || {};
  const visible = collectSemanticText(root);
  return { ...visible, ...stored };
}

function collectSemanticText(root) {
  const textFrom = (selector) => root.querySelector(selector)?.textContent?.trim() || "";
  return {
    en: textFrom(".sentence-en, .chat-main, .english-text-value"),
    vi: textFrom(".sentence-vi, .chat-translation"),
    zh: textFrom(".chat-chinese strong, .zh-box strong"),
    pinyin: normalizePinyinForDisplay(textFrom(".chat-chinese small, .zh-box small")),
  };
}

async function requestSemanticAlignment({ field, phrase, block }) {
  const response = await fetch("/api/ai/alignment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "qwen3:8b",
      field,
      phrase,
      en: block.en || "",
      vi: block.vi || "",
      zh: block.zh || "",
      pinyin: block.pinyin || "",
    }),
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.error || "alignment failed");
  return data.alignment || data;
}

function fallbackSemanticAlignment(block, field, phrase) {
  const alignment = normalizeSemanticAlignment({ [field]: [phrase] }, field, phrase);
  const wordMatch = findKnownWordAlignment(phrase);
  if (wordMatch) {
    alignment.en.push(wordMatch.en);
    alignment.vi.push(wordMatch.vi);
    alignment.zh.push(wordMatch.zh);
    alignment.pinyin.push(wordMatch.pinyin);
  }

  ["en", "vi", "zh", "pinyin"].forEach((targetField) => {
    const targetText = block[targetField] || "";
    const candidates = [phrase, wordMatch?.en, wordMatch?.vi, wordMatch?.zh, wordMatch?.pinyin].filter(Boolean);
    candidates.forEach((candidate) => {
      if (semanticTextContains(targetText, candidate, targetField)) alignment[targetField].push(candidate);
    });
  });

  return normalizeSemanticAlignment(alignment, field, phrase);
}

function normalizeSemanticAlignment(alignment = {}, field, phrase) {
  const normalized = {};
  ["en", "vi", "zh", "pinyin"].forEach((key) => {
    const values = Array.isArray(alignment[key]) ? alignment[key] : alignment[key] ? [alignment[key]] : [];
    normalized[key] = uniqueSemanticPhrases(values);
  });
  if (field && phrase) normalized[field] = uniqueSemanticPhrases([phrase, ...(normalized[field] || [])]);
  return normalized;
}

function uniqueSemanticPhrases(values) {
  const seen = new Set();
  return values
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .filter((value) => {
      const key = normalizeSemanticText(value);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function findKnownWordAlignment(phrase) {
  const key = cleanForCompare(phrase);
  if (!key) return null;
  const word = words.find((item) => cleanForCompare(item.text) === key);
  if (!word) return null;
  return {
    en: word.text || "",
    vi: word.meaningVi || "",
    zh: word.meaningZh || "",
    pinyin: word.pinyinZh || "",
  };
}

function semanticTextContains(text, phrase, field = "") {
  const normalizedText = normalizeSemanticText(text, field);
  const normalizedPhrase = normalizeSemanticText(phrase, field);
  return !!normalizedPhrase && normalizedText.includes(normalizedPhrase);
}

function markSemanticPhrase(root, field, phrase) {
  const spans = [...root.querySelectorAll(`[data-semantic-field="${field}"]`)];
  const phraseKey = normalizeSemanticText(phrase, field);
  if (!spans.length || !phraseKey) return false;

  for (let start = 0; start < spans.length; start += 1) {
    let combined = "";
    for (let end = start; end < spans.length; end += 1) {
      const text = (spans[end].dataset.semanticText || spans[end].textContent || "").trim();
      combined = field === "zh" ? `${combined}${text}` : [combined, text].filter(Boolean).join(" ");
      const combinedKey = normalizeSemanticText(combined, field);
      if (combinedKey === phraseKey) {
        for (let index = start; index <= end; index += 1) {
          spans[index].classList.add("linked-active");
          if (field === "pinyin") {
            if (index === start) spans[index].classList.add("linked-group-start");
            if (index === end) spans[index].classList.add("linked-group-end");
            if (index !== start && index !== end) spans[index].classList.add("linked-group-middle");
          }
        }
        return true;
      }
      if (combinedKey.length > phraseKey.length + 18) break;
    }
  }
  return false;
}

function normalizeSemanticText(text, field = "") {
  let value = String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
  if (field === "zh") return value.replace(/[^\u3400-\u9fff\da-z]/g, "");
  return value.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function setEnglishContent(container, text, options = {}) {
  container.textContent = "";
  const line = document.createElement("span");
  line.className = "english-inline";

  const value = document.createElement("span");
  value.className = "english-text-value interactive-sentence";
  value.innerHTML = interactiveSentenceHtml(text || "", options);
  line.append(value);

  const tools = createEnglishTools(text, options);
  if (tools) line.append(tools);

  container.append(line);
}

function createEnglishTools(text, options = {}) {
  const cleanText = String(text || "").trim();
  if (!looksEnglishText(cleanText)) return null;

  const tools = document.createElement("span");
  tools.className = "english-tools";
  tools.dataset.englishText = cleanText;

  if (options.voice) {
    const speakButton = document.createElement("button");
    speakButton.type = "button";
    speakButton.className = "en-speak";
    speakButton.dataset.enSpeak = cleanText;
    speakButton.title = "Listen English";
    speakButton.setAttribute("aria-label", "Listen English");
    speakButton.textContent = "▶";
    tools.append(speakButton);
  }

  const phoneticButton = document.createElement("button");
  phoneticButton.type = "button";
  phoneticButton.className = "phonetic-toggle";
  phoneticButton.dataset.phoneticText = cleanText;
  phoneticButton.title = "Show IPA";
  phoneticButton.setAttribute("aria-label", "Show IPA");
  tools.append(phoneticButton);

  const output = document.createElement("span");
  output.className = "phonetic-output";
  output.setAttribute("aria-live", "polite");
  tools.append(output);

  return tools;
}

function englishToolsHtml(text, options = {}) {
  const cleanText = String(text || "").trim();
  if (!looksEnglishText(cleanText)) return "";
  const safeText = escapeHtml(cleanText);
  return `
    <span class="english-tools" data-english-text="${safeText}">
      ${
        options.voice
          ? `<button type="button" class="en-speak" data-en-speak="${safeText}" title="Listen English" aria-label="Listen English">▶</button>`
          : ""
      }
      <button type="button" class="phonetic-toggle" data-phonetic-text="${safeText}" title="Show IPA" aria-label="Show IPA"></button>
      <span class="phonetic-output" aria-live="polite"></span>
    </span>
  `;
}

function handleEnglishAssistClick(event) {
  if (!(event.target instanceof Element)) return;
  const speakButton = event.target.closest("[data-en-speak]");
  if (speakButton) {
    event.preventDefault();
    event.stopPropagation();
    speakEnglish(speakButton.dataset.enSpeak || "");
    return;
  }

  const phoneticButton = event.target.closest("[data-phonetic-text]");
  if (phoneticButton) {
    event.preventDefault();
    event.stopPropagation();
    toggleEnglishPhonetic(phoneticButton);
    return;
  }

  if (!event.target.closest(".english-tools")) {
    hideEnglishPhonetics();
  }
}

async function toggleEnglishPhonetic(button) {
  const tools = button.closest(".english-tools");
  if (!tools) return;
  const wasActive = tools.classList.contains("active");
  hideEnglishPhonetics(tools);
  if (wasActive) {
    tools.classList.remove("active");
    return;
  }

  tools.classList.add("active");
  const output = tools.querySelector(".phonetic-output");
  const text = button.dataset.phoneticText || tools.dataset.englishText || "";
  if (!output || !text) return;

  if (button.dataset.ipa) {
    output.textContent = button.dataset.ipa;
    return;
  }

  output.textContent = "Loading IPA...";
  button.disabled = true;
  try {
    const ipa = await getEnglishPhonetic(text);
    button.dataset.ipa = ipa;
    output.textContent = ipa || "IPA unavailable.";
  } catch {
    output.textContent = "IPA unavailable.";
  } finally {
    button.disabled = false;
  }
}

function hideEnglishPhonetics(exceptTools = null) {
  $$(".english-tools.active").forEach((tools) => {
    if (tools !== exceptTools) tools.classList.remove("active");
  });
}

async function getEnglishPhonetic(text, options = {}) {
  const key = `${options.partOnly ? "part" : "sentence"}:${normalizePhoneticCacheKey(text)}`;
  if (englishPhoneticCache[key]) return englishPhoneticCache[key];

  const response = await fetch("/api/ai/phonetic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: els.aiModelSelect.value,
      text,
      scope: options.partOnly ? "part" : "sentence",
    }),
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.error || "IPA request failed");

  const ipa = String(data.ipa || "").trim();
  if (ipa) {
    englishPhoneticCache[key] = ipa;
    saveEnglishPhoneticCache();
  }
  return ipa;
}

function looksEnglishText(text) {
  const value = String(text || "").trim();
  return /[A-Za-z]/.test(value) && !containsHan(value);
}

function isGradableChatInput(text) {
  const language = detectChatInputLanguage(text);
  return language === "english" || language === "chinese";
}

function detectChatInputLanguage(text) {
  const value = String(text || "").trim();
  if (!value) return "other";
  if (containsHan(value)) return "chinese";
  if (looksPinyinInput(value)) return "pinyin";
  if (looksVietnameseInput(value)) return "vietnamese";
  if (looksEnglishInput(value)) return "english";
  return "other";
}

function looksPinyinInput(text) {
  const value = String(text || "").trim();
  if (!value || containsHan(value)) return false;
  const normalized = normalizePinyinForDisplay(value);
  if (!hasToneNumbers(value) && !hasPinyinToneMarks(normalized)) return false;
  return splitPinyinSyllables(normalized).length > 0;
}

function looksVietnameseInput(text) {
  const value = String(text || "").trim();
  if (/[\u00c0-\u1ef9]/i.test(value)) return true;
  const tokens = latinTokens(value);
  if (!tokens.length) return false;
  const hintCount = tokens.filter((token) => VIETNAMESE_HINT_WORDS.has(token)).length;
  return hintCount >= Math.min(2, tokens.length);
}

function looksEnglishInput(text) {
  const value = String(text || "").trim();
  if (!/[A-Za-z]/.test(value) || /[\u00c0-\u1ef9]/i.test(value) || containsHan(value)) return false;
  const tokens = latinTokens(value);
  if (!tokens.length) return false;
  const knownCount = tokens.filter((token) => isKnownEnglishToken(token)).length;
  if (tokens.length === 1) return knownCount === 1;
  return knownCount / tokens.length >= 0.45;
}

function isKnownEnglishToken(token) {
  if (COMMON_ENGLISH_WORDS.has(token)) return true;
  if (words.some((word) => cleanForCompare(word.text) === token)) return true;
  return /(?:ed|ing|s)$/.test(token) && COMMON_ENGLISH_WORDS.has(token.replace(/(?:ed|ing|s)$/, ""));
}

function latinTokens(text) {
  return String(text || "")
    .toLowerCase()
    .match(/[a-z]+(?:'[a-z]+)?/g) || [];
}

function normalizePhoneticCacheKey(text) {
  return String(text || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function appendChatMessage(role, content, translation = "", chinese = "", pinyin = "") {
  const message = document.createElement("div");
  message.className = `chat-message ${role}`;
  if (role === "assistant") {
    const alignPrefix = createAlignmentPrefix("assistant");
    message.dataset.alignPrefix = alignPrefix;
    message.dataset.semanticId = alignPrefix;
    registerSemanticBlock(alignPrefix, {
      en: content,
      vi: translation,
      zh: chinese,
      pinyin: normalizePinyinForDisplay(pinyin || ""),
    });
    const main = document.createElement("div");
    main.className = "chat-main";
    setEnglishContent(main, content, { voice: true, alignPrefix });
    message.append(main);

    if (translation) {
      const translationBox = document.createElement("div");
      translationBox.className = "chat-translation";
      translationBox.innerHTML = alignedTranslationHtml(translation, content, alignPrefix);
      message.append(translationBox);
    }

    if (chinese) {
      const chineseBox = document.createElement("div");
      chineseBox.className = "chat-chinese";
      const speakButton = document.createElement("button");
      speakButton.className = "zh-speak";
      speakButton.type = "button";
      speakButton.dataset.zhText = chinese;
      speakButton.title = "Nghe tiếng Trung";
      speakButton.setAttribute("aria-label", "Nghe tiếng Trung");
      speakButton.textContent = "▶";

      const textWrap = document.createElement("div");
      const zhText = document.createElement("strong");
      setChineseContent(zhText, chinese, { alignPrefix, sourceText: content });
      const pinyinText = document.createElement("small");
      setPinyinContent(pinyinText, pinyin || "", { alignPrefix, sourceText: content, zhText: chinese });
      textWrap.append(zhText, pinyinText);
      chineseBox.append(speakButton, textWrap);
      message.append(chineseBox);
    }
  } else {
    message.textContent = content;
  }
  els.chatMessages.append(message);
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
}

function appendAssistantBlocks(blocks) {
  const normalized = blocks
    .map((block) => ({
      en: String(block.en || block.answer_en || "").trim(),
      vi: String(block.vi || block.translation_vi || "").trim(),
      zh: String(block.zh || block.chinese || "").trim(),
      pinyin: normalizePinyinForDisplay(block.pinyin || ""),
    }))
    .filter((block) => block.en);

  if (!normalized.length) {
    appendChatMessage("assistant", "The AI did not return an English answer.", "");
    return;
  }

  normalized.forEach((block) => {
    appendChatMessage("assistant", block.en, block.vi, block.zh, block.pinyin);
  });
}

function buildAiContext() {
  return {
    word: activeWord.text,
    ipa: activeWord.ipa,
    partOfSpeech: activeWord.pos,
    meaningVi: activeWord.meaningVi,
    stress: activeWord.stress,
    examples: activeWord.examples.slice(0, 2).map((example) => ({
      sentence: example.sentence,
      translationVi: example.translationVi,
      segmented: example.segmented,
      grammar: example.grammarExplanation,
      breakdown: example.breakdown,
    })),
  };
}

function buildFreeChatContext() {
  return {
    mode: "free-chat",
    note: "Do not use the currently selected vocabulary word or examples as chat context.",
  };
}

function renderWordChinese(word) {
  const key = wordChineseKey(word);
  const data = getChineseData(key, word.meaningZh, word.pinyinZh);
  const alignPrefix = `word-${word.id}`;
  els.wordChineseBox.dataset.semanticId = alignPrefix;
  registerSemanticBlock(alignPrefix, {
    en: word.text || "",
    vi: word.meaningVi || "",
    zh: data?.zh || "",
    pinyin: data?.pinyin || "",
  });
  els.wordChineseBox.classList.toggle("pending", !data?.zh);
  setChineseContent(els.wordChineseText, data?.zh || "Đang tạo tiếng Trung...", {
    alignPrefix,
    sourceText: word.text,
  });
  setPinyinContent(els.wordPinyinText, data?.pinyin || "Pinyin sẽ hiện ở đây", {
    alignPrefix,
    sourceText: word.text,
    zhText: data?.zh || "",
  });
  els.speakWordChineseButton.disabled = !data?.zh;
}

function chineseBoxHtml(key, options = {}) {
  const data = chineseCache[key];
  const zh = data?.zh || "Đang tạo tiếng Trung...";
  const pinyin = data?.pinyin || "Pinyin sẽ hiện ở đây";
  if (options.alignPrefix) {
    registerSemanticBlock(options.alignPrefix, {
      zh: data?.zh || "",
      pinyin: data?.pinyin || "",
    });
  }
  return `
    <div class="zh-box ${data?.zh ? "" : "pending"}" data-zh-key="${escapeHtml(key)}" data-align-prefix="${escapeHtml(options.alignPrefix || "")}" data-source-text="${escapeHtml(options.sourceText || "")}">
      <button class="zh-speak" type="button" title="Nghe tiếng Trung" aria-label="Nghe tiếng Trung" data-zh-text="${escapeHtml(data?.zh || "")}" ${data?.zh ? "" : "disabled"}>▶</button>
      <div>
        <strong>${interactiveChineseHtml(zh, options)}</strong>
        <small>${alignedPinyinHtml(pinyin, { ...options, zhText: zh })}</small>
      </div>
    </div>
  `;
}

async function loadChineseTranslations(word) {
  seedChineseCache(word);
  const items = [
    {
      id: wordChineseKey(word),
      type: "word",
      en: word.text,
      vi: word.meaningVi,
    },
    ...word.examples.map((example, index) => ({
      id: sentenceChineseKey(word, example, index),
      type: "sentence",
      en: example.sentence,
      vi: example.translationVi,
    })),
  ].filter((item) => item.en && needsChineseRefresh(chineseCache[item.id]));

  if (!items.length) {
    refreshChineseBoxes();
    return;
  }

  try {
    const response = await fetch("/api/ai/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: els.aiModelSelect.value,
        items,
      }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "Không dịch được tiếng Trung");
    data.items.forEach((item) => {
      if (item.id && item.zh) {
        chineseCache[item.id] = {
          zh: item.zh,
          pinyin: normalizePinyinForDisplay(item.pinyin || ""),
        };
      }
    });
    saveChineseCache();
    refreshChineseBoxes();
  } catch {
    refreshChineseBoxes();
  }
}

function refreshChineseBoxes() {
  renderWordChinese(activeWord);
  document.querySelectorAll("[data-zh-key]").forEach((box) => {
    const data = chineseCache[box.dataset.zhKey];
    const button = box.querySelector(".zh-speak");
    const strong = box.querySelector("strong");
    const small = box.querySelector("small");
    const semanticId = box.dataset.alignPrefix || box.dataset.semanticId || "";
    if (semanticId) {
      registerSemanticBlock(semanticId, {
        zh: data?.zh || "",
        pinyin: data?.pinyin || "",
      });
    }
    box.classList.toggle("pending", !data?.zh);
    if (strong) {
      setChineseContent(strong, data?.zh || "Đang tạo tiếng Trung...", {
        alignPrefix: box.dataset.alignPrefix || "",
        sourceText: box.dataset.sourceText || "",
      });
    }
    if (small) {
      setPinyinContent(small, data?.pinyin || "Pinyin sẽ hiện ở đây", {
        alignPrefix: box.dataset.alignPrefix || "",
        sourceText: box.dataset.sourceText || "",
        zhText: data?.zh || "",
      });
    }
    if (button) {
      button.disabled = !data?.zh;
      button.dataset.zhText = data?.zh || "";
    }
  });
}

function seedChineseCache(word) {
  if (word.meaningZh) {
    seedChineseCacheValue(wordChineseKey(word), word.meaningZh, word.pinyinZh);
  }

  word.examples.forEach((example, index) => {
    if (example.translationZh) {
      seedChineseCacheValue(sentenceChineseKey(word, example, index), example.translationZh, example.pinyinZh);
    }
  });
  saveChineseCache();
}

function getChineseData(key, fallbackZh = "", fallbackPinyin = "") {
  if (chineseCache[key]?.zh) {
    chineseCache[key].pinyin = normalizePinyinForDisplay(chineseCache[key].pinyin || "");
    return chineseCache[key];
  }
  if (!fallbackZh) return null;
  chineseCache[key] = { zh: fallbackZh, pinyin: normalizePinyinForDisplay(fallbackPinyin || "") };
  saveChineseCache();
  return chineseCache[key];
}

function seedChineseCacheValue(key, zh, pinyin = "") {
  const next = { zh, pinyin: normalizePinyinForDisplay(pinyin || "") };
  const current = chineseCache[key];
  if (!current?.zh || (!needsChineseRefresh(next) && needsChineseRefresh(current))) {
    chineseCache[key] = next;
  }
}

function needsChineseRefresh(data) {
  if (!data?.zh) return true;
  if (!containsHan(data.zh)) return false;
  const pinyin = normalizePinyinForDisplay(data.pinyin || "");
  return !pinyin || !hasPinyinToneMarks(pinyin);
}

function buildLocalPinyinDictionary() {
  const map = new Map();
  COMMON_PINYIN_ENTRIES.forEach(([zh, pinyin]) => addLocalPinyinEntry(map, zh, pinyin));

  words.forEach((word) => {
    addLocalPinyinEntry(map, word.meaningZh, word.pinyinZh);
    word.examples.forEach((example) => {
      addLocalPinyinEntry(map, example.translationZh, example.pinyinZh);
    });
  });

  Object.values(chineseCache || {}).forEach((entry) => {
    addLocalPinyinEntry(map, entry.zh, entry.pinyin);
  });

  return [...map.entries()]
    .map(([zh, pinyin]) => ({ zh, pinyin, length: [...zh].length }))
    .sort((a, b) => b.length - a.length || b.zh.length - a.zh.length);
}

function addLocalPinyinEntry(map, zh, pinyin) {
  const han = String(zh || "").replace(/[^\u3400-\u9fff]/g, "");
  const marked = normalizePinyinForDisplay(pinyin || "");
  if (!han || !marked) return;
  if (!map.has(han) || han.length > 1) map.set(han, marked);

  const chars = [...han];
  const syllables = splitPinyinSyllables(marked);
  if (chars.length !== syllables.length) return;
  chars.forEach((char, index) => {
    if (!map.has(char)) map.set(char, syllables[index]);
  });
}

function splitPinyinSyllables(pinyin) {
  return normalizePinyinForDisplay(pinyin || "").match(/[\p{L}\p{M}\u0300-\u036f]+/gu) || [];
}

function chineseTextToLocalPinyin(text) {
  const chunks = String(text || "").match(/[\u3400-\u9fff]+|[^\u3400-\u9fff]+/g) || [];
  const output = chunks
    .map((chunk) => (containsHan(chunk) ? hanChunkToLocalPinyin(chunk) : normalizeChinesePunctuationForPinyin(chunk)))
    .filter(Boolean)
    .join(" ");
  return normalizePinyinForDisplay(output);
}

function hanChunkToLocalPinyin(chunk) {
  const chars = [...String(chunk || "")];
  const result = [];
  let index = 0;
  while (index < chars.length) {
    const rest = chars.slice(index).join("");
    const match = localPinyinDictionary.find((entry) => rest.startsWith(entry.zh));
    if (match) {
      result.push(match.pinyin);
      index += match.length;
    } else {
      index += 1;
    }
  }
  return result.join(" ");
}

function normalizeChinesePunctuationForPinyin(text) {
  return String(text || "")
    .replace(/[，、]/g, ",")
    .replace(/[。]/g, ".")
    .replace(/[！]/g, "!")
    .replace(/[？]/g, "?")
    .replace(/[；]/g, ";")
    .replace(/[：]/g, ":")
    .trim();
}

function containsHan(text) {
  return /[\u3400-\u9fff]/.test(String(text || ""));
}

function hasToneNumbers(text) {
  return /[a-züÜvV:]+[1-5]/i.test(String(text || ""));
}

function hasPinyinToneMarks(text) {
  return /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜńňǹḿ]/i.test(String(text || ""));
}

function normalizePinyinForDisplay(text) {
  return String(text || "")
    .replace(/([a-züÜvV:]+[1-5])/g, (syllable) => numberedSyllableToMarked(syllable))
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?，。！？；：])/g, "$1")
    .trim();
}

function pinyinToneSignature(text) {
  return normalizePinyinForDisplay(text || "")
    .toLowerCase()
    .replace(/u:/g, "ü")
    .normalize("NFC")
    .split("")
    .map((char) => {
      if (PINYIN_TONE_SIGNATURE_MAP[char]) return PINYIN_TONE_SIGNATURE_MAP[char];
      if (/[a-z]/.test(char)) return char;
      return "";
    })
    .join("");
}

function pinyinToneMatches(source, candidate) {
  const sourceKey = pinyinToneSignature(source);
  const candidateKey = pinyinToneSignature(candidate);
  return !!sourceKey && !!candidateKey && sourceKey === candidateKey;
}

function numberedSyllableToMarked(raw) {
  const match = String(raw).match(/^([a-züÜvV:]+)([1-5])$/i);
  if (!match) return raw;

  const tone = Number(match[2]);
  let syllable = match[1]
    .toLowerCase()
    .replace(/u:/g, "ü")
    .replace(/v/g, "ü");
  if (tone === 5) return syllable;

  const index = findToneVowelIndex(syllable);
  if (index < 0) return syllable;

  const toneMarks = {
    a: ["a", "ā", "á", "ǎ", "à"],
    e: ["e", "ē", "é", "ě", "è"],
    i: ["i", "ī", "í", "ǐ", "ì"],
    o: ["o", "ō", "ó", "ǒ", "ò"],
    u: ["u", "ū", "ú", "ǔ", "ù"],
    ü: ["ü", "ǖ", "ǘ", "ǚ", "ǜ"],
  };
  const vowel = syllable[index];
  return `${syllable.slice(0, index)}${toneMarks[vowel]?.[tone] || vowel}${syllable.slice(index + 1)}`;
}

function findToneVowelIndex(syllable) {
  for (const vowel of ["a", "e"]) {
    const index = syllable.indexOf(vowel);
    if (index >= 0) return index;
  }

  const ouIndex = syllable.indexOf("ou");
  if (ouIndex >= 0) return ouIndex;

  for (let index = syllable.length - 1; index >= 0; index -= 1) {
    if ("iouü".includes(syllable[index])) return index;
  }
  return -1;
}

function handleChineseVoiceClick(event) {
  const button = event.target.closest("[data-zh-text]");
  if (!button || button.disabled) return;
  speakChinese(button.dataset.zhText);
}

function speakChinese(text) {
  if (!("speechSynthesis" in window) || !text) return;
  stopAudio();
  speakWithVoice(text, {
    lang: "zh-CN",
    rate: 0.92,
    preferFemale: true,
  });
}

function speakEnglish(text) {
  if (!("speechSynthesis" in window) || !text) return;
  stopAudio();
  speakWithVoice(text, {
    lang: "en-US",
    rate: Math.min(Math.max(playbackRate, 0.75), 1.35),
    pitch: 1.06,
    preferFemale: true,
  });
}

function warmSpeechVoices() {
  if (!("speechSynthesis" in window)) return;
  speechVoices = window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    speechVoices = window.speechSynthesis.getVoices();
  });
}

function speakWithVoice(text, options = {}) {
  currentUtterance = createSpeechUtterance(text, options);
  window.speechSynthesis.speak(currentUtterance);
}

function createSpeechUtterance(text, options = {}) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = options.lang || "en-US";
  utterance.rate = options.rate || 1;
  utterance.pitch = options.pitch || 1;

  const voice = pickSpeechVoice(options.lang || "en-US", {
    preferFemale: options.preferFemale,
  });
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || utterance.lang;
  }
  return utterance;
}

function pickSpeechVoice(lang, options = {}) {
  const voices = getSpeechVoices();
  if (!voices.length) return null;

  const requested = String(lang || "").toLowerCase();
  const family = requested.split("-")[0];
  const candidates = voices.filter((voice) => {
    const voiceLang = String(voice.lang || "").toLowerCase();
    return voiceLang === requested || voiceLang.startsWith(`${family}-`);
  });
  const pool = candidates.length ? candidates : voices;
  return pool
    .slice()
    .sort((a, b) => scoreSpeechVoice(b, requested, options) - scoreSpeechVoice(a, requested, options))[0];
}

function getSpeechVoices() {
  if (!("speechSynthesis" in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length) speechVoices = voices;
  return speechVoices;
}

function scoreSpeechVoice(voice, requestedLang, options = {}) {
  const name = String(voice.name || "").toLowerCase();
  const lang = String(voice.lang || "").toLowerCase();
  let score = 0;
  if (lang === requestedLang) score += 30;
  if (lang.startsWith(`${requestedLang.split("-")[0]}-`)) score += 12;
  if (voice.localService) score += 4;
  if (options.preferFemale && isLikelyFemaleVoice(name)) score += 80;
  if (options.preferFemale && isLikelyMaleVoice(name)) score -= 60;
  if (name.includes("natural") || name.includes("neural")) score += 8;
  if (name.includes("google") || name.includes("microsoft")) score += 3;
  return score;
}

function isLikelyFemaleVoice(name) {
  return [
    "female",
    "jenny",
    "aria",
    "ava",
    "emma",
    "ana",
    "zira",
    "michelle",
    "samantha",
    "victoria",
    "susan",
    "moira",
    "tessa",
    "karen",
    "hazel",
    "sonia",
    "libby",
    "natasha",
    "joanna",
    "kendra",
    "kimberly",
    "salli",
    "ivy",
    "amy",
    "nicole",
    "olivia",
    "xiaoxiao",
    "xiaoyi",
    "huihui",
    "yaoyao",
    "tingting",
    "hanhan",
  ].some((keyword) => name.includes(keyword));
}

function isLikelyMaleVoice(name) {
  if (name.includes("female")) return false;
  return [
    "male",
    "david",
    "mark",
    "guy",
    "george",
    "daniel",
    "james",
    "richard",
    "ryan",
    "brian",
    "christopher",
    "eric",
    "kang",
  ].some((keyword) => name.includes(keyword));
}

function wordChineseKey(word) {
  return `word:${word.id}:${word.text}`;
}

function sentenceChineseKey(word, example, index) {
  return `sentence:${word.id}:${example.id ?? index}:${hashString(example.sentence || "")}`;
}

function hashString(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash.toString(36);
}

function playWord(word) {
  currentPlayable = { text: word.text, audio: word.audio, label: word.text };
  els.dockTitle.innerHTML = stressWordHtml(word);
  playCurrent();
}

function playExample(example, word = activeWord) {
  if (!example) return;
  currentPlayable = {
    text: example.sentence,
    audio: example.audio,
    label: word?.text || "Câu ví dụ",
    segments: example.segmented?.length ? example.segmented : example.breakdown?.map((chunk) => chunk.text).filter(Boolean),
  };
  if (word?.text) {
    els.dockTitle.innerHTML = stressWordHtml(word);
  } else {
    els.dockTitle.textContent = currentPlayable.label;
  }
  playCurrent();
}

function playCurrent() {
  stopAudio();
  animateDockProgress();
  speakText(currentPlayable.text);
}

function speakText(text) {
  if (!("speechSynthesis" in window) || !text) return;
  const segments = currentPlayable.segments?.filter(Boolean);
  if (pauseDelay > 0 && segments?.length > 1) {
    speakSegments(segments);
    return;
  }
  window.speechSynthesis.cancel();
  speakWithVoice(text, {
    lang: "en-US",
    rate: Math.min(playbackRate, 2),
    pitch: 1.06,
    preferFemale: true,
  });
}

function speakSegments(segments) {
  window.speechSynthesis.cancel();
  speechTimers.forEach((timer) => clearTimeout(timer));
  speechTimers = [];

  let index = 0;
  const speakNext = () => {
    if (index >= segments.length) return;
    currentUtterance = createSpeechUtterance(segments[index], {
      lang: "en-US",
      rate: Math.min(playbackRate, 2),
      pitch: 1.06,
      preferFemale: true,
    });
    currentUtterance.onend = () => {
      index += 1;
      speechTimers.push(setTimeout(speakNext, pauseDelay * 1000));
    };
    window.speechSynthesis.speak(currentUtterance);
  };

  speakNext();
}

function stopAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  speechTimers.forEach((timer) => clearTimeout(timer));
  speechTimers = [];
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

function updateDockSubtitle() {
  const pauseText = pauseDelay > 0 ? ` · nghỉ ${pauseDelay}s` : "";
  els.dockSubtitle.textContent = `Tốc độ x${playbackRate}${pauseText}`;
}

function toggleBookmark() {
  const id = activeWord.id;
  storage.bookmarks = storage.bookmarks.includes(id)
    ? storage.bookmarks.filter((item) => item !== id)
    : [...storage.bookmarks, id];
  saveStorage();
  updateStats();
  updateActionStates();
}

function setStatus(id, status) {
  storage.status[id] = status;
  if (status === "known") {
    storage.reviewed[id] = (storage.reviewed[id] || 0) + 1;
  }
  saveStorage();
  updateStats();
  updateActionStates();
  renderReview();
}

function updateActionStates() {
  const status = storage.status[activeWord.id];
  els.bookmarkButton.classList.toggle("active", storage.bookmarks.includes(activeWord.id));
  els.bookmarkButton.textContent = storage.bookmarks.includes(activeWord.id) ? "★" : "☆";
  els.markLearningButton.classList.toggle("active", status === "learning");
  els.markKnownButton.classList.toggle("active", status === "known");
}

function updateStats() {
  const known = Object.values(storage.status).filter((status) => status === "known").length;
  const learning = Object.values(storage.status).filter((status) => status === "learning").length;
  els.wordCount.textContent = `${words.length.toLocaleString("vi-VN")} từ`;
  els.learnedCount.textContent = `${known.toLocaleString("vi-VN")} đã thuộc`;
  els.bookmarkedCount.textContent = `${storage.bookmarks.length.toLocaleString("vi-VN")} lưu`;
  els.progressKnown.textContent = known.toLocaleString("vi-VN");
  els.progressLearning.textContent = learning.toLocaleString("vi-VN");
  els.progressSaved.textContent = storage.bookmarks.length.toLocaleString("vi-VN");
  els.progressCoverage.textContent = `${Math.round((known / words.length) * 100)}%`;
  els.streakDays.textContent = storage.streak || 0;
}

function renderProgress() {
  updateStats();
  const rows = storage.bookmarks
    .map((id) => words[id])
    .filter(Boolean)
    .map((word) => `${word.text}\t${word.ipa}\t${word.meaningVi}\t${word.examples[0]?.sentence || ""}`)
    .join("\n");
  els.ankiOutput.value = rows;
}

function copyAnkiTsv() {
  renderProgress();
  els.ankiOutput.select();
  document.execCommand("copy");
  els.copyAnkiButton.textContent = "Đã copy";
  setTimeout(() => {
    els.copyAnkiButton.textContent = "Copy TSV";
  }, 1300);
}

function loadStorage() {
  try {
    const saved = JSON.parse(localStorage.getItem("ecolingoProgress") || "{}");
    return {
      status: saved.status || {},
      bookmarks: Array.isArray(saved.bookmarks) ? saved.bookmarks : [],
      reviewed: saved.reviewed || {},
      studiedDays: Array.isArray(saved.studiedDays) ? saved.studiedDays : [],
      streak: saved.streak || 0,
    };
  } catch {
    return { status: {}, bookmarks: [], reviewed: {}, studiedDays: [], streak: 0 };
  }
}

function saveStorage() {
  localStorage.setItem("ecolingoProgress", JSON.stringify(storage));
}

function loadChatSettings() {
  const defaults = {
    userCards: true,
    aiCards: true,
    showEnglish: true,
    showChinese: true,
  };
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem(CHAT_SETTINGS_KEY) || "{}"),
    };
  } catch {
    return defaults;
  }
}

function saveChatSettings() {
  localStorage.setItem(CHAT_SETTINGS_KEY, JSON.stringify(chatSettings));
}

function loadTheme() {
  return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
}

function saveTheme() {
  localStorage.setItem(THEME_KEY, currentTheme);
}

function loadEnglishStressVisible() {
  return localStorage.getItem(ENGLISH_STRESS_KEY) !== "off";
}

function saveEnglishStressVisible() {
  localStorage.setItem(ENGLISH_STRESS_KEY, englishStressVisible ? "on" : "off");
}

function loadChineseCache() {
  try {
    return JSON.parse(localStorage.getItem(CHINESE_CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveChineseCache() {
  localStorage.setItem(CHINESE_CACHE_KEY, JSON.stringify(chineseCache));
}

function loadHanziPracticeQueue() {
  try {
    const saved = JSON.parse(localStorage.getItem(HANZI_PRACTICE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved
          .filter((item) => containsHan(item?.char || ""))
          .map((item) =>
            createHanziItem(item.char, {
              pinyin: item.pinyin || "",
              meaning: item.meaning || "",
              source: item.source || "",
              strokeCount: item.strokeCount || 0,
            }),
          )
      : [];
  } catch {
    return [];
  }
}

function saveHanziPracticeQueue() {
  localStorage.setItem(HANZI_PRACTICE_KEY, JSON.stringify(hanziPracticeQueue.slice(0, 80)));
}

function loadHanziBrushSettings() {
  try {
    return normalizeHanziBrushSettings(JSON.parse(localStorage.getItem(HANZI_BRUSH_KEY) || "{}"));
  } catch {
    return normalizeHanziBrushSettings();
  }
}

function saveHanziBrushSettings() {
  localStorage.setItem(HANZI_BRUSH_KEY, JSON.stringify(hanziBrushSettings));
}

function loadEnglishPhoneticCache() {
  try {
    return JSON.parse(localStorage.getItem(ENGLISH_PHONETIC_CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveEnglishPhoneticCache() {
  localStorage.setItem(ENGLISH_PHONETIC_CACHE_KEY, JSON.stringify(englishPhoneticCache));
}

function markStudiedToday() {
  const today = new Date().toISOString().slice(0, 10);
  if (!storage.studiedDays.includes(today)) {
    storage.studiedDays.push(today);
    storage.studiedDays = storage.studiedDays.slice(-30);
  }
  storage.streak = calculateStreak(storage.studiedDays);
  saveStorage();
  renderWeekStrip();
  updateStats();
}

function renderWeekStrip() {
  const days = lastDays(7);
  els.weekStrip.innerHTML = days
    .map((day) => `<span class="${storage.studiedDays.includes(day) ? "done" : ""}"></span>`)
    .join("");
}

function calculateStreak(days) {
  const set = new Set(days);
  let streak = 0;
  const date = new Date();
  while (set.has(date.toISOString().slice(0, 10))) {
    streak += 1;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

function lastDays(count) {
  return Array.from({ length: count }, (_, offset) => {
    const date = new Date();
    date.setDate(date.getDate() - (count - offset - 1));
    return date.toISOString().slice(0, 10);
  });
}

function renderWave(container, count, maxHeight = 30) {
  container.innerHTML = Array.from({ length: count }, (_, index) => {
    const height = 5 + ((index * 13) % maxHeight);
    return `<span style="height:${height}px"></span>`;
  }).join("");
}

function animateDockProgress() {
  const bars = els.dockWave.querySelectorAll("span");
  bars.forEach((bar) => bar.classList.remove("played"));
  bars.forEach((bar, index) => {
    if (index < Math.min(32, bars.length)) {
      setTimeout(() => bar.classList.add("played"), index * 20);
    }
  });
}

function randomExample() {
  const word = words[Math.floor(Math.random() * words.length)];
  const example = word.examples[Math.floor(Math.random() * Math.max(word.examples.length, 1))];
  return { word, example };
}

function usageFromWord(word) {
  const first = word.examples[0]?.grammarExplanation;
  if (!first) return "Chọn một câu bên dưới để xem phân tích thành phần câu.";
  return `${first.type || "Câu ví dụ"} · ${first.tense || "theo ngữ cảnh"}: ${first.explanation || "Có phân tích chi tiết bên dưới."}`;
}

function verbForms(word) {
  if (!word.v2 && !word.v3) return "";
  return `V2: ${word.v2 || "-"} · V3: ${word.v3 || "-"}`;
}

function posKey(pos = "") {
  const value = pos.toLowerCase();
  if (value.includes("noun")) return "noun";
  if (value.includes("verb")) return "verb";
  if (value.includes("adjective") || value.includes("adj")) return "adjective";
  if (value.includes("adverb") || value.includes("adv")) return "adverb";
  return "other";
}

function shortPos(pos = "") {
  const key = posKey(pos);
  return { noun: "N", verb: "V", adjective: "Adj", adverb: "Adv", other: "Khác" }[key];
}

function highlightWord(sentence, word) {
  if (!sentence || !word) return escapeHtml(sentence || "");
  const pattern = new RegExp(`\\b(${escapeRegExp(word)})\\b`, "gi");
  return escapeHtml(sentence).replace(pattern, "<mark>$1</mark>");
}

function renderBreakdown(example) {
  if (example.breakdown?.length) {
    return example.breakdown
      .map(
        (chunk) => `
          <div class="chunk">
            <strong ${englishHoverAttr(chunk.text || "")}>${stressEnglishTextHtml(chunk.text || "")}</strong>
            <small>${escapeHtml(chunk.function || "")}</small>
            <span>${escapeHtml(chunk.meaningVi || "")}</span>
          </div>
        `,
      )
      .join("");
  }
  return emptyChunks(example.segmented);
}

function emptyChunks(segments = []) {
  return segments
    .map(
      (text, index) => `
        <div class="chunk">
          <strong ${englishHoverAttr(text)}>${stressEnglishTextHtml(text)}</strong>
          <small>Đoạn ${index + 1}</small>
          <span>xem bản dịch câu</span>
        </div>
      `,
    )
    .join("");
}

function normalize(value = "") {
  return value
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function cleanForCompare(value = "") {
  return normalize(value).replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
}

function similarity(a, b) {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  const aWords = a.split(" ");
  const bWords = new Set(b.split(" "));
  const hits = aWords.filter((word) => bWords.has(word)).length;
  return hits / Math.max(aWords.length, 1);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeHtml(value = "") {
  return value
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

const root = __dirname;
loadLocalEnv(path.join(root, ".env"));
const port = Number(process.env.PORT || 4175);
const host = process.env.HOST || "0.0.0.0";
const ollamaUrl = new URL(process.env.OLLAMA_URL || "http://127.0.0.1:11434");
const cloudAiApiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY || "";
const configuredAiProvider = String(process.env.AI_PROVIDER || "").trim().toLowerCase();
const aiProvider = configuredAiProvider
  ? normalizeAiProvider(configuredAiProvider)
  : cloudAiApiKey
    ? "cloud"
    : "ollama";
const cloudAiBaseUrl = String(process.env.AI_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").trim();
const cloudAiModel = String(process.env.AI_MODEL || process.env.OPENAI_MODEL || "gpt-4o-mini").trim();
const cloudAiFastModel = String(process.env.AI_FAST_MODEL || process.env.OPENAI_FAST_MODEL || cloudAiModel).trim();
const cloudAiPhoneticModel = String(process.env.AI_PHONETIC_MODEL || process.env.OPENAI_PHONETIC_MODEL || cloudAiModel).trim();
const cloudAiJsonMode = String(process.env.AI_JSON_MODE || "true").trim().toLowerCase() !== "false";
const SEMANTIC_GLOSSARY = [
  {
    en: ["i"],
    vi: ["Tôi", "tôi"],
    zh: ["我"],
    pinyin: ["wǒ"],
  },
  {
    en: ["my"],
    vi: ["của tôi", "tôi"],
    zh: ["我的", "我"],
    pinyin: ["wǒ de", "wǒ"],
  },
  {
    en: ["bring", "brought"],
    vi: ["mang", "đã mang"],
    zh: ["带", "带到"],
    pinyin: ["dài", "dài dào"],
  },
  {
    en: ["laptop"],
    vi: ["laptop", "máy tính xách tay"],
    zh: ["笔记本电脑"],
    pinyin: ["bǐ jì běn diàn nǎo"],
  },
  {
    en: ["my laptop"],
    vi: ["laptop của tôi", "máy tính xách tay của tôi"],
    zh: ["我的笔记本电脑", "笔记本电脑"],
    pinyin: ["wǒ de bǐ jì běn diàn nǎo", "bǐ jì běn diàn nǎo"],
  },
  {
    en: ["work"],
    vi: ["chỗ làm"],
    zh: ["公司"],
    pinyin: ["gōng sī"],
  },
  {
    en: ["to work"],
    vi: ["đến chỗ làm"],
    zh: ["到公司"],
    pinyin: ["dào gōng sī"],
  },
  {
    en: ["yesterday"],
    vi: ["hôm qua"],
    zh: ["昨天"],
    pinyin: ["zuó tiān"],
  },
];

const SEMANTIC_GLOSSARY_FIXES = [
  {
    en: ["i"],
    vi: ["T\u00f4i", "t\u00f4i"],
    zh: ["\u6211"],
    pinyin: ["w\u01d2"],
  },
  {
    en: ["my"],
    vi: ["c\u1ee7a t\u00f4i", "t\u00f4i"],
    zh: ["\u6211\u7684", "\u6211"],
    pinyin: ["w\u01d2 de", "w\u01d2"],
  },
  {
    en: ["bring", "brought"],
    vi: ["mang", "\u0111\u00e3 mang"],
    zh: ["\u5e26", "\u5e26\u5230"],
    pinyin: ["d\u00e0i", "d\u00e0i d\u00e0o"],
  },
  {
    en: ["laptop"],
    vi: ["laptop", "m\u00e1y t\u00ednh x\u00e1ch tay"],
    zh: ["\u7b14\u8bb0\u672c\u7535\u8111"],
    pinyin: ["b\u01d0 j\u00ec b\u011bn di\u00e0n n\u01ceo"],
  },
  {
    en: ["my laptop"],
    vi: ["laptop c\u1ee7a t\u00f4i", "m\u00e1y t\u00ednh x\u00e1ch tay c\u1ee7a t\u00f4i"],
    zh: ["\u6211\u7684\u7b14\u8bb0\u672c\u7535\u8111", "\u7b14\u8bb0\u672c\u7535\u8111"],
    pinyin: ["w\u01d2 de b\u01d0 j\u00ec b\u011bn di\u00e0n n\u01ceo", "b\u01d0 j\u00ec b\u011bn di\u00e0n n\u01ceo"],
  },
  {
    en: ["work"],
    vi: ["ch\u1ed7 l\u00e0m"],
    zh: ["\u516c\u53f8"],
    pinyin: ["g\u014dng s\u012b"],
  },
  {
    en: ["to work"],
    vi: ["\u0111\u1ebfn ch\u1ed7 l\u00e0m"],
    zh: ["\u5230\u516c\u53f8"],
    pinyin: ["d\u00e0o g\u014dng s\u012b"],
  },
  {
    en: ["yesterday"],
    vi: ["h\u00f4m qua"],
    zh: ["\u6628\u5929"],
    pinyin: ["zu\u00f3 ti\u0101n"],
  },
];

const SEMANTIC_GLOSSARY_ALL = [...SEMANTIC_GLOSSARY, ...SEMANTIC_GLOSSARY_FIXES];
const PINYIN_TO_HAN = {
  ai: "爱",
  wo: "我",
  ni: "你",
  hao: "好",
  men: "们",
  women: "我们",
  nimen: "你们",
  ta: "他",
  shi: "是",
  bu: "不",
  you: "有",
  zai: "在",
  de: "的",
  le: "了",
  ma: "吗",
  qing: "请",
  xie: "谢",
  xiexie: "谢谢",
  zai: "在",
  zaijian: "再见",
  xiang: "想",
  yao: "要",
  keyi: "可以",
  neng: "能",
  hui: "会",
  gei: "给",
  dai: "带",
  dian: "点",
  shui: "水",
  xue: "学",
  xuexi: "学习",
  zhong: "中",
  wen: "文",
  zhongwen: "中文",
  ying: "英",
  yu: "语",
  yingyu: "英语",
  han: "汉",
  hanyu: "汉语",
  gongsi: "公司",
  gong: "公",
  si: "司",
  diannao: "电脑",
  nao: "脑",
  pengyou: "朋友",
  jin: "今",
  tian: "天",
  jintian: "今天",
  ming: "明",
  mingtian: "明天",
  zuo: "昨",
  zuotian: "昨天",
};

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

const STRICT_PINYIN_TO_HAN = [
  ["ài", "爱"],
  ["nǐ hǎo", "你好"],
  ["ài hào", "爱好"],
  ["wǒ", "我"],
  ["nǐ", "你"],
  ["hǎo", "好"],
  ["wǒ men", "我们"],
  ["nǐ men", "你们"],
  ["xiè xie", "谢谢"],
  ["zài jiàn", "再见"],
  ["zhōng wén", "中文"],
  ["yīng yǔ", "英语"],
  ["hàn yǔ", "汉语"],
  ["jīn tiān", "今天"],
  ["míng tiān", "明天"],
  ["zuó tiān", "昨天"],
];

const HANZI_KNOWLEDGE_HINTS = {
  你: {
    meaning: "bạn, anh, chị, em",
    components: ["亻: bộ nhân đứng, chỉ người", "尔: âm/ý phụ, liên tưởng đến người đối diện"],
    strokeTips: ["Viết bộ 亻 bên trái trước, sau đó viết phần 尔 bên phải."],
    combinations: ["你好 nǐ hǎo - xin chào", "你们 nǐ men - các bạn"],
  },
  好: {
    meaning: "tốt, khỏe, ổn",
    components: ["女: bộ nữ", "子: con, đứa trẻ"],
    strokeTips: ["Viết 女 bên trái trước, rồi 子 bên phải."],
    combinations: ["你好 nǐ hǎo - xin chào", "很好 hěn hǎo - rất tốt"],
  },
  我: {
    meaning: "tôi, mình",
    components: ["戈: bộ qua, vũ khí cổ", "丿/手 biến thể: nét gợi ý bàn tay/cái tôi"],
    strokeTips: ["Chú ý nét móc xiên cuối cùng phải dứt khoát."],
    combinations: ["我们 wǒ men - chúng tôi", "我的 wǒ de - của tôi"],
  },
  要: {
    meaning: "muốn, cần, sẽ",
    components: ["覀: phần trên", "女: phần dưới"],
    strokeTips: ["Viết phần trên cân đối rồi mới viết 女 bên dưới."],
    combinations: ["我要 wǒ yào - tôi muốn", "需要 xū yào - cần"],
  },
  学: {
    meaning: "học",
    components: ["⺍/冖: phần mái/phần trên", "子: trẻ em, người học"],
    strokeTips: ["Viết phần trên trước, giữ 子 nằm chắc ở giữa dưới."],
    combinations: ["学习 xué xí - học tập", "学生 xué shēng - học sinh"],
  },
  中: {
    meaning: "giữa, Trung Quốc, trong",
    components: ["口: khung miệng/hình vuông", "丨: nét dọc xuyên giữa"],
    strokeTips: ["Viết khung trước, nét dọc cuối đi qua chính giữa."],
    combinations: ["中文 zhōng wén - tiếng Trung", "中国 zhōng guó - Trung Quốc"],
  },
  文: {
    meaning: "văn, chữ, ngôn ngữ",
    components: ["亠: phần đầu", "乂: giao nhau"],
    strokeTips: ["Nét phẩy và nét mác dưới phải cân đối."],
    combinations: ["中文 zhōng wén - tiếng Trung", "文化 wén huà - văn hóa"],
  },
  水: {
    meaning: "nước",
    components: ["水: bộ thủ nước"],
    strokeTips: ["Viết nét móc dọc trước, các nét hai bên mở đều."],
    combinations: ["喝水 hē shuǐ - uống nước", "水果 shuǐ guǒ - trái cây"],
  },
  吗: {
    meaning: "trợ từ nghi vấn",
    components: ["口: miệng", "马: ngựa, phần âm"],
    strokeTips: ["Viết 口 bên trái trước, rồi 马 bên phải."],
    combinations: ["好吗 hǎo ma - được không", "是吗 shì ma - vậy à"],
  },
  的: {
    meaning: "của, trợ từ sở hữu/mô tả",
    components: ["白: trắng", "勺: cái muôi, phần âm"],
    strokeTips: ["Viết 白 bên trái gọn, 勺 bên phải không quá rộng."],
    combinations: ["我的 wǒ de - của tôi", "你的 nǐ de - của bạn"],
  },
  是: {
    meaning: "là, đúng là",
    components: ["日: mặt trời/ngày", "正/疋 biến thể: đúng, bước đi"],
    strokeTips: ["Viết phần 日 trên trước, phần dưới giữ trục thẳng."],
    combinations: ["我是 wǒ shì - tôi là", "是不是 shì bu shì - có phải không"],
  },
};

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (url.pathname === "/api/ai/status") {
    handleAiStatus(response);
    return;
  }

  if (url.pathname === "/api/ai/translate" && request.method === "POST") {
    handleChineseTranslate(request, response);
    return;
  }

  if (url.pathname === "/api/ai/translate-user" && request.method === "POST") {
    handleUserTranslation(request, response);
    return;
  }

  if (url.pathname === "/api/ai/draft-assist" && request.method === "POST") {
    handleChatDraftAssist(request, response);
    return;
  }

  if (url.pathname === "/api/ai/my-vocab-enrich" && request.method === "POST") {
    handleMyVocabEnrich(request, response);
    return;
  }

  if (url.pathname === "/api/ai/feedback" && request.method === "POST") {
    handleUserFeedback(request, response);
    return;
  }

  if (url.pathname === "/api/ai/hanzi-explain" && request.method === "POST") {
    handleHanziExplain(request, response);
    return;
  }

  if (url.pathname === "/api/ai/hanzi-score" && request.method === "POST") {
    handleHanziScore(request, response);
    return;
  }

  if (url.pathname === "/api/ai/phonetic" && request.method === "POST") {
    handleEnglishPhonetic(request, response);
    return;
  }

  if (url.pathname === "/api/ai/alignment" && request.method === "POST") {
    handleSemanticAlignment(request, response);
    return;
  }

  if (url.pathname === "/api/ai/context-sentence" && request.method === "POST") {
    handleContextSentence(request, response);
    return;
  }

  if (url.pathname === "/api/ai/chat" && request.method === "POST") {
    handleAiChat(request, response);
    return;
  }

  const safePath = path
    .normalize(decodeURIComponent(url.pathname))
    .replace(/^[/\\]+/, "")
    .replace(/^(\.\.[/\\])+/, "");
  const requested = safePath === "" ? "index.html" : safePath;
  const filePath = path.join(root, requested);

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": mime[path.extname(filePath)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    response.end(content);
  });
});

server.listen(port, host, () => {
  console.log(`Ecolingo Sound Lab running at http://${host}:${port}`);
});

function handleAiStatus(response) {
  getOllamaModels()
    .then((models) => {
      sendJson(response, 200, {
        ok: true,
        provider: aiProvider,
        models,
      });
    })
    .catch((error) => {
      sendJson(response, 503, { ok: false, error: error.message });
    });
}

async function handleAiChat(request, response) {
  try {
    const body = await readJson(request);
    const model = await chooseOllamaModel(body.model);
    const userPinyin = normalizePinyin(body.userPinyin || body.pinyin || "");
    const inputLanguage = String(body.inputLanguage || "").trim().toLowerCase();
    if (inputLanguage === "pinyin" && userPinyin && !strictPinyinToHanDraft(userPinyin)) {
      const original = String(body.message || userPinyin).trim();
      sendJson(response, 200, {
        ok: true,
        blocks: [
          {
            en: `I cannot identify an exact Chinese word or phrase for "${original}".`,
            vi: `Chưa xác định được từ/cụm tiếng Trung chính xác cho "${original}".`,
            zh: "",
            pinyin: userPinyin,
          },
        ],
        reply: `I cannot identify an exact Chinese word or phrase for "${original}".`,
        translation: `Chưa xác định được từ/cụm tiếng Trung chính xác cho "${original}".`,
        chinese: "",
        pinyin: userPinyin,
        model,
      });
      return;
    }
    const messages = [
        {
          role: "system",
          content:
            "You are an English-learning assistant for Vietnamese learners who also study Chinese. Answer in English by default. Use the full conversation history and current user message to resolve intent, pronouns, tense, implied subjects, and word sense only for normal full sentences. If the current user message is one word, a Hanyu Pinyin string, or a short phrase, treat it as an exact lexical item to translate/explain; do not guess a different intended phrase from similar pinyin. Never turn àihǎo into 你好/nǐ hǎo. If exact meaning is uncertain, say so in English instead of guessing. Split your answer into short, easy-to-read idea blocks. For every English block, provide Vietnamese meaning, Simplified Chinese meaning, and standard Mandarin pinyin. Translate by intent, situation, and natural grammar in each target language, never word-by-word. The pinyin must match only the zh text exactly, syllable by syllable, with tone marks, and must not include English words. Return ONLY strict JSON in this exact shape: {\"blocks\":[{\"en\":\"English sentence or phrase.\",\"vi\":\"Vietnamese translation.\",\"zh\":\"简体中文翻译。\",\"pinyin\":\"biāo zhǔn pīn yīn\"}]}. Use 1 to 4 blocks. Do not wrap the JSON in markdown.",
      },
      {
        role: "system",
        content: `Learning context:\n${JSON.stringify(body.context || {}, null, 2)}`,
      },
      ...(userPinyin
        ? [
            {
              role: "system",
              content:
                inputLanguage === "pinyin"
                  ? `The learner's current message is exact Hanyu Pinyin: ${userPinyin}. Do not correct tones or substitute a similar common phrase. If you cannot identify the exact word/phrase, say that it is unclear instead of answering as if it were 你好.`
                  : `The learner's current Chinese message pinyin is: ${userPinyin}. Use it only as a reading aid for the learner message, not as a separate request.`,
            },
          ]
        : []),
      ...(Array.isArray(body.history) ? body.history : []),
      { role: "user", content: body.message || "" },
    ];

    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages,
      stream: false,
      think: false,
      options: {
        temperature: 0.35,
        num_predict: 520,
      },
    });

    const parsed = parseAiReply(data.message?.content || data.response || "");
    const blocks = await ensureAssistantBlocks(parsed.blocks, model);
    sendJson(response, 200, {
      ok: true,
      blocks,
      reply: blocks.map((block) => block.en).join("\n"),
      translation: blocks.map((block) => block.vi).join("\n"),
      chinese: blocks.map((block) => block.zh).join("\n"),
      pinyin: blocks.map((block) => block.pinyin).join("\n"),
      model,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function handleEnglishPhonetic(request, response) {
  try {
    const body = await readJson(request);
    const text = String(body.text || "").trim();
    if (!text) {
      sendJson(response, 200, { ok: true, ipa: "" });
      return;
    }

    const partOnly = body.scope === "part" || body.partOnly === true;
    const model = await choosePhoneticModel(body.model);
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You create broad IPA phonetic transcription for English learners. Carefully preserve the exact English words; never substitute a similar-looking or similar-sounding word. Silently map each word to its pronunciation first, then produce one natural General American connected-speech IPA line. If the sentence contains 'bring', its sound is /brɪŋ/. Return ONLY strict JSON in this exact shape: {\"ipa\":\"/whole sentence IPA/\"}. No markdown, no explanation.",
        },
        ...(partOnly
          ? [
              {
                role: "system",
                content:
                  "This request is for one hovered English word or short phrase only. Return IPA for exactly the provided word or phrase. Do not return IPA for a whole sentence. If input is 'hello', return only /həˈloʊ/. If input is 'bring', return only /brɪŋ/.",
              },
            ]
          : []),
        {
          role: "user",
          content: text,
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0,
        num_predict: 180,
      },
    });

    const raw = data.message?.content || data.response || "";
    sendJson(response, 200, {
      ok: true,
      model,
      ipa: parseEnglishPhonetic(raw),
      raw: body.debug ? raw : undefined,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function handleSemanticAlignment(request, response) {
  try {
    const body = await readJson(request);
    const field = ["en", "vi", "zh", "pinyin"].includes(body.field) ? body.field : "en";
    const phrase = String(body.phrase || "").trim();
    const context = {
      en: String(body.en || "").trim(),
      vi: String(body.vi || "").trim(),
      zh: String(body.zh || "").trim(),
      pinyin: normalizePinyin(String(body.pinyin || "").trim()),
    };

    if (!phrase) {
      sendJson(response, 200, { ok: true, alignment: emptyAlignment() });
      return;
    }

    const model = await chooseAlignmentModel(body.model);
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You align equivalent meaning spans across English, Vietnamese, Simplified Chinese, and Hanyu Pinyin for a language-learning UI. The user hovered one exact span from one field. Find the smallest natural equivalent phrase(s) in every field. IMPORTANT: every returned item must be copied exactly from the provided field text. Do not invent translations, do not align by word position, and do not include unrelated grammar/function words unless they are part of the same meaning phrase. For pinyin, return the exact pinyin syllable sequence corresponding to the Chinese phrase, copied from the provided pinyin line. Example: if hovered phrase is \"laptop\", zh is \"我昨天把笔记本电脑带到公司了。\", and pinyin is \"wǒ zuó tiān bǎ bǐ jì běn diàn nǎo dài dào gōng sī le\", return zh [\"笔记本电脑\"] and pinyin [\"bǐ jì běn diàn nǎo\"]. Return ONLY strict JSON: {\"en\":[\"exact substring\"],\"vi\":[\"exact substring\"],\"zh\":[\"exact substring\"],\"pinyin\":[\"exact substring\"]}. Use empty arrays when there is no exact equivalent substring.",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              hovered: { field, phrase },
              fields: context,
            },
            null,
            2,
          ),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0,
        num_predict: 360,
      },
    });

    const raw = data.message?.content || data.response || "";
    let alignment = sanitizeSemanticAlignment(parseSemanticAlignment(raw), context, field, phrase);
    if (containsHan(context.zh) && (!alignment.zh.length || (context.pinyin && !alignment.pinyin.length))) {
      const repaired = await repairSemanticAlignment(model, context, field, phrase, alignment);
      alignment = sanitizeSemanticAlignment(repaired, context, field, phrase);
    }
    alignment = applySemanticGlossaryFallback(alignment, context, field, phrase);
    sendJson(response, 200, {
      ok: true,
      model,
      alignment,
      raw: body.debug ? raw : undefined,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function repairSemanticAlignment(model, context, field, phrase, current) {
  try {
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You repair one Chinese semantic alignment. Pick the exact Chinese substring in zh that means the hovered phrase, and the exact matching pinyin syllables from the pinyin line. Copy substrings exactly. If hovered is laptop and zh contains 笔记本电脑, choose 笔记本电脑. Return ONLY JSON: {\"zh\":[\"exact Chinese substring\"],\"pinyin\":[\"exact pinyin substring\"]}.",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              hovered: { field, phrase },
              en: context.en,
              vi: context.vi,
              zh: context.zh,
              pinyin: context.pinyin,
              current,
            },
            null,
            2,
          ),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0,
        num_predict: 180,
      },
    });
    const repaired = parseSemanticAlignment(data.message?.content || data.response || "");
    return {
      ...current,
      zh: repaired.zh?.length ? repaired.zh : current.zh,
      pinyin: repaired.pinyin?.length ? repaired.pinyin : current.pinyin,
    };
  } catch {
    return current;
  }
}

async function handleContextSentence(request, response) {
  try {
    const body = await readJson(request);
    const word = normalizeContextWord(body.word || body.learningContext || {});
    const contextPrompt = String(body.contextPrompt || body.prompt || "").trim();
    if (!word.text) {
      sendJson(response, 400, { ok: false, error: "Không có từ vựng đang chọn" });
      return;
    }

    const model = await chooseOllamaModel(body.model);
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You create ONE natural English learning sentence for a Vietnamese learner. The sentence must contain the selected vocabulary word exactly as written, unless the provided V2/V3 form is clearly required by the user's context. Use the user's context to choose a realistic situation. Translate by intent and natural grammar, never word-by-word. Provide Vietnamese meaning, Simplified Chinese meaning, matching Hanyu Pinyin with tone marks, and a short Vietnamese grammar/use note. Return ONLY strict JSON in this exact shape: {\"en\":\"English sentence containing the word\",\"vi\":\"Vietnamese meaning\",\"zh\":\"简体中文翻译\",\"pinyin\":\"pinyin with tone marks\",\"grammarVi\":\"short Vietnamese usage note\",\"usedWord\":\"word form used\"}. No markdown.",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              selectedWord: word,
              userContext: contextPrompt,
              activeLearningContext: body.learningContext || {},
            },
            null,
            2,
          ),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0.25,
        num_predict: 420,
      },
    });

    let sentence = parseContextSentence(data.message?.content || data.response || "", word);
    if (!contextSentenceUsesWord(sentence.en, word)) {
      sentence = await repairContextSentence(model, word, contextPrompt, sentence);
    }

    const fixed = await ensureSinglePinyin(sentence, model);
    sendJson(response, 200, {
      ok: true,
      model,
      ...fixed,
      raw: body.debug ? data.message?.content || data.response || "" : undefined,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function handleChineseTranslate(request, response) {
  try {
    const body = await readJson(request);
    const items = Array.isArray(body.items) ? body.items.slice(0, 12) : [];
    if (!items.length) {
      sendJson(response, 200, { ok: true, items: [] });
      return;
    }

    const model = await chooseOllamaModel(body.model);
    const messages = [
      {
        role: "system",
        content:
          "Translate English learning items into natural Simplified Chinese and provide standard Mandarin pinyin. Use English and Vietnamese as meaning context, then produce a natural Mandarin expression according to Chinese grammar. Do not translate word-by-word. The pinyin must match only the zh text exactly, syllable by syllable, with tone marks, and must not include English words. Return ONLY strict JSON in this exact shape: {\"items\":[{\"id\":\"same id\",\"zh\":\"简体中文\",\"pinyin\":\"biāo zhǔn pīn yīn\"}]}. Do not add markdown.",
      },
      {
        role: "user",
        content: JSON.stringify(
          items.map((item) => ({
            id: item.id,
            en: item.en,
            vi: item.vi,
            type: item.type,
          })),
          null,
          2,
        ),
      },
    ];

    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages,
      stream: false,
      think: false,
      options: {
        temperature: 0.2,
        num_predict: 900,
      },
    });

    const rawContent = data.message?.content || data.response || "";
    const translatedItems = parseChineseItems(rawContent, items);
    const fixedItems = await ensureItemPinyin(translatedItems, model);
    sendJson(response, 200, {
      ok: true,
      model,
      items: fixedItems,
      raw: body.debug ? rawContent : undefined,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function handleUserTranslation(request, response) {
  try {
    const body = await readJson(request);
    const text = String(body.text || "").trim();
    if (!text) {
      sendJson(response, 200, { ok: true, en: "", vi: "", zh: "", pinyin: "" });
      return;
    }

    const pinyinHint = normalizePinyin(body.pinyin || body.userPinyin || "");
    const inputLanguage = String(body.inputLanguage || "").trim().toLowerCase();
    if (inputLanguage === "pinyin" && pinyinHint && !strictPinyinToHanDraft(pinyinHint)) {
      sendJson(response, 200, {
        ok: true,
        model: "",
        en: "",
        vi: "Chưa có nghĩa chắc chắn cho pinyin này.",
        zh: "",
        pinyin: pinyinHint,
      });
      return;
    }
    const model = await chooseOllamaModel(body.model);
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a translator for a chat study-card UI. IMPORTANT: Do NOT answer the learner's message, even if it is a question such as 'what is your name?'. Translate the learner's exact message only. If the input is English, en must be the exact original English text, vi must be its Vietnamese meaning, zh must be its natural Simplified Chinese translation, and pinyin must match zh. If the input is Vietnamese, vi must be the exact original Vietnamese text, en must be the natural English translation, zh must be the natural Simplified Chinese translation, and pinyin must match zh. If the input is one word, a Hanyu Pinyin string, or a short phrase, translate that exact lexical item only; do not infer a different intended phrase from conversation context or similar pinyin. Return ONLY strict JSON: {\"en\":\"English text or translation\",\"vi\":\"Vietnamese text or meaning\",\"zh\":\"简体中文\",\"pinyin\":\"pinyin with tone marks\"}. No markdown.",
        },
        {
          role: "system",
          content: `Recent conversation context:\n${JSON.stringify(Array.isArray(body.history) ? body.history.slice(-8) : [], null, 2)}`,
        },
        {
          role: "system",
          content:
            "Do not correct, rewrite, polish, or normalize the learner's original message. If the learner wrote Vietnamese, the vi field must be exactly the user's original input, character by character. If the learner wrote Hanyu Pinyin, treat that pinyin as the learner's exact original text: do not change tones, do not infer a near-synonym, and do not replace it with Chinese characters as the original. Only en, vi, and zh are translations by meaning.",
        },
        ...(pinyinHint
          ? [
              {
                role: "system",
                content:
                  inputLanguage === "pinyin"
                    ? `The learner's exact Hanyu Pinyin input is: ${pinyinHint}. Preserve this pinyin exactly in the pinyin field. If you provide zh, it must correspond to this pinyin; if unsure, keep zh conservative rather than substituting a different word.`
                    : `Known pinyin for the learner's Chinese message: ${pinyinHint}. Reuse this pinyin if the learner wrote Chinese characters.`,
              },
            ]
          : []),
        {
          role: "user",
          content: JSON.stringify(
            {
              task: "Translate this learner message into a multilingual study card. Do not answer the message.",
              learnerMessage: text,
              inputLanguage,
            },
            null,
            2,
          ),
        },
      ],
      stream: false,
      think: false,
      options: {
        temperature: 0.2,
        num_predict: 260,
      },
    });

    const translated = sanitizeUserTranslation(text, parseUserTranslation(data.message?.content || data.response || "", text));
    const completed = await ensureUserTranslationFields(text, translated, model, Array.isArray(body.history) ? body.history.slice(-8) : []);
    Object.assign(completed, sanitizeUserTranslation(text, completed));
    if (!hasCompleteUserTranslation(text, completed)) {
      const repaired = await ensureUserTranslationFields(
        text,
        {
          en: completed.en || (looksEnglishSourceText(text) ? text : ""),
          vi: looksVietnamese(text) ? text : "",
          zh: containsHan(text) ? text : "",
          pinyin: completed.pinyin || "",
        },
        model,
        Array.isArray(body.history) ? body.history.slice(-8) : [],
      );
      Object.assign(completed, sanitizeUserTranslation(text, repaired));
    }
    if (containsHan(text) && pinyinHint) {
      completed.zh = text;
      completed.pinyin = pinyinHint;
    }
    const fixed = await ensureSinglePinyin(completed, model);
    if (looksVietnamese(text)) fixed.vi = text;
    if (inputLanguage === "pinyin" && pinyinHint) {
      const candidatePinyin = fixed.pinyin || completed.pinyin || "";
      if (!pinyinToneMatches(pinyinHint, candidatePinyin)) {
        fixed.en = "";
        fixed.vi = "Chưa có nghĩa chắc chắn cho pinyin này.";
        fixed.zh = "";
      }
      fixed.pinyin = pinyinHint;
    }
    if (containsHan(text)) {
      fixed.zh = text;
      if (pinyinHint) fixed.pinyin = pinyinHint;
    }

    sendJson(response, 200, {
      ok: true,
      model,
      ...fixed,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function handleChatDraftAssist(request, response) {
  try {
    const body = await readJson(request);
    const text = String(body.text || "").trim();
    if (!text) {
      sendJson(response, 200, { ok: true, model: "", meaningVi: "", en: "", zh: "", replacement: "", pinyin: "" });
      return;
    }

    const inputMode = body.inputMode === "chinese" || body.inputMode === "pinyin" ? "chinese" : "english";
    const pinyin = normalizePinyin(body.pinyin || "");
    if (inputMode === "chinese" && pinyin && !containsHan(text) && !strictPinyinToHanDraft(pinyin)) {
      sendJson(response, 200, {
        ok: true,
        model: "",
        meaningVi: "",
        en: "",
        zh: "",
        replacement: "",
        pinyin,
      });
      return;
    }
    const model = await chooseDraftAssistModel();
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a fast draft assistant inside a language chat input. Use short, direct answers. If the draft is only one word, a Hanyu Pinyin string, or a short standalone phrase, translate that exact item only. Do not guess a more common phrase, do not correct tones, and do not infer a different intended word from conversation context. Use recentConversation only for longer full sentences. If exact meaning is uncertain, leave zh/en/meaningVi empty instead of guessing. In english inputMode, keep en as the natural English draft and translate it into natural Simplified Chinese plus matching pinyin only when clear. In chinese inputMode, the learner may type Simplified Chinese or Hanyu Pinyin; when the learner types pinyin, zh and pinyin must match that exact pinyin syllable by syllable and tone by tone. Never turn àihǎo into 你好/nǐ hǎo. The learner may put Vietnamese words inside double quotes as placeholders, for example: my \"tên\" is Nguyen -> my name is Nguyen. Replace only Vietnamese placeholders in quotes according to inputMode. Return ONLY strict JSON: {\"zh\":\"natural Simplified Chinese draft when relevant\",\"en\":\"natural English meaning/draft\",\"meaningVi\":\"Vietnamese meaning of the current word/phrase/sentence\",\"replacement\":\"full draft after replacing quoted Vietnamese placeholders if any, otherwise empty\",\"pinyin\":\"matching Hanyu Pinyin with tone marks for zh\"}. No markdown.",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              inputMode,
              draft: text,
              pinyin,
              draftKind: getDraftKind(text),
              recentConversation: Array.isArray(body.history) ? body.history.slice(-6) : [],
            },
            null,
            2,
          ),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0.1,
        num_predict: 220,
      },
    });

    const draft = parseDraftAssist(data.message?.content || data.response || "");
    const literalZh = inputMode === "chinese" && !containsHan(text) ? strictPinyinToHanDraft(pinyin) || strictPinyinToHanDraft(text) : "";
    if (literalZh) draft.zh = literalZh;
    if (inputMode === "chinese" && containsHan(text) && !draft.zh) draft.zh = text;
    if (inputMode === "chinese" && pinyin && !draft.pinyin) draft.pinyin = pinyin;
    if (inputMode === "chinese" && !containsHan(text) && pinyin) {
      if (!literalZh && !pinyinToneMatches(pinyin, draft.pinyin)) {
        draft.zh = "";
        draft.en = "";
        draft.meaningVi = "";
        draft.replacement = "";
      }
      draft.pinyin = pinyin;
    }
    const hasPlaceholder = /"[^"]+"/.test(text);
    if (hasPlaceholder && inputMode === "chinese" && draft.zh) draft.replacement = draft.zh;
    if (!hasPlaceholder) draft.replacement = "";
    sendJson(response, 200, {
      ok: true,
      model,
      ...draft,
      raw: body.debug ? data.message?.content || data.response || "" : undefined,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function handleMyVocabEnrich(request, response) {
  try {
    const body = await readJson(request);
    const pinyin = normalizePinyin(body.pinyin || "");
    const meaningVi = String(body.meaningVi || "").trim();
    const providedZh = String(body.zh || "").trim();
    if (!pinyin || !meaningVi) {
      sendJson(response, 200, { ok: true, model: "", item: { zh: providedZh, pinyin, meaningVi, examples: [], components: [], related: [], similar: [] } });
      return;
    }

    const candidateHints = getMyVocabCandidateHints(pinyin, meaningVi, providedZh);
    const model = await chooseDraftAssistModel();
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a Mandarin vocabulary graph builder and relationship judge for a Vietnamese learner. Build study data for ONE exact Chinese vocabulary item. The learner provides Hanyu Pinyin and Vietnamese meaning. First decide whether the pinyin + Vietnamese meaning maps to a real Simplified Chinese word/phrase. candidateHints, if present, are only candidates to verify; choose one only if it matches BOTH pinyin tones and Vietnamese meaning. If one exact likely item exists, fill zh. If not certain, keep zh empty; do not guess a different common word from similar pinyin. If zh is empty, examples, components, related, and similar must be empty. Any zh you provide must match BOTH the exact pinyin tones and the Vietnamese meaning. Related/similar lists are allowed only after judging the relationship. Include an item only when it is truly related by meaning, written structure/components/radicals/shared character, usage/context, or a clearly explained pronunciation relation. Do not include random pinyin-prefix matches. Each related/similar item must have relationType = one of \"meaning\", \"structure\", \"usage\", \"sound\" and relation must explain the concrete reason in Vietnamese. Return ONLY strict JSON: {\"zh\":\"简体中文词语 or empty\",\"pinyin\":\"same exact pinyin with tone marks\",\"meaningVi\":\"Vietnamese meaning\",\"englishMeaning\":\"short English meaning\",\"examples\":[{\"zh\":\"中文例句\",\"pinyin\":\"matching pinyin\",\"vi\":\"Vietnamese translation\",\"structure\":[{\"zh\":\"exact Chinese span\",\"pinyin\":\"matching pinyin span\",\"vi\":\"Vietnamese meaning\",\"role\":\"grammar role in Vietnamese\"}]}],\"components\":[{\"char\":\"汉字\",\"pinyin\":\"pinyin\",\"radical\":\"radical/bộ thủ in Vietnamese\",\"meaningVi\":\"meaning\",\"components\":[\"component + meaning\"],\"strokeCount\":0,\"writingTip\":\"Vietnamese writing tip\"}],\"related\":[{\"zh\":\"词\",\"pinyin\":\"pinyin\",\"englishMeaning\":\"English meaning\",\"meaningVi\":\"Vietnamese meaning\",\"relationType\":\"meaning|structure|usage|sound\",\"relation\":\"Vietnamese concrete reason\"}],\"similar\":[{\"zh\":\"词\",\"pinyin\":\"pinyin\",\"englishMeaning\":\"English meaning\",\"meaningVi\":\"Vietnamese meaning\",\"relationType\":\"structure|sound\",\"relation\":\"Vietnamese concrete reason\"}]}. Related and similar items must be Chinese words or phrases with real Simplified Chinese in zh, not English words. Make exactly 5 examples with different contexts when zh is known. Pinyin must match only the Chinese text. No markdown.",
        },
        {
          role: "user",
          content: JSON.stringify({ pinyin, meaningVi, providedZh, candidateHints }, null, 2),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0.1,
        num_predict: 2200,
      },
    });

    const item = parseMyVocabEnrichment(data.message?.content || data.response || "", { zh: providedZh, pinyin, meaningVi });
    const aiPinyin = normalizePinyin(item.pinyin || "");
    const pinyinMatches = !aiPinyin || pinyinToneMatches(pinyin, aiPinyin);
    if (!pinyinMatches) {
      item.zh = providedZh || "";
      item.examples = [];
      item.components = [];
      item.related = [];
      item.similar = [];
    }
    if (!item.zh) {
      item.zh = chooseVerifiedMyVocabCandidate(candidateHints, meaningVi);
    }
    if (item.zh && !item.englishMeaning) item.englishMeaning = meaningVi;
    item.pinyin = pinyin;
    item.meaningVi = meaningVi;
    item.examples = ensureFiveMyVocabServerExamples(item.examples, item);
    sendJson(response, 200, { ok: true, model, item });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function handleUserFeedback(request, response) {
  try {
    const body = await readJson(request);
    const original = String(body.original || body.text || "").trim();
    if (!original) {
      sendJson(response, 400, { ok: false, error: "Không có câu để chấm" });
      return;
    }
    const inputLanguage = String(body.inputLanguage || "").trim();
    if (inputLanguage !== "english" && inputLanguage !== "chinese") {
      sendJson(response, 400, { ok: false, error: "Chỉ chấm câu tiếng Anh hoặc tiếng Trung." });
      return;
    }

    const action = body.action === "analyze" ? "analyze" : "score";
    const model = await chooseOllamaModel(body.model);
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a strict but supportive English and Mandarin coach for Vietnamese learners. Evaluate only learner messages written in English or Simplified Chinese. Also evaluate the app's study-card translations. Translate and correct by meaning, situation, and each language's grammar, never word-by-word. Return ONLY strict JSON in this exact shape: {\"score\":{\"overall\":0,\"english\":0,\"chinese\":0},\"summaryVi\":\"short Vietnamese feedback\",\"english\":{\"natural\":\"natural English version\",\"corrected\":\"corrected English version\",\"issues\":[\"Vietnamese bullet\"],\"grammar\":[\"Vietnamese grammar note\"]},\"chinese\":{\"natural\":\"自然中文版本\",\"corrected\":\"修正后的中文\",\"pinyin\":\"pinyin with tone marks\",\"issues\":[\"Vietnamese bullet\"],\"grammar\":[\"Vietnamese grammar note\"]},\"advice\":[\"Vietnamese action tip\"]}. Scores are 0-100. For action=score keep issues/advice very short. For action=analyze give useful detail. No markdown.",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              action,
              learnerMessage: original,
              currentStudyCard: {
                english: body.english || "",
                vietnamese: body.vietnamese || original,
                chinese: body.chinese || "",
                pinyin: body.pinyin || "",
              },
              activeWordContext: body.context || {},
            },
            null,
            2,
          ),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0.15,
        num_predict: action === "analyze" ? 820 : 420,
      },
    });

    const feedback = parseUserFeedback(data.message?.content || data.response || "");
    const zhForPinyin = feedback.chinese.corrected || feedback.chinese.natural || String(body.chinese || "");
    if (zhForPinyin) {
      const fixed = await ensureSinglePinyin({ zh: zhForPinyin, pinyin: feedback.chinese.pinyin || body.pinyin || "" }, model);
      feedback.chinese.pinyin = fixed.pinyin || feedback.chinese.pinyin || "";
    }

    sendJson(response, 200, {
      ok: true,
      action,
      model,
      raw: body.debug ? data.message?.content || data.response || "" : undefined,
      ...feedback,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function handleHanziExplain(request, response) {
  try {
    const body = await readJson(request);
    const char = [...String(body.char || "").trim()].find((item) => containsHan(item)) || "";
    if (!char) {
      sendJson(response, 400, { ok: false, error: "Không có chữ Hán để phân tích" });
      return;
    }

    const knowledgeHint = HANZI_KNOWLEDGE_HINTS[char] || null;
    const model = await chooseOllamaModel(body.model);
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a Mandarin handwriting teacher for Vietnamese learners. Analyze ONE Simplified Chinese character. Teach practical handwriting knowledge: radical, components, meaning, stroke-order advice, common compounds, and a memory tip. If authoritativeHint is provided, treat it as more reliable than your memory and include it. If unsure about a radical/component, say it is uncertain instead of inventing. Keep Vietnamese explanations concise and useful for a learner using a writing tablet. Return ONLY strict JSON: {\"meaning\":\"Vietnamese meaning and use\",\"components\":[\"radical/component + meaning in Vietnamese\"],\"strokeTips\":[\"short Vietnamese handwriting tip\"],\"combinations\":[\"Chinese word + pinyin + Vietnamese meaning\"],\"memoryTip\":\"Vietnamese mnemonic\"}. No markdown.",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              char,
              pinyin: body.pinyin || "",
              knownMeaning: body.meaning || "",
              authoritativeHint: knowledgeHint,
            },
            null,
            2,
          ),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0.2,
        num_predict: 560,
      },
    });

    const parsed = mergeHanziExplainHint(parseHanziExplain(data.message?.content || data.response || ""), knowledgeHint);
    sendJson(response, 200, {
      ok: true,
      model,
      ...parsed,
      raw: body.debug ? data.message?.content || data.response || "" : undefined,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

async function handleHanziScore(request, response) {
  try {
    const body = await readJson(request);
    const char = [...String(body.char || "").trim()].find((item) => containsHan(item)) || "";
    if (!char) {
      sendJson(response, 400, { ok: false, error: "Không có chữ Hán để chấm" });
      return;
    }

    const model = await chooseOllamaModel(body.model);
    const expectedStrokes = Number(body.expectedStrokes || 0);
    const drawnStrokes = Number(body.drawnStrokes || 0);
    const localScore = Math.max(0, Math.min(100, Number(body.localScore || 0)));
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a supportive Chinese handwriting coach. You cannot see the image; score based only on the provided stroke-count metadata and explain that the learner should use the stroke quiz for true order checking. Give concise Vietnamese feedback. Return ONLY strict JSON: {\"score\":0,\"summary\":\"short Vietnamese summary\",\"tips\":[\"Vietnamese tip\"]}. No markdown.",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              char,
              pinyin: body.pinyin || "",
              expectedStrokes,
              drawnStrokes,
              localScore,
            },
            null,
            2,
          ),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0.1,
        num_predict: 260,
      },
    });

    const score = parseHanziScore(data.message?.content || data.response || "", localScore);
    sendJson(response, 200, {
      ok: true,
      model,
      ...score,
      raw: body.debug ? data.message?.content || data.response || "" : undefined,
    });
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message });
  }
}

function isCloudAiEnabled() {
  return aiProvider === "cloud";
}

function getCloudAiModels() {
  if (!cloudAiApiKey) {
    throw new Error("Thiáº¿u AI_API_KEY hoáº·c OPENAI_API_KEY cho AI cloud.");
  }
  return [...new Set([cloudAiModel, cloudAiFastModel, cloudAiPhoneticModel].filter(Boolean))].map((name) => ({
    name,
    provider: "cloud",
  }));
}

function chooseCloudAiModel(preferredModel, fallbackModel = cloudAiModel) {
  const modelNames = getCloudAiModels().map((model) => model.name);
  return modelNames.includes(preferredModel) ? preferredModel : fallbackModel || modelNames[0];
}

async function chooseOllamaModel(preferredModel) {
  if (isCloudAiEnabled()) return chooseCloudAiModel(preferredModel, cloudAiModel);
  const models = await getOllamaModels();
  if (!models.length) {
    throw new Error("Không tìm thấy model Ollama nào");
  }
  const modelNames = models.map((model) => model.name);
  return modelNames.includes(preferredModel)
    ? preferredModel
    : modelNames.includes("qwen3:8b")
      ? "qwen3:8b"
      : modelNames[0];
}

async function chooseAlignmentModel(preferredModel) {
  if (isCloudAiEnabled()) return chooseCloudAiModel(preferredModel, cloudAiFastModel);
  const models = await getOllamaModels();
  if (!models.length) {
    throw new Error("Không tìm thấy model Ollama nào");
  }
  const modelNames = models.map((model) => model.name);
  return modelNames.includes("qwen3:8b")
    ? "qwen3:8b"
    : modelNames.includes(preferredModel)
      ? preferredModel
      : modelNames[0];
}

async function chooseDraftAssistModel() {
  if (isCloudAiEnabled()) return chooseCloudAiModel("", cloudAiFastModel);
  const models = await getOllamaModels();
  if (!models.length) {
    throw new Error("Không tìm thấy model Ollama nào");
  }
  const modelNames = models.map((model) => model.name);
  return modelNames.includes("qwen3:8b") ? "qwen3:8b" : modelNames[0];
}

async function choosePhoneticModel(preferredModel) {
  if (isCloudAiEnabled()) return chooseCloudAiModel(preferredModel, cloudAiPhoneticModel);
  const models = await getOllamaModels();
  if (!models.length) {
    throw new Error("KhÃ´ng tÃ¬m tháº¥y model Ollama nÃ o");
  }
  const modelNames = models.map((model) => model.name);
  return modelNames.includes("qwen3:14b")
    ? "qwen3:14b"
    : modelNames.includes(preferredModel)
      ? preferredModel
      : modelNames.includes("qwen3:8b")
        ? "qwen3:8b"
        : modelNames[0];
}

async function getOllamaModels() {
  if (isCloudAiEnabled()) return getCloudAiModels();
  const data = await proxyLocalOllama("/api/tags", "GET");
  return Array.isArray(data.models) ? data.models.map((model) => ({ name: model.name })) : [];
}

function parseAiReply(raw) {
  const fallback = { blocks: [{ en: raw.trim(), vi: "" }] };
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .replace(/"\s+"id"\s*:/g, '"id":')
    .trim();
  try {
    const parsed = JSON.parse(cleaned);
    return normalizeAiBlocks(parsed, fallback);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      const parsed = JSON.parse(match[0]);
      return normalizeAiBlocks(parsed, fallback);
    } catch {
      return fallback;
    }
  }
}

function normalizeAiBlocks(parsed, fallback) {
  if (Array.isArray(parsed.blocks)) {
    const blocks = parsed.blocks
      .map((block) => ({
        en: String(block.en || block.answer_en || "").trim(),
        vi: String(block.vi || block.translation_vi || "").trim(),
        zh: String(block.zh || block.chinese || "").trim(),
        pinyin: String(block.pinyin || "").trim(),
      }))
      .filter((block) => block.en);
    if (blocks.length) return { blocks };
  }

  const en = String(parsed.answer_en || parsed.en || "").trim();
  const vi = String(parsed.translation_vi || parsed.vi || "").trim();
  const zh = String(parsed.zh || parsed.chinese || "").trim();
  const pinyin = String(parsed.pinyin || "").trim();
  if (en) return { blocks: [{ en, vi, zh, pinyin }] };
  return fallback;
}

function emptyAlignment() {
  return { en: [], vi: [], zh: [], pinyin: [] };
}

function parseSemanticAlignment(raw) {
  if (!raw) return emptyAlignment();
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  const parse = (text) => {
    const parsed = JSON.parse(text);
    const result = emptyAlignment();
    ["en", "vi", "zh", "pinyin"].forEach((key) => {
      const value = parsed[key];
      result[key] = Array.isArray(value) ? value.map(String) : value ? [String(value)] : [];
    });
    return result;
  };

  try {
    return parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return emptyAlignment();
    try {
      return parse(match[0]);
    } catch {
      return emptyAlignment();
    }
  }
}

function sanitizeSemanticAlignment(alignment, context, sourceField, sourcePhrase) {
  const result = emptyAlignment();
  ["en", "vi", "zh", "pinyin"].forEach((field) => {
    const sourceText = field === "pinyin" ? normalizePinyin(context[field] || "") : String(context[field] || "");
    const values = Array.isArray(alignment[field]) ? alignment[field] : [];
    result[field] = uniqueStrings(values).filter((value) => semanticContains(sourceText, value, field));
  });
  if (sourceField && sourcePhrase) {
    result[sourceField] = uniqueStrings([sourcePhrase]);
  }
  return result;
}

function applySemanticGlossaryFallback(alignment, context, sourceField, sourcePhrase) {
  const sourceKey = comparableSemanticText(sourcePhrase, sourceField);
  const matches = SEMANTIC_GLOSSARY_ALL.filter((entry) => {
    const terms = entry[sourceField] || [];
    return terms.some((term) => comparableSemanticText(term, sourceField) === sourceKey);
  });
  const result = matches.length
    ? emptyAlignment()
    : {
        en: [...(alignment.en || [])],
        vi: [...(alignment.vi || [])],
        zh: [...(alignment.zh || [])],
        pinyin: [...(alignment.pinyin || [])],
      };

  matches.forEach((entry) => {
    ["en", "vi", "zh", "pinyin"].forEach((field) => {
      (entry[field] || []).forEach((candidate) => {
        if (field === sourceField && comparableSemanticText(candidate, field) !== sourceKey) return;
        if (semanticContains(context[field] || "", candidate, field)) {
          result[field].push(candidate);
        }
      });
    });
  });

  return sanitizeSemanticAlignment(result, context, sourceField, sourcePhrase);
}

function uniqueStrings(values) {
  const seen = new Set();
  return values
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .filter((value) => {
      const key = comparableSemanticText(value);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function semanticContains(text, phrase, field = "") {
  const source = comparableSemanticText(text, field);
  const target = comparableSemanticText(phrase, field);
  return !!target && source.includes(target);
}

function comparableSemanticText(text, field = "") {
  const value = String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
  if (field === "zh") return value.replace(/[^\u3400-\u9fff\da-z]/g, "");
  return value.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function parseChineseItems(raw, sourceItems) {
  const sourceById = new Map(sourceItems.map((item) => [String(item.id), item]));
  const fallback = sourceItems.map((item) => ({ id: item.id, zh: "", pinyin: "" }));
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .replace(/"\s+"id"\s*:/g, '"id":')
    .trim();

  const parse = (text) => {
    const parsed = JSON.parse(text);
    const items = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.items)
        ? parsed.items
        : Array.isArray(parsed.translations)
          ? parsed.translations
          : Array.isArray(parsed.data)
            ? parsed.data
            : parsed.id || parsed.zh || parsed.chinese
              ? [parsed]
              : [];
    const byExactId = items
      .map((item) => ({
        id: String(item.id || ""),
        zh: String(item.zh || item.chinese || "").trim(),
        pinyin: String(item.pinyin || "").trim(),
      }))
      .filter((item) => item.id && sourceById.has(item.id));
    if (byExactId.length) return byExactId;

    return items
      .map((item, index) => ({
        id: String(fallback[index]?.id || item.id || ""),
        zh: String(item.zh || item.chinese || "").trim(),
        pinyin: String(item.pinyin || "").trim(),
      }))
      .filter((item) => item.id);
  };

  try {
    const items = parse(cleaned);
    return mergeChineseItems(items, fallback);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return mergeChineseItems(parse(match[0]), fallback);
    } catch {
      return fallback;
    }
  }
}

function parseUserTranslation(raw, fallbackVi) {
  const fallback = { en: fallbackVi, vi: fallbackVi, zh: "", pinyin: "" };
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const parse = (text) => {
    const parsed = JSON.parse(text);
    return {
      en: String(parsed.en || parsed.english || "").trim() || fallbackVi,
      vi: String(parsed.vi || parsed.vietnamese || "").trim() || fallbackVi,
      zh: String(parsed.zh || parsed.chinese || "").trim(),
      pinyin: String(parsed.pinyin || "").trim(),
    };
  };

  try {
    return parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return parse(match[0]);
    } catch {
      return fallback;
    }
  }
}

function sanitizeUserTranslation(original, translation = {}) {
  const normalized = {
    en: String(translation.en || "").trim(),
    vi: String(translation.vi || "").trim(),
    zh: String(translation.zh || "").trim(),
    pinyin: normalizePinyin(translation.pinyin || ""),
  };
  const originalText = String(original || "").trim();
  if (!originalText) return normalized;
  if (containsHan(originalText)) {
    normalized.zh = originalText;
    return normalized;
  }
  if (looksVietnamese(originalText)) {
    normalized.vi = originalText;
    if (sameNormalizedText(normalized.en, originalText)) normalized.en = "";
    return normalized;
  }
  if (looksEnglishSourceText(originalText)) {
    if (!sameNormalizedText(normalized.en, originalText)) {
      normalized.en = originalText;
      if (looksLikeAssistantAnswer(normalized.vi) || looksLikeAssistantAnswer(normalized.zh)) {
        normalized.vi = "";
        normalized.zh = "";
        normalized.pinyin = "";
      }
    } else {
      normalized.en = originalText;
    }
    if (sameNormalizedText(normalized.vi, originalText)) normalized.vi = "";
  }
  return normalized;
}

function looksEnglishSourceText(text) {
  const value = String(text || "").trim();
  return /[A-Za-z]/.test(value) && !containsHan(value) && !looksVietnamese(value);
}

function looksLikeAssistantAnswer(text) {
  const value = String(text || "").toLowerCase();
  return /large language model|google|không có tên|khong co ten|mô hình ngôn ngữ|mo hinh ngon ngu|tôi không có tên|toi khong co ten|i do not have|i don't have/.test(value);
}

function parseDraftAssist(raw) {
  const fallback = { meaningVi: "", en: "", zh: "", replacement: "", pinyin: "" };
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const parse = (text) => {
    const parsed = JSON.parse(text);
    return {
      meaningVi: String(parsed.meaningVi || parsed.vi || parsed.vietnamese || "").trim(),
      en: String(parsed.en || parsed.english || "").trim(),
      zh: String(parsed.zh || parsed.chinese || "").trim(),
      replacement: String(parsed.replacement || parsed.suggested || parsed.draft || "").trim(),
      pinyin: normalizePinyin(parsed.pinyin || ""),
    };
  };

  try {
    return parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return parse(match[0]);
    } catch {
      return fallback;
    }
  }
}

function parseMyVocabEnrichment(raw, fallbackItem = {}) {
  const fallback = {
    zh: String(fallbackItem.zh || "").trim(),
    pinyin: normalizePinyin(fallbackItem.pinyin || ""),
    meaningVi: String(fallbackItem.meaningVi || "").trim(),
    englishMeaning: "",
    examples: [],
    components: [],
    related: [],
    similar: [],
  };
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const parse = (text) => normalizeMyVocabEnrichment(JSON.parse(text), fallback);

  try {
    return parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return parse(match[0]);
    } catch {
      return fallback;
    }
  }
}

function normalizeMyVocabEnrichment(parsed = {}, fallback = {}) {
  const examples = Array.isArray(parsed.examples) ? parsed.examples : [];
  const components = Array.isArray(parsed.components) ? parsed.components : Array.isArray(parsed.radicals) ? parsed.radicals : [];
  return {
    zh: String(parsed.zh || parsed.textZh || fallback.zh || "").trim(),
    pinyin: normalizePinyin(parsed.pinyin || fallback.pinyin || ""),
    meaningVi: String(parsed.meaningVi || parsed.vi || fallback.meaningVi || "").trim(),
    englishMeaning: String(parsed.englishMeaning || parsed.en || parsed.english || "").trim(),
    examples: examples
      .map((example) => ({
        zh: String(example.zh || example.sentenceZh || example.sentence || "").trim(),
        pinyin: normalizePinyin(example.pinyin || example.pinyinZh || ""),
        vi: String(example.vi || example.translationVi || example.meaningVi || "").trim(),
        structure:
          Array.isArray(example.structure) || Array.isArray(example.breakdown)
            ? (example.structure || example.breakdown)
                .map((part) => ({
                  zh: String(part.zh || part.textZh || part.text || "").trim(),
                  pinyin: normalizePinyin(part.pinyin || part.pinyinZh || ""),
                  vi: String(part.vi || part.meaningVi || part.meaning || "").trim(),
                  role: String(part.role || part.function || "Thành phần").trim(),
                }))
                .filter((part) => part.zh || part.pinyin || part.vi)
            : [],
      }))
      .filter((example) => example.zh || example.pinyin || example.vi)
      .slice(0, 5),
    components: components
      .map((component) => ({
        char: String(component.char || component.textZh || component.zh || "").trim(),
        pinyin: normalizePinyin(component.pinyin || component.pinyinZh || ""),
        radical: String(component.radical || "").trim(),
        meaningVi: String(component.meaningVi || component.meaning || "").trim(),
        components: Array.isArray(component.components)
          ? component.components.map(formatComponentPart).filter(Boolean).slice(0, 8)
          : [],
        strokeCount: Number(component.strokeCount || component.strokes || 0),
        writingTip: String(component.writingTip || component.tip || "").trim(),
      }))
      .filter((component) => component.char || component.meaningVi)
      .slice(0, 12),
    related: normalizeLinkedVocabItems(parsed.related || []),
    similar: normalizeLinkedVocabItems(parsed.similar || []),
  };
}

function normalizeLinkedVocabItems(items = []) {
  return (Array.isArray(items) ? items : [])
    .map((item) => ({
      zh: String(item.zh || item.textZh || "").trim(),
      pinyin: normalizePinyin(item.pinyin || item.pinyinZh || ""),
      englishMeaning: String(item.englishMeaning || item.en || item.english || "").trim(),
      meaningVi: String(item.meaningVi || item.vi || "").trim(),
      relation: String(item.relation || item.relationType || "Liên quan").trim(),
      relationType: String(item.relationType || item.type || "").trim(),
    }))
    .filter((item) => containsHan(item.zh))
    .slice(0, 10);
}

function ensureFiveMyVocabServerExamples(examples = [], item = {}) {
  if (!containsHan(item.zh || "")) return [];
  const seen = new Set();
  return [...(Array.isArray(examples) ? examples : []), ...createFallbackMyVocabServerExamples(item)]
    .filter((example) => example.zh || example.pinyin || example.vi)
    .filter((example) => {
      const key = [example.zh, example.pinyin, example.vi].filter(Boolean).join("|").toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 5);
}

function createFallbackMyVocabServerExamples(item = {}) {
  const zh = String(item.zh || "").trim();
  const pinyin = normalizePinyin(item.pinyin || "");
  const vi = String(item.meaningVi || "từ này").trim();
  if (!containsHan(zh)) return [];
  return [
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
}

function formatComponentPart(entry) {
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

function getMyVocabCandidateHints(pinyin = "", meaningVi = "", providedZh = "") {
  const candidates = new Set();
  if (containsHan(providedZh)) candidates.add(providedZh.trim());
  const draft = pinyinToHanDraft(pinyin);
  if (containsHan(draft)) candidates.add(draft);
  return [...candidates].slice(0, 4).map((zh) => ({
    zh,
    pinyin,
    knownMeaningVi: getKnownHanziMeaning(zh),
    note: "Candidate only. Use it only if it matches the learner's pinyin and Vietnamese meaning.",
  }));
}

function chooseVerifiedMyVocabCandidate(candidateHints = [], meaningVi = "") {
  const meaningKey = cleanServerCompareText(meaningVi);
  if (!meaningKey) return "";
  const match = (Array.isArray(candidateHints) ? candidateHints : []).find((candidate) => {
    if (!containsHan(candidate.zh || "")) return false;
    const knownKey = cleanServerCompareText(candidate.knownMeaningVi || "");
    if (!knownKey) return false;
    return knownKey.includes(meaningKey) || meaningKey.includes(knownKey) || serverTextSimilarity(knownKey, meaningKey) >= 0.45;
  });
  return match?.zh || "";
}

function getKnownHanziMeaning(zh = "") {
  const exact = HANZI_KNOWLEDGE_HINTS[zh]?.meaning;
  if (exact) return exact;
  return [...String(zh || "")]
    .map((char) => HANZI_KNOWLEDGE_HINTS[char]?.meaning || "")
    .filter(Boolean)
    .join("; ");
}

function cleanServerCompareText(value = "") {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function serverTextSimilarity(a = "", b = "") {
  const aWords = cleanServerCompareText(a).split(" ").filter(Boolean);
  const bWords = new Set(cleanServerCompareText(b).split(" ").filter(Boolean));
  if (!aWords.length || !bWords.size) return 0;
  return aWords.filter((word) => bWords.has(word)).length / Math.max(aWords.length, 1);
}

function getDraftKind(text) {
  const value = String(text || "").trim();
  if (!value) return "empty";
  if (containsHan(value)) return value.replace(/[^\u3400-\u9fff]/g, "").length <= 3 ? "short_word_or_phrase" : "sentence_or_context";
  const tokens = value.match(/[\p{L}\p{N}]+/gu) || [];
  return tokens.length <= 2 ? "short_word_or_phrase" : "sentence_or_context";
}

function pinyinToHanDraft(text) {
  const tokens = pinyinTokens(text);
  if (!tokens.length) return "";
  const result = [];
  let index = 0;
  while (index < tokens.length) {
    let matched = "";
    let size = 0;
    for (let take = Math.min(3, tokens.length - index); take >= 1; take -= 1) {
      const key = tokens.slice(index, index + take).join("");
      if (PINYIN_TO_HAN[key]) {
        matched = PINYIN_TO_HAN[key];
        size = take;
        break;
      }
    }
    if (!matched) return "";
    result.push(matched);
    index += size;
  }
  return result.join("");
}

function pinyinTokens(text) {
  return normalizePinyin(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/u:/g, "v")
    .replace(/ü/g, "v")
    .match(/[a-zv]+/g) || [];
}

function normalizeContextWord(source) {
  if (typeof source === "string") {
    return { text: source.trim(), ipa: "", pos: "", meaningVi: "", topic: "", v2: "", v3: "" };
  }
  return {
    text: String(source.text || source.word || "").trim(),
    ipa: String(source.ipa || "").trim(),
    pos: String(source.pos || source.partOfSpeech || "").trim(),
    meaningVi: String(source.meaningVi || source.vietnamese || "").trim(),
    topic: String(source.topic || "").trim(),
    v2: String(source.v2 || "").trim(),
    v3: String(source.v3 || "").trim(),
  };
}

function parseContextSentence(raw, word) {
  const fallback = {
    en: `I can use ${word.text} in this situation.`,
    vi: "",
    zh: "",
    pinyin: "",
    grammarVi: "",
    usedWord: word.text,
  };
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const parse = (text) => normalizeContextSentence(JSON.parse(text), word, fallback);

  try {
    return parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return parse(match[0]);
    } catch {
      return fallback;
    }
  }
}

function normalizeContextSentence(parsed, word, fallback) {
  return {
    en: String(parsed.en || parsed.sentence || parsed.english || fallback.en).trim(),
    vi: String(parsed.vi || parsed.translationVi || parsed.vietnamese || "").trim(),
    zh: String(parsed.zh || parsed.chinese || "").trim(),
    pinyin: normalizePinyin(parsed.pinyin || ""),
    grammarVi: String(parsed.grammarVi || parsed.noteVi || parsed.explanationVi || "").trim(),
    usedWord: String(parsed.usedWord || parsed.wordForm || word.text).trim(),
  };
}

async function repairContextSentence(model, word, contextPrompt, previous) {
  try {
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "Rewrite the learning sentence so it clearly contains the selected vocabulary word. Return ONLY strict JSON: {\"en\":\"English sentence\",\"vi\":\"Vietnamese meaning\",\"zh\":\"简体中文翻译\",\"pinyin\":\"pinyin with tone marks\",\"grammarVi\":\"short Vietnamese note\",\"usedWord\":\"word form used\"}. No markdown.",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              selectedWord: word,
              userContext: contextPrompt,
              previousAttempt: previous,
            },
            null,
            2,
          ),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0,
        num_predict: 420,
      },
    });
    return parseContextSentence(data.message?.content || data.response || "", word);
  } catch {
    return previous;
  }
}

function contextSentenceUsesWord(sentence, word) {
  const text = String(sentence || "").toLowerCase();
  const candidates = [word.text, word.v2, word.v3].map((item) => String(item || "").trim().toLowerCase()).filter(Boolean);
  return candidates.some((candidate) => {
    if (candidate.includes(" ")) return text.includes(candidate);
    return new RegExp(`\\b${escapeRegExp(candidate)}\\b`, "i").test(text);
  });
}

function parseUserFeedback(raw) {
  const fallback = {
    score: { overall: 0, english: 0, chinese: 0 },
    summaryVi: "AI chưa trả về phần chấm điểm rõ ràng.",
    english: { natural: "", corrected: "", issues: [], grammar: [] },
    chinese: { natural: "", corrected: "", pinyin: "", issues: [], grammar: [] },
    advice: [],
  };
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const parse = (text) => normalizeUserFeedback(JSON.parse(text), fallback);

  try {
    return parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return parse(match[0]);
    } catch {
      return fallback;
    }
  }
}

function parseHanziExplain(raw) {
  const fallback = {
    meaning: "AI chưa trả về phân tích rõ ràng.",
    components: [],
    strokeTips: [],
    combinations: [],
    memoryTip: "",
  };
  if (!raw) return fallback;
  const cleaned = cleanJsonText(raw);
  const parse = (text) => {
    const parsed = JSON.parse(text);
    return {
      meaning: String(parsed.meaning || parsed.viMeaning || parsed.summary || fallback.meaning).trim(),
      components: normalizeStringArray(parsed.components || parsed.radicals || parsed.parts),
      strokeTips: normalizeStringArray(parsed.strokeTips || parsed.writingTips || parsed.strokes),
      combinations: normalizeStringArray(parsed.combinations || parsed.words || parsed.examples),
      memoryTip: String(parsed.memoryTip || parsed.mnemonic || "").trim(),
    };
  };

  try {
    return parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return parse(match[0]);
    } catch {
      return fallback;
    }
  }
}

function mergeHanziExplainHint(parsed, hint) {
  if (!hint) return parsed;
  const prependUnique = (primary = [], secondary = []) => {
    const seen = new Set();
    return [...primary, ...secondary]
      .map((item) => String(item || "").trim())
      .filter((item) => {
        if (!item || seen.has(item)) return false;
        seen.add(item);
        return true;
      });
  };
  return {
    ...parsed,
    meaning: parsed.meaning && !/^AI chưa/i.test(parsed.meaning) ? parsed.meaning : hint.meaning || parsed.meaning,
    components: prependUnique(hint.components, parsed.components),
    strokeTips: prependUnique(hint.strokeTips, parsed.strokeTips),
    combinations: prependUnique(hint.combinations, parsed.combinations),
  };
}

function parseHanziScore(raw, localScore = 0) {
  const fallback = {
    score: clampScore(localScore),
    summary: "Điểm tạm dựa trên số nét đã viết. Dùng Quiz nét để kiểm tra thứ tự chính xác hơn.",
    tips: [],
  };
  if (!raw) return fallback;
  const cleaned = cleanJsonText(raw);
  const parse = (text) => {
    const parsed = JSON.parse(text);
    const aiScore = clampScore(parsed.score ?? parsed.overall ?? localScore);
    return {
      score: localScore >= 50 && aiScore < 20 ? clampScore(localScore) : aiScore,
      summary: String(parsed.summary || parsed.feedback || fallback.summary).trim(),
      tips: normalizeStringArray(parsed.tips || parsed.advice),
    };
  };

  try {
    return parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return parse(match[0]);
    } catch {
      return fallback;
    }
  }
}

function cleanJsonText(raw) {
  return String(raw || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
}

function parseEnglishPhonetic(raw) {
  if (!raw) return "";
  const cleaned = cleanJsonText(raw);

  const fromParsed = (parsed) =>
    cleanEnglishPhonetic(
      parsed.ipa ||
        parsed.phonetic ||
        parsed.transcription ||
        parsed.english_ipa ||
        parsed.sentence_ipa ||
        "",
    );

  try {
    const ipa = fromParsed(JSON.parse(cleaned));
    if (ipa) return ipa;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const ipa = fromParsed(JSON.parse(match[0]));
        if (ipa) return ipa;
      } catch {
        // Fall through to regex extraction below.
      }
    }
  }

  const bracketed = cleaned.match(/\/[^/]{2,}\//) || cleaned.match(/\[[^\]]{2,}\]/);
  return cleanEnglishPhonetic(bracketed ? bracketed[0] : cleaned);
}

function cleanEnglishPhonetic(value) {
  return String(value || "")
    .replace(/^IPA\s*:\s*/i, "")
    .replace(/^phonetic\s*:\s*/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 260);
}

function normalizeUserFeedback(parsed, fallback) {
  const score = parsed.score || {};
  const english = parsed.english || {};
  const chinese = parsed.chinese || {};
  return {
    score: {
      overall: clampScore(score.overall ?? parsed.overallScore ?? parsed.scoreOverall),
      english: clampScore(score.english ?? parsed.englishScore),
      chinese: clampScore(score.chinese ?? parsed.chineseScore),
    },
    summaryVi: String(parsed.summaryVi || parsed.summary_vi || parsed.summary || fallback.summaryVi).trim(),
    english: {
      natural: String(english.natural || english.natural_en || parsed.naturalEnglish || "").trim(),
      corrected: String(english.corrected || english.corrected_en || parsed.correctedEnglish || "").trim(),
      issues: normalizeStringArray(english.issues || english.errors || parsed.englishIssues),
      grammar: normalizeStringArray(english.grammar || english.grammarNotes || parsed.englishGrammar),
    },
    chinese: {
      natural: String(chinese.natural || chinese.zh || parsed.naturalChinese || "").trim(),
      corrected: String(chinese.corrected || chinese.corrected_zh || parsed.correctedChinese || "").trim(),
      pinyin: normalizePinyin(chinese.pinyin || parsed.pinyin || ""),
      issues: normalizeStringArray(chinese.issues || chinese.errors || parsed.chineseIssues),
      grammar: normalizeStringArray(chinese.grammar || chinese.grammarNotes || parsed.chineseGrammar),
    },
    advice: normalizeStringArray(parsed.advice || parsed.tips || parsed.suggestions),
  };
}

function normalizeStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 5);
  }
  const text = String(value || "").trim();
  return text ? [text] : [];
}

function clampScore(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(100, Math.round(number)));
}

function mergeChineseItems(items, fallback) {
  const byId = new Map(items.map((item) => [String(item.id), item]));
  return fallback.map((item) => byId.get(String(item.id)) || item);
}

async function ensureAssistantBlocks(blocks, model) {
  const normalized = (Array.isArray(blocks) ? blocks : [])
    .map((block) => ({
      en: String(block.en || block.answer_en || "").trim(),
      vi: String(block.vi || block.translation_vi || "").trim(),
      zh: String(block.zh || block.chinese || "").trim(),
      pinyin: normalizePinyin(block.pinyin || ""),
    }))
    .filter((block) => block.en);
  if (!normalized.length) return normalized;

  const missing = normalized.some((block) => !block.vi || !containsHan(block.zh));
  const completed = missing ? await repairAssistantBlocks(model, normalized) : normalized;
  return ensureBlockPinyin(completed, model);
}

async function repairAssistantBlocks(model, blocks) {
  try {
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "Complete multilingual assistant chat blocks for a Vietnamese learner. Do not change the English text. For every block, keep en exactly as provided, create a natural Vietnamese translation in vi, a natural Simplified Chinese translation in zh, and matching Mandarin pinyin with tone marks. Return ONLY strict JSON: {\"blocks\":[{\"en\":\"same exact English\",\"vi\":\"Vietnamese translation\",\"zh\":\"简体中文\",\"pinyin\":\"pinyin with tone marks\"}]}. No markdown.",
        },
        {
          role: "user",
          content: JSON.stringify({ blocks }, null, 2),
        },
      ],
      stream: false,
      think: false,
      format: "json",
      options: {
        temperature: 0,
        num_predict: 900,
      },
    });
    const repaired = parseAiReply(data.message?.content || data.response || "").blocks;
    if (!Array.isArray(repaired) || repaired.length !== blocks.length) return blocks;
    return blocks.map((block, index) => ({
      en: block.en,
      vi: String(repaired[index]?.vi || block.vi || "").trim(),
      zh: String(repaired[index]?.zh || block.zh || "").trim(),
      pinyin: normalizePinyin(repaired[index]?.pinyin || block.pinyin || ""),
    }));
  } catch {
    return blocks;
  }
}

async function ensureBlockPinyin(blocks, model) {
  const normalized = blocks.map((block) => ({
    ...block,
    pinyin: normalizePinyin(block.pinyin || ""),
  }));
  const targets = normalized
    .map((block, index) => ({
      id: String(index),
      zh: block.zh,
      pinyin: block.pinyin,
    }))
    .filter((item) => needsPinyinRepair(item.zh, item.pinyin));

  if (!targets.length) return normalized;

  try {
    const fixed = await requestPinyinRepair(model, targets);
    const byId = new Map(fixed.map((item) => [String(item.id), normalizePinyin(item.pinyin || "")]));
    return normalized.map((block, index) => ({
      ...block,
      pinyin: byId.get(String(index)) || block.pinyin,
    }));
  } catch {
    return normalized;
  }
}

async function ensureItemPinyin(items, model) {
  const normalized = items.map((item) => ({
    ...item,
    pinyin: normalizePinyin(item.pinyin || ""),
  }));
  const targets = normalized
    .map((item) => ({
      id: String(item.id),
      zh: item.zh,
      pinyin: item.pinyin,
    }))
    .filter((item) => needsPinyinRepair(item.zh, item.pinyin));

  if (!targets.length) return normalized;

  try {
    const fixed = await requestPinyinRepair(model, targets);
    const byId = new Map(fixed.map((item) => [String(item.id), normalizePinyin(item.pinyin || "")]));
    return normalized.map((item) => ({
      ...item,
      pinyin: byId.get(String(item.id)) || item.pinyin,
    }));
  } catch {
    return normalized;
  }
}

async function ensureSinglePinyin(item, model) {
  const normalized = {
    ...item,
    pinyin: normalizePinyin(item.pinyin || ""),
  };
  if (!needsPinyinRepair(normalized.zh, normalized.pinyin)) return normalized;

  try {
    const fixed = await requestPinyinRepair(model, [{ id: "message", zh: normalized.zh }]);
    const repaired = normalizePinyin(fixed.find((entry) => entry.id === "message")?.pinyin || "");
    return {
      ...normalized,
      pinyin: repaired || normalized.pinyin,
    };
  } catch {
    return normalized;
  }
}

async function ensureUserTranslationFields(original, translation, model, history = []) {
  const normalized = {
    en: String(translation.en || "").trim(),
    vi: String(translation.vi || original).trim() || original,
    zh: String(translation.zh || "").trim(),
    pinyin: normalizePinyin(translation.pinyin || ""),
  };

  if (hasCompleteUserTranslation(original, normalized)) return normalized;

  try {
    const data = await proxyOllama("/api/chat", "POST", {
      model,
      messages: [
        {
          role: "system",
          content:
            "Convert the learner message into a multilingual study card. Do NOT answer the learner's message; translate the exact message only. If the input is English, en must be the exact original English text, vi must be its Vietnamese meaning, zh must be natural Simplified Chinese, and pinyin must match zh. If the input is Vietnamese, vi must be the exact original Vietnamese text, en must be natural English, zh must be natural Simplified Chinese, and pinyin must match zh. Never translate word-by-word. Return ONLY strict JSON: {\"en\":\"natural English or original English\",\"vi\":\"Vietnamese original or meaning\",\"zh\":\"简体中文\",\"pinyin\":\"pinyin with tone marks\"}. No markdown.",
        },
        {
          role: "user",
          content: JSON.stringify({
            learnerMessage: original,
            previousAttempt: normalized,
            recentConversation: Array.isArray(history) ? history.slice(-8) : [],
          }),
        },
      ],
      stream: false,
      think: false,
      options: {
        temperature: 0,
        num_predict: 300,
      },
    });

    return parseUserTranslation(data.message?.content || data.response || "", original);
  } catch {
    return normalized;
  }
}

function hasCompleteUserTranslation(original, translation) {
  if (!translation.en || !containsHan(translation.zh)) return false;
  if (!String(translation.vi || "").trim()) return false;
  if (looksVietnamese(original) && sameNormalizedText(original, translation.en)) return false;
  if (looksEnglishSourceText(original) && sameNormalizedText(original, translation.vi)) return false;
  return true;
}

function looksVietnamese(text) {
  return /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i.test(
    String(text || ""),
  );
}

function sameNormalizedText(a, b) {
  return String(a || "")
    .trim()
    .toLowerCase() ===
    String(b || "")
      .trim()
      .toLowerCase();
}

async function requestPinyinRepair(model, targets) {
  const data = await proxyOllama("/api/chat", "POST", {
    model,
    messages: [
      {
        role: "system",
        content:
          "You convert Simplified Chinese text to Hanyu Pinyin. The pinyin must match the zh text exactly, syllable by syllable. Use tone marks, for example: 请解释。 -> qǐng jiě shì. If a tone mark cannot be typed, use tone numbers like qing3 jie3 shi4. Return ONLY strict JSON: {\"items\":[{\"id\":\"same id\",\"pinyin\":\"pinyin with tone marks\"}]}. No markdown, no English, no Chinese in pinyin.",
      },
      {
        role: "user",
        content: JSON.stringify(
          targets.map((item) => ({
            id: item.id,
            zh: item.zh,
          })),
          null,
          2,
        ),
      },
    ],
    stream: false,
    think: false,
    options: {
      temperature: 0,
      num_predict: 420,
    },
  });

  return parsePinyinRepairItems(data.message?.content || data.response || "", targets);
}

function parsePinyinRepairItems(raw, targets) {
  const fallback = targets.map((item) => ({ id: item.id, pinyin: normalizePinyin(item.pinyin || "") }));
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .replace(/"\s+"id"\s*:/g, '"id":')
    .trim();

  const parse = (text) => {
    const parsed = JSON.parse(text);
    const items = Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : parsed.id ? [parsed] : [];
    return items
      .map((item) => ({
        id: String(item.id || ""),
        pinyin: normalizePinyin(String(item.pinyin || "").trim()),
      }))
      .filter((item) => item.id);
  };

  try {
    return mergePinyinRepairItems(parse(cleaned), fallback);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return mergePinyinRepairItems(parse(match[0]), fallback);
    } catch {
      return fallback;
    }
  }
}

function mergePinyinRepairItems(items, fallback) {
  const byId = new Map(items.map((item) => [String(item.id), item]));
  return fallback.map((item) => byId.get(String(item.id)) || item);
}

function needsPinyinRepair(zh, pinyin) {
  if (!containsHan(zh)) return false;
  const normalized = normalizePinyin(pinyin || "");
  if (!normalized) return true;
  if (hasInvalidPinyinSyllables(normalized)) return true;
  return !hasPinyinToneMarks(normalized) && !hasToneNumbers(pinyin);
}

function containsHan(text) {
  return /[\u3400-\u9fff]/.test(String(text || ""));
}

function hasInvalidPinyinSyllables(text) {
  const tokens =
    String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/u:/g, "v")
      .replace(/ü/g, "v")
      .match(/[a-zv]+/g) || [];
  return tokens.some((token) => !isLikelyPinyinSyllable(token));
}

function isLikelyPinyinSyllable(token) {
  const value = String(token || "").replace(/[1-5]$/, "");
  if (!value) return true;
  if (["er", "ng", "hm", "hng", "m"].includes(value)) return true;

  const initials = [
    "zh",
    "ch",
    "sh",
    "b",
    "p",
    "m",
    "f",
    "d",
    "t",
    "n",
    "l",
    "g",
    "k",
    "h",
    "j",
    "q",
    "x",
    "r",
    "z",
    "c",
    "s",
    "y",
    "w",
  ];
  const finals = new Set([
    "a",
    "ai",
    "an",
    "ang",
    "ao",
    "e",
    "ei",
    "en",
    "eng",
    "i",
    "ia",
    "ian",
    "iang",
    "iao",
    "ie",
    "in",
    "ing",
    "iong",
    "iou",
    "iu",
    "o",
    "ong",
    "ou",
    "u",
    "ua",
    "uai",
    "uan",
    "uang",
    "ue",
    "uei",
    "uen",
    "ueng",
    "ui",
    "un",
    "uo",
    "v",
    "van",
    "ve",
    "vn",
  ]);

  for (const initial of initials) {
    if (value.startsWith(initial) && finals.has(value.slice(initial.length))) return true;
  }
  return finals.has(value);
}

function hasPinyinToneMarks(text) {
  return /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜńňǹḿ]/i.test(String(text || ""));
}

function hasToneNumbers(text) {
  return /[a-züv:]+[1-5]\b/i.test(String(text || ""));
}

function normalizePinyin(text) {
  return String(text || "")
    .replace(/([a-züÜvV:]+[1-5])/g, (syllable) => numberedSyllableToMarked(syllable))
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?，。！？；：])/g, "$1")
    .replace(/([([{])\s+/g, "$1")
    .replace(/\s+([)\]}])/g, "$1")
    .trim();
}

function pinyinToneSignature(text) {
  return normalizePinyin(text || "")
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

function strictPinyinToHanDraft(text) {
  const key = pinyinToneSignature(text);
  if (!key) return "";
  const match = STRICT_PINYIN_TO_HAN.find(([pinyin]) => pinyinToneSignature(pinyin) === key);
  return match?.[1] || "";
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
  const priority = ["a", "e"];
  for (const vowel of priority) {
    const index = syllable.indexOf(vowel);
    if (index >= 0) return index;
  }

  const ouIndex = syllable.indexOf("ou");
  if (ouIndex >= 0) return ouIndex;

  for (let index = syllable.length - 1; index >= 0; index -= 1) {
    if ("iouuü".includes(syllable[index])) return index;
  }
  return -1;
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let raw = "";
    request.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        request.destroy();
        reject(new Error("Request quá lớn"));
      }
    });
    request.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("JSON không hợp lệ"));
      }
    });
    request.on("error", reject);
  });
}

function proxyOllama(pathname, method, body) {
  if (isCloudAiEnabled() && pathname === "/api/chat") {
    return proxyCloudChat(body || {});
  }
  return proxyLocalOllama(pathname, method, body);
}

function proxyLocalOllama(pathname, method, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : "";
    const proxyRequest = http.request(
      {
        hostname: ollamaUrl.hostname,
        port: ollamaUrl.port || 11434,
        path: pathname,
        method,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
        },
        timeout: 120000,
      },
      (proxyResponse) => {
        let raw = "";
        proxyResponse.on("data", (chunk) => {
          raw += chunk;
        });
        proxyResponse.on("end", () => {
          try {
            const data = raw ? JSON.parse(raw) : {};
            if (proxyResponse.statusCode >= 400) {
              reject(new Error(data.error || `Ollama HTTP ${proxyResponse.statusCode}`));
              return;
            }
            resolve(data);
          } catch {
            reject(new Error("Ollama trả về dữ liệu không hợp lệ"));
          }
        });
      },
    );

    proxyRequest.on("timeout", () => {
      proxyRequest.destroy(new Error("Ollama phản hồi quá lâu"));
    });
    proxyRequest.on("error", reject);
    if (payload) proxyRequest.write(payload);
    proxyRequest.end();
  });
}

async function proxyCloudChat(body = {}) {
  if (!cloudAiApiKey) {
    throw new Error("Thiếu AI_API_KEY hoặc OPENAI_API_KEY cho AI cloud.");
  }
  const messages = Array.isArray(body.messages)
    ? body.messages
    : [{ role: "user", content: String(body.prompt || body.message || "") }];
  const options = body.options || {};
  const payload = {
    model: body.model || cloudAiModel,
    messages,
    stream: false,
  };
  if (Number.isFinite(Number(options.temperature))) payload.temperature = Number(options.temperature);
  if (Number.isFinite(Number(options.num_predict))) payload.max_tokens = Number(options.num_predict);
  if (body.format === "json" && cloudAiJsonMode) payload.response_format = { type: "json_object" };

  const data = await requestJson(buildCloudAiUrl("/chat/completions"), "POST", payload, {
    Authorization: `Bearer ${cloudAiApiKey}`,
  });
  const content = extractCloudAiContent(data);
  if (!content) {
    throw new Error("AI cloud không trả về nội dung hợp lệ.");
  }
  return {
    message: { content },
    response: content,
    raw: data,
  };
}

function buildCloudAiUrl(pathname) {
  const base = cloudAiBaseUrl.replace(/\/+$/, "");
  return new URL(`${base}${pathname.startsWith("/") ? pathname : `/${pathname}`}`);
}

function requestJson(targetUrl, method, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const target = targetUrl instanceof URL ? targetUrl : new URL(targetUrl);
    const payload = body ? JSON.stringify(body) : "";
    const transport = target.protocol === "https:" ? https : http;
    const request = transport.request(
      {
        hostname: target.hostname,
        port: target.port || undefined,
        path: `${target.pathname}${target.search}`,
        method,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
          ...headers,
        },
        timeout: 120000,
      },
      (apiResponse) => {
        let raw = "";
        apiResponse.on("data", (chunk) => {
          raw += chunk;
        });
        apiResponse.on("end", () => {
          let data = {};
          try {
            data = raw ? JSON.parse(raw) : {};
          } catch {
            reject(new Error("AI cloud trả về dữ liệu không hợp lệ."));
            return;
          }
          if (apiResponse.statusCode >= 400) {
            const providerMessage = data.error?.message || data.error || "";
            const message =
              apiResponse.statusCode === 429
                ? `AI cloud HTTP 429: Gemini free tier đang bị giới hạn request/quota. Chờ một lúc rồi thử lại.`
                : providerMessage || `AI cloud HTTP ${apiResponse.statusCode}`;
            reject(new Error(message));
            return;
          }
          resolve(data);
        });
      },
    );
    request.on("timeout", () => {
      request.destroy(new Error("AI cloud phản hồi quá lâu."));
    });
    request.on("error", reject);
    if (payload) request.write(payload);
    request.end();
  });
}

function extractCloudAiContent(data = {}) {
  const content = data.choices?.[0]?.message?.content ?? data.output_text ?? data.response;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text || part?.content || ""))
      .join("")
      .trim();
  }
  return "";
}

function loadLocalEnv(envPath) {
  if (!envPath || !fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const rawValue = trimmed.slice(index + 1).trim();
    if (!key || Object.prototype.hasOwnProperty.call(process.env, key)) continue;
    process.env[key] = rawValue.replace(/^["']|["']$/g, "");
  }
}

function normalizeAiProvider(value) {
  const normalized = String(value || "").trim().toLowerCase();
  return ["cloud", "openai", "openai-compatible", "openrouter", "api"].includes(normalized) ? "cloud" : "ollama";
}

function escapeRegExp(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(data));
}

export function slugifyWord(text = "") {
  return String(text)
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function buildWordIndex(appData = []) {
  const index = {};
  appData.forEach((entry) => {
    const id = slugifyWord(entry?.word?.text || "");
    if (id) index[id] = entry;
  });
  return index;
}

export function getDefaultExample(entry) {
  return Array.isArray(entry?.examples) && entry.examples.length ? entry.examples[0] : null;
}

export function resolveGraph(graph, wordIndex = {}) {
  if (!graph) return null;
  return {
    ...graph,
    nodes: (graph.nodes || []).map((node) => {
      const entry = wordIndex[node.wordId];
      return {
        ...node,
        entry,
        text: entry?.word?.text || node.wordId || "",
        meaningVi: entry?.word?.meaningVi || "",
        meaningZh: entry?.word?.meaningZh || "",
        pinyinZh: entry?.word?.pinyinZh || "",
        ipa: entry?.word?.ipa || "",
        audio: entry?.word?.audio || "",
        example: getDefaultExample(entry),
      };
    }),
  };
}

export function createTopicGraphFromWords(topicId, appData = [], limit = 8) {
  const words = appData.filter((item) => item?.word?.topicId === topicId);
  const centerTitle = words[0]?.word?.learningTopic || words[0]?.word?.category || topicId || "Tu vung";
  const positions = ["top", "right", "bottomRight", "bottom", "bottomLeft", "left", "topLeft", "topRight"];

  return {
    id: `auto_topic_${slugifyWord(topicId || centerTitle)}`,
    type: "topic",
    title: centerTitle,
    center: {
      text: centerTitle,
      meaningVi: words[0]?.word?.mainCategory || "",
    },
    nodes: words.slice(0, limit).map((entry, index) => ({
      wordId: slugifyWord(entry?.word?.text || ""),
      relationType: "sameTopic",
      position: positions[index % positions.length],
      locked: false,
    })),
  };
}

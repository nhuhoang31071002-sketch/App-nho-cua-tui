export const vocabGraphs = [
  {
    id: "zh_root_xue",
    type: "chineseCharacter",
    title: "Nhom tu co chu xue",
    description: "Mot graph mau nhe de module luon co du lieu fallback.",
    center: {
      textZh: "学",
      meaningVi: "hoc, hoc tap",
      pinyinZh: "xué",
    },
    nodes: [
      {
        wordId: "learn",
        relationType: "compound",
        position: "top",
        locked: false,
        components: [
          { textZh: "学", pinyinZh: "xué", meaningVi: "hoc" },
          { textZh: "习", pinyinZh: "xí", meaningVi: "luyen tap, on lai" },
        ],
      },
      {
        wordId: "school",
        relationType: "related",
        position: "right",
        locked: false,
      },
      {
        wordId: "student",
        relationType: "related",
        position: "bottomRight",
        locked: false,
      },
      {
        wordId: "language",
        relationType: "sameTopic",
        position: "left",
        locked: false,
      },
    ],
  },
];

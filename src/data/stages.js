export const STAGES = [
  {
    id: "stage1", index: 0, code: "1", name: "峡谷前哨", difficulty: 1, waves: 10, startGold: 260,
    biome: "desert", weather: "none", tag: "增幅台 · 能量晶簇",
    paths: [[[0, 2], [4, 2], [4, 7], [9, 7], [9, 2], [13, 2], [13, 6], [15, 6]]],
    boosts: [[6, 5], [11, 4]],
    crystals: [[5, 4, false], [10, 5, false]],
    obstacles: [[1, 6], [2, 6], [7, 4], [14, 1]]
  },
  {
    id: "stage2", index: 1, code: "2", name: "双路合流", difficulty: 2, waves: 12, startGold: 280,
    biome: "steel", weather: "none", tag: "双线汇流 · 裂殖母虫登场",
    paths: [
      [[0, 1], [5, 1], [5, 4], [10, 4], [10, 7], [15, 7]],
      [[0, 8], [7, 8], [7, 4], [10, 4], [10, 7], [15, 7]]
    ],
    boosts: [[8, 3]],
    crystals: [[8, 5, true], [6, 2, false], [4, 6, false]],
    obstacles: [[2, 4], [2, 5], [12, 2], [13, 2], [12, 9]]
  },
  {
    id: "stage3", index: 2, code: "3", name: "晶矿盆地", difficulty: 2, waves: 12, startGold: 230,
    biome: "basin", weather: "none", tag: "富集晶矿 · 击碎晶簇发育",
    paths: [[[0, 1], [13, 1], [13, 4], [3, 4], [3, 7], [13, 7], [13, 9], [15, 9]]],
    boosts: [[7, 2]],
    crystals: [[5, 2, false], [9, 3, true], [11, 2, false], [6, 5, true], [9, 6, false], [11, 5, false]],
    obstacles: [[1, 6], [1, 8], [15, 2], [15, 5]]
  },
  {
    id: "stage4", index: 3, code: "4", name: "螺旋要塞", difficulty: 3, waves: 13, startGold: 280,
    biome: "volcanic", weather: "none", tag: "向心螺旋 · 护盾先锋登场",
    paths: [[[0, 1], [14, 1], [14, 8], [2, 8], [2, 4], [11, 4], [11, 6], [7, 6]]],
    boosts: [[6, 5], [9, 5]],
    crystals: [[4, 6, true], [8, 2, false], [5, 7, false]],
    obstacles: [[5, 2], [10, 2], [12, 6]]
  },
  {
    id: "stage5", index: 4, code: "5", name: "极寒冻土", difficulty: 3, waves: 14, startGold: 300,
    biome: "tundra", weather: "blizzard", tag: "极寒暴风雪 · 霜脉强化+30%",
    paths: [[[0, 2], [3, 2], [3, 8], [8, 8], [8, 1], [12, 1], [12, 5], [15, 5]]],
    boosts: [[5, 5], [10, 3]],
    crystals: [[10, 6, true], [5, 6, false], [6, 3, false], [13, 3, false]],
    obstacles: [[1, 5], [1, 6], [6, 6], [14, 2], [14, 8]]
  },
  {
    id: "stage6", index: 5, code: "6", name: "量子裂隙", difficulty: 4, waves: 14, startGold: 310,
    biome: "cyber", weather: "none", tag: "双量子跃迁门 · 跨区传送",
    paths: [
      [[0, 2], [5, 2], [5, 4], [9, 7, "teleport"], [13, 7], [13, 5], [15, 5]],
      [[0, 7], [5, 7], [5, 5], [9, 2, "teleport"], [13, 2], [13, 5], [15, 5]]
    ],
    boosts: [[7, 4], [7, 5]],
    crystals: [[7, 2, false], [7, 7, false], [11, 4, true], [11, 6, false]],
    obstacles: [[2, 4], [2, 5], [14, 1], [14, 8]]
  },
  {
    id: "stage7", index: 6, code: "7", name: "雷暴前线", difficulty: 4, waves: 15, startGold: 340,
    biome: "storm", weather: "ionstorm", tag: "三路齐发 · 电磁风暴",
    paths: [
      [[0, 1], [7, 1], [7, 4], [12, 4], [12, 5], [15, 5]],
      [[0, 5], [4, 5], [4, 4], [12, 4], [12, 5], [15, 5]],
      [[0, 8], [9, 8], [9, 5], [15, 5]]
    ],
    boosts: [[6, 6], [8, 2]],
    crystals: [[10, 6, true], [5, 2, false], [7, 6, false], [11, 2, false]],
    obstacles: [[2, 2], [2, 7], [13, 2], [14, 8]]
  },
  {
    id: "stage8", index: 7, code: "8", name: "终焉星环", difficulty: 5, waves: 16, startGold: 380,
    biome: "omega", weather: "ionstorm", tag: "终极决战 · 双跃迁包夹星环",
    paths: [
      [[0, 1], [6, 1], [6, 3], [13, 2, "teleport"], [13, 7], [8, 7], [8, 5]],
      [[0, 8], [5, 8], [5, 6], [2, 3, "teleport"], [2, 5], [8, 5]]
    ],
    boosts: [[9, 4], [7, 6]],
    crystals: [[7, 4, true], [10, 5, true], [4, 3, false], [11, 4, false], [11, 6, false]],
    obstacles: [[0, 4], [10, 1], [15, 4], [15, 8]]
  },
  {
    id: "stage9", index: 8, code: "9", name: "绯红前滩", difficulty: 4, waves: 15, startGold: 360,
    biome: "rift", weather: "none", tag: "裂隙远征 · 相位潜行者登场",
    paths: [
      [[0, 2], [6, 2], [6, 6], [11, 6], [11, 3], [15, 3]],
      [[0, 7], [4, 7], [4, 4], [9, 4], [9, 8], [13, 8], [13, 3], [15, 3]]
    ],
    boosts: [[5, 5], [10, 5]],
    crystals: [[7, 3, true], [12, 5, true], [8, 5, false], [3, 5, false]],
    obstacles: [[2, 4], [2, 5], [8, 1], [14, 7]]
  },
  {
    id: "stage10", index: 9, code: "10", name: "相位回廊", difficulty: 4, waves: 16, startGold: 380,
    biome: "void", weather: "none", tag: "双跃迁回廊 · 裂隙督军登场",
    paths: [
      [[0, 1], [5, 1], [5, 4], [10, 8, "teleport"], [14, 8], [14, 5], [9, 5]],
      [[0, 8], [5, 8], [5, 6], [10, 2, "teleport"], [14, 2], [14, 5], [9, 5]]
    ],
    boosts: [[3, 4], [11, 4]],
    crystals: [[11, 6, true], [7, 5, true], [3, 6, false], [12, 3, false]],
    obstacles: [[2, 3], [2, 7], [7, 2], [7, 8]]
  },
  {
    id: "stage11", index: 10, code: "11", name: "熵流熔炉", difficulty: 5, waves: 17, startGold: 400,
    biome: "rift", weather: "voidstorm", tag: "三路合围 · 虚空乱流天气",
    paths: [
      [[0, 1], [6, 1], [6, 3], [11, 3], [11, 5], [15, 5]],
      [[0, 5], [4, 5], [4, 7], [8, 7], [8, 5], [15, 5]],
      [[0, 9], [10, 9], [10, 7], [13, 7], [13, 5], [15, 5]]
    ],
    boosts: [[9, 4], [12, 6]],
    crystals: [[6, 5, true], [10, 4, true], [5, 2, false], [9, 6, false], [12, 3, false]],
    obstacles: [[2, 3], [2, 7], [14, 2], [14, 8]]
  },
  {
    id: "stage12", index: 11, code: "12", name: "母巢王座", difficulty: 5, waves: 18, startGold: 430,
    biome: "void", weather: "voidstorm", tag: "终焉深渊 · 三路双跃迁决战",
    paths: [
      [[0, 1], [6, 1], [6, 3], [13, 2, "teleport"], [13, 7], [10, 7], [10, 5], [8, 5]],
      [[0, 8], [5, 8], [5, 7], [2, 2, "teleport"], [2, 5], [6, 5], [6, 6], [8, 6], [8, 5]],
      [[15, 1], [9, 1], [9, 3], [8, 3], [8, 5]]
    ],
    boosts: [[7, 4], [9, 6], [11, 4]],
    crystals: [[7, 5, true], [11, 6, true], [4, 3, true], [4, 6, false], [11, 2, false]],
    obstacles: [[0, 4], [7, 1], [15, 5], [8, 8]]
  },
  {
    id: "stage13", index: 12, code: "13", name: "渊骸登陆", difficulty: 5, waves: 18, startGold: 420,
    biome: "abyss", weather: "voidstorm", tag: "深渊母星 · 深渊主宰苏醒",
    paths: [
      [[0, 2], [5, 2], [5, 5], [9, 5], [9, 2], [12, 2], [12, 5], [15, 5]],
      [[0, 8], [4, 8], [4, 7], [8, 7], [8, 8], [13, 8], [13, 5], [15, 5]]
    ],
    boosts: [[4, 4], [7, 4], [10, 4], [11, 6], [6, 6]],
    crystals: [[3, 4, true], [10, 6, true], [2, 6, false], [11, 3, false], [14, 3, false]],
    obstacles: [[1, 4], [1, 5], [7, 2], [14, 1], [14, 8], [2, 9], [10, 9]]
  },
  {
    id: "stage14", index: 13, code: "14", name: "奇点迷宫", difficulty: 5, waves: 19, startGold: 440,
    biome: "coreworld", weather: "ionstorm", tag: "双跃迁奇点 · 电磁超载防区",
    paths: [
      [[0, 1], [6, 1], [6, 3], [14, 2, "teleport"], [14, 7], [11, 7], [11, 5], [8, 5]],
      [[0, 8], [4, 8], [4, 6], [2, 3, "teleport"], [2, 5], [5, 5], [5, 4], [8, 4], [8, 5]]
    ],
    boosts: [[7, 3], [9, 4], [9, 6], [3, 4], [12, 6]],
    crystals: [[10, 3, true], [6, 6, true], [3, 2, false], [12, 4, false], [6, 8, false]],
    obstacles: [[1, 4], [8, 1], [8, 8], [15, 1], [15, 8], [1, 6], [13, 9]]
  },
  {
    id: "stage15", index: 14, code: "15", name: "噬星回廊", difficulty: 6, waves: 20, startGold: 460,
    biome: "abyss", weather: "blizzard", tag: "三路寒渊 · 金晶阵列",
    paths: [
      [[0, 1], [5, 1], [5, 3], [11, 3], [11, 5], [15, 5]],
      [[0, 5], [3, 5], [3, 6], [7, 6], [7, 5], [15, 5]],
      [[0, 9], [9, 9], [9, 7], [13, 7], [13, 5], [15, 5]]
    ],
    boosts: [[4, 4], [8, 4], [10, 4], [8, 6], [12, 6]],
    crystals: [[6, 4, true], [10, 6, true], [2, 3, false], [6, 8, false], [14, 3, false]],
    obstacles: [[1, 3], [1, 7], [7, 1], [13, 1], [14, 8], [4, 8], [15, 2], [15, 8]]
  },
  {
    id: "stage16", index: 15, code: "16", name: "深渊母核", difficulty: 6, waves: 20, startGold: 500,
    biome: "coreworld", weather: "voidstorm", tag: "三幕终焉决战 · 三路双跃迁母核",
    paths: [
      [[0, 1], [5, 1], [5, 2], [11, 8, "teleport"], [14, 8], [14, 5], [9, 5]],
      [[0, 8], [5, 8], [5, 7], [11, 1, "teleport"], [14, 1], [14, 4], [11, 4], [11, 5], [9, 5]],
      [[0, 5], [3, 5], [3, 4], [7, 4], [7, 6], [9, 6], [9, 5]]
    ],
    boosts: [[4, 5], [8, 5], [10, 4], [12, 6], [8, 3]],
    crystals: [[6, 3, true], [12, 3, true], [6, 6, false], [10, 7, false], [2, 2, false]],
    obstacles: [[1, 3], [1, 7], [8, 1], [8, 8], [15, 2], [15, 7], [2, 7], [13, 2]]
  }
];

export const MAPS = Object.fromEntries(STAGES.map((s) => [s.id, s]));

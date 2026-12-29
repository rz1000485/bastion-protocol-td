export const MUTATOR_DEFS = [
  {
    id: "ironclad",
    code: "MUT-01",
    name: "重甲洪流",
    short: "重甲",
    scoreBonus: 0.20,
    color: "#f97316",
    desc: "敌军最大生命 +20%，护甲额外 +6（总积分 +20%）",
    effects: { hpMult: 1.20, extraArmor: 6 }
  },
  {
    id: "blitz",
    code: "MUT-02",
    name: "极速潮汐",
    short: "极速",
    scoreBonus: 0.20,
    color: "#06b6d4",
    desc: "敌军移速 +20%，出兵间隔缩短 15%（总积分 +20%）",
    effects: { speedMult: 1.20, gapMult: 0.85 }
  },
  {
    id: "austerity",
    code: "MUT-03",
    name: "战备紧缩",
    short: "紧缩",
    scoreBonus: 0.25,
    color: "#eab308",
    desc: "初始金币 -25%，击杀赏金 -15%（总积分 +25%）",
    effects: { startGoldMult: 0.75, killGoldMult: 0.85 }
  },
  {
    id: "phase_surge",
    code: "MUT-04",
    name: "虚空障壁",
    short: "障壁",
    scoreBonus: 0.20,
    color: "#a855f7",
    desc: "所有敌军额外获得相当于 25% 最大生命的能量护盾（总积分 +20%）",
    effects: { extraShieldRatio: 0.25 }
  },
  {
    id: "emp_interference",
    code: "MUT-05",
    name: "轨道干扰",
    short: "干扰",
    scoreBonus: 0.15,
    color: "#3b82f6",
    desc: "轨道轰炸与全军超频冷却时间 +45%（总积分 +15%）",
    effects: { skillCdMult: 1.45 }
  },
  {
    id: "fragile_core",
    code: "MUT-06",
    name: "危局死守",
    short: "危局",
    scoreBonus: 0.30,
    color: "#ef4444",
    desc: "核心生命上限锁定为 10，核心护盾减半（总积分 +30%）",
    effects: { coreHpCap: 10, coreShieldMult: 0.5 }
  }
];

export const MUTATOR_MAP = Object.fromEntries(MUTATOR_DEFS.map((m) => [m.id, m]));

export const DAILY_CODENAME_PARTS = {
  prefixes: [
    "苍穹",
    "铁幕",
    "零号",
    "幽影",
    "裂隙",
    "星环",
    "脉冲",
    "熵流",
    "天基",
    "极光",
    "赤潮",
    "泰坦"
  ],
  suffixes: [
    "壁垒",
    "协议",
    "清剿",
    "突袭",
    "防线",
    "破晓",
    "截击",
    "矩阵",
    "前哨",
    "终局",
    "远征",
    "坚守"
  ]
};

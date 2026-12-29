export const TECH_NODES = [
  {
    id: "supply_drop",
    code: "TECH-01",
    name: "空投战备金",
    icon: "gold",
    color: "#f59e0b",
    maxRank: 4,
    costs: [1, 2, 2, 3],
    values: [25, 55, 90, 130],
    desc: "开局初始金币 +25 / +55 / +90 / +130",
    formatEffect(rank) {
      if (!rank || rank <= 0) return "未点亮";
      const val = this.values[Math.min(rank, this.maxRank) - 1];
      return `初始金币 +${val}`;
    },
    formatNextEffect(nextRank) {
      if (!nextRank || nextRank > this.maxRank) return "已满级";
      return this.formatEffect(nextRank);
    }
  },
  {
    id: "aegis_core",
    code: "TECH-02",
    name: "苍穹核心护盾",
    icon: "shield",
    color: "#06b6d4",
    maxRank: 4,
    costs: [1, 2, 2, 3],
    values: [2, 4, 6, 8],
    desc: "开局赋予核心能量护盾 +2 / +4 / +6 / +8（优先抵挡漏怪伤害，护盾未破不影响 3★ 满血评价）",
    formatEffect(rank) {
      if (!rank || rank <= 0) return "未点亮";
      const val = this.values[Math.min(rank, this.maxRank) - 1];
      return `核心护盾 +${val}`;
    },
    formatNextEffect(nextRank) {
      if (!nextRank || nextRank > this.maxRank) return "已满级";
      return this.formatEffect(nextRank);
    }
  },
  {
    id: "orbital_calibration",
    code: "TECH-03",
    name: "天基轨道校准",
    icon: "orbital",
    color: "#ef4444",
    maxRank: 4,
    costs: [1, 2, 2, 3],
    values: [
      { dmgMult: 1.15, cdReduce: 1.5 },
      { dmgMult: 1.30, cdReduce: 3.0 },
      { dmgMult: 1.45, cdReduce: 4.5 },
      { dmgMult: 1.65, cdReduce: 6.0 }
    ],
    desc: "轨道轰炸伤害 +15%~+65%，冷却缩短 1.5s~6.0s",
    formatEffect(rank) {
      if (!rank || rank <= 0) return "未点亮";
      const val = this.values[Math.min(rank, this.maxRank) - 1];
      return `伤害 +${Math.round((val.dmgMult - 1) * 100)}%，冷却 -${val.cdReduce.toFixed(1)}s`;
    },
    formatNextEffect(nextRank) {
      if (!nextRank || nextRank > this.maxRank) return "已满级";
      return this.formatEffect(nextRank);
    }
  },
  {
    id: "overdrive_capacitor",
    code: "TECH-04",
    name: "超频电容阵列",
    icon: "overdrive",
    color: "#eab308",
    maxRank: 4,
    costs: [1, 2, 2, 3],
    values: [
      { durBonus: 0.7, cdReduce: 1.5 },
      { durBonus: 1.4, cdReduce: 3.0 },
      { durBonus: 2.1, cdReduce: 4.5 },
      { durBonus: 3.0, cdReduce: 6.0 }
    ],
    desc: "全军超频持续时间 +0.7s~+3.0s，冷却缩短 1.5s~6.0s",
    formatEffect(rank) {
      if (!rank || rank <= 0) return "未点亮";
      const val = this.values[Math.min(rank, this.maxRank) - 1];
      return `持续 +${val.durBonus.toFixed(1)}s，冷却 -${val.cdReduce.toFixed(1)}s`;
    },
    formatNextEffect(nextRank) {
      if (!nextRank || nextRank > this.maxRank) return "已满级";
      return this.formatEffect(nextRank);
    }
  },
  {
    id: "crystal_refinery",
    code: "TECH-05",
    name: "源晶精炼协议",
    icon: "crystal",
    color: "#a855f7",
    maxRank: 4,
    costs: [1, 2, 2, 3],
    values: [
      { goldMult: 1.20, dmgMult: 1.20 },
      { goldMult: 1.40, dmgMult: 1.40 },
      { goldMult: 1.60, dmgMult: 1.60 },
      { goldMult: 1.85, dmgMult: 1.85 }
    ],
    desc: "击碎能量晶簇金币/积分收益与对晶簇伤害 +20%~+85%",
    formatEffect(rank) {
      if (!rank || rank <= 0) return "未点亮";
      const val = this.values[Math.min(rank, this.maxRank) - 1];
      return `晶簇收益/伤害 +${Math.round((val.goldMult - 1) * 100)}%`;
    },
    formatNextEffect(nextRank) {
      if (!nextRank || nextRank > this.maxRank) return "已满级";
      return this.formatEffect(nextRank);
    }
  },
  {
    id: "tactical_engineering",
    code: "TECH-06",
    name: "模块化增幅工程",
    icon: "boost",
    color: "#10b981",
    maxRank: 4,
    costs: [1, 2, 2, 3],
    values: [
      { boostExtraDmg: 0.04, sellBonus: 0.03 },
      { boostExtraDmg: 0.08, sellBonus: 0.06 },
      { boostExtraDmg: 0.12, sellBonus: 0.09 },
      { boostExtraDmg: 0.16, sellBonus: 0.13 }
    ],
    desc: "增幅台额外伤害加成 +4%~+16%，出售炮塔返还比例提升 +3%~+13%（最高 88%）",
    formatEffect(rank) {
      if (!rank || rank <= 0) return "未点亮";
      const val = this.values[Math.min(rank, this.maxRank) - 1];
      return `增幅伤害 +${Math.round(val.boostExtraDmg * 100)}%，出售返还 +${Math.round(val.sellBonus * 100)}%`;
    },
    formatNextEffect(nextRank) {
      if (!nextRank || nextRank > this.maxRank) return "已满级";
      return this.formatEffect(nextRank);
    }
  }
];

export const TECH_NODE_MAP = Object.fromEntries(TECH_NODES.map((n) => [n.id, n]));

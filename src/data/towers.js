export const TOWER_DEFS = {
  vulcan: {
    id: "vulcan", name: "哨戒机炮", cost: 80, color: "#f59e0b", darkColor: "#b45309",
    perk: "Lv.3 命中削减敌人 3 点护甲 (3s)",
    levels: [
      { dmg: 14, rate: 0.18, range: 145, upgCost: 70 },
      { dmg: 22, rate: 0.15, range: 160, upgCost: 110 },
      { dmg: 34, rate: 0.12, range: 175, shred: 3, shredDur: 3.0 }
    ]
  },
  cryo: {
    id: "cryo", name: "霜脉发生器", cost: 110, color: "#06b6d4", darkColor: "#0e7490",
    perk: "Lv.3 施加脆化（减速目标额外承伤 +15%）",
    levels: [
      { dmg: 10, rate: 0.75, range: 125, slow: 0.35, slowDur: 2.0, upgCost: 85 },
      { dmg: 18, rate: 0.68, range: 140, slow: 0.45, slowDur: 2.4, upgCost: 130 },
      { dmg: 30, rate: 0.60, range: 155, slow: 0.55, slowDur: 2.8, brittle: true }
    ]
  },
  mortar: {
    id: "mortar", name: "重装迫击炮", cost: 140, color: "#ea580c", darkColor: "#9a3412",
    perk: "无视 50% 护甲 · Lv.3 留下高热灼烧余烬 (持续 2.5s)",
    levels: [
      { dmg: 46, rate: 1.55, range: 230, splash: 65, armorIgnore: 0.5, upgCost: 110 },
      { dmg: 78, rate: 1.40, range: 255, splash: 78, armorIgnore: 0.5, upgCost: 165 },
      { dmg: 125, rate: 1.25, range: 280, splash: 92, armorIgnore: 0.5, burn: true }
    ]
  },
  tesla: {
    id: "tesla", name: "电弧磁暴塔", cost: 165, color: "#eab308", darkColor: "#a16207",
    perk: "无视护甲连锁跳转 · 对护盾 2.2× · Lv.3 微眩晕",
    levels: [
      { dmg: 36, rate: 0.95, range: 155, chains: 3, armorIgnore: 1.0, upgCost: 125 },
      { dmg: 58, rate: 0.85, range: 170, chains: 4, armorIgnore: 1.0, upgCost: 185 },
      { dmg: 92, rate: 0.75, range: 185, chains: 5, armorIgnore: 1.0, stun: 0.18 }
    ]
  },
  railgun: {
    id: "railgun", name: "苍穹电磁炮", cost: 220, color: "#10b981", darkColor: "#047857",
    perk: "16px 穿透光束 · 真实伤害 · 对护盾 2.2×",
    levels: [
      { dmg: 115, rate: 2.20, range: 320, armorIgnore: 1.0, beamW: 16, upgCost: 160 },
      { dmg: 190, rate: 1.95, range: 360, armorIgnore: 1.0, beamW: 16, upgCost: 240 },
      { dmg: 310, rate: 1.70, range: 410, armorIgnore: 1.0, beamW: 16 }
    ]
  }
};

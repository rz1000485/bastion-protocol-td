export const TOWER_DEFS = {
  vulcan: {
    id: "vulcan", name: "哨戒机炮", cost: 80, color: "#f59e0b", darkColor: "#b45309",
    perk: "Lv.3 命中削减敌人 3 点护甲 (3s)",
    levels: [
      { dmg: 14, rate: 0.18, range: 145, upgCost: 70 },
      { dmg: 22, rate: 0.15, range: 160, upgCost: 110 },
      { dmg: 34, rate: 0.12, range: 175, shred: 3, shredDur: 3.0 }
    ],
    specs: {
      a: { key: "a", id: "storm", name: "风暴弹幕", short: "风暴", cost: 240, dmg: 32, rate: 0.08, range: 185, shred: 4, shredDur: 3.5, summary: "0.08s 极速弹幕 · 削甲 4", desc: "双联超高速齐射（间隔 0.08s），命中削减 4 点护甲 (3.5s)" },
      b: { key: "b", id: "sniper", name: "重口径猎杀", short: "猎杀", cost: 260, dmg: 68, rate: 0.18, range: 225, armorIgnore: 0.35, shred: 5, shredDur: 4.0, execBonus: 0.35, summary: "射程225 · 残血+35%斩杀", desc: "无视 35% 护甲并削甲 5 点，对生命 ≤40% 目标额外造成 +35% 斩杀伤害" }
    }
  },
  cryo: {
    id: "cryo", name: "霜脉发生器", cost: 110, color: "#06b6d4", darkColor: "#0e7490",
    perk: "Lv.3 施加脆化（减速目标额外承伤 +15%）",
    levels: [
      { dmg: 10, rate: 0.75, range: 125, slow: 0.35, slowDur: 2.0, upgCost: 85 },
      { dmg: 18, rate: 0.68, range: 140, slow: 0.45, slowDur: 2.4, upgCost: 130 },
      { dmg: 30, rate: 0.60, range: 155, slow: 0.55, slowDur: 2.8, brittle: true }
    ],
    specs: {
      a: { key: "a", id: "zero", name: "绝对零度", short: "零度", cost: 260, dmg: 44, rate: 0.56, range: 175, slow: 0.68, titanSlowCap: 0.32, slowDur: 3.4, brittle: true, brittlePct: 0.25, freezeEvery: 3, freezeStun: 0.22, summary: "减速68% · 脆化+25% · 冰封", desc: "减速提升至 68%（首领 32%），脆化增伤提高至 +25%，每第 3 次脉冲冰封非首领 0.22s" },
      b: { key: "b", id: "nova", name: "凛冬新星", short: "新星", cost: 275, dmg: 62, rate: 0.50, range: 185, slow: 0.55, slowDur: 2.8, brittle: true, brittlePct: 0.15, shieldMult: 1.8, regenBlock: 4.5, summary: "高频霜爆 · 对护盾 1.8×", desc: "大范围高频冰爆，对能量护盾造成 1.8× 伤害并压制回盾 4.5s" }
    }
  },
  mortar: {
    id: "mortar", name: "重装迫击炮", cost: 140, color: "#ea580c", darkColor: "#9a3412",
    perk: "无视 50% 护甲 · Lv.3 留下高热灼烧余烬 (持续 2.5s)",
    levels: [
      { dmg: 46, rate: 1.55, range: 230, splash: 65, armorIgnore: 0.5, upgCost: 110 },
      { dmg: 78, rate: 1.40, range: 255, splash: 78, armorIgnore: 0.5, upgCost: 165 },
      { dmg: 125, rate: 1.25, range: 280, splash: 92, armorIgnore: 0.5, burn: true }
    ],
    specs: {
      a: { key: "a", id: "napalm", name: "炼狱火海", short: "炼狱", cost: 310, dmg: 155, rate: 1.18, range: 300, splash: 108, armorIgnore: 0.65, burn: true, burnScale: 0.24, burnLife: 3.6, burnArmorIgnore: 0.75, summary: "巨型溅射 · 强效火海3.6s", desc: "无视 65% 护甲，108px 巨型溅射并留下 3.6s 高温火海（75% 穿甲持续灼烧）" },
      b: { key: "b", id: "cluster", name: "子母集束弹", short: "集束", cost: 330, dmg: 185, rate: 1.12, range: 315, splash: 92, armorIgnore: 0.60, burn: true, clusterCount: 3, clusterDmgRatio: 0.45, clusterRadius: 48, summary: "主弹高伤 + 3枚子母爆破", desc: "无视 60% 护甲，落点额外分裂 3 枚子母弹（各造成 45% 范围爆破伤害）" }
    }
  },
  tesla: {
    id: "tesla", name: "电弧磁暴塔", cost: 165, color: "#eab308", darkColor: "#a16207",
    perk: "无视护甲连锁跳转 · 对护盾 2.2× · Lv.3 微眩晕",
    levels: [
      { dmg: 36, rate: 0.95, range: 155, chains: 3, armorIgnore: 1.0, upgCost: 125 },
      { dmg: 58, rate: 0.85, range: 170, chains: 4, armorIgnore: 1.0, upgCost: 185 },
      { dmg: 92, rate: 0.75, range: 185, chains: 5, armorIgnore: 1.0, stun: 0.18 }
    ],
    specs: {
      a: { key: "a", id: "tempest", name: "雷神连锁网", short: "雷网", cost: 340, dmg: 122, rate: 0.65, range: 205, chains: 8, chainDecay: 0.90, jumpRange: 130, armorIgnore: 1.0, stun: 0.24, summary: "8目标连锁 · 低衰减眩晕", desc: "跃迁扩展至 8 个目标（每次仅衰减 10%），连锁眩晕延长至 0.24s" },
      b: { key: "b", id: "overload", name: "球状闪电核", short: "超载", cost: 360, dmg: 175, rate: 0.72, range: 195, chains: 4, armorIgnore: 1.0, stun: 0.28, shieldMult: 3.0, arcSplash: 46, arcSplashRatio: 0.35, summary: "对盾 3.0× · 电浆范围爆破", desc: "对能量护盾造成 3.0× 毁灭伤害，并在主目标处引爆 46px 电浆冲击波（35% 真伤）" }
    }
  },
  railgun: {
    id: "railgun", name: "苍穹电磁炮", cost: 220, color: "#10b981", darkColor: "#047857",
    perk: "16px 穿透光束 · 真实伤害 · 对护盾 2.2×",
    levels: [
      { dmg: 115, rate: 2.20, range: 320, armorIgnore: 1.0, beamW: 16, upgCost: 160 },
      { dmg: 190, rate: 1.95, range: 360, armorIgnore: 1.0, beamW: 16, upgCost: 240 },
      { dmg: 310, rate: 1.70, range: 410, armorIgnore: 1.0, beamW: 16 }
    ],
    specs: {
      a: { key: "a", id: "annihilator", name: "歼星死光炮", short: "歼星", cost: 420, dmg: 520, rate: 1.85, range: 470, armorIgnore: 1.0, beamW: 24, giantSlayer: 0.25, summary: "520伤宽光束 · 首领/护盾+25%", desc: "24px 超宽穿透死光，对泰坦领主与护盾单位额外造成 +25% 真实伤害" },
      b: { key: "b", id: "hyper", name: "速射磁轨阵", short: "速射", cost: 390, dmg: 275, rate: 0.98, range: 420, armorIgnore: 1.0, beamW: 16, summary: "0.98s 极速充能连发磁轨", desc: "双电容交替充能，射击间隔大幅缩短至 0.98s，高频贯穿整条战线" }
    }
  },
  prism: {
    id: "prism", name: "光棱聚焦塔", cost: 195, color: "#a855f7", darkColor: "#7e22ce",
    perk: "无视 75%–85% 护甲 · 锁定同目标伤害递增(最高+60%) · 破除相位潜行",
    levels: [
      { dmg: 38, rate: 0.36, range: 210, armorIgnore: 0.75, rampStep: 0.12, rampMax: 0.48, exposeDur: 2.5, upgCost: 145 },
      { dmg: 60, rate: 0.33, range: 235, armorIgnore: 0.80, rampStep: 0.14, rampMax: 0.56, exposeDur: 3.0, upgCost: 210 },
      { dmg: 92, rate: 0.30, range: 260, armorIgnore: 0.85, rampStep: 0.15, rampMax: 0.60, exposeDur: 3.5 }
    ],
    specs: {
      a: { key: "a", id: "singularity", name: "虚空奇点束", short: "奇点", cost: 380, dmg: 128, rate: 0.28, range: 295, armorIgnore: 1.0, rampStep: 0.20, rampMax: 1.00, exposeDur: 4.5, shieldMult: 2.4, summary: "真伤 · 锁定叠伤最高+100%", desc: "转化为纯粹虚空真伤（对盾2.4×），持续锁定同一目标最高叠加 +100% 聚焦伤害并破隐 4.5s" },
      b: { key: "b", id: "refraction", name: "棱镜折射阵", short: "折射", cost: 360, dmg: 105, rate: 0.30, range: 275, armorIgnore: 0.85, rampStep: 0.15, rampMax: 0.60, exposeDur: 4.0, refractCount: 2, refractRatio: 0.55, refractRange: 135, summary: "主束折射 2 道 55% 副光束", desc: "命中主目标后向周围 135px 内额外折射 2 道次级光棱束（各造成 55% 伤害并同步破隐）" }
    }
  },
  beacon: {
    id: "beacon",
    name: "星穹信标",
    cost: 175,
    color: "#14b8a6",
    darkColor: "#0f766e",
    perk: "光环强化邻近友塔输出与攻速 · 脉冲破隐并标记敌军易伤",
    levels: [
      { dmg: 18, rate: 1.55, range: 150, auraRange: 135, auraDmg: 0.10, auraRate: 0.10, markPct: 0.15, markDur: 3.5, exposeDur: 3.0, upgCost: 130 },
      { dmg: 30, rate: 1.42, range: 165, auraRange: 150, auraDmg: 0.15, auraRate: 0.14, markPct: 0.20, markDur: 3.8, exposeDur: 3.4, upgCost: 190 },
      { dmg: 45, rate: 1.28, range: 182, auraRange: 168, auraDmg: 0.20, auraRate: 0.18, markPct: 0.25, markDur: 4.2, exposeDur: 3.8 }
    ],
    specs: {
      a: {
        key: "a",
        id: "beacon_command",
        name: "苍穹指挥链",
        short: "指挥",
        cost: 245,
        dmg: 58,
        rate: 1.18,
        range: 195,
        auraRange: 195,
        auraDmg: 0.26,
        auraRate: 0.22,
        auraRangeBonus: 0.12,
        auraFreezeImmune: true,
        markPct: 0.25,
        markDur: 4.5,
        exposeDur: 4.2,
        summary: "全域光环 + 防冻免疫",
        desc: "光环扩展至 195，邻近友塔伤害+26%、冷却-22%、射程+12% 且免疫暴风雪冻缓"
      },
      b: {
        key: "b",
        id: "beacon_breaker",
        name: "奇点破界脉冲",
        short: "破界",
        cost: 260,
        dmg: 76,
        rate: 1.15,
        range: 205,
        auraRange: 168,
        auraDmg: 0.20,
        auraRate: 0.18,
        markPct: 0.35,
        markDur: 4.8,
        exposeDur: 4.8,
        shieldStrip: 140,
        pulseSlow: 0.28,
        pulseSlowDur: 1.3,
        summary: "破盾 140 + 35% 易伤",
        desc: "脉冲额外剥离 140 护盾并减速 28%，敌军易伤标记提升至 +35%（持续 4.8s）"
      }
    }
  }
};

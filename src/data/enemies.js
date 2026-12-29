export const ENEMY_DEFS = {
  scout:    { id: "scout",    name: "斥候无人机", role: "轻型高速侦察", hp: 52,   shield: 0,   speed: 105, armor: 0,  reward: 10,  coreDmg: 1, radius: 11, color: "#f87171", trait: "无护甲、移速较快，常成群涌出试探防线。", counter: "哨戒机炮点射或霜脉减速配合迫击炮溅射轻松清理。" },
  walker:   { id: "walker",   name: "步战甲虫",   role: "标准轻甲步兵", hp: 105,  shield: 0,   speed: 72,  armor: 2,  reward: 14,  coreDmg: 1, radius: 13, color: "#d97706", trait: "拥有 2 点轻型护甲，属性均衡的常规主力。", counter: "任何炮塔都能稳定克制，建议搭配机炮与霜脉形成交叉火力。" },
  bastion:  { id: "bastion",  name: "重甲壁垒",   role: "重装防弹坦克", hp: 240,  shield: 0,   speed: 48,  armor: 10, reward: 24,  coreDmg: 2, radius: 16, color: "#dc2626", trait: "高达 10 点厚重护甲，大幅减免普通低伤子弹。", counter: "迫击炮（无视50%护甲）、电弧磁暴塔/电磁炮（无视护甲）或 Lv.3 机炮削甲。" },
  sprinter: { id: "sprinter", name: "迅捷猎手",   role: "极速突袭单位", hp: 85,   shield: 0,   speed: 135, armor: 0,  reward: 16,  coreDmg: 1, radius: 11, color: "#fb923c", trait: "全军最快移速（135），容易撕开火力薄弱拐角。", counter: "在转角部署霜脉发生器减速，再配合机炮与连锁电弧截杀。" },
  mender:   { id: "mender",   name: "纳米母体",   role: "战地维修支援", hp: 175,  shield: 0,   speed: 62,  armor: 4,  reward: 26,  coreDmg: 2, radius: 15, color: "#22c55e", trait: "每 2.2s 释放 90px 绿色脉冲，为周围友军回复 12% 最大生命。", counter: "优先将高伤炮塔瞄准切换为「最强」或用电磁炮穿透击杀母体。" },
  shielder: { id: "shielder", name: "护盾先锋",   role: "能量护盾卫队", hp: 165,  shield: 110, speed: 64,  armor: 5,  reward: 24,  coreDmg: 2, radius: 14, color: "#0284c7", trait: "附带 110 基础能量护盾（随波次成长），脱战 3s 后以 22/s 速度回盾。", counter: "电弧磁暴塔、苍穹电磁炮与轨道轰炸对护盾造成 2.2× 破盾伤害！" },
  splitter: { id: "splitter", name: "裂殖母虫",   role: "分裂增殖异虫", hp: 190,  shield: 0,   speed: 58,  armor: 3,  reward: 22,  coreDmg: 2, radius: 15, color: "#ca8a04", trait: "死亡时原地分裂为 2 只次级斥候（赏金 5g，移速 98 / 114，沿当前路径继续推进）。", counter: "在迫击炮（尤其是 Lv.3 灼烧余烬）与霜脉覆盖区集中歼灭。" },
  titan:     { id: "titan",     name: "泰坦领主",   role: "巨型攻城首领", hp: 1350, shield: 0,   speed: 38,  armor: 14, reward: 120, coreDmg: 5, radius: 22, color: "#991b1b", trait: "14 点重甲、减速上限 25%、眩晕上限 0.3s，突破防线直接扣除 5 点核心！", counter: "增幅台电磁炮 + Lv.3 霜脉脆化(+15%) + Lv.3 机炮削甲 + 轨道轰炸集火。" },
  phantom:   { id: "phantom",   name: "相位潜行者", role: "高维闪烁刺客", hp: 155,  shield: 45,  speed: 112, armor: 2,  reward: 24,  coreDmg: 2, radius: 12, color: "#a855f7", trait: "周期性进入 1.6s 相位潜行（移速+20%，闪避 55% 非真伤火力）。", counter: "光棱聚焦塔可直接破除并封锁其潜行，电弧磁暴塔与电磁炮真伤亦可无视闪避。" },
  harbinger: { id: "harbinger", name: "裂隙督军",   role: "重装护盾统领", hp: 460,  shield: 220, speed: 46,  armor: 11, reward: 48,  coreDmg: 3, radius: 18, color: "#ec4899", trait: "11 点重甲与厚重护盾，每 2.6s 释放 100px 相位脉冲，为周围友军充能护盾并缩短减速/削甲。", counter: "光棱奇点束、磁暴超载核或电磁炮集火破盾，优先将高伤塔瞄准设为「最强」。" },
  overlord: {
    id: "overlord",
    name: "深渊主宰",
    role: "母星终焉首领",
    hp: 2200,
    shield: 480,
    speed: 30,
    armor: 16,
    reward: 140,
    coreDmg: 8,
    radius: 18,
    color: "#ec4899",
    trait: "周期展开奇点护盾脉冲并召唤裂隙子嗣，抵消 65% 减速控制",
    counter: "星穹信标易伤标记 + 光棱聚焦塔 / 歼星电磁炮集火"
  }
};

export const CODEX_ENEMY_ORDER = ["scout", "walker", "sprinter", "bastion", "mender", "splitter", "shielder", "phantom", "harbinger", "titan", "overlord"];

export const TERRAIN_CODEX_ITEMS = [
  { title: "战术增幅台（金框地面）", badge: "炮塔增益", desc: "部署在金框增幅台上的任何炮塔获得 伤害 +25% 与 射程 +15% 的永久增益，升级后同样享受加成。" },
  { title: "可集火能量晶簇（绿 / 金）", badge: "战中采集", desc: "生命值 = 170 + 关卡序号×35，击碎掉落 +55 + 关卡序号×4 金币。点击晶簇可标记集火（仅在战斗波次中攻击）；金色晶簇碎裂后会显露一座隐藏增幅台。" },
  { title: "量子跃迁门（A/B 旋涡）", badge: "跨区传送", desc: "出现在第 6、8、10、12 关。敌军抵达入口门后会瞬间跃迁至出口门并继续沿出口路径推进，合理在进出口两侧布防可避免火力盲区。" },
  { title: "极寒暴风雪（第 5 关天气）", badge: "14s / 3.8s", desc: "每 14 秒触发一次，持续 3.8 秒。期间霜脉发生器获得 伤害+30% / 射程+25% / 冷却-18%，其余炮塔冷却延长 +15%。" },
  { title: "电磁风暴（第 7、8 关天气）", badge: "12s / 4.0s", desc: "每 12 秒触发一次，持续 4.0 秒。期间电弧磁暴塔与苍穹电磁炮冷却缩短 -24%，但敌军移动速度提升 +10%。" },
  { title: "虚空乱流（第 11、12 关天气）", badge: "13s / 4.0s", desc: "每 13 秒触发一次，持续 4.0 秒。期间光棱聚焦塔与苍穹电磁炮获得 伤害+25% / 冷却-20%，但敌军移速提升 +8% 并每秒再生 2.5% 生命。" }
];

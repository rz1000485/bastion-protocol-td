export const CHARACTERS = {
  lin: {
    id: "lin",
    name: "林澈",
    title: "铁壁总参谋长",
    badge: "第七防卫署",
    color: "#f59e0b",
    pitch: 440
  },
  aura: {
    id: "aura",
    name: "雅典娜-7",
    title: "苍穹号战术 AI",
    badge: "低轨火控网",
    color: "#06b6d4",
    pitch: 740
  },
  reyes: {
    id: "reyes",
    name: "雷恩",
    title: "首席军械工程师",
    badge: "源晶工程部",
    color: "#10b981",
    pitch: 350
  },
  hive: {
    id: "hive",
    name: "蚀星母巢",
    title: "高维裂隙异常频段",
    badge: "未知入侵源",
    color: "#ef4444",
    pitch: 185
  }
};

export const PROLOGUE_SCENE = {
  id: "prologue",
  archiveKey: "prologue",
  tag: "星历 2184 · 奥米茄-7 低轨预警网",
  title: "序章 · 铁壁协议启动",
  sceneArt: "orbital_alert",
  lines: [
    {
      speaker: "aura",
      text: "警报！奥米茄-7 矿星地壳深处检测到高维能量撕裂。星环跃迁阵列周边三座前哨站在 90 秒内同时失联。"
    },
    {
      speaker: "reyes",
      text: "我们开采的「源晶簇」不是普通矿石……地底沉睡的硅基集群「蚀星虫群」被深钻冲击唤醒，正顺着能量管线疯狂吞噬晶矿！"
    },
    {
      speaker: "lin",
      text: "第七防卫署即刻启动《铁壁协议》。代号「守望者」的指挥官，从现在起，八大防区的地面防御阵列与低轨驱逐舰「苍穹号」的轨道轰炸权全部移交给你。"
    },
    {
      speaker: "lin",
      text: "虫群的最终目标是星环主控核。守住前哨，破译古代增幅台，夺回奥米茄-7——直到黎明重新照亮终焉星环！"
    }
  ]
};

export const EPILOGUE_SCENE = {
  id: "epilogue",
  archiveKey: "epilogue",
  tag: "星历 2184 · 终焉星环主控核",
  title: "终章 · 星环永固 · 黎明回响",
  sceneArt: "omega_dawn",
  lines: [
    {
      speaker: "hive",
      text: "……晶……核……共鸣……断绝……群星……记忆……暂歇……但……裂隙……彼端……并未……闭合……"
    },
    {
      speaker: "aura",
      text: "高维干扰信号归零！终焉星环主控核护盾稳定率恢复至 100%。战役统计已归档：累计夺得 {totalStars} 颗战术评价星，歼灭蚀星单位 {totalKills} 只。"
    },
    {
      speaker: "reyes",
      text: "谁能想到我们不仅扛住了暴风雪和电磁风暴，还把古代增幅台回路全数接通了……苍穹号正在回收各防区的源晶样本，足够人类再推进百年研究。"
    },
    {
      speaker: "lin",
      text: "干得漂亮，守望者。今天的黎明属于你。不过把武器擦亮吧——那道裂隙背后的低语，迟早还会再响起。铁壁协议，永不解除！"
    }
  ]
};

export const STAGE_STORIES = {
  stage1: {
    stageId: "stage1",
    chapter: "第一章 · 边疆警讯",
    location: "荒漠岩峡前哨 · 坐标 A-01",
    briefing: {
      id: "briefing_stage1",
      stageId: "stage1",
      tag: "第一章 · 边疆警讯 · 战前简报",
      title: "第 1 关 · 峡谷前哨",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "lin", text: "指挥官，虫群先锋刚冲出荒漠岩峡。这里是星环外围的第一道闸口，必须趁它们站稳脚跟前建立火力网。" },
        { speaker: "reyes", text: "注意地上那些发着金光的方框——那是先驱者遗留的「战术增幅台」。炮塔架在上面能直接获得伤害 +25%、射程 +15%！" },
        { speaker: "aura", text: "峡谷侧翼还散落着可采集的「能量晶簇」。点击晶簇标记集火，战斗波次中炮塔会协助击碎它们回收额外资金。" },
        { speaker: "lin", text: "「苍穹号」已完成低轨定轨，危机时刻按 Q 键呼叫轨道轰炸。部署防线吧，守望者！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage1",
      stageId: "stage1",
      tag: "第一章 · 战后通讯",
      title: "峡谷前哨 · 防线稳固",
      sceneArt: "victory_link",
      lines: [
        { speaker: "aura", text: "第 1 防区全部敌军已被清除，荒漠中继站重新上线，核心完好率已同步至指挥网。" },
        { speaker: "lin", text: "别松懈，雷达显示虫群正在向东面的钢铁防区集结，而且分成了两条进攻路线。立刻转进第二防区！" }
      ]
    },
    waveComms: {
      1: { speaker: "aura", text: "侦测到首批斥候信号沿峡谷高速逼近，请确保关键转角火力覆盖。" },
      5: { speaker: "reyes", text: "中段能量波动升高！有重装单位混入队列，留意资金节奏并及时升级炮塔。" },
      10: { speaker: "lin", text: "最后一波！巨大的地壳震动正逼近前哨——准备迎接泰坦领主，留好轨道轰炸！" }
    }
  },
  stage2: {
    stageId: "stage2",
    chapter: "第二章 · 钢铁合流",
    location: "旧工业钢铁防区 · 坐标 B-04",
    briefing: {
      id: "briefing_stage2",
      stageId: "stage2",
      tag: "第二章 · 钢铁合流 · 战前简报",
      title: "第 2 关 · 双路合流",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "lin", text: "钢铁防区曾是重型精炼厂，如今南北两条输送道都已被虫群占领，最后在中段汇合直扑核心。" },
        { speaker: "aura", text: "警告：侦测到全新生物特征——「裂殖母虫」。它们被击毁时会在原地分裂成两只高速斥候无人机。" },
        { speaker: "reyes", text: "看到中央那颗金色晶簇了吗？那下面埋着一座隐藏的增幅台！趁战斗间隙集火敲碎它，就能在中枢位置架起王牌火力。" }
      ]
    },
    debriefing: {
      id: "debriefing_stage2",
      stageId: "stage2",
      tag: "第二章 · 战后通讯",
      title: "双路合流 · 闸门锁定",
      sceneArt: "victory_link",
      lines: [
        { speaker: "reyes", text: "裂殖母虫的基因样本已上传。果然是依托高纯度源晶快速增殖的异变体。" },
        { speaker: "lin", text: "坏消息是后方补给线暂时中断，我们下一站必须强攻翡翠矿盆，直接从战场晶矿里抢出军费！" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "双线同步来袭！把主力火力尽量压在两条路线的汇合段以最大化覆盖。" },
      6: { speaker: "aura", text: "中期警报：泰坦领主正在双路掩护下推进，建议配合霜脉发生器减速集火。" },
      12: { speaker: "lin", text: "决胜波次抵达！双泰坦编队压上钢铁通道，守住合流点！" }
    }
  },
  stage3: {
    stageId: "stage3",
    chapter: "第三章 · 翡翠抢采",
    location: "翡翠源晶矿脉盆地 · 坐标 C-09",
    briefing: {
      id: "briefing_stage3",
      stageId: "stage3",
      tag: "第三章 · 翡翠抢采 · 战前简报",
      title: "第 3 关 · 晶矿盆地",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "reyes", text: "这里是奥米茄-7 储量最丰沛的翡翠矿脉，但补给舱在空投时偏航，本关初始资金只有 230 金。" },
        { speaker: "reyes", text: "好在盆地里分布着足足 6 座高能晶簇，其中两座金色晶簇还封印着隐藏增幅台！边守边采才是破局关键。" },
        { speaker: "lin", text: "折返矿道非常漫长，正好给我们拉长火力纵深。稳住前期，用晶矿滚起雪球！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage3",
      stageId: "stage3",
      tag: "第三章 · 战后通讯",
      title: "晶矿盆地 · 补给恢复",
      sceneArt: "victory_link",
      lines: [
        { speaker: "reyes", text: "采集量突破预期！工程部已将这批源晶转化为高能电容，电弧与电磁炮生产线全速恢复。" },
        { speaker: "aura", text: "注意：东北方向黑曜火山带捕获到一段异常低频广播……它不是人类信号。" }
      ]
    },
    waveComms: {
      1: { speaker: "reyes", text: "别忘了点击矿道旁的晶簇标记集火，前期每一颗晶簇都能换一座新炮塔！" },
      6: { speaker: "aura", text: "盆地深处检测到大型重甲单位进入，注意迫击炮与电磁炮的穿甲搭配。" },
      12: { speaker: "lin", text: "全矿脉最终防卫战开始！两尊泰坦领主逼近矿井出口，火力全开！" }
    }
  },
  stage4: {
    stageId: "stage4",
    chapter: "第四章 · 黑曜回响",
    location: "熔岩黑曜螺旋要塞 · 坐标 D-12",
    briefing: {
      id: "briefing_stage4",
      stageId: "stage4",
      tag: "第四章 · 黑曜回响 · 战前简报",
      title: "第 4 关 · 螺旋要塞",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "hive", text: "……检测到……低阶……碳基……防线……源晶……属于……母巢……" },
        { speaker: "aura", text: "警告！未知异常频段强行切入加密频道！同时扫描到螺旋通道内出现全新单位——「护盾先锋」。" },
        { speaker: "reyes", text: "护盾先锋的能量罩在脱战 3 秒后会自动再生！不过实弹效率很低，电弧磁暴塔、苍穹电磁炮和轨道轰炸能打出 2.2 倍破盾伤害！" },
        { speaker: "lin", text: "要塞核心就在螺旋中心。守住两座中央增幅台，用雷电撕碎它们的护盾！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage4",
      stageId: "stage4",
      tag: "第四章 · 战后通讯",
      title: "螺旋要塞 · 干扰消退",
      sceneArt: "victory_link",
      lines: [
        { speaker: "lin", text: "那是我们第一次直接听到入侵源的意志……它们比预想的更古老、更有组织。" },
        { speaker: "aura", text: "追踪到信号源经过极地冰原中继站，但寒潮气象传感器已亮起红色预警。" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "敌军沿外环螺旋压入，优先围绕中心两座增幅台部署交叉火力。" },
      7: { speaker: "hive", text: "……坚壳……重盾……粉碎……你们的……铁壁……" },
      13: { speaker: "reyes", text: "最终波来袭！护盾先锋与泰坦领主混编，立刻让磁暴塔和电磁炮全功率破盾！" }
    }
  },
  stage5: {
    stageId: "stage5",
    chapter: "第五章 · 凛冬超频",
    location: "极地冰原气象站 · 坐标 E-07",
    briefing: {
      id: "briefing_stage5",
      stageId: "stage5",
      tag: "第五章 · 凛冬超频 · 战前简报",
      title: "第 5 关 · 极寒冻土",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "reyes", text: "极地防区的气候控制塔失控了，暴风雪会周期性席卷整个战场。" },
        { speaker: "reyes", text: "不过这对霜脉发生器是天大的好消息！暴风雪期间霜脉伤害 +30%、射程 +25%、冷却缩短 18%；代价是其他炮塔冷却会慢 15%。" },
        { speaker: "lin", text: "利用冰霜节奏拖慢敌军脚步，把极端气候变成我们的主场武器。" }
      ]
    },
    debriefing: {
      id: "debriefing_stage5",
      stageId: "stage5",
      tag: "第五章 · 战后通讯",
      title: "极寒冻土 · 气象复原",
      sceneArt: "victory_link",
      lines: [
        { speaker: "aura", text: "气象站已重新纳入苍穹号监管。同时，高轨扫描发现深空甲板区出现两处稳定的空间褶皱。" },
        { speaker: "lin", text: "量子跃迁门被虫群篡改了……下一站，准备面对跨区突袭！" }
      ]
    },
    waveComms: {
      1: { speaker: "reyes", text: "寒流正在酝酿，留意顶部暴风雪倒计时，霜脉塔升至 Lv.3 的脆化效果在这里堪称神技。" },
      7: { speaker: "aura", text: "中期首领进入冻土弯道，借暴风雪强化窗口将其冻死在火力核心！" },
      14: { speaker: "lin", text: "极寒最终波抵达！顶住暴风雪与双泰坦的夹击！" }
    }
  },
  stage6: {
    stageId: "stage6",
    chapter: "第六章 · 空间折跃",
    location: "深空轨道电梯甲板 · 坐标 F-15",
    briefing: {
      id: "briefing_stage6",
      stageId: "stage6",
      tag: "第六章 · 空间折跃 · 战前简报",
      title: "第 6 关 · 量子裂隙",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "aura", text: "甲板上的 A、B 两组「量子跃迁门」已被敌军激活。敌军踏入入口旋涡后，会瞬间传送到对侧出口旋涡！" },
        { speaker: "hive", text: "……距离……失去……意义……我们……无处……不在……" },
        { speaker: "lin", text: "别被传送吓到！进出口两端都要兼顾，中央双增幅台恰好能覆盖上下跃迁中枢，牢牢卡死咽喉！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage6",
      stageId: "stage6",
      tag: "第六章 · 战后通讯",
      title: "量子裂隙 · 锚点封印",
      sceneArt: "victory_link",
      lines: [
        { speaker: "reyes", text: "跃迁门频段已记录完毕，只要再突破风暴高地的前线中枢，就能直抵终焉星环的外墙。" },
        { speaker: "lin", text: "全军整备！雷达显示高地上同时出现了三条虫群主通道。" }
      ]
    },
    waveComms: {
      1: { speaker: "aura", text: "双路步战与斥候混编已压入甲板，注意观察虚线标示的跃迁落点。" },
      7: { speaker: "hive", text: "……折跃……吞没……孤立的……哨站……" },
      14: { speaker: "lin", text: "最终防卫战！确保出口一侧具备充足的防漏与破盾火力！" }
    }
  },
  stage7: {
    stageId: "stage7",
    chapter: "第七章 · 雷暴高地",
    location: "高能雷暴引雷阵列 · 坐标 G-21",
    briefing: {
      id: "briefing_stage7",
      stageId: "stage7",
      tag: "第七章 · 雷暴高地 · 战前简报",
      title: "第 7 关 · 雷暴前线",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "lin", text: "这是星环前最后一道天然屏障，三路敌军将同时猛攻右侧防线！" },
        { speaker: "reyes", text: "高地上的「电磁风暴」会定期放电！风暴激活时，电弧磁暴塔与苍穹电磁炮充能加速 24%——但虫群受电流刺激移速也会加快 10%。" },
        { speaker: "aura", text: "把霜脉部署在汇合口抵消敌军加速，再让超频的雷光炮阵完成收割。" }
      ]
    },
    debriefing: {
      id: "debriefing_stage7",
      stageId: "stage7",
      tag: "第七章 · 战后通讯",
      title: "雷暴前线 · 门户洞开",
      sceneArt: "victory_link",
      lines: [
        { speaker: "lin", text: "三路重围被我们生生撕开了！全军欢呼吧，通往「终焉星环」的通道就在眼前。" },
        { speaker: "aura", text: "警告：终焉星环主控核检测到史上最强的高维裂隙风暴，预计将有三尊以上泰坦领主同时降临。" },
        { speaker: "reyes", text: "该把我们积攒的全部战术都用上了……指挥官，最后一战见。" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "三线接敌开始！尽快在东部汇流处建立防线核心。" },
      8: { speaker: "reyes", text: "高能雷云正在聚拢，把磁暴塔和电磁炮的射程覆盖到主干道上！" },
      15: { speaker: "aura", text: "终极警报：三尊泰坦领主从三路协同推进！轨道轰炸已就绪，请择机释放！" }
    }
  },
  stage8: {
    stageId: "stage8",
    chapter: "第八章 · 星环决战",
    location: "终焉星环主控核 · 坐标 OMEGA-0",
    briefing: {
      id: "briefing_stage8",
      stageId: "stage8",
      tag: "第八章 · 星环决战 · 战前简报",
      title: "第 8 关 · 终焉星环",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "hive", text: "……终于……来到……星环之门……这一次……不会再有……黎明……" },
        { speaker: "lin", text: "守望者，这是决定奥米茄-7 乃至整条边疆星域命运的最终一战。双量子跃迁门包夹星环核心，电磁风暴也在持续肆虐！" },
        { speaker: "reyes", text: "核心周围有两座增幅台，外加两颗藏着增幅台的金色晶簇！只要挺过前期抢出阵型，人类就一定会赢。" },
        { speaker: "aura", text: "「苍穹号」全舰武器锁已解除，全体成员静候您的部署指令——为了人类的星海！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage8",
      stageId: "stage8",
      tag: "第八章 · 决战捷报",
      title: "终焉星环 · 裂隙闭合",
      sceneArt: "victory_link",
      lines: [
        { speaker: "aura", text: "终焉星环全部入侵单位已肃清，主控核完成过载封印程序。" },
        { speaker: "lin", text: "我们守住了……接通全星域广播，准备记录终章历史！" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "最终战役打响！保护星环中心核，合理利用左右双跃迁落点布局。" },
      8: { speaker: "hive", text: "……两尊……巨像……降临……见证……终结……" },
      16: { speaker: "aura", text: "最后第 16 波！终焉星环全力运转——挡下这一波，我们就彻底胜利了！" }
    }
  }
};

export const EVENT_RADIOS = {
  firstEnemy: {
    scout: { speaker: "aura", text: "新目标「斥候无人机」：高速无甲单位，机炮点杀或迫击炮溅射即可高效清除。" },
    walker: { speaker: "aura", text: "新目标「步战甲虫」：具备 2 点轻型护甲，常规交叉火力可稳定压制。" },
    bastion: { speaker: "reyes", text: "注意「重甲壁垒」！10 点厚甲会弹开低伤子弹，快用迫击炮、磁暴塔或电磁炮克制！" },
    sprinter: { speaker: "aura", text: "警报「迅捷猎手」：全军移速最快，建议在转角布设霜脉发生器减速拦截。" },
    mender: { speaker: "reyes", text: "发现「纳米母体」：它会定期释放绿色维修脉冲！把高伤塔设为「最强」优先点杀它。" },
    shielder: { speaker: "reyes", text: "高能护盾警告！「护盾先锋」脱战会回盾，电弧磁暴塔与电磁炮对其造成 2.2× 破盾伤害！" },
    splitter: { speaker: "aura", text: "警惕「裂殖母虫」：击杀时会分裂成两只斥候，别在核心门口最后才打爆它！" },
    titan: { speaker: "lin", text: "终极威胁「泰坦领主」现身！14 点重甲且突破直扣 5 点核心，集中全部脆化、削甲与轨道轰炸！" }
  },
  weather: {
    blizzard: { speaker: "reyes", text: "暴风雪降临！霜脉发生器已进入超频（伤害+30%/冷却-18%），其他炮塔暂受寒潮减速。" },
    ionstorm: { speaker: "aura", text: "电磁风暴激活！磁暴塔与电磁炮充能加速 24%，警惕敌军移速同步提升 10%。" }
  },
  goldenCrystal: {
    speaker: "reyes",
    text: "漂亮！金色晶簇下的先驱者「战术增幅台」已显露出来，快架上主力炮塔！"
  },
  coreLow: {
    speaker: "lin",
    text: "警告！主控核心护盾低于 40%，请立即呼叫轨道轰炸或变卖边缘低效塔补强防线！"
  }
};

export const LORE_ARCHIVES = [
  {
    id: "lore_protocol",
    code: "FILE-01",
    title: "铁壁协议第零号指令",
    category: "世界背景",
    conditionText: "观看开场序章自动解锁",
    unlockRule: { type: "prologue" },
    paragraphs: [
      "《铁壁协议》由星联第七防卫署于星历 2169 年签署，仅在边疆殖民星遭遇「灭绝级非人类实体入侵」时自动解封。一旦启动，前线最高指挥官拥有超越地方行政署的战地建造、矿藏征用与低轨火控授权。",
      "在奥米茄-7 危机之前，该协议已尘封十五年，直到终焉星环下方那道深红裂隙首次亮起。"
    ]
  },
  {
    id: "lore_crystals",
    code: "FILE-02",
    title: "奥米茄-7 源晶簇成因报告",
    category: "异星生态",
    conditionText: "通关第 1 关「峡谷前哨」解锁",
    unlockRule: { type: "stageClear", stageId: "stage1" },
    paragraphs: [
      "初测结果显示，地表散落的翡翠色与琥珀金色晶簇并非自然矿物，而是亿万年前某种空间跃迁能量固化后的结晶残渣。将其击碎后，工程无人机可瞬间萃取为高纯度战术合金。",
      "更令学者震惊的是，部分金色晶簇往往精确生长在古代能源节点的上方，仿佛在有意遮蔽某种遗迹。"
    ]
  },
  {
    id: "lore_boost_pads",
    code: "FILE-03",
    title: "先驱者战术增幅回路",
    category: "武装科技",
    conditionText: "通关第 2 关「双路合流」解锁",
    unlockRule: { type: "stageClear", stageId: "stage2" },
    paragraphs: [
      "雷恩工程部在第 1、2 防区拆解了金色方框基座的底层纹路，证实其为远古文明留下的超导谐振平台。任何人类炮塔一旦锚定其上，火控输出立刻提升 25%，探测与射程扩展 15%。",
      "至于先驱者为何在荒漠与矿盆中提前铺设这些防卫基座——答案或许与地底沉睡的虫群有关。"
    ]
  },
  {
    id: "lore_economy",
    code: "FILE-04",
    title: "火线晶矿精炼与战地补给",
    category: "武装科技",
    conditionText: "通关第 3 关「晶矿盆地」解锁",
    unlockRule: { type: "stageClear", stageId: "stage3" },
    paragraphs: [
      "在《铁壁协议》的战时经济条例下，防御塔拆解后可通过纳米回收舱返还 75% 的源晶合金投入，使指挥官能够根据敌军兵种演变迅速重建防线。",
      "「永远不要舍不得卖掉过时的哨戒机炮。」——林澈《边疆守城手册》第三章。"
    ]
  },
  {
    id: "lore_orbital",
    code: "FILE-05",
    title: "「苍穹号」低轨天基打击网",
    category: "武装科技",
    conditionText: "战役累计获得 6 颗星级解锁",
    unlockRule: { type: "stars", count: 6 },
    paragraphs: [
      "悬停在奥米茄-7 同步轨道上的驱逐舰「苍穹号」配备一门聚能粒子天基炮。因聚变电容散热限制，每次轨道轰炸后需冷却 22 秒，但落点半径 95px 内可无视任何护甲与护盾造成毁灭性真伤。",
      "据舰载 AI 雅典娜-7 的记录，正是轨道轰炸的超高精度多次将前线从泰坦领主的铁蹄下挽救回来。"
    ]
  },
  {
    id: "lore_shield_tech",
    code: "FILE-06",
    title: "蚀星相位护盾与电弧谐振",
    category: "异星生态",
    conditionText: "通关第 4 关「螺旋要塞」解锁",
    unlockRule: { type: "stageClear", stageId: "stage4" },
    paragraphs: [
      "「护盾先锋」体表展开的蔚蓝力场能偏转绝大部分动能弹片，且在脱战 3 秒后利用游离源晶迅速再生。然而当高频电弧磁暴与电磁炮光束命中时，其相位频率会出现剧烈共振崩溃，承受 2.2 倍过载伤害。",
      "这一发现直接促成了军械部对第 4、5 号重型能量炮塔的全面列装。"
    ]
  },
  {
    id: "lore_cryo_storm",
    code: "FILE-07",
    title: "极寒冻土气象武器化记录",
    category: "世界背景",
    conditionText: "通关第 5 关「极寒冻土」解锁",
    unlockRule: { type: "stageClear", stageId: "stage5" },
    paragraphs: [
      "第 5 防区的极寒暴风雪本是失控气象塔引发的灾变，却意外让霜脉发生器的超导冷核进入最佳工况——射速、射程与伤害全面飙升，而 Lv.3 脆化场更是能让冻僵的泰坦装甲脆弱如玻璃。",
      "雷恩在战后日志中写道：「如果天气不可控，那就围绕天气来造塔。」"
    ]
  },
  {
    id: "lore_quantum_rift",
    code: "FILE-08",
    title: "深空甲板量子裂隙观测录",
    category: "异星生态",
    conditionText: "通关第 6 关「量子裂隙」解锁",
    unlockRule: { type: "stageClear", stageId: "stage6" },
    paragraphs: [
      "深空甲板的 A/B 跃迁门原本用于高速货运，却在母巢干扰下与高维空间褶皱耦合。虫群穿过入口旋涡时会出现短暂相位偏移，无法在传送途中被锁定。",
      "「只要在出口门前摆好重炮，传送就只是送快递。」——战后某位匿名防空炮手。"
    ]
  },
  {
    id: "lore_commanders",
    code: "FILE-09",
    title: "守望者与前线三人组人事卷宗",
    category: "人物档案",
    conditionText: "战役累计获得 15 颗星级解锁",
    unlockRule: { type: "stars", count: 15 },
    paragraphs: [
      "林澈，曾任第七防卫署参谋部作战处长，性格冷峻果断，信奉「防线可以后退，但决不丢弃阵地情报」。雷恩，天才源晶工程师，习惯在无线电里一边抱怨预算不足一边搓出超纲武器。",
      "雅典娜-7 是苍穹号唯一保留完整人格模拟模块的战术 AI。而关于代号「守望者」的真实姓名，卷宗上至今只印着一行黑框密级标记。"
    ]
  },
  {
    id: "lore_omega_truth",
    code: "FILE-10",
    title: "最高机密：终焉星环彼端的低语",
    category: "世界背景",
    conditionText: "通关第 8 关「终焉星环」解锁",
    unlockRule: { type: "stageClear", stageId: "stage8" },
    paragraphs: [
      "终焉星环重新稳固后，雅典娜-7 从母巢残留信号中破译出一段反常识信息：蚀星虫群并非在单纯破坏星环，它们更像是某种古老「防火墙」，因侦测到人类即将开启深空跃迁而苏醒。",
      "星环彼端究竟沉睡着什么？第零号指令仍未解除，奥米茄-7 的守望者仍在注视着深空。"
    ]
  }
];

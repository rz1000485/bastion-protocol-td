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

export const FINALE_SCENE = {
  id: "finale",
  archiveKey: "finale",
  tag: "星历 2185 · 虚空王座奇点封印",
  title: "大终章 · 裂隙永封 · 苍穹凯歌",
  sceneArt: "void_seal",
  lines: [
    {
      speaker: "hive",
      text: "……王座……坍缩……高维……锚点……已断……人类……守望者……你们……改写了……既定终局……"
    },
    {
      speaker: "aura",
      text: "虚空奇点已完成双重星环封印，裂隙辐射归零！两幕战役总计归档：累计夺得 {totalStars} 颗战术评价星，累计歼灭蚀星单位 {totalKills} 只。"
    },
    {
      speaker: "reyes",
      text: "光棱聚焦塔的折射数据和虚空乱流采样全部传回母舰了……我们不仅守住了奥米茄-7，还把人类的星际航标推进了一整个纪元！"
    },
    {
      speaker: "lin",
      text: "十二大防区全线肃清，第一幕与第二幕远征圆满收官。敬礼，守望者——铁壁防线因你而成为群星之间永不坠落的灯塔！"
    }
  ]
};

export const ACT3_FINALE_SCENE = {
  id: "act3_finale",
  archiveKey: "act3_finale",
  tag: "第三幕大终章 · ACT III OMEGA FINALE",
  title: "深渊寂灭 · 永恒铁壁",
  sceneArt: "abyss_singularity",
  lines: [
    {
      speaker: "hive",
      text: "……母核……归寂……深渊……王座……崩解……千万年……虫群……意志……终于……沉入……永恒寂静……"
    },
    {
      speaker: "aura",
      text: "深渊母核已彻底汽化，高维菌毯共振网络全面停摆！三幕远征终极战报已写入星联永恒档案：累计夺得 {totalStars} 颗战术评价星，累计歼灭蚀星单位 {totalKills} 只。"
    },
    {
      speaker: "reyes",
      text: "星穹信标的相位标定链在最后一秒锁死了母核奇点……从峡谷前哨的机炮到母核王座的光棱与信标矩阵，人类工程学今天站在了群星之巅！"
    },
    {
      speaker: "lin",
      text: "守望者，我们跨越了奥米茄-7 的烽火、撕裂了绯红裂谷的迷雾，终于在深渊母星的心脏敲响了终结的钟声。十六大防区全境光复，再无一丝威胁残留。"
    },
    {
      speaker: "lin",
      text: "第七防卫署最高统帅部今日正式解除战时静默——敬礼，永恒铁壁的缔造者！群星的新黎明，由你亲手点亮！"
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
  },
  stage9: {
    stageId: "stage9",
    chapter: "第九章 · 裂隙远征",
    location: "绯红裂谷前滩 · 坐标 R-01",
    briefing: {
      id: "briefing_stage9",
      stageId: "stage9",
      tag: "第九章 · 裂隙远征 · 战前简报",
      title: "第 9 关 · 绯红前滩",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "lin", text: "我们已穿过终焉星环背面的深红裂缝，进入第二幕「裂隙远征」。前滩双路交错，必须在敌人合流之前建立纵深。" },
        { speaker: "aura", text: "高危警告：侦测到全新敌军——「相位潜行者」。它们会周期性进入潜行态，移速加快并闪避 55% 的非真伤火力！" },
        { speaker: "reyes", text: "正好赶上新武器列装！按 6 键部署「光棱聚焦塔」——光棱束不仅对同一目标越烧越痛，还能直接破除并封锁潜行！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage9",
      stageId: "stage9",
      tag: "第九章 · 战后通讯",
      title: "绯红前滩 · 滩头锚定",
      sceneArt: "victory_link",
      lines: [
        { speaker: "reyes", text: "光棱聚焦塔在裂隙介质中的穿透表现远超预期，破隐回波已写入全军火控库。" },
        { speaker: "aura", text: "前方空间折跃读数剧增，我们即将进入虚空回廊。" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "裂隙远征正式打响！留意双路中段的黄金增幅台位置。" },
      8: { speaker: "reyes", text: "相位潜行者混编来袭，记得架设光棱聚焦塔封锁它们的潜行闪烁！" },
      15: { speaker: "aura", text: "前滩终波警报！双泰坦掩护潜行群突击，保持光棱锁定高威胁目标！" }
    }
  },
  stage10: {
    stageId: "stage10",
    chapter: "第十章 · 相位回廊",
    location: "虚空回廊跃迁中枢 · 坐标 R-04",
    briefing: {
      id: "briefing_stage10",
      stageId: "stage10",
      tag: "第十章 · 相位回廊 · 战前简报",
      title: "第 10 关 · 相位回廊",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "aura", text: "警告：回廊内部存在 A、B 两组高频量子跃迁门，敌军将从上下双侧直扑中央核心。" },
        { speaker: "hive", text: "……凡人……踏入……虚空……便再无……归途……" },
        { speaker: "reyes", text: "扫描到重装统领单位「裂隙督军」！它们每隔 2.6 秒释放相位脉冲，为周围友军充能护盾并缩短减速与削甲时间！" },
        { speaker: "lin", text: "把高伤磁暴、电磁炮和光棱奇点束调成「最强」，第一时间点杀裂隙督军！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage10",
      stageId: "stage10",
      tag: "第十章 · 战后通讯",
      title: "相位回廊 · 通道贯通",
      sceneArt: "victory_link",
      lines: [
        { speaker: "aura", text: "回廊跃迁锚点已被我方锁定，母巢核心的能量源就在前方的熵流熔炉。" },
        { speaker: "reyes", text: "监测显示那里的空间辐射极不稳定，可能会出现全新的「虚空乱流」天气！" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "双跃迁回廊开战！核心左侧和右侧出口都是必争咽喉。" },
      8: { speaker: "hive", text: "……督军……护佑……你们的……火网……注定崩解……" },
      16: { speaker: "aura", text: "第 16 波终局压上！裂隙督军与双泰坦同步推进，全军超频准备！" }
    }
  },
  stage11: {
    stageId: "stage11",
    chapter: "第十一章 · 熵流熔炉",
    location: "星核熵流熔炉区 · 坐标 R-08",
    briefing: {
      id: "briefing_stage11",
      stageId: "stage11",
      tag: "第十一章 · 熵流熔炉 · 战前简报",
      title: "第 11 关 · 熵流熔炉",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "lin", text: "三路重压合围！熔炉防区是母巢王座前的最后屏障，每一条路线都不可掉以轻心。" },
        { speaker: "reyes", text: "「虚空乱流」每 13 秒爆发一次（持续 4 秒）：期间光棱聚焦塔与苍穹电磁炮伤害 +25%、冷却缩短 20%！" },
        { speaker: "aura", text: "但乱流也会活化敌军——移速提升 +8% 且每秒再生 2.5% 生命。务必在乱流窗口集火秒杀残血单位！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage11",
      stageId: "stage11",
      tag: "第十一章 · 战后通讯",
      title: "熵流熔炉 · 王座现身",
      sceneArt: "victory_link",
      lines: [
        { speaker: "aura", text: "熵流防火墙已崩溃，前方就是整座蚀星网络的能量中枢——「母巢王座」。" },
        { speaker: "lin", text: "所有人检查弹药与电容，最后一战将决定两个星域的命运！" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "三路齐发！优先守住东部汇流段与中央增幅台。" },
      9: { speaker: "aura", text: "中期警报：三尊泰坦领主借虚空乱流推进，立即开启全军超频与光棱集火！" },
      17: { speaker: "reyes", text: "熔炉最终波！撑过这 17 波，母巢王座就在眼前！" }
    }
  },
  stage12: {
    stageId: "stage12",
    chapter: "第十二章 · 终焉深渊",
    location: "蚀星母巢王座 · 坐标 VOID-0",
    briefing: {
      id: "briefing_stage12",
      stageId: "stage12",
      tag: "第十二章 · 终焉深渊 · 战前简报",
      title: "第 12 关 · 母巢王座",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "hive", text: "……止步于此……守望者……这是……群星尽头的……寂静王座……" },
        { speaker: "lin", text: "这是整场战役的终极决战！三路敌军将配合双量子跃迁门与虚空乱流，从左右与后方同时扑向王座核心！" },
        { speaker: "reyes", text: "核心周围有三座固定增幅台与三颗金色晶簇，足够撑起光棱、电磁炮、磁暴与冰霜的终极矩阵！" },
        { speaker: "aura", text: "苍穹号已锁定奇点封印频段。挡下全部 18 波攻势，彻底闭合高维裂隙！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage12",
      stageId: "stage12",
      tag: "第十二章 · 凯旋捷报",
      title: "母巢王座 · 奇点锁死",
      sceneArt: "victory_link",
      lines: [
        { speaker: "aura", text: "虚空王座全部守卫单位已歼灭，奇点封印阵完成最终充能。" },
        { speaker: "lin", text: "我们做到了……接通全星域频道，迎接铁壁防线的大终章！" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "终极远征开战！注意右侧第三战线的短途奇袭！" },
      9: { speaker: "hive", text: "……三尊巨像……与……督军……碾碎……最后的防线……" },
      18: { speaker: "aura", text: "第 18 波大决战！四尊泰坦领主倾巢而出——挡下这一波，封印永成！" }
    }
  },
  stage13: {
    stageId: "stage13",
    chapter: "第十三章 · 深渊母星",
    location: "渊骸登陆场",
    briefing: {
      id: "briefing_stage13",
      stageId: "stage13",
      tag: "第十三章 · 深渊母星 · 战前简报",
      title: "第 13 关 · 渊骸登陆",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "lin", text: "第三幕「深渊远征」正式启航！我们的突击舱已强行着陆在蚀星虫群的深渊母星外围——渊骸登陆场。必须立刻构筑稳固的前进基地。" },
        { speaker: "reyes", text: "工程部同步解锁了第 7 号战术设施——「星穹信标」（按 7 键部署）！它能在范围内投射相位标定脉冲，对敌军施加易伤标记并放大全军集火输出。" },
        { speaker: "aura", text: "高危预警！深渊菌毯深处检测到前所未有的奇点级生命体征——「深渊主宰」正在苏醒，它兼具周期护盾脉冲、子嗣召唤与高额抗减速特性！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage13",
      stageId: "stage13",
      tag: "第十三章 · 战后通讯",
      title: "渊骸登陆 · 桥头堡立",
      sceneArt: "victory_link",
      lines: [
        { speaker: "reyes", text: "星穹信标的相位标定链在实战中完美生效！深渊主宰的护盾频率一旦被标记，光棱与电磁炮就能直接穿透它的核心甲壳。" },
        { speaker: "lin", text: "桥头堡已经站稳，但前方空间曲率急剧扭曲——第 14 防区出现了两座互相嵌套的母星双子奇点迷宫。" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "渊骸登陆场接敌！优先在关键火力交叉口部署星穹信标，配合主力防卫塔打开局面。" },
      9: { speaker: "aura", text: "中期警报：多股异星集群沿渊骸通道逼近，注意利用信标易伤标记压制重甲梯队。" },
      18: { speaker: "hive", text: "……异乡的……守望者……你们踏上了……母星的……骸骨……深渊主宰……将吞噬……一切……" }
    }
  },
  stage14: {
    stageId: "stage14",
    chapter: "第十四章 · 奇点防区",
    location: "母星双子奇点迷宫",
    briefing: {
      id: "briefing_stage14",
      stageId: "stage14",
      tag: "第十四章 · 奇点防区 · 战前简报",
      title: "第 14 关 · 奇点迷宫",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "aura", text: "侦测到双子奇点产生剧烈空间折叠！母星菌毯在此交织成极其复杂的环形与交叉迷宫，敌军路径将在跃迁与折返间不断交汇。" },
        { speaker: "reyes", text: "迷宫中段蕴含高纯度深渊晶簇，合理覆盖星穹信标与光棱折射矩阵，能让每一段折返通道变成敌军的绞肉机。" },
        { speaker: "lin", text: "看清双子奇点的跃迁落点，别让相位潜行者与裂隙督军趁乱穿透内环！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage14",
      stageId: "stage14",
      tag: "第十四章 · 战后通讯",
      title: "奇点迷宫 · 空间稳固",
      sceneArt: "victory_link",
      lines: [
        { speaker: "aura", text: "双子奇点锚定完成，迷宫区域的高维畸变已被我方火控网强行压平。" },
        { speaker: "reyes", text: "前方大气温度骤降至绝对零度边缘，极寒风暴与深渊能量正在长廊里碰撞——下一站是噬星回廊。" }
      ]
    },
    waveComms: {
      1: { speaker: "aura", text: "双子奇点通道已激活，注意观察迷宫内环与外环的火力衔接。" },
      10: { speaker: "reyes", text: "第 10 波混合主力压进！确保核心区周围的星穹信标与破隐防线全功率运转。" },
      19: { speaker: "lin", text: "第 19 波终局冲击！深渊主宰亲率精锐穿越奇点迷宫，全军集火锁死出口！" }
    }
  },
  stage15: {
    stageId: "stage15",
    chapter: "第十五章 · 寒渊长廊",
    location: "噬星回廊",
    briefing: {
      id: "briefing_stage15",
      stageId: "stage15",
      tag: "第十五章 · 寒渊长廊 · 战前简报",
      title: "第 15 关 · 噬星回廊",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "lin", text: "这里是通往深渊母核王座的最后一道咽喉——噬星回廊。整整 20 波的漫长消耗战即将开始，每一份资金与增幅台都要用到极致。" },
        { speaker: "reyes", text: "回廊内残存的极寒裂隙将放大霜脉发生器的减速覆盖，但深渊主宰的抗减速特质依然棘手，必须靠星穹信标与磁轨炮硬杀！" },
        { speaker: "hive", text: "……越过……噬星长廊……便是……母核……心脏……你们的……勇气……终将……冻结……" }
      ]
    },
    debriefing: {
      id: "debriefing_stage15",
      stageId: "stage15",
      tag: "第十五章 · 战后通讯",
      title: "噬星回廊 · 门户洞开",
      sceneArt: "victory_link",
      lines: [
        { speaker: "lin", text: "整整 20 波死战……噬星回廊已被彻底贯通！前方再无任何外围防线。" },
        { speaker: "aura", text: "苍穹号已将全部轨道能量聚焦至「深渊母核王座」。指挥官，终极一战就在眼前。" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "寒渊长廊第一波接敌！稳扎稳打，逐步向中段推进高阶专精炮塔。" },
      10: { speaker: "aura", text: "半程警报：高强度重甲与督军编队正沿长廊压上，留意核心防线容错。" },
      20: { speaker: "reyes", text: "第 20 波极限突围！打穿这最后一波，我们就直捣深渊母核王座！" }
    }
  },
  stage16: {
    stageId: "stage16",
    chapter: "终章 · 母核决战",
    location: "深渊母核王座",
    briefing: {
      id: "briefing_stage16",
      stageId: "stage16",
      tag: "终章 · 母核决战 · 战前简报",
      title: "第 16 关 · 深渊母核",
      sceneArt: "stage_tactical",
      lines: [
        { speaker: "hive", text: "……来吧……守望者……这是……一切噩梦的……起点……亦是……母核……最后的……王座……" },
        { speaker: "lin", text: "全体注意，我们已抵达蚀星虫群的源头——深渊母核王座！这是决定人类群星存亡的最终决战。" },
        { speaker: "reyes", text: "所有军械科技已全线解禁！让星穹信标串联起光棱聚焦塔、苍穹电磁炮与电弧磁暴塔，把母核王座轰成宇宙尘埃！" },
        { speaker: "aura", text: "「苍穹号」全舰武器过载就绪。守望者，请下达最终战役的开火指令！" }
      ]
    },
    debriefing: {
      id: "debriefing_stage16",
      stageId: "stage16",
      tag: "终章 · 凯旋捷报",
      title: "深渊母核 · 彻底寂灭",
      sceneArt: "victory_link",
      lines: [
        { speaker: "aura", text: "深渊母核王座已彻底崩塌，母星全部虫群中枢信号永久静默！" },
        { speaker: "lin", text: "一切都结束了……全星域广播通道已接通，向人类宣告永恒铁壁的最终胜利！" }
      ]
    },
    waveComms: {
      1: { speaker: "lin", text: "母核决战正式打响！稳住各条入口咽喉，抢占增幅台并布设星穹信标。" },
      10: { speaker: "hive", text: "……母核……觉醒……你们的……钢铁……不过是……尘埃……" },
      20: { speaker: "aura", text: "第 20 波最终决战！深渊主宰与泰坦领主倾巢压上——倾泻全部火力与轨道轰炸，迎接黎明！" }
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
    phantom: { speaker: "aura", text: "警告「相位潜行者」：会闪烁潜行闪避 55% 非真伤火力！快部署光棱聚焦塔（按 6）破除潜行！" },
    harbinger: { speaker: "reyes", text: "高危目标「裂隙督军」！重甲厚盾且会为周围友军充能护盾并净化减速，优先集中真伤点杀！" },
    titan: { speaker: "lin", text: "终极威胁「泰坦领主」现身！14 点重甲且突破直扣 5 点核心，集中全部脆化、削甲与轨道轰炸！" },
    overlord: { speaker: "aura", text: "高危奇点警报！【深渊主宰】现身：周期展开护盾脉冲并召唤子嗣，且大幅抗减速。部署星穹信标施加易伤标记，配合光棱与磁轨集火！" }
  },
  weather: {
    blizzard: { speaker: "reyes", text: "暴风雪降临！霜脉发生器已进入超频（伤害+30%/冷却-18%），其他炮塔暂受寒潮减速。" },
    ionstorm: { speaker: "aura", text: "电磁风暴激活！磁暴塔与电磁炮充能加速 24%，警惕敌军移速同步提升 10%。" },
    voidstorm: { speaker: "reyes", text: "虚空乱流来袭！光棱与电磁炮强化 +25% / 冷却 -20%，同时敌军移速加快并持续再生生命！" }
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
  },
  {
    id: "lore_prism_tech",
    code: "FILE-11",
    title: "光棱聚焦塔与相位破隐原理",
    category: "武装科技",
    conditionText: "通关第 9 关「绯红前滩」解锁",
    unlockRule: { type: "stageClear", stageId: "stage9" },
    paragraphs: [
      "为反制裂隙中涌现的「相位潜行者」，雷恩工程部将回收的源晶折射片封装入高能聚变腔，诞生了第 6 号防卫塔「光棱聚焦塔」。光束持续锁定同一目标时产生热谐振倍增，可将其强行钉回现实维度。",
      "高阶专精路线进一步分化为追求极致单点融化的「虚空奇点束」与兼顾多目标破隐清场的「棱镜折射阵」。"
    ]
  },
  {
    id: "lore_void_ecology",
    code: "FILE-12",
    title: "裂隙督军与相位护盾网络",
    category: "异星生态",
    conditionText: "通关第 10 关「相位回廊」解锁",
    unlockRule: { type: "stageClear", stageId: "stage10" },
    paragraphs: [
      "解剖报告证实，「裂隙督军」是蚀星集群的高阶节点指挥官。其背甲内的微型奇点发生器每隔数秒向四周泵出护盾能量，并干扰我方施加的寒霜与削甲标记。",
      "在相位回廊的惨烈交火后，第七防卫署将「优先点杀督军」写入了所有前线指挥手册的第一条。"
    ]
  },
  {
    id: "lore_entropy_furnace",
    code: "FILE-13",
    title: "熵流熔炉与虚空乱流观测",
    category: "世界背景",
    conditionText: "通关第 11 关「熵流熔炉」解锁",
    unlockRule: { type: "stageClear", stageId: "stage11" },
    paragraphs: [
      "熵流熔炉是蚀星虫群维持高维通道稳定的能源心脏。周期性爆发的「虚空乱流」会将整片战场拖入紫红色光晕：一方面让光棱与电磁炮进入超频过载，另一方面却让敌军细胞获得惊人的瞬时再生能力。",
      "唯有在乱流降临的短短四秒内倾泻最高爆发，才能将再生彻底扼杀。"
    ]
  },
  {
    id: "lore_eternal_bastion",
    code: "FILE-14",
    title: "终极归档：永恒铁壁宪章",
    category: "世界背景",
    conditionText: "通关第 12 关「母巢王座」解锁",
    unlockRule: { type: "stageClear", stageId: "stage12" },
    paragraphs: [
      "当虚空王座的奇点被双重星环彻底锁死，奥米茄-7 与绯红裂谷之间长达三年的拉锯战终于画上句号。人类第一次正面封印了高维入侵源，并将裂隙科技纳入星联防卫网。",
      "「只要仍有人愿意守在第一道闸口前，铁壁防线就永不倾覆。」——铁壁协议永久纪念碑铭文。"
    ]
  },
  {
    id: "lore_aegis_beacon",
    code: "FILE-15",
    title: "星穹信标与相位标定链",
    category: "武装科技",
    conditionText: "通关第 13 关【渊骸登陆】解锁",
    unlockRule: { type: "stageClear", stageId: "stage13" },
    paragraphs: [
      "面对深渊母星表面无处不在的高维畸变与重型护盾体系，雷恩工程部与苍穹号战术 AI 雅典娜-7 联合研发了第 7 号辅助防卫设施——「星穹信标」。与传统直接杀伤炮塔不同，信标通过低功耗空间锚点在区域内建立闭合相位标定链。",
      "任何踏入标定链辐射圈的敌方单位都会被强制写入脆弱谐振标记，不仅大幅提升全军所有火力（含电弧、光棱与电磁轨道炮）的穿透结算效率，还能协助友方塔群校准复杂跃迁后的目标轨迹。",
      "「单座火炮总有上限，但星穹信标能把整条防线的输出连成一座放大矩阵。」——雷恩《第三幕军械列装简报》。"
    ]
  },
  {
    id: "lore_abyss_homeworld",
    code: "FILE-16",
    title: "深渊母星生态与菌毯奇点",
    category: "异星档案",
    conditionText: "通关第 14 关【奇点迷宫】解锁",
    unlockRule: { type: "stageClear", stageId: "stage14" },
    paragraphs: [
      "与奥米茄-7 的贫瘠岩壳截然不同，深渊母星本身是一座由硅基菌毯与高维奇点脉络编织而成的巨型活体星球。地表那些看似静止的紫黑岩层，实际上是以万分之一秒为单位呼吸脉动的生物晶格。",
      "在「双子奇点迷宫」防区中，母星菌毯甚至演化出局部空间折跃与多路径耦合能力，使蚀星虫群得以像血液流经毛细血管般瞬间穿梭战场。",
      "第七防卫署生物工程组在取样报告末尾标注了最高警示：若不彻底摧毁母核王座，这颗星球本身就会在百年内分裂出新的裂隙种子。"
    ]
  },
  {
    id: "lore_overlord_genesis",
    code: "FILE-17",
    title: "深渊主宰：母核意志化身",
    category: "异星档案",
    conditionText: "通关第 15 关【噬星回廊】解锁",
    unlockRule: { type: "stageClear", stageId: "stage15" },
    paragraphs: [
      "当远征军踏入母星内环，「深渊主宰」首次以实体形态降临战场。它并非单纯由母巢孵化的兵种，而是深渊母核直接投影于三维空间的意志化身——每一尊主宰体表都铭刻着与先驱者遗迹同源的几何奇点纹路。",
      "在交火记录中，深渊主宰能够周期性释放高压护盾脉冲并从空间裂缝中直接召唤子嗣，同时其内部稳定的反重力核赋予了它极强的抗减速耐性，常规寒霜阻滞极难拖慢它的步伐。",
      "唯有依托星穹信标的易伤标定，配合光棱聚焦塔与苍穹电磁炮的极限集火，方能在它撕裂核心防线前将其彻底肢解。"
    ]
  },
  {
    id: "lore_eternal_dawn",
    code: "FILE-18",
    title: "永恒黎明：铁壁最高统帅部纪元",
    category: "指挥纪要",
    conditionText: "通关第 16 关【深渊母核】解锁",
    unlockRule: { type: "stageClear", stageId: "stage16" },
    paragraphs: [
      "星历 2186 年，随着深渊母核王座在「苍穹号」与地面矩阵的联合打击下彻底寂灭，跨越奥米茄-7 边疆、绯红裂谷与深渊母星的三幕远征正式载入人类史册。",
      "最高统帅部正式废除战时紧急戒严，将《铁壁协议》升格为星联永久防御宪章，并将代号「守望者」在十六大防区、高压风险合约与每日突袭战线中的战术推演全部写入军事学院核心教材。",
      "「黑暗或许还会从未知的深空袭来，但只要铁壁犹在，人类就永远拥有下一个黎明。」——林澈，铁壁最高统帅部就职演说。"
    ]
  }
];

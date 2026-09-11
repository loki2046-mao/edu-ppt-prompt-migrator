#!/usr/bin/env node
/**
 * PPT Prompt Batch Generator
 * 
 * 批量生成教育/知识类 PPT 提示词的工具脚本
 * 
 * 使用方法:
 * node ./scripts/generate-batch.mjs \
 *   --template <template.json> \
 *   --batch <topics.json> \
 *   --out-dir <output-directory>
 * 
 * 特性:
 * - 自动进度显示
 * - 智能错误处理（跳过无效条目）
 * - 文件名安全处理
 * - 历史人物一致性约束
 * - 多套学科风格模板
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// ==================== 工具函数 ====================

/**
 * 解析命令行参数
 */
function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const current = argv[i];
    if (!current.startsWith("--")) {
      continue;
    }
    const key = current.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
      continue;
    }
    args[key] = next;
    i += 1;
  }
  return args;
}

/**
 * 清理文件名（移除非法字符）
 */
function sanitizeFileName(value) {
  if (!value || typeof value !== "string") {
    return "untitled";
  }
  return value.replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-").trim() || "untitled";
}

/**
 * 显示进度
 */
function showProgress(current, total, topic) {
  const percentage = Math.round((current / total) * 100);
  const bar = "█".repeat(Math.floor(percentage / 5)) + "░".repeat(20 - Math.floor(percentage / 5));
  console.log(`[${bar}] ${percentage}% (${current}/${total}) - 正在生成: ${topic}`);
}

// ==================== 显示映射表 ====================

const DISPLAY_MAPS = {
  domain: {
    education: "教育",
    knowledge: "知识",
    commercial: "商业"
  },
  themeFamily: {
    "language-learning": "语言学习",
    "math-thinking": "数学思维",
    "science-principles": "科学原理",
    "nature-observation": "自然观察",
    "historical-figures": "历史人文",
    "knowledge-humanities": "人文历史",
    astronomy: "天文宇宙",
    "general-growth": "成长教育",
    "life-skills": "生活技能",
    "general-knowledge": "通用知识"
  },
  topicType: {
    story: "故事型",
    poem: "诗词型",
    concept: "概念型",
    process: "过程型",
    comparison: "对比型",
    classification: "分类型",
    "case-study": "案例型",
    "scene-based": "情境型",
    dialogue: "对话型",
    experiment: "实验型",
    event: "事件型",
    biography: "人物传记型",
    language: "语言型"
  },
  subject: {
    chinese: "语文",
    math: "数学",
    english: "英语",
    science: "科学",
    physics: "物理",
    chemistry: "化学",
    biology: "生物",
    history: "历史",
    geography: "地理",
    general: "通用"
  },
  gradeBand: {
    preschool: "学前",
    primary: "小学",
    "middle-school": "初中",
    "high-school": "高中",
    "general-public": "大众"
  },
  cognitiveLevel: {
    introductory: "入门",
    intermediate: "进阶",
    advanced: "高级"
  },
  interactionMode: {
    none: "无互动",
    questioning: "提问互动",
    exercise: "练习互动",
    discussion: "讨论互动",
    experiment: "实验互动"
  },
  assessmentNeed: {
    summary: "总结",
    homework: "作业",
    practice: "练习",
    test: "测试"
  },
  pageType: {
    A: "封面型",
    B: "图文并排型",
    C: "全图叙事型",
    D: "文字聚焦型",
    E: "互动引导型",
    F: "总结升华型"
  }
};

function displayValue(kind, value) {
  return DISPLAY_MAPS[kind]?.[value] || value;
}

// ==================== 页面类型规则 ====================

const PAGE_TYPE_RULES = {
  A: {
    layoutGuidance: "整页以全幅主视觉为主，标题区压在画面留白处，主视觉承担第一视觉重心，文字量尽量少。",
    visualFocus: "画面第一眼必须看到主题主体或最强视觉重心，适合封面、重点页、封底。",
    textStrategy: "保留上方或中上部清晰留白，用于后期叠加大标题或短句。",
    modelSafety: "不要做成说明书式排版，不要把大量信息挤进画面。"
  },
  B: {
    layoutGuidance: "采用左右分栏或左右镜像的图文并排布局，一侧主视觉，一侧文字承载区，比例约四五开或四六开。",
    visualFocus: "主视觉需要服务讲解内容，不能只好看，要让人一眼理解本页在讲什么。",
    textStrategy: "必须给文字区留出整洁浅底区域，适合标题、要点和短段落。",
    modelSafety: "不要把图和字混在一起，不要让背景花纹破坏文字可读性。"
  },
  C: {
    layoutGuidance: "以完整叙事场景为主，画面铺满，底部或局部预留浅色文字承载区。",
    visualFocus: "重点是故事动作、场景关系或对象生态环境，要有明显情节或场面感。",
    textStrategy: "文字承载区通常位于底部约四分之一到三分之一处，不能压住核心动作。",
    modelSafety: "不要做成平铺直叙的静态摆拍，不要缺少情节张力。"
  },
  D: {
    layoutGuidance: "大面积文字承载区为主，小型装饰插图为辅，整体干净，适合目标、知识卡片、作业和写字指导。",
    visualFocus: "视觉重点是清晰的信息结构，不是复杂场景。",
    textStrategy: "必须保证标题区、正文区和装饰区层次分明，适合后期叠加较多中文文字。",
    modelSafety: "不要让装饰插图抢走主体，不要生成拥挤背景。"
  },
  E: {
    layoutGuidance: "中心问题或互动核心元素位于画面中间，四周可分布提示气泡、图标或辅助对象。",
    visualFocus: "要让学生一眼看到问题中心，再看到四周的思考线索。",
    textStrategy: "中央和四周都要预留清晰的文字与问题承载空间。",
    modelSafety: "不要做成普通讲解页，要保留提问感和发散感。"
  },
  F: {
    layoutGuidance: "图文较均衡，适合总结、归纳、价值升华与结论页，核心金句或结论应当突出。",
    visualFocus: "画面要传达收束感、总结感或方法归纳感。",
    textStrategy: "中部或下部要有适合突出核心结论的大块清晰区域。",
    modelSafety: "不要继续堆新信息，要强化回顾和归纳。"
  }
};

// ==================== 风格推断引擎 ====================

function pickByKeyword(text, rules, fallback) {
  for (const rule of rules) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      return rule.profile;
    }
  }
  return fallback;
}

function inferDeckStyleProfile(topic) {
  const text = `${topic.topic} ${topic.teachingGoal} ${(topic.knowledgePoints || []).join(" ")}`;

  // ===== 学科定档：每科全程只用一套档案，保证整套教材风格统一 =====
  // 以前全靠关键词猜风格，单字关键词会串档（"三角形的面积"里的"积"命中运算规则、
  // 英语提示词里的"词"字命中古诗词规则），出现过数学课被套国风档案、
  // 历史事件课被套人物传记档案的问题。改为按学科直接定档。
  if (topic.subject === "chinese") {
    return {
      name: "国风诗韵",
      palette: "赭石、石青、象牙白、暖黄、墨色",
      motifs: "卷轴、山水、庭院、古桥、云雾、枝叶、月色",
      texture: "中国传统工笔淡彩插画，宣纸纹理质感",
      consistency: "全套保持国风色系与宣纸质感，禁止出现高饱和商业海报色、扁平卡通与写实照片质感",
      variation: "通过诗意意象、季节景物、留白比例与远近景变化丰富页面"
    };
  }

  if (topic.subject === "math") {
    return {
      name: "运算工坊",
      palette: "宝石蓝、琥珀橙、暖白、少量深灰",
      motifs: "算式模块、竖式框、数轴、几何图形、流程箭头、卡片式题框",
      texture: "板书感与信息卡片结合的轻质感平面风格",
      consistency: "全套维持蓝橙白主配色，任何单页都不得脱离这套色彩结构",
      variation: "通过卡片组合、算式排布、流程图形态变化页间节奏"
    };
  }

  if (topic.subject === "english") {
    return {
      name: "轻快课堂",
      palette: "天空蓝、草绿、暖橙、纯白",
      motifs: "圆角卡片、字母积木、卡通人物、简洁图标",
      texture: "扁平卡通插画，边缘干净，色彩明亮",
      consistency: "全套保持明快活泼色系，禁止出现水墨、宣纸或国风元素",
      variation: "通过人物动作、场景切换和色彩面积变化节奏"
    };
  }

  if (topic.subject === "history") {
    // 近现代史不用宫廷帝王档案，改用史料档案风，避免 1921 年配宫城赤金
    const isModern = /鸦片战争|洋务运动|辛亥革命|新文化运动|五四运动|中国共产党|长征|抗日战争|新中国|改革开放|回归|红色资源|党的奋斗|时代变迁|图书业|近代|现代/.test(text);
    if (isModern) {
      return {
        name: "赤墨档案",
        palette: "暗红、墨黑、纸白、铜金",
        motifs: "旧报刊、档案纸、标语版面、老照片构图框、年代物件",
        texture: "史料档案与版画质感的Q版历史插画，庄重克制",
        consistency: "全套保持暗红墨黑纸白铜金体系，禁止出现宫廷华美装饰，禁止出现戏谑卖萌的夸张表情",
        variation: "通过年代物件、版面构成与场景切换变化节奏"
      };
    }
    return {
      name: "玄黑帝国",
      palette: "玄黑、赤金、黛青、玉白",
      motifs: "宫城、器物、简牍、纹样、朝代建筑与场景",
      texture: "Q版古风事件叙事插画，庄重大气",
      consistency: "全套必须使用同一朝代气质与近似色系，不允许单页跳成现代扁平风或完全不同朝代风格",
      variation: "通过时代场景、器物服饰与空间变化做差异"
    };
  }

  // 数学类风格推断
  if (topic.themeFamily === "math-thinking") {
    return pickByKeyword(
      text,
      [
        {
          keywords: ["计算器", "规律", "循环", "探索", "计算工具"],
          profile: {
            name: "数学实验室",
            palette: "电光蓝、亮橙、象牙白，辅以少量深海军蓝",
            motifs: "计算器按键、数字卡片、线路板式细线、网格与箭头",
            texture: "干净的平面信息图与轻量科技纸面质感",
            consistency: "全套页面固定使用蓝橙白体系，禁止出现高占比绿色、紫色或大面积杂色跳色",
            variation: "局部通过数字排列、箭头路径、图块组合变化节奏，不改变总色系"
          }
        },
        {
          keywords: ["位置", "数对", "坐标", "方向", "平移", "旋转"],
          profile: {
            name: "坐标导航",
            palette: "钴蓝、天青、暖黄、白色",
            motifs: "坐标网格、定位点、路线箭头、方格纸纹理",
            texture: "清晰的几何图层与轻微纸面网格",
            consistency: "全套以蓝青黄为主，禁止突然插入完全不相关的大面积绿色或深红色底",
            variation: "通过点位、坐标轴、地图感布局来做差异化"
          }
        },
        {
          keywords: ["乘", "除", "积", "商", "近似", "小数", "分数", "运算"],
          profile: {
            name: "运算工坊",
            palette: "宝石蓝、琥珀橙、暖白、少量深灰",
            motifs: "算式模块、竖式框、数轴、流程箭头、卡片式题框",
            texture: "板书感与信息卡片结合的轻质感平面风格",
            consistency: "全套维持蓝橙白主配色，任何单页都不得脱离这套色彩结构",
            variation: "通过卡片组合、算式排布、流程图形态变化页间节奏"
          }
        },
        {
          keywords: ["几何", "图形", "面积", "体积", "三角形", "圆形", "长方形"],
          profile: {
            name: "几何建构",
            palette: "理性蓝、活力橙、几何白、辅助灰",
            motifs: "几何图形、网格辅助线、标注箭头、分割示意",
            texture: "清晰的几何建构风格，强调图形的准确与美感",
            consistency: "全套保持蓝橙白灰配色体系，图形元素风格统一",
            variation: "通过不同几何组合、标注方式、视角变化丰富页面"
          }
        }
      ],
      {
        name: "数学清晰课件",
        palette: "理性蓝、活力橙、暖白",
        motifs: "几何图形、信息卡片、线性箭头",
        texture: "简洁信息图质感",
        consistency: "全套固定理性蓝橙白主色，不得出现突兀跳色",
        variation: "通过模块排列和图形语言变化而不是换色"
      }
    );
  }

  // 语文/语言学习类风格推断
  if (topic.themeFamily === "language-learning" && topic.subject === "english") {
    // 英语课走卡通课堂风，与中文古诗词的国风路线分开
    return pickByKeyword(
      text,
      [
        {
          keywords: ["形容词", "描述", "颜色", "天气", "情感"],
          profile: {
            name: "彩绘词卡",
            palette: "亮蓝、柠黄、珊瑚橙、草绿、纯白",
            motifs: "圆角卡片、对话气泡、卡通人物、简洁图标",
            texture: "扁平卡通插画，边缘干净，色彩明亮",
            consistency: "全套保持明快活泼色系，禁止出现水墨、宣纸或国风元素",
            variation: "通过人物动作、场景切换和色彩面积变化节奏"
          }
        }
      ],
      {
        name: "轻快课堂",
        palette: "天空蓝、草绿、暖橙、纯白",
        motifs: "圆角卡片、字母积木、卡通人物、简洁图标",
        texture: "扁平卡通插画，边缘干净，色彩明亮",
        consistency: "全套保持明快活泼色系，禁止出现水墨、宣纸或国风元素",
        variation: "通过人物动作、场景切换和色彩面积变化节奏"
      }
    );
  }

  if (topic.themeFamily === "language-learning") {
    return pickByKeyword(
      text,
      [
        {
          keywords: ["花", "雨后", "诗", "秋", "声音", "自然"],
          profile: {
            name: "轻诗意阅读",
            palette: "雾蓝、米白、杏黄、柔橘",
            motifs: "花瓣、风线、纸张留白、轻笔触",
            texture: "轻柔插画纸感与通透水彩边缘",
            consistency: "全套保持低饱和柔色体系，禁止突然切换高饱和商业海报色",
            variation: "通过季节意象和留白比例变化丰富页面"
          }
        },
        {
          keywords: ["卖火柴", "冬", "夜", "小女孩", "悲惨", "寒冷"],
          profile: {
            name: "冷暖叙事",
            palette: "夜蓝、烛橙、灰白、暗金",
            motifs: "微光、雪点、窗格、火苗边缘",
            texture: "冷暖对照的故事插画质感",
            consistency: "全套围绕冷蓝与火光橙展开，不得插入不相干明绿大色块",
            variation: "通过光源大小与冷暖面积比控制节奏"
          }
        },
        {
          keywords: ["小学", "学校", "上学", "校园", "同学"],
          profile: {
            name: "校园晨光",
            palette: "清晨蓝、书页白、草木绿点缀、暖黄",
            motifs: "书页、校舍轮廓、旗帜、轻装饰线",
            texture: "明亮清新的儿童阅读插画",
            consistency: "全套以校园清新色系为主，绿色仅作自然点缀，不得整页压过主色",
            variation: "通过建筑、人物站位和晨光方向做变化"
          }
        },
        {
          keywords: ["古", "诗", "词", "文言文", "诗人", "朝代"],
          profile: {
            name: "国风诗韵",
            palette: "赭石、石青、象牙白、暖黄、墨色",
            motifs: "卷轴、山水、庭院、古桥、云雾",
            texture: "中国传统工笔淡彩插画风格，宣纸纹理质感",
            consistency: "全套保持国风色系和宣纸质感，禁止突然切换现代或西方风格",
            variation: "通过诗意意象、留白比例、远近景变化丰富页面"
          }
        }
      ],
      {
        name: "阅读美学课件",
        palette: "书页白、柔蓝、暖杏、低饱和金棕",
        motifs: "纸张留白、章节线、文字符号装饰",
        texture: "高审美阅读插画纸感",
        consistency: "全套保持温和阅读色系，禁止跳出完全不同的商业化大色块",
        variation: "通过场景、意象、镜头远近变化节奏"
      }
    );
  }

  // 自然观察类风格推断
  if (topic.themeFamily === "nature-observation") {
    return pickByKeyword(
      text,
      [
        {
          keywords: ["恐龙", "侏罗纪", "白垩纪", "史前", "化石"],
          profile: {
            name: "史前纪录片",
            palette: "岩石棕、火山橙、苔藓绿、烟灰蓝",
            motifs: "蕨类植物、岩层、骨骼纹理、远古尘雾",
            texture: "电影感史前生态插画",
            consistency: "全套围绕史前土石与植被色，不得突然切换成现代科技蓝白极简风",
            variation: "通过不同地貌、天气和恐龙体态差异化页面"
          }
        },
        {
          keywords: ["森林", "植物", "动物", "生态", "昆虫", "鸟类"],
          profile: {
            name: "自然观察绘本",
            palette: "森林绿、泥土棕、雾蓝、奶油白",
            motifs: "叶片纹理、观察框、标本卡、小型手写注释感",
            texture: "绘本式自然观察纸面质感",
            consistency: "全套保持自然生态色系，禁止跳入荧光色或高度商业化亮片感",
            variation: "通过物种特征、栖息环境和观察视角变化页面"
          }
        },
        {
          keywords: ["海洋", "海底", "鱼", "珊瑚", "水生"],
          profile: {
            name: "海洋探索",
            palette: "深海蓝、珊瑚橙、珍珠白、海藻绿",
            motifs: "海浪纹理、鱼群、珊瑚礁、水下光线",
            texture: "清新的海洋科普插画风格",
            consistency: "全套以蓝绿色系为主，保持海洋氛围统一",
            variation: "通过不同深度、生物种类、光线变化丰富页面"
          }
        }
      ],
      {
        name: "科普生态课件",
        palette: "自然绿、岩石灰、暖白、木棕",
        motifs: "生态环境、观察框、信息标签",
        texture: "清晰科普插画质感",
        consistency: "全套围绕自然色系展开，禁止单页脱轨跳色",
        variation: "通过环境和对象种类做差异化"
      }
    );
  }

  // 历史人文类风格推断
  if (topic.themeFamily === "historical-figures" || topic.themeFamily === "knowledge-humanities") {
    return pickByKeyword(
      text,
      [
        {
          keywords: ["秦始皇", "嬴政", "秦朝"],
          profile: {
            name: "玄黑帝国",
            palette: "玄黑、赤金、黛青、玉白",
            motifs: "宫阙剪影、龙纹、青铜器、战旗、玉玺纹样",
            texture: "Q版古风人物结合厚重王朝装饰感",
            consistency: "全套围绕黑金红青体系展开，禁止突然切入粉嫩童话色或现代科技蓝主导",
            variation: "通过战国到统一后的场景、宫廷与巡游、文物符号和人物表情变化节奏"
          }
        },
        {
          keywords: ["唐太宗", "李世民", "唐朝", "盛唐"],
          profile: {
            name: "盛唐明辉",
            palette: "绛红、鎏金、青绿、象牙白",
            motifs: "大明宫、卷草纹、祥云、胡旋纹样、朝服配饰",
            texture: "Q版古风人物与盛唐华美装饰感",
            consistency: "全套围绕盛唐红金青绿体系展开，禁止出现阴冷灰暗或荧光色跳脱主色",
            variation: "通过宫廷议政、骑射、开明治世和盛世气象变化页面"
          }
        },
        {
          keywords: ["朱元璋", "明太祖", "明朝"],
          profile: {
            name: "洪武新朝",
            palette: "朱红、赭石、深棕、米白",
            motifs: "城墙、龙袍、军旗、农田纹理、明式印章",
            texture: "Q版古风人物结合建国叙事和草根逆袭质感",
            consistency: "全套围绕红赭棕体系展开，禁止突然使用清冷湖蓝或糖果色主导",
            variation: "通过贫寒出身、征战建国、定都治国和帝王威仪变化页面"
          }
        },
        {
          keywords: ["康熙", "清朝的康熙", "康熙帝"],
          profile: {
            name: "盛世初光",
            palette: "明黄、湖蓝、靛青、玉白",
            motifs: "朝珠、龙纹、书法卷轴、骑射、河山版图",
            texture: "Q版古风人物结合清宫雅致和少年天子成长感",
            consistency: "全套围绕黄蓝白体系展开，禁止单页突然转成重黑重红王朝风",
            variation: "通过少年登基、平乱治河、巡幸学习和盛世治理变化页面"
          }
        },
        {
          keywords: ["乾隆", "清朝的乾隆", "乾隆帝"],
          profile: {
            name: "清宫繁华",
            palette: "明黄、孔雀蓝、粉青、金色",
            motifs: "宫廷园林、题诗卷轴、宝瓶、花窗、器物纹样",
            texture: "Q版古风人物结合清宫繁丽和文化收藏气质",
            consistency: "全套围绕黄蓝青金体系展开，禁止突然切到冷硬军事灰黑风",
            variation: "通过宫廷生活、南巡、文治、收藏审美和晚年气象变化页面"
          }
        }
      ],
      {
        name: "玄黑帝国",
        palette: "玄黑、赤金、黛青、玉白",
        motifs: "宫城、器物、简牍、纹样、朝代建筑与场景",
        texture: "Q版古风事件叙事插画，庄重大气",
        consistency: "全套必须使用同一朝代气质和近似色系，不允许单页跳成现代扁平风或完全不同朝代风格",
        variation: "通过人生阶段、事件场景、服饰器物和朝代空间变化节奏"
      }
    );
  }

  // 天文类风格推断
  if (topic.themeFamily === "astronomy") {
    return {
      name: "宇宙科普",
      palette: "深空蓝、星云紫、银白、少量日冕金",
      motifs: "轨道线、星点、行星剖面、能量光环",
      texture: "清晰科幻科普插画",
      consistency: "全套围绕深空蓝紫银白，不得突然切入大面积草绿或土黄主导",
      variation: "通过行星类型、宇宙尺度和视角切换做变化"
    };
  }

  // 科学原理类风格推断
  if (topic.themeFamily === "science-principles") {
    return pickByKeyword(
      text,
      [
        {
          keywords: ["物理", "力学", "运动", "力", "速度"],
          profile: {
            name: "物理实验室",
            palette: "科学蓝、实验白、警示橙、数据灰",
            motifs: "实验器材、力线、运动轨迹、数据图表",
            texture: "清晰科学可视化风格",
            consistency: "全套保持科学蓝白橙灰体系",
            variation: "通过不同实验场景和物理现象变化页面"
          }
        },
        {
          keywords: ["化学", "反应", "分子", "元素", "实验"],
          profile: {
            name: "化学实验",
            palette: "试管蓝、反应紫、安全绿、警示橙",
            motifs: "分子结构、试管烧杯、反应现象、元素符号",
            texture: "科学实验可视化风格",
            consistency: "全套围绕蓝紫绿橙科学色系",
            variation: "通过不同化学反应和实验器具变化页面"
          }
        }
      ],
      {
        name: "科学原理课件",
        palette: "科学蓝、理性白、实验橙、数据灰",
        motifs: "实验场景、原理图示、数据可视化",
        texture: "清晰的科学教育插画风格",
        consistency: "全套保持科学理性配色，禁止跳脱到不相关的暖色系",
        variation: "通过不同科学原理和实验类型变化页面"
      }
    );
  }

  // 默认风格
  return {
    name: "主题定制课件",
    palette: "主色、辅色、留白色三层结构",
    motifs: "围绕主题内容的专属符号元素",
    texture: "清晰、适合课堂展示的插画质感",
    consistency: "全套必须使用同一主色系统和相近材质语言，不允许单页跳出完全不同的色彩体系",
    variation: "通过对象、镜头、构图、场景变化来做差异，不靠乱换风格"
  };
}

// ==================== 历史人物推断引擎 ====================

function inferHistoricalFigureProfile(topic) {
  const text = `${topic.topic} ${topic.teachingGoal} ${(topic.knowledgePoints || []).join(" ")}`;

  // 共享的一致性规则
  const shared = {
    consistencyMethod:
      "本套内把该人物视为同一套角色设定稿延展：固定脸型、眉眼结构、鼻型、嘴型、肤色、体态和主服饰语汇；除年龄变化页外，不允许在同年龄段频繁变脸、变发式、变服制。",
    usageRule:
      "每一页都要沿用同一人物设定，只允许根据人生阶段做年龄变化和情绪变化，不允许借用其他皇帝或其他朝代的通用古风形象。"
  };

  // 清代帝王
  if (/乾隆/.test(text)) {
    return {
      figureRoute: "civil-ruler",
      dynasty: "清朝",
      identity: "清高宗乾隆帝",
      appearance:
        "成年阶段应为清代男性皇帝形象，剃发留辫，前额剃发明显，脑后长辫，面容清俊但有帝王威仪。",
      attire:
        "服饰和冠饰应符合清代宫廷皇帝语汇，可使用龙袍、朝服、朝珠、清宫礼制配饰、园林巡游与题诗题匾相关元素。",
      avoid:
        "禁止画成唐宋明式披发、束发、翼善冠或其他朝代汉式帝王头饰；禁止画成普通古装公子。",
      stageRule:
        "少年页可保留清代少年皇族气质，但仍不能脱离清代发式和服饰体系。",
      ...shared
    };
  }

  if (/康熙/.test(text)) {
    return {
      figureRoute: "golden-age-ruler",
      dynasty: "清朝",
      identity: "清圣祖康熙帝",
      appearance:
        "成年阶段应为清代男性皇帝形象，剃发留辫，前额剃发，脑后留辫，气质兼具少年天子成长感与成熟帝王的稳健感。",
      attire:
        "服饰应符合清代皇帝、巡幸、骑射、议政场景语汇，可使用龙袍、朝服、朝珠、骑射相关清代装束和清宫环境。",
      avoid:
        "禁止画成满头长发、披发或其他朝代古风发式；禁止混入明代、唐代、宋代帝王服饰。",
      stageRule:
        "少年时期可更年轻，但仍要保持清代皇族形象线索，不能变成其他朝代少年。",
      ...shared
    };
  }

  // 秦朝
  if (/秦始皇|嬴政/.test(text)) {
    return {
      figureRoute: "founding-ruler",
      dynasty: "秦朝",
      identity: "秦始皇嬴政",
      appearance:
        "人物应体现先秦到秦帝国的威严、统一者气质和较强权力感，不使用清代或明清形象元素。",
      attire:
        "服饰、冠饰、器物和建筑应优先靠近秦代帝王、礼制、宫阙、兵马俑和青铜器语汇。",
      avoid:
        "禁止使用清代辫发、明代翼善冠、唐宋常见服饰和后世宫廷装饰。",
      stageRule:
        "青年和壮年页可以有年龄变化，但帝王设定要持续统一。",
      ...shared
    };
  }

  // 唐朝
  if (/唐太宗|李世民/.test(text)) {
    return {
      figureRoute: "golden-age-ruler",
      dynasty: "唐朝",
      identity: "唐太宗李世民",
      appearance:
        "人物应体现盛唐君主的英武、开明和成熟统治者气质，不得混入清代、明代人物特征。",
      attire:
        "服饰和冠饰应符合唐代帝王与盛唐审美语汇，可结合唐代宫廷、骑射、议政、开明治世场景。",
      avoid:
        "禁止使用清代辫发、明清龙袍体系和其他错朝代皇帝头饰。",
      stageRule:
        "少年或青年时期可更英气，但仍要保持唐代人物逻辑。",
      ...shared
    };
  }

  // 明朝
  if (/朱元璋|明太祖/.test(text)) {
    return {
      figureRoute: "founding-ruler",
      dynasty: "明朝",
      identity: "明太祖朱元璋",
      appearance:
        "人物应体现草根出身到开国帝王的转变，面部气质、体态和帝王威仪要统一，不得混入清代或唐代人物形象。",
      attire:
        "服饰、冠饰、城墙、军旗和宫廷元素应优先符合明代开国帝王语汇。",
      avoid:
        "禁止使用清代辫发、唐代华丽装束或其他朝代错配元素。",
      stageRule:
        "贫寒时期、征战时期和称帝时期可以换场景与年龄，但必须保留同一人物识别度。",
      ...shared
    };
  }

  // 其他历史人物默认配置（修复：确保包含所有必要字段）
  return {
    figureRoute: "historical-figure",
    dynasty: "对应朝代",
    identity: topic.topic,
    appearance: "优先锁定该人物所属朝代、身份、发式、脸型和人物气质，不可只画成泛古风角色。",
    attire: "服饰、冠饰、器物、建筑和场景都要服从该人物所属时代的真实语汇。",
    avoid: "禁止跨朝代错配，禁止同一人物频繁变脸变服饰。",
    stageRule: "只允许随年龄和事件变化做合理调整，不允许人物识别度断裂。",
    ...shared
  };
}

// ==================== 主题归一化 ====================

function resolveStyleAnchor(item, template, themeFamily) {
  return (
    item.style_anchor ||
    item.styleAnchor ||
    template.themeFamilyStyleAnchors?.[themeFamily] ||
    template.styleAnchor ||
    ""
  );
}

function resolveSceneWorld(item, template, themeFamily) {
  return (
    item.scene_world ||
    item.sceneWorld ||
    template.themeFamilySceneWorlds?.[themeFamily] ||
    ""
  );
}

function resolveStylePrefix(item, template, themeFamily, ratio, styleAnchor) {
  const base =
    item.style_prefix ||
    item.stylePrefix ||
    template.themeFamilyStylePrefixes?.[themeFamily] ||
    template.stylePrefix ||
    "";
  const withRatio = base.replaceAll("{ratio}", ratio);
  if (withRatio.includes(styleAnchor) || !styleAnchor) {
    return withRatio;
  }
  return `${withRatio} 视觉锚点为${styleAnchor}。`;
}

function normalizeTopic(item, template) {
  const themeFamily = item.theme_family || item.themeFamily || "general-knowledge";
  const ratio = item.ratio || template.defaultRatio || "16:9";
  const styleAnchor = resolveStyleAnchor(item, template, themeFamily);
  const subject = item.subject || template.defaultSubject || "general";
  const allowEnglishText = Boolean(
    item.allow_english_text ??
    item.allowEnglishText ??
    template.allowEnglishText ??
    subject === "english"
  );

  // 构建主题对象
  const topicType = item.topic_type || item.topicType || "concept";
  const topicObj = {
    topic: item.topic,
    themeFamily,
    topicType,
    subject,
    audience: item.audience || "通用学习者",
    teachingGoal: item.teaching_goal || item.teachingGoal || `帮助学习者理解"${item.topic}"`,
    knowledgePoints: item.knowledge_points || item.knowledgePoints || []
  };

  // 推断历史人物档案（仅限真正的人物传记类，事件/时期类不生成）
  let historicalProfile = null;
  if ((themeFamily === "historical-figures" || themeFamily === "knowledge-humanities") && topicType === "biography") {
    historicalProfile = item.historical_figure_profile ||
      item.historicalFigureProfile ||
      inferHistoricalFigureProfile(topicObj);
  }

  return {
    topic: item.topic,
    domain: item.domain || template.defaultDomain || "education",
    themeFamily,
    topicType,
    subject,
    audience: item.audience || "通用学习者",
    gradeBand: item.grade_band || item.gradeBand || "general-public",
    cognitiveLevel: item.cognitive_level || item.cognitiveLevel || "introductory",
    chapterCount: Number(item.chapter_count || item.chapterCount || 10),
    ratio,
    resolution: item.resolution || template.defaultResolution || "4K",
    styleKeywords: item.style_keywords || item.styleKeywords || ["课堂课件"],
    teachingGoal: topicObj.teachingGoal,
    knowledgePoints: topicObj.knowledgePoints,
    interactionMode: item.interaction_mode || item.interactionMode || "questioning",
    assessmentNeed: item.assessment_need || item.assessmentNeed || "summary",
    styleAnchor,
    sceneWorld: resolveSceneWorld(item, template, themeFamily),
    stylePrefix: resolveStylePrefix(item, template, themeFamily, ratio, styleAnchor),
    allowEnglishText,
    historicalFigureProfile: historicalProfile,
    deckStyleProfile: item.deck_style_profile || item.deckStyleProfile || inferDeckStyleProfile(topicObj),
    pagePlan: item.page_plan || item.pagePlan || null,
    mustInclude: item.must_include || [],
    mustAvoid: item.must_avoid || []
  };
}

// ==================== 页面角色构建 ====================

function buildPageRoles(topic, blueprint) {
  // 如果提供了自定义页面计划，使用它
  if (Array.isArray(topic.pagePlan) && topic.pagePlan.length > 0) {
    return topic.pagePlan.map((page, index) => ({
      pageType: page.pageType || page.page_type || "B",
      role: page.role || `custom-${index + 1}`,
      label: page.label || page.title || `第${index + 1}页`,
      intent: page.intent || "承载当前页面的核心信息",
      customTitle: page.title || "",
      contentTask: page.contentTask || page.content_task || "",
      layoutGuidance: page.layoutGuidance || page.layout_guidance || "",
      visualFocus: page.visualFocus || page.visual_focus || "",
      modelSafety: page.modelSafety || page.model_safety || ""
    }));
  }

  const chapterCount = topic.chapterCount;
  
  // 如果请求页数少于等于母板页数，直接截取
  if (chapterCount <= blueprint.length) {
    return blueprint.slice(0, chapterCount);
  }

  // 需要扩展页面
  const roles = [...blueprint];
  const extraCount = chapterCount - blueprint.length;
  
  // 在合适的位置插入额外页面（默认在"示例"页后，如果没有则在第6页后）
  const exampleIndex = roles.findIndex((item) => item.role === "example");
  const insertIndex = exampleIndex >= 0 ? exampleIndex : Math.min(6, roles.length - 1);

  for (let i = 0; i < extraCount; i += 1) {
    roles.splice(insertIndex + i, 0, {
      role: `concept-extra-${i + 1}`,
      pageType: "B",
      label: "拓展讲解",
      intent: `补充解释第${i + 4}个核心内容`
    });
  }

  return roles;
}

// ==================== 提示词构建 ====================

function buildPrompt(topic, page, template) {
  const styleText = topic.styleKeywords.join("、");
  const subjectLabel = template.subjectMappings?.[topic.subject] || topic.subject || "通用";
  const stylePrefix = topic.stylePrefix || "";
  
  const base = template.promptScaffold.base
    .replaceAll("{subjectLabel}", subjectLabel)
    .replaceAll("{topic}", topic.topic)
    .replaceAll("{pageType}", displayValue("pageType", page.pageType || "B"))
    .replaceAll("{roleLabel}", page.label)
    .replaceAll("{intent}", page.intent)
    .replaceAll("{styleText}", styleText);

  const visualRules = template.promptScaffold.visualRules.join("；");
  const includeLine = topic.mustInclude.length ? `必须包含：${topic.mustInclude.join("、")}。` : "";
  const avoidLine = [...template.promptScaffold.negativeConstraints, ...topic.mustAvoid].length
    ? `避免：${[...template.promptScaffold.negativeConstraints, ...topic.mustAvoid].join("、")}。`
    : "";
  const clarityLine = `全中文提示词，画面比例 ${topic.ratio}，${topic.resolution}及以上清晰度，文字清晰可读、无错字、无乱码。`;
  const languageGuardLine = topic.allowEnglishText
    ? "如本页需要出现英文，必须只出现与教学目标直接相关的规范英文，不要混入无意义英文装饰或随机英文词。"
    : "除非用户明确要求，否则画面中禁止出现任何英文单词、英文字母、拉丁字形、英文标题、英文装饰字或随机英文字符；如页面需要可见文字，一律使用中文。";
  const knowledgeLine = topic.knowledgePoints.length ? `核心知识点包括：${topic.knowledgePoints.join("、")}。` : "";
  const familyLine = `本套内容属于${displayValue("themeFamily", topic.themeFamily)}，页面任务属于${displayValue("topicType", topic.topicType)}表达。`;
  const audienceLine = `学习对象为${topic.audience}，适用阶段为${displayValue("gradeBand", topic.gradeBand)}，认知层级为${displayValue("cognitiveLevel", topic.cognitiveLevel)}。`;
  const modeLine = `互动方式以${displayValue("interactionMode", topic.interactionMode)}为主，最终页面需要服务${displayValue("assessmentNeed", topic.assessmentNeed)}。`;
  const worldLine = topic.sceneWorld ? `画面世界观为${topic.sceneWorld}。` : "";
  const anchorLine = topic.styleAnchor ? `视觉锚点为${topic.styleAnchor}。` : "";
  const contentTaskLine = page.contentTask ? `本页内容任务是：${page.contentTask}。` : "";
  const layoutLine = page.layoutGuidance ? `布局要求：${page.layoutGuidance}。` : "";
  const focusLine = page.visualFocus ? `画面重点：${page.visualFocus}。` : "";
  const safetyLine = page.modelSafety ? `额外约束：${page.modelSafety}。` : "";
  
  const historicalFactLine = topic.historicalFigureProfile
    ? `这是历史教学题材，人物事实卡如下：人物为${topic.historicalFigureProfile.identity}，所属朝代为${topic.historicalFigureProfile.dynasty}，形象要求为${topic.historicalFigureProfile.appearance}，服饰要求为${topic.historicalFigureProfile.attire}，阶段规则为${topic.historicalFigureProfile.stageRule}，禁令为${topic.historicalFigureProfile.avoid}。`
    : "";
  
  const consistencyLine = topic.historicalFigureProfile?.consistencyMethod
    ? `人物一致性规则：${topic.historicalFigureProfile.consistencyMethod} ${topic.historicalFigureProfile.usageRule || ""}`
    : "";
  
  const deckStyleLine = topic.deckStyleProfile
    ? `本套课件的风格档案是"${topic.deckStyleProfile.name}"，主色体系为${topic.deckStyleProfile.palette}，装饰语汇为${topic.deckStyleProfile.motifs}，画面材质偏向${topic.deckStyleProfile.texture}，套内统一规则是：${topic.deckStyleProfile.consistency}，页间变化方式是：${topic.deckStyleProfile.variation}。`
    : "";

  return `${stylePrefix} ${base} ${familyLine}${audienceLine}教学目标是${topic.teachingGoal}。${knowledgeLine}${modeLine}${anchorLine}${worldLine}${deckStyleLine}${historicalFactLine}${consistencyLine}${contentTaskLine}${layoutLine}${focusLine}${visualRules}。${clarityLine}${languageGuardLine}${safetyLine}${includeLine}${avoidLine}`.trim();
}

function buildTitle(topic, page, index) {
  if (page.customTitle) {
    return page.customTitle;
  }
  if (index === 0) {
    return `${topic.topic}：课程开启`;
  }
  return `${topic.topic} · ${page.label}`;
}

function extractRoleIndex(role) {
  const matched = String(role).match(/(\d+)/);
  return matched ? Number(matched[1]) : null;
}

function buildContentTask(topic, page, totalPages) {
  if (page.contentTask) {
    return page.contentTask;
  }

  const firstPoint = topic.knowledgePoints[0] || topic.topic;
  const secondPoint = topic.knowledgePoints[1] || firstPoint;
  const role = String(page.role);
  const label = page.label || page.role;
  const roleIndex = extractRoleIndex(role);

  if (role === "cover") {
    return `围绕"${topic.topic}"建立整套课件的第一印象，只突出主题氛围和主标题空间，不展开细节知识`;
  }
  if (role === "goal") {
    return `为"${topic.topic}"预留清晰目标区，适合后期叠加3到4条学习目标，突出本课将要学会的内容`;
  }
  if (role.includes("author") || role === "background") {
    return `介绍"${topic.topic}"相关的人物、作者、时代背景或基本概况，为后续讲解建立认知起点`;
  }
  if (role === "lesson-context") {
    return `通过贴近学生的生活化情境，引出"${topic.topic}"的数学问题或学习需求`;
  }
  if (role.startsWith("text-reading")) {
    return `呈现"${topic.topic}"的内容场景，服务朗读或整体感知，帮助学生先建立画面感`;
  }
  if (role.startsWith("story-")) {
    return `围绕"${topic.topic}"的故事推进，具体讲清这一阶段发生了什么以及为什么重要`;
  }
  if (role.startsWith("concept-") || role.startsWith("core-")) {
    const point = topic.knowledgePoints[Math.max((roleIndex || 1) - 1, 0)] || firstPoint;
    return `聚焦讲清"${point}"这个核心知识点，让学生一眼看出本页只讲这一个重点`;
  }
  if (role === "visual-model") {
    return `把"${firstPoint}"转成清晰可见的图形、表格、坐标或模型，帮助理解抽象内容`;
  }
  if (role.startsWith("worked-example")) {
    const point = topic.knowledgePoints[Math.max((roleIndex || 1) - 1, 0)] || firstPoint;
    return `围绕"${point}"展示一道代表性例题或示例，突出步骤、方法和思考顺序`;
  }
  if (role === "common-mistake") {
    return `指出"${topic.topic}"里最容易犯的错误，并让纠正思路一眼就能看懂`;
  }
  if (role.startsWith("practice")) {
    return `围绕"${topic.topic}"安排练习或变式任务，画面服务练习承载，不喧宾夺主`;
  }
  if (role === "comparison") {
    return `对比"${firstPoint}"和"${secondPoint}"或两种方法、两类对象之间的差异与联系`;
  }
  if (role === "interaction" || role === "brainstorm") {
    return `围绕"${topic.topic}"提出一个课堂互动问题，让学生能够观察、提问、讨论或发散思考`;
  }
  if (role === "summary" || role === "lesson-summary") {
    return `回顾"${topic.topic}"最关键的知识、方法或道理，适合后期叠加结论和金句`;
  }
  if (role === "homework" || role === "extension") {
    return `为"${topic.topic}"预留课后任务、延伸阅读或拓展思考区域，信息要清楚有层次`;
  }
  if (role === "ending") {
    return `作为整套课件的结束页，形成收束感和余韵，只保留简洁的结束语空间`;
  }
  if (label && label !== role) {
    return `围绕"${label}"这一页的主题内容展开，确保本页只讲这一项核心信息`;
  }
  return `围绕"${topic.topic}"当前页的核心内容展开，让本页承担明确、单一、可感知的知识任务`;
}

function resolvePageTypeRule(page, template) {
  const type = page.pageType || "B";
  // 模板可以按学科改写页型文案，避免古诗、历史事件被套上小说式"情节张力"措辞
  return template?.pageTypeRules?.[type] || PAGE_TYPE_RULES[type] || {};
}

function buildLayoutGuidance(page, template) {
  return page.layoutGuidance || resolvePageTypeRule(page, template).layoutGuidance || "";
}

function buildVisualFocus(page, template) {
  return page.visualFocus || resolvePageTypeRule(page, template).visualFocus || "";
}

function buildModelSafety(page, template) {
  return page.modelSafety || resolvePageTypeRule(page, template).modelSafety || "";
}

// ==================== 课件构建 ====================

function buildDeck(topic, template) {
  const pageRoles = buildPageRoles(topic, template.pageRoleBlueprint);
  const pages = pageRoles.map((rawPage, index) => {
    const page = {
      pageNumber: index + 1,
      role: rawPage.role,
      label: rawPage.label || rawPage.role,
      pageType: rawPage.pageType || "B",
      title: buildTitle(topic, rawPage, index),
      intent: rawPage.intent,
      contentTask: buildContentTask(topic, rawPage, pageRoles.length),
      layoutGuidance: buildLayoutGuidance(rawPage, template),
      visualFocus: buildVisualFocus(rawPage, template),
      modelSafety: buildModelSafety(rawPage, template)
    };
    return {
      ...page,
      prompt: buildPrompt(topic, page, template)
    };
  });

  return {
    topic: topic.topic,
    domain: topic.domain,
    themeFamily: topic.themeFamily,
    topicType: topic.topicType,
    subject: topic.subject,
    audience: topic.audience,
    gradeBand: topic.gradeBand,
    cognitiveLevel: topic.cognitiveLevel,
    chapterCount: topic.chapterCount,
    ratio: topic.ratio,
    resolution: topic.resolution,
    styleKeywords: topic.styleKeywords,
    teachingGoal: topic.teachingGoal,
    knowledgePoints: topic.knowledgePoints,
    interactionMode: topic.interactionMode,
    assessmentNeed: topic.assessmentNeed,
    styleAnchor: topic.styleAnchor,
    sceneWorld: topic.sceneWorld,
    stylePrefix: topic.stylePrefix || "",
    allowEnglishText: topic.allowEnglishText,
    historicalFigureProfile: topic.historicalFigureProfile,
    deckStyleProfile: topic.deckStyleProfile,
    globalStyleDNA: template.globalStyleDNA,
    negativeConstraints: template.promptScaffold.negativeConstraints,
    pages
  };
}

// ==================== Markdown 输出 ====================

function deckToMarkdown(deck) {
  const lines = [
    `# ${deck.topic}`,
    "",
    `- 品类：${displayValue("domain", deck.domain)}`,
    `- 主题家族：${displayValue("themeFamily", deck.themeFamily)}`,
    `- 主题类型：${displayValue("topicType", deck.topicType)}`,
    `- 学科：${displayValue("subject", deck.subject)}`,
    `- 适用对象：${deck.audience}`,
    `- 学段：${displayValue("gradeBand", deck.gradeBand)}`,
    `- 认知层级：${displayValue("cognitiveLevel", deck.cognitiveLevel)}`,
    `- 页数：${deck.chapterCount}`,
    `- 比例：${deck.ratio}`,
    `- 清晰度：${deck.resolution}`,
    `- 文字语言规则：${deck.allowEnglishText ? "允许按需出现英文" : "默认仅允许中文可见文字"}`,
    `- 风格关键词：${deck.styleKeywords.join(" / ")}`,
    `- 教学目标：${deck.teachingGoal}`,
    `- 互动方式：${displayValue("interactionMode", deck.interactionMode)}`,
    `- 结果要求：${displayValue("assessmentNeed", deck.assessmentNeed)}`,
    "",
    "## 全局视觉规则",
    ""
  ];

  if (deck.knowledgePoints.length) {
    lines.push("## 核心知识点", "");
    for (const item of deck.knowledgePoints) {
      lines.push(`- ${item}`);
    }
    lines.push("");
  }

  if (deck.styleAnchor) {
    lines.push("## 风格锚点", "", deck.styleAnchor, "");
  }

  if (deck.sceneWorld) {
    lines.push("## 画面世界观", "", deck.sceneWorld, "");
  }

  if (deck.deckStyleProfile) {
    lines.push("## 套级风格档案", "");
    lines.push(`- 风格名称：${deck.deckStyleProfile.name}`);
    lines.push(`- 主色体系：${deck.deckStyleProfile.palette}`);
    lines.push(`- 装饰语汇：${deck.deckStyleProfile.motifs}`);
    lines.push(`- 画面材质：${deck.deckStyleProfile.texture}`);
    lines.push(`- 套内统一规则：${deck.deckStyleProfile.consistency}`);
    lines.push(`- 页间变化方式：${deck.deckStyleProfile.variation}`);
    lines.push("");
  }

  if (deck.historicalFigureProfile) {
    lines.push("## 人物事实卡", "");
    lines.push(`- 子模型：${deck.historicalFigureProfile.figureRoute}`);
    lines.push(`- 朝代：${deck.historicalFigureProfile.dynasty}`);
    lines.push(`- 人物：${deck.historicalFigureProfile.identity}`);
    lines.push(`- 形象要求：${deck.historicalFigureProfile.appearance}`);
    lines.push(`- 服饰要求：${deck.historicalFigureProfile.attire}`);
    lines.push(`- 阶段规则：${deck.historicalFigureProfile.stageRule}`);
    lines.push(`- 禁令：${deck.historicalFigureProfile.avoid}`);
    if (deck.historicalFigureProfile.consistencyMethod) {
      lines.push(`- 一致性规则：${deck.historicalFigureProfile.consistencyMethod}`);
    }
    lines.push("");
  }

  for (const item of deck.globalStyleDNA) {
    lines.push(`- ${item}`);
  }

  lines.push("", "## 通用风格前缀", "", deck.stylePrefix, "", "## 负面约束", "");
  for (const item of deck.negativeConstraints) {
    lines.push(`- ${item}`);
  }

  lines.push("", "## 页面方案", "");

  for (const page of deck.pages) {
    lines.push(`### 第${page.pageNumber}页｜${page.title}`);
    lines.push(`- 页面类型：${displayValue("pageType", page.pageType)}`);
    lines.push(`- 页面功能：${page.label}`);
    lines.push(`- 页面意图：${page.intent}`);
    lines.push(`- 页面内容任务：${page.contentTask}`);
    lines.push(`- 布局说明：${page.layoutGuidance}`);
    lines.push(`- 画面重点：${page.visualFocus}`);
    lines.push(`- 模型防呆约束：${page.modelSafety}`);
    lines.push(`- 提示词：${page.prompt}`);
    lines.push("");
  }

  return lines.join("\n");
}

// ==================== 主程序 ====================

async function loadJson(filePath) {
  const content = await readFile(filePath, "utf8");
  return JSON.parse(content);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  
  // 验证必要参数
  if (!args.template || !args.batch || !args["out-dir"]) {
    console.error("❌ 错误：缺少必要参数");
    console.error("");
    console.error("使用方法:");
    console.error("  node ./scripts/generate-batch.mjs --template <file> --batch <file> --out-dir <dir>");
    console.error("");
    console.error("示例:");
    console.error("  node ./scripts/generate-batch.mjs \\");
    console.error("    --template ./examples/sima-guang-template.json \\");
    console.error("    --batch ./examples/batch-topics.json \\");
    console.error("    --out-dir ./output");
    process.exit(1);
  }

  // 加载模板和批量主题
  let template;
  let batch;
  
  try {
    template = await loadJson(args.template);
    console.log(`✅ 已加载模板: ${args.template}`);
  } catch (error) {
    console.error(`❌ 加载模板失败: ${error.message}`);
    process.exit(1);
  }

  try {
    batch = await loadJson(args.batch);
    console.log(`✅ 已加载主题列表: ${args.batch}`);
  } catch (error) {
    console.error(`❌ 加载主题列表失败: ${error.message}`);
    process.exit(1);
  }

  if (!Array.isArray(batch) || batch.length === 0) {
    console.error("❌ 错误: 批量文件必须是非空的 JSON 数组");
    process.exit(1);
  }

  // 创建输出目录
  try {
    await mkdir(args["out-dir"], { recursive: true });
    console.log(`✅ 输出目录就绪: ${args["out-dir"]}`);
  } catch (error) {
    console.error(`❌ 创建输出目录失败: ${error.message}`);
    process.exit(1);
  }

  console.log("");
  console.log(`🚀 开始生成 ${batch.length} 个主题的 PPT 提示词...`);
  console.log("");

  // 统计信息
  let successCount = 0;
  let errorCount = 0;
  const errors = [];

  // 批量处理
  for (let i = 0; i < batch.length; i++) {
    const rawTopic = batch[i];
    
    // 显示进度
    showProgress(i + 1, batch.length, rawTopic.topic || "(未命名)");

    // 验证主题
    if (!rawTopic.topic) {
      console.error(`  ⚠️  跳过第 ${i + 1} 个条目: 缺少主题名称`);
      errorCount++;
      errors.push({ index: i + 1, topic: "(未命名)", error: "缺少主题名称" });
      continue;
    }

    try {
      // 归一化主题
      const topic = normalizeTopic(rawTopic, template);
      
      // 构建课件
      const deck = buildDeck(topic, template);
      
      // 生成文件名
      const baseName = sanitizeFileName(topic.topic);
      const mdPath = path.join(args["out-dir"], `${baseName}.md`);
      const jsonPath = path.join(args["out-dir"], `${baseName}.json`);
      
      // 写入文件
      await writeFile(mdPath, `${deckToMarkdown(deck)}\n`, "utf8");
      await writeFile(jsonPath, `${JSON.stringify(deck, null, 2)}\n`, "utf8");
      
      successCount++;
    } catch (error) {
      console.error(`  ❌ 生成失败 "${rawTopic.topic}": ${error.message}`);
      errorCount++;
      errors.push({ index: i + 1, topic: rawTopic.topic, error: error.message });
    }
  }

  // 输出总结
  console.log("");
  console.log("=".repeat(50));
  console.log("📊 生成完成！");
  console.log("=".repeat(50));
  console.log(`✅ 成功: ${successCount} 个主题`);
  console.log(`❌ 失败: ${errorCount} 个主题`);
  console.log(`📁 输出目录: ${args["out-dir"]}`);
  
  if (errors.length > 0) {
    console.log("");
    console.log("⚠️  错误详情:");
    for (const err of errors) {
      console.log(`   - 第${err.index}个 "${err.topic}": ${err.error}`);
    }
  }
  
  console.log("");
  console.log("💡 提示: 每个主题生成了 .md（阅读版）和 .json（数据版）两个文件");
}

// 运行主程序
main().catch((error) => {
  console.error("❌ 程序异常:", error instanceof Error ? error.message : String(error));
  process.exit(1);
});

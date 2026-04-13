# Page Role Mappings

页面角色映射系统 - 解决跨学科迁移时的页面角色错配问题

## 核心原则

**不再使用单一的 pageRoleBlueprint，而是按 theme_family + topic_type 动态选择页面角色序列。**

---

## 通用页面角色库（Universal Page Roles）

所有主题都可用的基础页面角色：

| 角色代码 | 角色名称 | 说明 | 适用场景 |
|----------|----------|------|----------|
| `cover` | 封面 | 建立主题氛围 | 所有主题 |
| `goal` | 学习目标 | 展示本课学习目标 | 所有主题 |
| `ending` | 封底 | 形成收束 | 所有主题 |
| `summary` | 总结 | 核心知识回顾 | 所有主题 |
| `homework` | 课后任务 | 布置练习或延伸 | 所有主题 |
| `interaction` | 互动环节 | 提问、讨论、练习 | 所有主题 |

---

## 学科专用页面角色（Subject-Specific Roles）

### 语文/英语文学类专用

| 角色代码 | 角色名称 | 说明 |
|----------|----------|------|
| `author-background` | 作者与背景 | 介绍作者生平、创作背景 |
| `text-reading` | 文本朗读 | 课文/文本内容呈现 |
| `vocabulary` | 字词学习 | 生字、新词、语法点 |
| `writing-guide` | 书写指导 | 写字方法、笔顺、格式 |
| `text-analysis` | 文本分析 | 段落分析、修辞手法 |
| `character-analysis` | 人物分析 | 人物形象、品质分析 |

### 数学专用

| 角色代码 | 角色名称 | 说明 |
|----------|----------|------|
| `concept-intro` | 概念引入 | 从生活实例引入数学概念 |
| `concept-definition` | 概念定义 | 精确的数学定义 |
| `formula-derivation` | 公式推导 | 算理、公式推导过程 |
| `example-demo` | 例题演示 | 标准解题步骤 |
| `visual-representation` | 可视化表达 | 图形、图表、数形结合 |
| `common-mistakes` | 常见误区 | 易错点、典型错误 |
| `practice-exercise` | 练习巩固 | 分层练习题 |

### 英语语言类专用

| 角色代码 | 角色名称 | 说明 |
|----------|----------|------|
| `vocabulary-new` | 新词学习 | 单词、短语、发音 |
| `pattern-structure` | 句型结构 | 语法结构、句型框架 |
| `dialogue-scene` | 对话情境 | 交际场景、角色对话 |
| `listening-input` | 听力输入 | 听力材料、语音示范 |
| `pronunciation` | 语音指导 | 发音规则、语调 |
| `cultural-note` | 文化注释 | 相关文化背景 |

### 科学/理化专用

| 角色代码 | 角色名称 | 说明 |
|----------|----------|------|
| `phenomenon` | 现象展示 | 自然现象、实验现象 |
| `experiment-setup` | 实验装置 | 实验器材、装置图 |
| `experiment-procedure` | 实验步骤 | 操作流程 |
| `experiment-result` | 实验结果 | 数据、观察记录 |
| `principle-explanation` | 原理解释 | 科学原理阐释 |
| `real-world-application` | 实际应用 | 生活中的应用 |

### 历史/人物专用

| 角色代码 | 角色名称 | 说明 |
|----------|----------|------|
| `historical-context` | 历史背景 | 时代背景、社会环境 |
| `figure-profile` | 人物简介 | 基本信息、身份 |
| `timeline` | 时间线 | 生平或事件时间轴 |
| `key-events` | 关键事件 | 重要历史事件 |
| `historical-impact` | 历史影响 | 意义、评价 |

### 自然/生物/地理专用

| 角色代码 | 角色名称 | 说明 |
|----------|----------|------|
| `classification` | 分类介绍 | 物种/地理分类 |
| `habitat-environment` | 栖息环境 | 生存环境、地理特征 |
| `life-cycle` | 生命周期 | 生长阶段、演变过程 |
| `ecosystem` | 生态系统 | 生态关系、食物链 |
| `adaptation` | 适应特征 | 结构适应、功能适应 |
| `observation-guide` | 观察指导 | 观察方法、要点 |

### 运动/体育专用

| 角色代码 | 角色名称 | 说明 |
|----------|----------|------|
| `sport-intro` | 项目简介 | 运动项目介绍 |
| `rules` | 规则说明 | 比赛规则、裁判法 |
| `skills-breakdown` | 技术分解 | 动作要领、分解步骤 |
| `movement-demo` | 动作示范 | 标准动作展示 |
| `training-drills` | 练习方法 | 训练方法、练习步骤 |
| `safety-notes` | 安全注意 | 安全事项、防护 |
| `tactical-awareness` | 战术意识 | 战术配合、比赛意识 |

---

## 页面角色序列模板（Page Role Sequences）

### 语文课文故事类（Story-Based Chinese Lesson）

**适用**: 语文课文、故事类文本
**页数**: 默认20页

```json
{
  "sequence": [
    { "page": 1, "role": "cover", "type": "A" },
    { "page": 2, "role": "goal", "type": "D" },
    { "page": 3, "role": "author-background", "type": "B" },
    { "page": 4, "role": "text-reading", "type": "C", "label": "课文呈现（上）" },
    { "page": 5, "role": "text-reading", "type": "C", "label": "课文呈现（下）" },
    { "page": 6, "role": "story-start", "type": "B", "label": "故事起因" },
    { "page": 7, "role": "story-development", "type": "B", "label": "故事发展" },
    { "page": 8, "role": "story-climax", "type": "A", "label": "故事高潮" },
    { "page": 9, "role": "story-resolution", "type": "C", "label": "故事结局" },
    { "page": 10, "role": "vocabulary", "type": "D", "label": "字词学习（一）" },
    { "page": 11, "role": "vocabulary", "type": "D", "label": "字词学习（二）" },
    { "page": 12, "role": "writing-guide", "type": "D", "label": "书写指导" },
    { "page": 13, "role": "character-analysis", "type": "B", "label": "人物分析" },
    { "page": 14, "role": "text-analysis", "type": "B", "label": "文本分析" },
    { "page": 15, "role": "interaction", "type": "E", "label": "思考讨论" },
    { "page": 16, "role": "comparison", "type": "B", "label": "对比思考" },
    { "page": 17, "role": "summary", "type": "F", "label": "主题总结" },
    { "page": 18, "role": "homework", "type": "D", "label": "课后作业" },
    { "page": 19, "role": "extra-reading", "type": "B", "label": "拓展阅读" },
    { "page": 20, "role": "ending", "type": "A" }
  ]
}
```

### 语文古诗词类（Poetry Appreciation）

**适用**: 古诗词、现代诗鉴赏
**页数**: 默认12-15页

```json
{
  "sequence": [
    { "page": 1, "role": "cover", "type": "A" },
    { "page": 2, "role": "goal", "type": "D" },
    { "page": 3, "role": "author-background", "type": "B", "label": "诗人简介" },
    { "page": 4, "role": "historical-context", "type": "B", "label": "创作背景" },
    { "page": 5, "role": "text-reading", "type": "C", "label": "原诗呈现" },
    { "page": 6, "role": "vocabulary", "type": "D", "label": "字词释义" },
    { "page": 7, "role": "text-analysis", "type": "C", "label": "诗句解读" },
    { "page": 8, "role": "visual-representation", "type": "C", "label": "意境想象" },
    { "page": 9, "role": "interaction", "type": "E", "label": "赏析讨论" },
    { "page": 10, "role": "summary", "type": "F", "label": "主旨情感" },
    { "page": 11, "role": "homework", "type": "D", "label": "背诵默写" },
    { "page": 12, "role": "ending", "type": "A" }
  ]
}
```

### 数学概念课类（Math Concept Lesson）

**适用**: 数学概念、定理、公式教学
**页数**: 默认12-15页

```json
{
  "sequence": [
    { "page": 1, "role": "cover", "type": "A" },
    { "page": 2, "role": "goal", "type": "D" },
    { "page": 3, "role": "concept-intro", "type": "B", "label": "情境导入" },
    { "page": 4, "role": "concept-definition", "type": "D", "label": "概念定义" },
    { "page": 5, "role": "visual-representation", "type": "C", "label": "图形直观" },
    { "page": 6, "role": "formula-derivation", "type": "B", "label": "公式推导" },
    { "page": 7, "role": "example-demo", "type": "B", "label": "例题精讲" },
    { "page": 8, "role": "example-demo", "type": "B", "label": "变式练习" },
    { "page": 9, "role": "common-mistakes", "type": "E", "label": "易错提醒" },
    { "page": 10, "role": "interaction", "type": "E", "label": "探究活动" },
    { "page": 11, "role": "practice-exercise", "type": "D", "label": "巩固练习" },
    { "page": 12, "role": "summary", "type": "F", "label": "知识梳理" },
    { "page": 13, "role": "homework", "type": "D", "label": "课后作业" },
    { "page": 14, "role": "ending", "type": "A" }
  ]
}
```

### 英语语言课类（English Language Lesson）

**适用**: 英语词汇、语法、对话教学
**页数**: 默认12-15页

```json
{
  "sequence": [
    { "page": 1, "role": "cover", "type": "A" },
    { "page": 2, "role": "goal", "type": "D" },
    { "page": 3, "role": "vocabulary-new", "type": "B", "label": "新词学习" },
    { "page": 4, "role": "pronunciation", "type": "D", "label": "语音训练" },
    { "page": 5, "role": "pattern-structure", "type": "D", "label": "句型结构" },
    { "page": 6, "role": "dialogue-scene", "type": "C", "label": "对话情境（一）" },
    { "page": 7, "role": "dialogue-scene", "type": "C", "label": "对话情境（二）" },
    { "page": 8, "role": "listening-input", "type": "C", "label": "听力输入" },
    { "page": 9, "role": "interaction", "type": "E", "label": "角色扮演" },
    { "page": 10, "role": "cultural-note", "type": "B", "label": "文化小贴士" },
    { "page": 11, "role": "practice-exercise", "type": "D", "label": "巩固练习" },
    { "page": 12, "role": "summary", "type": "F", "label": "知识总结" },
    { "page": 13, "role": "homework", "type": "D", "label": "课后任务" },
    { "page": 14, "role": "ending", "type": "A" }
  ]
}
```

### 科学实验课类（Science Experiment Lesson）

**适用**: 物理、化学、科学实验
**页数**: 默认12-15页

```json
{
  "sequence": [
    { "page": 1, "role": "cover", "type": "A" },
    { "page": 2, "role": "goal", "type": "D" },
    { "page": 3, "role": "phenomenon", "type": "C", "label": "现象引入" },
    { "page": 4, "role": "question-hypothesis", "type": "E", "label": "提出问题" },
    { "page": 5, "role": "experiment-setup", "type": "B", "label": "实验器材" },
    { "page": 6, "role": "experiment-procedure", "type": "C", "label": "实验步骤" },
    { "page": 7, "role": "experiment-procedure", "type": "C", "label": "操作演示" },
    { "page": 8, "role": "experiment-result", "type": "B", "label": "实验现象" },
    { "page": 9, "role": "principle-explanation", "type": "B", "label": "原理解释" },
    { "page": 10, "role": "visual-representation", "type": "C", "label": "微观解释" },
    { "page": 11, "role": "real-world-application", "type": "B", "label": "生活应用" },
    { "page": 12, "role": "interaction", "type": "E", "label": "讨论拓展" },
    { "page": 13, "role": "summary", "type": "F", "label": "知识总结" },
    { "page": 14, "role": "homework", "type": "D", "label": "实验报告" },
    { "page": 15, "role": "ending", "type": "A" }
  ]
}
```

### 历史/人物传记类（Historical Figure Biography）

**适用**: 历史人物、名人传记
**页数**: 默认15-20页

```json
{
  "sequence": [
    { "page": 1, "role": "cover", "type": "A" },
    { "page": 2, "role": "goal", "type": "D" },
    { "page": 3, "role": "historical-context", "type": "B", "label": "时代背景" },
    { "page": 4, "role": "figure-profile", "type": "B", "label": "人物简介" },
    { "page": 5, "role": "timeline", "type": "C", "label": "生平时间线" },
    { "page": 6, "role": "key-events", "type": "C", "label": "早年经历" },
    { "page": 7, "role": "key-events", "type": "C", "label": "关键事件（一）" },
    { "page": 8, "role": "key-events", "type": "C", "label": "关键事件（二）" },
    { "page": 9, "role": "key-events", "type": "C", "label": "关键事件（三）" },
    { "page": 10, "role": "character-analysis", "type": "B", "label": "人物品质" },
    { "page": 11, "role": "comparison", "type": "B", "label": "对比分析" },
    { "page": 12, "role": "historical-impact", "type": "B", "label": "历史贡献" },
    { "page": 13, "role": "interaction", "type": "E", "label": "评价讨论" },
    { "page": 14, "role": "summary", "type": "F", "label": "人物评价" },
    { "page": 15, "role": "extra-reading", "type": "B", "label": "延伸阅读" },
    { "page": 16, "role": "ending", "type": "A" }
  ]
}
```

### 自然/生物观察类（Nature Observation）

**适用**: 动植物、生态系统、自然科普
**页数**: 默认12-15页

```json
{
  "sequence": [
    { "page": 1, "role": "cover", "type": "A" },
    { "page": 2, "role": "goal", "type": "D" },
    { "page": 3, "role": "classification", "type": "B", "label": "物种分类" },
    { "page": 4, "role": "habitat-environment", "type": "C", "label": "栖息环境" },
    { "page": 5, "role": "visual-representation", "type": "C", "label": "外形特征" },
    { "page": 6, "role": "life-cycle", "type": "C", "label": "生长过程" },
    { "page": 7, "role": "adaptation", "type": "B", "label": "适应特征" },
    { "page": 8, "role": "ecosystem", "type": "C", "label": "生态关系" },
    { "page": 9, "role": "observation-guide", "type": "D", "label": "观察方法" },
    { "page": 10, "role": "interaction", "type": "E", "label": "观察实践" },
    { "page": 11, "role": "real-world-application", "type": "B", "label": "保护意义" },
    { "page": 12, "role": "summary", "type": "F", "label": "知识总结" },
    { "page": 13, "role": "homework", "type": "D", "label": "观察记录" },
    { "page": 14, "role": "ending", "type": "A" }
  ]
}
```

### 体育运动技能类（Sports Skills Lesson）

**适用**: 体育技能、运动项目教学
**页数**: 默认12-15页

```json
{
  "sequence": [
    { "page": 1, "role": "cover", "type": "A" },
    { "page": 2, "role": "goal", "type": "D" },
    { "page": 3, "role": "sport-intro", "type": "B", "label": "项目简介" },
    { "page": 4, "role": "rules", "type": "D", "label": "基本规则" },
    { "page": 5, "role": "safety-notes", "type": "E", "label": "安全须知" },
    { "page": 6, "role": "skills-breakdown", "type": "C", "label": "技术分解（一）" },
    { "page": 7, "role": "skills-breakdown", "type": "C", "label": "技术分解（二）" },
    { "page": 8, "role": "movement-demo", "type": "C", "label": "动作示范" },
    { "page": 9, "role": "common-mistakes", "type": "B", "label": "常见错误" },
    { "page": 10, "role": "training-drills", "type": "D", "label": "练习方法" },
    { "page": 11, "role": "tactical-awareness", "type": "B", "label": "战术意识" },
    { "page": 12, "role": "interaction", "type": "E", "label": "实践练习" },
    { "page": 13, "role": "summary", "type": "F", "label": "要点回顾" },
    { "page": 14, "role": "homework", "type": "D", "label": "课后练习" },
    { "page": 15, "role": "ending", "type": "A" }
  ]
}
```

---

## 动态选择规则（Dynamic Selection Rules）

当用户请求生成PPT时，按以下流程选择页面角色序列：

### Step 1: 判断主题家族（theme_family）

| 用户输入关键词 | 对应 theme_family |
|----------------|-------------------|
| 语文、古诗、课文、文言文 | language-learning |
| 数学、算术、几何、代数 | math-thinking |
| 英语、英文、外语、单词 | language-learning (English mode) |
| 科学、物理、化学、实验 | science-principles |
| 恐龙、动物、植物、森林 | nature-observation |
| 天文、太空、宇宙、星球 | astronomy |
| 历史、人物、朝代、传记 | historical-figures |
| 体育、运动、球类、田径 | sports-skills |

### Step 2: 判断主题类型（topic_type）

| 用户输入特征 | 对应 topic_type |
|--------------|-----------------|
| 故事、叙事、小说情节 | story |
| 诗词、古诗、诗歌 | poem |
| 概念、定义、定理 | concept |
| 过程、步骤、实验 | process |
| 分类、种类、类型 | classification |
| 对比、比较、区别 | comparison |
| 人物、生平、传记 | biography |
| 事件、战役、改革 | event |

### Step 3: 选择页面角色序列

```
IF theme_family == "language-learning" AND topic_type == "story":
  使用 "语文课文故事类" 序列
  
IF theme_family == "language-learning" AND topic_type == "poem":
  使用 "语文古诗词类" 序列

IF theme_family == "math-thinking":
  使用 "数学概念课类" 序列
  
IF theme_family == "language-learning" AND 用户明确说"英语":
  使用 "英语语言课类" 序列
  
IF theme_family == "science-principles" AND topic_type == "process":
  使用 "科学实验课类" 序列

IF theme_family == "historical-figures":
  使用 "历史/人物传记类" 序列
  
IF theme_family == "nature-observation":
  使用 "自然/生物观察类" 序列
  
IF theme_family == "sports-skills":
  使用 "体育运动技能类" 序列
```

---

## 页面角色到提示词的转换规则

选定页面角色后，按以下规则生成具体提示词：

### 1. 标题与标签映射

每个角色代码对应一个默认标签，但可根据主题调整：

| 角色代码 | 默认标签 | 可替换标签示例 |
|----------|----------|----------------|
| `cover` | 封面 | 《主题》课件封面、课程导入 |
| `goal` | 学习目标 | 本课任务、学习重点 |
| `author-background` | 作者与背景 | 诗人简介、人物生平 |
| `concept-intro` | 情境导入 | 问题引入、生活实例 |
| `vocabulary-new` | 新词学习 | 单词学习、重点词汇 |

### 2. 意图描述映射

每个角色代码对应一个默认意图描述：

| 角色代码 | 默认意图 |
|----------|----------|
| `cover` | 建立主题氛围并引出课程 |
| `goal` | 展示本课学习目标与任务 |
| `author-background` | 介绍作者生平、创作背景或人物信息 |
| `concept-intro` | 通过生活情境引入核心概念 |
| `skills-breakdown` | 分解动作要领，讲解技术细节 |

### 3. 视觉风格映射

页面类型（A-F）决定视觉构图：

- **A型（封面型）**: 全出血主视觉 + 大标题叠加
- **B型（图文并排）**: 左图右文或镜像，适合讲解分析
- **C型（全图叙事）**: 强故事场景，底部文字条
- **D型（文字聚焦）**: 小型装饰插图 + 大文字区域
- **E型（互动引导）**: 中心问题 + 周围提示气泡
- **F型（总结升华）**: 图文均衡，适合收尾延伸

---

## 使用示例

### 示例1: 英语课程

**用户输入**: "给我做一套关于'Weather天气'的英语课PPT提示词"

**系统自动判断**:
- theme_family: "language-learning" (English mode)
- topic_type: "concept"
- 选用: "英语语言课类" 序列

**生成的页面结构**:
1. 封面（A型）
2. 学习目标（D型）
3. 天气词汇学习（B型）
4. 语音训练（D型）
5. 句型结构（D型）
6. 对话情境-问天气（C型）
7. 对话情境-回答天气（C型）
8. ...（不再出现"作者生平"或"古文"）

### 示例2: 数学课程

**用户输入**: "生成'分数的初步认识'数学课件提示词"

**系统自动判断**:
- theme_family: "math-thinking"
- topic_type: "concept"
- 选用: "数学概念课类" 序列

**生成的页面结构**:
1. 封面（A型）
2. 学习目标（D型）
3. 情境导入-分披萨（B型）← 不再是"作者介绍"
4. 概念定义-什么是分数（D型）
5. 图形直观-分数表示（C型）
6. ...（不再出现"生字学习"）

### 示例3: 体育课程

**用户输入**: "篮球运球技巧的教学PPT"

**系统自动判断**:
- theme_family: "sports-skills"
- topic_type: "process"
- 选用: "体育运动技能类" 序列

**生成的页面结构**:
1. 封面（A型）
2. 学习目标（D型）
3. 篮球项目简介（B型）
4. 基本规则（D型）
5. 安全须知（E型）
6. 运球技术分解（C型）
7. 动作示范（C型）
8. ...（不再出现"课文朗读"或"作者介绍"）

---

## 迁移检查清单

在使用本系统生成PPT提示词后，检查以下项目：

- [ ] 页面角色序列是否与主题家族匹配？
- [ ] 是否出现了该主题不应有的页面角色？（如数学出现"作者介绍"）
- [ ] 页面标签是否符合学科表达习惯？
- [ ] 意图描述是否符合页面功能？
- [ ] 视觉风格是否与主题调性一致？

---

## 与现有系统的整合

本页面角色映射系统应与以下文件配合使用：

1. `migratable-field-matrix.md` - 确定 theme_family 和 topic_type
2. `template-routing-engine.md` - 确定子模型和策略
3. `page-role-mappings.md`（本文件）- 确定具体页面角色序列
4. `output-schema.md` - 确定最终输出格式

整合流程:
```
用户输入 → 字段归一化 → 路由判断 → 页面角色选择 → 提示词生成 → 输出
            (Field Matrix)  (Routing)    (This File)      (Template)   (Schema)
```

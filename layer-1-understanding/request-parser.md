# Layer 1: 需求解析器 (Request Parser)

将任何形式的输入（模糊或具体）标准化成结构化的"生成指令"。

## 核心能力

- **输入模糊 → 自动补全**：从简短主题推断完整信息
- **输入具体 → 精确执行**：按用户明确要求处理
- **输入教材 → 批量拆解**：识别并提取多课内容

## 解析流程

```
用户输入 → 提取核心主题 → 推断domain/topic_type → 补全知识要点 → 结构化输出
```

## 字段标准化

### 必填字段（从输入提取）
| 字段 | 说明 | 示例 |
|------|------|------|
| `raw_input` | 用户原始输入 | "做一个《将进酒》的PPT" |
| `topic` | 核心主题 | "将进酒" |

### 自动推断字段（AI推理）

#### domain（领域）
```
textbook_subject    → 学科教育：语文/数学/英语/科学/历史...
interest_skill      → 兴趣技能：钢琴/围棋/绘画/舞蹈...
science_communication → 科普：动物/植物/天文/物理...
life_skill          → 生活技能：做饭/急救/理财/手工...
culture_humanity    → 人文：建筑/民俗/节日/艺术...
```

**推断规则：**
- 含"诗词/课文/文言文" → `textbook_subject` + `chinese`
- 含"恐龙/宇宙/动物/植物" → `science_communication`
- 含"钢琴/围棋/绘画" → `interest_skill`
- 含"春节/中秋/古建筑" → `culture_humanity`
- 含"做饭/急救/理财" → `life_skill`

#### topic_type（主题类型）
```
poem                → 诗词（将进酒、静夜思）
prose               → 散文/课文（司马光砸缸、大青树下的小学）
math_concept        → 数学概念（分数、方程、几何）
math_problem        → 数学问题（应用题、奥数）
science_topic       → 科学主题（恐龙、太阳系、化学反应）
historical_event    → 历史事件（鸦片战争、辛亥革命）
historical_figure   → 历史人物（秦始皇、李白）
skill_tutorial      → 技能教程（篮球运球、钢琴指法）
knowledge_exploration → 知识探索（动物分类、植物生长）
```

#### subject（学科）
```
chinese, math, english, science, history, geography
physics, chemistry, biology, politics, music, art, pe
```

#### grade_level（年级/难度）
```
preschool       → 学前
primary_1_3     → 小学低年级（1-3年级）
primary_4_6     → 小学高年级（4-6年级）
junior_high     → 初中（7-9年级）
senior_high     → 高中（10-12年级）
adult_general   → 成人通识
```

**推断规则：**
- 内容简单、字词基础 → `primary_1_3`
- 涉及复杂概念、文言文 → `junior_high`或`senior_high`
- 专业深度内容 → `adult_general`

### 可选字段（用户明确指定）

| 字段 | 说明 |
|------|------|
| `textbook_version` | 教材版本：人教版/苏教版/北师大版 |
| `chapter_count` | 页数（默认10页） |
| `style_keywords` | 风格：国风/现代/卡通/科技 |
| `special_requirements` | 特殊要求 |

## 解析示例

### 示例1：模糊输入

**输入：** "做一个《将进酒》的PPT"

**解析输出：**
```json
{
  "raw_input": "做一个《将进酒》的PPT",
  "topic": "将进酒",
  "domain": "textbook_subject",
  "topic_type": "poem",
  "subject": "chinese",
  "grade_level": "senior_high",
  "teaching_goal": "诗词鉴赏、情感体验、文学素养",
  "chapter_count": 10,
  "style_keywords": ["国风", "水墨", "大气"],
  "fact_check_needed": true,
  "knowledge_points": [
    "作者生平",
    "创作背景", 
    "诗词原文",
    "重点字词",
    "意境赏析",
    "艺术手法",
    "主题思想",
    "文学地位"
  ],
  "auto_inferred": {
    "author": "李白",
    "dynasty": "唐代",
    "poem_style": "豪放派",
    "confidence": "high"
  }
}
```

### 示例2：科普主题

**输入：** "做一个恐龙的科普PPT"

**解析输出：**
```json
{
  "raw_input": "做一个恐龙的科普PPT",
  "topic": "恐龙",
  "domain": "science_communication",
  "topic_type": "knowledge_exploration",
  "subject": "general_knowledge",
  "grade_level": "primary_4_6",
  "teaching_goal": "科学启蒙、激发好奇心、系统认知",
  "chapter_count": 12,
  "style_keywords": ["科学插图", "写实", "震撼"],
  "fact_check_needed": true,
  "knowledge_points": [
    "恐龙的定义与分类",
    "生活时代（三叠纪/侏罗纪/白垩纪）",
    "代表性恐龙",
    "生活习性",
    "灭绝原因",
    "化石发现",
    "与现代动物的关系"
  ]
}
```

### 示例3：具体输入

**输入：** "人教版小学三年级上册《司马光砸缸》，10页，国风，重点讲机智勇敢"

**解析输出：**
```json
{
  "raw_input": "人教版小学三年级上册《司马光砸缸》，10页，国风，重点讲机智勇敢",
  "topic": "司马光砸缸",
  "domain": "textbook_subject",
  "topic_type": "prose",
  "subject": "chinese",
  "textbook_version": "人教版",
  "grade_level": "primary_1_3",
  "teaching_goal": "品格教育、应急思维、文言文启蒙",
  "chapter_count": 10,
  "style_keywords": ["国风", "古典", "温暖"],
  "special_requirements": "重点讲机智勇敢",
  "fact_check_needed": true,
  "knowledge_points": [
    "故事背景",
    "人物介绍",
    "事件经过",
    "机智表现",
    "勇敢品质",
    "应急思维",
    "文言文原文",
    "现代启示"
  ]
}
```

### 示例4：兴趣技能

**输入：** "做一个篮球运球技巧的教学PPT"

**解析输出：**
```json
{
  "raw_input": "做一个篮球运球技巧的教学PPT",
  "topic": "篮球运球技巧",
  "domain": "interest_skill",
  "topic_type": "skill_tutorial",
  "subject": "pe",
  "grade_level": "primary_4_6",
  "teaching_goal": "技能培养、协调性训练、运动兴趣",
  "chapter_count": 10,
  "style_keywords": ["运动", "活力", "清晰示范"],
  "fact_check_needed": false,
  "knowledge_points": [
    "运球基本姿势",
    "原地运球",
    "行进间运球",
    "变向运球",
    "常见错误纠正",
    "练习方法"
  ]
}
```

## 模糊输入补全策略

当信息不足时，按以下优先级补全：

1. **主题名称识别**
   - 匹配已知诗词/课文库
   - 匹配常见科普主题
   - 匹配历史人名

2. **关键词推断**
   - "诗/词/文言文" → 语文 + 诗词
   - "分数/方程/几何" → 数学
   - "恐龙/宇宙/动物" → 科普
   - "秦始皇/李白" → 历史人物

3. **年级推断**
   - 内容深度分析
   - 语言复杂度评估
   - 概念抽象程度

4. **页数建议**
   - 诗词鉴赏：10-12页
   - 课文讲解：12-15页
   - 科普知识：10-12页
   - 技能教程：8-10页
   - 历史人物：12-16页

## 输出格式

解析完成后，输出标准化的JSON对象，供Layer 2（知识层）和Layer 3（生成层）使用。

```json
{
  "parsed_request": {
    "topic": "主题名称",
    "domain": "领域",
    "topic_type": "主题类型",
    "subject": "学科",
    "grade_level": "年级",
    "chapter_count": 10,
    "style_keywords": [],
    "teaching_goal": "教学目标",
    "knowledge_points": [],
    "fact_check_needed": true,
    "special_requirements": ""
  }
}
```

# Migratable Field Matrix

可迁移字段矩阵 - 将整个"教育与知识"品类拆分为可迁移字段

当一个主题进入此 skill 时，不要急于写提示词。首先将主题归一化到以下字段中，再开始生成。

## 1. 一级判断

先判断它属于哪一类：

| 类别 | 包含内容 |
|------|----------|
| `education-subject` | 语文、数学、英语、物理、化学、生物、历史、地理、政治、科学 |
| `education-general` | 课堂规范、作业习惯、安全教育、情绪教育、成长教育、劳动教育、活动课程 |
| `knowledge-nature` | 森林、植物、动物、昆虫、海洋、气候、生态、地质 |
| `knowledge-science` | 物理现象、化学反应、材料、能源、航天、天文、人体、工程 |
| `knowledge-humanities` | 文学常识、历史人物、文明故事、艺术鉴赏、传统文化、节日文化 |
| `knowledge-life` | 家居知识、健康常识、饮食营养、消费认知、职业认知、生活技能 |

只要属于上述任一类别，都视为"教育与知识品类"。

## 2. 核心可迁移字段

### A. Domain Fields（领域字段）

| 字段 | 说明 | 示例 |
|------|------|------|
| `domain` | 固定为 `education` 或 `knowledge` | education |
| `theme_family` | 主题家族 | language-learning, math-thinking, nature-observation |
| `topic` | 具体主题 | 司马光砸缸、静夜思、分数的初步认识、恐龙、太阳系 |
| `topic_type` | 主题类型 | story, poem, concept, process, comparison, classification |

### B. Audience Fields（受众字段）

| 字段 | 说明 | 示例 |
|------|------|------|
| `audience` | 受众描述 | 小学语文、初中科学、大众科普 |
| `grade_band` | 学段 | preschool, primary, middle-school, high-school, general-public |
| `cognitive_level` | 认知层级 | introductory, intermediate, advanced |

### C. Teaching Fields（教学字段）

| 字段 | 说明 | 示例 |
|------|------|------|
| `teaching_goal` | 教学目标 | 这套 PPT 最终要让用户理解什么 |
| `knowledge_points` | 核心知识点 | 2-6 个核心知识点 |
| `interaction_mode` | 互动方式 | none, questioning, exercise, discussion, experiment |
| `assessment_need` | 评估需求 | summary, homework, practice, test |

### D. Visual Fields（视觉字段）

| 字段 | 说明 | 示例 |
|------|------|------|
| `style_anchor` | 视觉锚点 | 宋代工笔淡彩、史前纪录片风、科幻未来感 |
| `style_keywords` | 风格关键词 | 2-5 个风格词 |
| `scene_world` | 画面世界观 | 宋代庭院、史前丛林、星际宇宙 |
| `asset_density` | 元素密度 | minimal, balanced, rich |

### E. Deck Fields（课件字段）

| 字段 | 说明 | 默认值 |
|------|------|--------|
| `chapter_count` | 页数 | - |
| `ratio` | 比例 | 16:9 |
| `resolution` | 清晰度 | 4K |
| `page_mix` | A-F 页面类型组合策略 | - |

## 3. 主题类型到页面结构的映射

### `story` 故事型

**适用：**
- 课文故事
- 历史人物故事
- 科普故事

**推荐页型：**
- C 型多
- A 型保留高潮页
- E 型保留讨论页

### `poem` 诗词型

**适用：**
- 古诗词
- 现代诗
- 散文片段的意境解读

**推荐页型：**
- B 型和 C 型多
- F 型要突出情感和主题升华

### `concept` 概念型

**适用：**
- 数学概念
- 物理概念
- 化学概念
- 英语语法点

**推荐页型：**
- D 型和 B 型多
- E 型用于提问或练习

### `process` 过程型

**适用：**
- 实验流程
- 生命周期
- 形成过程
- 工作机制

**推荐页型：**
- B 型用于步骤讲解
- C 型用于全景流程图景
- F 型用于总结规律

### `classification` 分类型

**适用：**
- 动物分类
- 植物分类
- 星体分类
- 材料分类

**推荐页型：**
- D 型和 B 型多
- E 型用于分类互动

### `comparison` 对比型

**适用：**
- 动物对比
- 行星对比
- 历史人物对比
- 物理化学概念对比

**推荐页型：**
- B 型和 D 型多
- 至少保留一页对照式页面

## 4. 教育与知识品类的迁移样例

### 语文

```json
{
  "domain": "education",
  "theme_family": "language-learning",
  "topic_type": "story/poem",
  "scene_world": "古代庭院、诗意山水"
}
```

### 数学

```json
{
  "domain": "education",
  "theme_family": "math-thinking",
  "topic_type": "concept/process/comparison",
  "scene_world": "几何图形、课堂教具、生活化例子"
}
```

### 英语

```json
{
  "domain": "education",
  "theme_family": "language-learning",
  "topic_type": "concept/dialogue/scene-based",
  "scene_world": "少儿课堂、生活场景、交际情境"
}
```

### 恐龙

```json
{
  "domain": "knowledge",
  "theme_family": "nature-observation",
  "topic_type": "classification/story/concept",
  "scene_world": "史前丛林、火山地貌"
}
```

### 太空/天文

```json
{
  "domain": "knowledge",
  "theme_family": "astronomy",
  "topic_type": "classification/comparison/process",
  "scene_world": "宇宙星空、行星系统"
}
```

### 森林/植物/动物

```json
{
  "domain": "knowledge",
  "theme_family": "nature-observation",
  "topic_type": "classification/process/case-study",
  "scene_world": "森林生态、自然栖息地"
}
```

### 物理/化学

```json
{
  "domain": "education/knowledge",
  "theme_family": "science-principles",
  "topic_type": "concept/process/experiment",
  "scene_world": "实验室、微观世界、日常现象"
}
```

### 其他教育主题

```json
{
  "domain": "education",
  "theme_family": "general-growth/life-skills/classroom-culture",
  "topic_type": "case-study/concept/discussion",
  "scene_world": "校园生活、家庭场景、活动场景"
}
```

## 5. 迁移时不应轻易更改的字段

以下字段默认从母模板继承，除非用户明确要求变更：

- `resolution` - 清晰度
- `ratio` - 比例
- `page-type system` - 页面类型系统
- `style prefix structure` - 风格前缀结构
- `negative constraints` - 负面约束
- `teaching clarity` - 教学清晰度

## 6. 最小归一化模板

```json
{
  "domain": "knowledge",
  "theme_family": "astronomy",
  "topic": "太阳系",
  "topic_type": "classification",
  "audience": "小学科学",
  "grade_band": "primary",
  "cognitive_level": "introductory",
  "knowledge_points": ["八大行星", "太阳", "轨道关系"],
  "teaching_goal": "帮助学生建立太阳系的整体认知",
  "interaction_mode": "questioning",
  "assessment_need": "summary",
  "style_anchor": "科幻未来感",
  "style_keywords": ["宇宙", "清晰科普", "课堂课件"],
  "scene_world": "行星系统",
  "chapter_count": 12,
  "ratio": "16:9",
  "resolution": "4K"
}
```

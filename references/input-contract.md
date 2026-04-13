# Input Contract

输入合约 - 定义如何描述一个 PPT 主题

## Required Fields（必填字段）

| 字段 | 类型 | 说明 |
|------|------|------|
| `topic` | string | 目标主题或课程标题 |
| `chapter_count` | number | 期望页数 |

## Strongly Recommended Fields（强烈推荐）

| 字段 | 类型 | 可选值 | 说明 |
|------|------|--------|------|
| `domain` | string | `education`, `knowledge`, `commercial` | 领域 |
| `theme_family` | string | `language-learning`, `math-thinking`, `science-principles`, `nature-observation`, `historical-figures`, `astronomy`, ... | 主题家族 |
| `topic_type` | string | `story`, `poem`, `concept`, `process`, `comparison`, `classification`, `case-study` | 主题类型 |
| `subject` | string | `chinese`, `math`, `english`, `science`, `physics`, `chemistry`, `biology`, `history`, `geography`, `general` | 学科 |
| `audience` | string | - | 年龄、年级或学习者画像 |
| `grade_band` | string | `preschool`, `primary`, `middle-school`, `high-school`, `general-public` | 学段 |
| `style_keywords` | string[] | - | 2-5 个风格提示词 |
| `teaching_goal` | string | - | 教学目标 |
| `ratio` | string | `16:9`, `4:3`, `1:1` | 默认 `16:9` |
| `resolution` | string | `4K`, `8K` | 默认 `4K` |

## Optional Fields（可选字段）

- `reference_deck_name` - 参考课件名称
- `source_material` - 源材料
- `knowledge_points` - 知识点列表（string[]）
- `interaction_mode` - 互动方式: `none`, `questioning`, `exercise`, `discussion`, `experiment`
- `assessment_need` - 评估需求: `summary`, `homework`, `practice`, `test`
- `scene_world` - 画面世界观
- `style_anchor` - 视觉锚点
- `style_prefix` - 风格前缀（覆盖模板默认）
- `must_include` - 必须包含的元素（string[]）
- `must_avoid` - 必须避免的元素（string[]）
- `tone` - 语调
- `language` - 语言
- `page_plan` - 自定义页面计划（高级用法）
- `allow_english_text` - 是否允许英文（默认英语学科自动开启）

## 字段命名兼容性

脚本支持驼峰和下划线两种命名方式：
- `theme_family` ↔ `themeFamily`
- `topic_type` ↔ `topicType`
- `grade_band` ↔ `gradeBand`
- 等等...

## Minimal Single-Topic Request（最简请求）

```json
{
  "topic": "静夜思",
  "theme_family": "language-learning",
  "topic_type": "poem",
  "chapter_count": 10
}
```

## Recommended Single-Topic Request（推荐请求）

```json
{
  "topic": "静夜思",
  "domain": "education",
  "theme_family": "language-learning",
  "topic_type": "poem",
  "subject": "chinese",
  "audience": "小学语文",
  "grade_band": "primary",
  "chapter_count": 10,
  "ratio": "16:9",
  "resolution": "4K",
  "style_keywords": ["国风", "课堂课件", "柔和插画"],
  "teaching_goal": "帮助学生理解诗意、意象与情感",
  "knowledge_points": ["月夜意象", "思乡情感", "诗句理解"]
}
```

## Batch Request Shape（批量请求）

```json
[
  {
    "topic": "静夜思",
    "domain": "education",
    "theme_family": "language-learning",
    "topic_type": "poem",
    "subject": "chinese",
    "chapter_count": 10
  },
  {
    "topic": "分数的初步认识",
    "domain": "education",
    "theme_family": "math-thinking",
    "topic_type": "concept",
    "subject": "math",
    "chapter_count": 10
  },
  {
    "topic": "太阳系",
    "domain": "knowledge",
    "theme_family": "astronomy",
    "topic_type": "classification",
    "subject": "science",
    "chapter_count": 12
  }
]
```

## Custom Page Plan（自定义页面计划 - 高级用法）

可以完全自定义每页的结构：

```json
{
  "topic": "自定义主题",
  "chapter_count": 5,
  "page_plan": [
    {
      "page_type": "A",
      "role": "cover",
      "label": "封面",
      "intent": "建立主题氛围",
      "title": "欢迎来到课程"
    },
    {
      "page_type": "B",
      "role": "introduction",
      "label": "导入",
      "intent": "引入核心问题",
      "content_task": "展示一个引人思考的问题场景"
    },
    {
      "page_type": "C",
      "role": "story",
      "label": "故事讲解",
      "intent": "用场景呈现核心内容"
    },
    {
      "page_type": "E",
      "role": "activity",
      "label": "互动活动",
      "intent": "设计课堂互动"
    },
    {
      "page_type": "F",
      "role": "summary",
      "label": "总结",
      "intent": "归纳核心要点"
    }
  ]
}
```

## 完整示例：历史人物

```json
{
  "topic": "秦始皇",
  "domain": "knowledge",
  "theme_family": "historical-figures",
  "topic_type": "case-study",
  "subject": "history",
  "audience": "初中历史",
  "grade_band": "middle-school",
  "chapter_count": 15,
  "style_keywords": ["国风", "Q版古风", "历史人物"],
  "teaching_goal": "了解秦始皇的统一功绩与历史争议",
  "knowledge_points": [
    "统一六国",
    "中央集权制度",
    "统一度量衡",
    "焚书坑儒",
    "历史评价"
  ],
  "interaction_mode": "discussion",
  "assessment_need": "summary"
}
```

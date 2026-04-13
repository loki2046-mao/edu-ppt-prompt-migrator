# Output Schema

输出格式规范 - 每个主题的输出结构

## Per Topic Output（单主题输出）

每个主题应该产生：

### 1. Deck Metadata（课件元数据）

| 字段 | 说明 |
|------|------|
| `topic` | 主题名称 |
| `subject` | 学科 |
| `audience` | 适用对象 |
| `chapterCount` | 页数 |
| `styleKeywords` | 风格关键词 |
| `ratio` | 画面比例 |
| `resolution` | 清晰度要求 |

### 2. Global Prompt Constraints（全局约束）

- 视觉 DNA 必须保持固定的部分
- 随主题变化的部分
- 负面约束（避免什么）
- 风格前缀

### 3. Page Plan（页面方案）

每页包含：

| 字段 | 说明 |
|------|------|
| `pageNumber` | 页码 |
| `pageType` | 页面类型 (A/B/C/D/E/F) |
| `role` | 页面角色 |
| `title` | 页面标题 |
| `intent` | 教学意图 |
| `contentTask` | 内容任务 |
| `layoutGuidance` | 布局说明 |
| `visualFocus` | 画面重点 |
| `modelSafety` | 模型防呆约束 |
| `prompt` | 完整提示词 |

## Markdown Structure

生成的 Markdown 文件结构：

```markdown
# {topic}

- domain: {domain}
- subject: {subject}
- audience: {audience}
- chapter_count: {chapter_count}
- style_keywords: {style_keywords}
- ratio: {ratio}
- resolution: {resolution}

## Global Style DNA

- ...

## Style Prefix

...

## Negative Constraints

- ...

## Pages

### Page 1 - Cover
Title: ...
Intent: ...
Prompt: ...
```

## JSON Structure

生成的 JSON 文件结构：

```json
{
  "topic": "静夜思",
  "domain": "education",
  "subject": "chinese",
  "audience": "小学语文",
  "chapterCount": 10,
  "ratio": "16:9",
  "resolution": "4K",
  "styleKeywords": ["国风", "课堂课件"],
  "stylePrefix": "中国传统工笔淡彩插画风格...",
  "globalStyleDNA": ["..."],
  "negativeConstraints": ["..."],
  "historicalFigureProfile": {
    "figureRoute": "...",
    "dynasty": "...",
    "identity": "...",
    "appearance": "...",
    "attire": "...",
    "avoid": "...",
    "stageRule": "...",
    "consistencyMethod": "...",
    "usageRule": "..."
  },
  "deckStyleProfile": {
    "name": "...",
    "palette": "...",
    "motifs": "...",
    "texture": "...",
    "consistency": "...",
    "variation": "..."
  },
  "pages": [
    {
      "pageNumber": 1,
      "pageType": "A",
      "role": "cover",
      "title": "月夜入诗",
      "intent": "建立课题氛围并引出作品",
      "contentTask": "...",
      "layoutGuidance": "...",
      "visualFocus": "...",
      "modelSafety": "...",
      "prompt": "..."
    }
  ]
}
```

## Page Types（页面类型）

| 类型 | 名称 | 用途 |
|------|------|------|
| `A` | 封面型 | 封面、高潮页、封底 |
| `B` | 图文并排型 | 讲解、分析、对比 |
| `C` | 全图叙事型 | 故事、场景、示范 |
| `D` | 文字聚焦型 | 目标、生字、作业 |
| `E` | 互动引导型 | 提问、讨论、活动 |
| `F` | 总结升华型 | 总结、结论、延伸 |

## 输出文件命名

- Markdown: `{topic}.md`（非法字符替换为 `-`）
- JSON: `{topic}.json`
- 示例：`静夜思.md`, `静夜思.json`

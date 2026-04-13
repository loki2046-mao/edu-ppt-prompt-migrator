# 迁移指南：从 v1.x 升级到 v2.0

本指南帮助你理解 v2.0 的改进，并顺利迁移到新版本。

## 核心变化概览

### 架构升级

```
v1.x: 单一模板迁移工具
      ↓
v2.0: 三层智能引擎（理解 → 知识 → 生成）
```

### 关键改进

| 方面 | v1.x | v2.0 |
|------|------|------|
| **页面结构** | 单一语文模板 | 按主题类型动态选择 |
| **跨学科支持** | 容易错配 | 智能路由，避免错误 |
| **事实准确性** | 无查验机制 | 自动事实查验 |
| **模糊输入** | 需要明确参数 | 智能补全 |
| **知识深度** | 基础内容 | 自动补充背景知识 |
| **质量审核** | 无 | 生成后自动审核 |

## 迁移步骤

### Step 1: 更新文件结构

**新增目录：**
```
教育 PPT skill/
├── layer-1-understanding/      # 新增
│   └── request-parser.md
├── layer-2-knowledge/          # 新增
│   ├── fact-checker.md
│   ├── knowledge-enricher.md
│   └── accuracy-auditor.md
├── layer-3-generation/         # 新增
│   └── generation-engine.md
└── references/
    ├── page-role-mappings.md   # 新增
    └── page-role-sequences.json # 新增
```

**修改文件：**
- `SKILL.md` - 已更新为 v2.0 版本
- `examples/sima-guang-template.json` - 已添加页面角色映射配置

### Step 2: 理解新的工作流程

#### v1.x 流程
```
用户输入 → 归一化字段 → 使用固定模板 → 生成提示词
```

#### v2.0 流程
```
用户输入 → Layer 1解析 → Layer 2查验/补充 → Layer 3生成 → Layer 2审核 → 交付
```

### Step 3: 更新使用方式

#### 场景1：单个主题生成

**v1.x 方式（仍然兼容）：**
```json
{
  "topic": "静夜思",
  "theme_family": "language-learning",
  "topic_type": "poem",
  "chapter_count": 10
}
```

**v2.0 推荐方式（更智能）：**
```
用户："做一个《静夜思》的PPT"

系统：
1. 自动识别为"语文诗词"
2. 自动查验李白相关信息
3. 自动补充唐代诗歌背景
4. 使用诗词模板生成
5. 自动审核输出
```

#### 场景2：批量生成

**v1.x 可能的问题：**
```json
[
  { "topic": "分数的初步认识", "theme_family": "math-thinking" },
  { "topic": "Weather", "theme_family": "language-learning" }
]
```
问题：使用了语文模板，数学出现"作者生平"，英语出现"课文朗读"

**v2.0 解决方案：**
```json
[
  { 
    "topic": "分数的初步认识", 
    "theme_family": "math-thinking",
    "subject": "math"
    // 自动使用数学模板，无"作者生平"
  },
  { 
    "topic": "Weather", 
    "theme_family": "language-learning",
    "subject": "english"
    // 自动使用英语模板，无"课文朗读"
  }
]
```

### Step 4: 利用新功能

#### 功能1：模糊输入处理

**输入：**
```
"做一个恐龙的科普PPT"
```

**v2.0 自动推断：**
- `domain`: science_communication
- `topic_type`: knowledge_exploration
- `grade_level`: primary_4_6
- `fact_check_needed`: true

#### 功能2：事实查验

**输入：**
```
"秦始皇的PPT"
```

**v2.0 自动查验：**
- 生卒年：前259-前210
- 朝代：秦朝
- 主要事迹：统一六国、建立中央集权
- 置信度标注

#### 功能3：知识补充

**输入：**
```
"《将进酒》PPT"
```

**v2.0 自动补充：**
- 李白生平详情
- 创作背景（天宝年间、离开长安后）
- 相关作品推荐
- 教学建议

## 常见问题

### Q1: v1.x 的模板还能用吗？

**A:** 可以。v2.0 向后兼容 v1.x 的输入格式，但推荐使用新的三层架构以获得更好效果。

### Q2: 页面角色映射是自动的吗？

**A:** 是的。只需提供 `theme_family`、`topic_type` 和 `subject`，系统会自动选择正确的页面结构。

**示例：**
```json
// 数学
{
  "topic": "分数",
  "theme_family": "math-thinking",
  "subject": "math"
}
// → 使用数学概念模板（无"作者生平"）

// 英语
{
  "topic": "Weather",
  "theme_family": "language-learning",
  "subject": "english"
}
// → 使用英语语言模板（无"课文朗读"）

// 语文诗词
{
  "topic": "静夜思",
  "theme_family": "language-learning",
  "subject": "chinese",
  "topic_type": "poem"
}
// → 使用诗词模板（有"诗人简介"、无"生字学习"）
```

### Q3: 事实查验是强制的吗？

**A:** 默认对历史、科学、文学主题自动触发，但可以通过设置关闭：
```json
{
  "topic": "...",
  "fact_check_needed": false
}
```

### Q4: 如何查看审核报告？

**A:** 审核报告会包含在输出中：
```json
{
  "audit_report": {
    "overall_status": "pass_with_notes",
    "notes": [...]
  }
}
```

## 配置参考

### 页面角色序列配置

详见：`./references/page-role-sequences.json`

**可用序列：**
- `chinese-story` - 语文课文故事类
- `chinese-poem` - 语文古诗词类
- `math-concept` - 数学概念课类
- `english-language` - 英语语言课类
- `science-experiment` - 科学实验课类
- `historical-figure` - 历史/人物传记类
- `nature-observation` - 自然/生物观察类
- `sports-skills` - 体育运动技能类

### 主题类型映射

| 输入关键词 | 识别为 | 使用序列 |
|------------|--------|----------|
| 诗/词/李白/杜甫 | poem | chinese-poem |
| 课文/故事/司马光 | prose | chinese-story |
| 数学/分数/几何 | math_concept | math-concept |
| 英语/单词/对话 | language | english-language |
| 恐龙/宇宙/动物 | knowledge | nature-observation |
| 秦始皇/唐太宗 | biography | historical-figure |
| 篮球/钢琴/绘画 | tutorial | sports-skills |

## 最佳实践

### 1. 充分利用模糊输入

**推荐：**
```
"做一个《将进酒》的PPT"
```
系统会自动推断完整信息。

**不推荐（v1.x风格）：**
```
{
  "topic": "将进酒",
  "theme_family": "language-learning",
  "topic_type": "poem",
  "subject": "chinese",
  "grade_level": "senior_high",
  ...
}
```
虽然有效，但过于繁琐。

### 2. 明确指定关键信息

当自动推断不准确时，明确指定：
```json
{
  "topic": "静夜思",
  "grade_level": "primary_1_3"  // 明确指定小学低年级
}
```

### 3. 利用审核报告

生成后查看审核报告，按建议修改：
```
审核状态: pass_with_notes
备注: 第7页文字较多，建议精简
```

### 4. 批量生成时指定主题类型

```json
[
  {
    "topic": "分数",
    "theme_family": "math-thinking",
    "subject": "math"
  },
  {
    "topic": "静夜思",
    "theme_family": "language-learning",
    "subject": "chinese",
    "topic_type": "poem"
  }
]
```

## 向后兼容性

v2.0 完全兼容 v1.x 的输入格式：

- `pageRoleBlueprint` 仍然存在（作为后备）
- 所有 v1.x 字段仍然有效
- 批处理脚本参数不变

**迁移建议：**
1. 现有工作流无需修改即可运行
2. 逐步尝试新功能（模糊输入、事实查验）
3. 新项目优先使用 v2.0 推荐方式

## 获取帮助

- 查看完整示例：`./examples/complete-flow-demo.md`
- 阅读架构文档：`./layer-*/` 目录
- 参考配置：`./references/page-role-mappings.md`

## 总结

v2.0 是一次重大升级，核心改进：

1. **智能理解**：模糊输入 → 结构化指令
2. **知识保障**：自动查验 + 知识补充
3. **正确结构**：按主题类型选择页面
4. **质量审核**：生成后自动把关

迁移成本：**低**（向后兼容）
升级收益：**高**（更准确、更智能、更专业）

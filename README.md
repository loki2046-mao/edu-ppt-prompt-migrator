# 教育 PPT Prompt 迁移系统

> Created by **赛博小熊猫Loki**

从一套成功的 PPT 模板中提取 DNA，批量生成不同主题的课件提示词。

## 核心功能

- ✅ 提取 PPT 模板的 DNA（结构、风格、约束）
- ✅ 将模板迁移到新的教育/知识主题
- ✅ 支持批量生成（30-500 个主题）
- ✅ 智能路由到适合的子模型
- ✅ 历史人物一致性约束
- ✅ 多学科风格模板（语文、数学、英语、科学、历史等）

## 目录结构

```
edu-ppt-prompt-migrator/
├── SKILL.md                           # 主文档
├── README.md                          # 本文件
├── references/                        # 参考文档
│   ├── education-migration-framework.md   # 迁移框架
│   ├── input-contract.md                  # 输入合约
│   ├── output-schema.md                   # 输出格式
│   ├── migratable-field-matrix.md         # 字段矩阵
│   ├── template-routing-engine.md         # 路由引擎
│   └── historical-fidelity-engine.md      # 历史事实约束
├── examples/                          # 示例模板
│   ├── sima-guang-template.json           # 语文课件模板
│   ├── template-math-courseware.json      # 数学课件模板
│   ├── template-science-courseware.json   # 科学课件模板
│   ├── template-history-qcute-courseware.json  # 历史 Q 版模板
│   ├── batch-topics.json                  # 批量主题示例
│   └── ...
├── scripts/                           # 脚本工具
│   └── generate-batch.mjs                 # 批量生成脚本
└── output/                            # 输出目录（生成时创建）
```

## 快速开始

### 1. 单主题生成

直接根据模板描述你的主题即可：

```json
{
  "topic": "静夜思",
  "theme_family": "language-learning",
  "topic_type": "poem",
  "chapter_count": 10,
  "style_keywords": ["国风", "课堂课件"]
}
```

### 2. 批量生成

```bash
node ./scripts/generate-batch.mjs \
  --template ./examples/sima-guang-template.json \
  --batch ./examples/batch-topics.json \
  --out-dir ./output
```

## v1.1 优化内容

### 🐛 Bug 修复

1. **historicalFigureProfile 默认值缺失字段** - 修复默认历史人物配置缺少 `consistencyMethod` 和 `usageRule` 的问题
2. **脚本路径文档错误** - 修正 SKILL.md 中的批处理脚本路径
3. **文件名扩展名** - 统一使用 `.mjs`

### ✨ 新功能

1. **批处理进度显示** - 实时显示生成进度和百分比
2. **智能错误处理** - 跳过无效条目继续处理，不会中断整个批处理
3. **增强历史人物推断** - 更完善的朝代识别和形象约束
4. **新增学科风格模板** - 增加科学、物理、化学等学科模板
5. **更详细的文档** - 完善各参考文档的示例和说明

### 🔧 改进

1. **代码结构优化** - 更好的注释和模块化
2. **输入验证增强** - 更友好的错误提示
3. **命名兼容性** - 同时支持驼峰和下划线命名

## 支持的学科

| 学科 | 模板文件 | 主题家族 |
|------|----------|----------|
| 语文 | sima-guang-template.json | language-learning |
| 数学 | template-math-courseware.json | math-thinking |
| 英语 | sima-guang-template.json | language-learning |
| 科学 | template-science-courseware.json | science-principles |
| 物理 | template-science-courseware.json | science-principles |
| 化学 | template-science-courseware.json | science-principles |
| 生物 | template-science-courseware.json | nature-observation |
| 历史 | template-history-qcute-courseware.json | historical-figures |
| 地理 | template-knowledge-courseware.json | knowledge-humanities |
| 通用知识 | template-knowledge-courseware.json | general-knowledge |

## 主题家族

- `language-learning` - 语言学习
- `math-thinking` - 数学思维
- `science-principles` - 科学原理
- `nature-observation` - 自然观察
- `historical-figures` - 历史人物
- `knowledge-humanities` - 人文历史
- `astronomy` - 天文宇宙
- `general-growth` - 成长教育
- `life-skills` - 生活技能
- `general-knowledge` - 通用知识

## 页面类型系统

| 类型 | 名称 | 用途 |
|------|------|------|
| A | 封面型 | 封面、高潮页、封底 |
| B | 图文并排型 | 讲解、分析、对比 |
| C | 全图叙事型 | 故事、场景、示范 |
| D | 文字聚焦型 | 目标、生字、作业 |
| E | 互动引导型 | 提问、讨论、活动 |
| F | 总结升华型 | 总结、结论、延伸 |

## 批量生成示例

### 基础用法

```bash
node ./scripts/generate-batch.mjs \
  --template ./examples/sima-guang-template.json \
  --batch ./examples/batch-topics.json \
  --out-dir ./output
```

### 使用数学模板

```bash
node ./scripts/generate-batch.mjs \
  --template ./examples/template-math-courseware.json \
  --batch ./examples/rjb-grade5-math-upper-first10.json \
  --out-dir ./output/math-topics
```

### 使用科学模板

```bash
node ./scripts/generate-batch.mjs \
  --template ./examples/template-science-courseware.json \
  --batch ./examples/jurassic-dinosaur-overview.json \
  --out-dir ./output/science-topics
```

## 自定义页面计划（高级）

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
      "intent": "建立主题氛围"
    },
    {
      "page_type": "B",
      "role": "introduction",
      "label": "导入",
      "intent": "引入核心问题"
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

## 历史题材特殊处理

对于历史人物，系统会自动：

1. 识别朝代和人物
2. 应用正确的服饰、发式约束
3. 确保人物形象一致性
4. 生成人物事实卡

## 输出文件

每个主题生成两个文件：

- `.md` - Markdown 格式，适合阅读和分享
- `.json` - JSON 格式，适合程序处理

## 许可证

MIT

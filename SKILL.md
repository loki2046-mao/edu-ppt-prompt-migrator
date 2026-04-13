---
name: migrating-ppt-prompts
author: 赛博小熊猫Loki
description: Use this skill when turning one successful PPT prompt set into a reusable prompt migration system for education decks, classroom slides, courseware, lesson content, poems, textbook passages, exercises, or knowledge themes. This includes extracting template DNA from a reference deck, reusing page structure across new topics, adapting prompts for Chinese, math, English, ancient poems, classroom activities, homework explainers, and batch-generating 30 to 500 themed prompt sets. Invoke when users ask to migrate a PPT prompt framework, generate a full deck prompt set from a topic and style, or batch produce many PPT prompt packs from one strong example.
---

# Migrating PPT Prompts v2.0

**三层智能引擎：理解 → 知识 → 生成**

本Skill将单一的模板迁移工具升级为智能PPT生成引擎，解决跨学科页面角色错配问题，保证内容的事实准确性，并支持从模糊输入到精准输出的全流程处理。

## 架构概览

```
┌─────────────────────────────────────────────────────────────┐
│   Layer 1: 理解层 (Understanding)                           │
│   - 需求解析器：模糊输入 → 结构化指令                        │
│   - 教材拆解器：整本教材 → 批量任务                          │
│   See: ./layer-1-understanding/                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│   Layer 2: 知识层 (Knowledge)                               │
│   - 事实查验器：核实历史/科学/文学事实                       │
│   - 知识补充器：补充背景、扩展知识                          │
│   - 准确性审核器：生成后质量把关                            │
│   See: ./layer-2-knowledge/                                 │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│   Layer 3: 生成层 (Generation)                              │
│   - 模板路由：选择正确的页面结构                            │
│   - 知识注入：将知识融入提示词                              │
│   - 提示词生成：输出可直接使用的AI绘画提示词                 │
│   See: ./layer-3-generation/                                │
└─────────────────────────────────────────────────────────────┘
```

## 核心改进

### v2.0 相比 v1.x 的升级

| 能力 | v1.x | v2.0 |
|------|------|------|
| **页面角色** | 单一语文模板 | 按主题类型动态选择 |
| **跨学科支持** | 容易错配 | 智能路由，避免"数学出现作者生平" |
| **事实准确性** | 无查验 | 自动事实查验与知识补充 |
| **模糊输入** | 需要明确参数 | 智能补全，从主题名推断完整信息 |
| **质量审核** | 无 | 生成后自动审核 |

## 工作流程

### 标准流程

```
用户输入 → Layer 1解析 → Layer 2查验/补充 → Layer 3生成 → Layer 2审核 → 交付
```

### 详细步骤

#### Step 1: 理解层（Layer 1）

**输入：** 用户输入（模糊或具体）

**处理：**
1. 提取核心主题
2. 推断 `domain`、`topic_type`、`subject`、`grade_level`
3. 补全知识要点
4. 输出结构化请求

**输出：** `parsed_request` JSON

**详见：** `./layer-1-understanding/request-parser.md`

#### Step 2: 知识层 - 查验与补充（Layer 2）

**输入：** `parsed_request`

**处理：**
1. **事实查验**（如需要）：
   - 查验历史/科学/文学事实
   - 标注置信度和来源
   - 标记争议内容

2. **知识补充**：
   - 补充历史/科学/文化背景
   - 提供延伸知识
   - 推荐相关资源

**输出：** `fact_check_report` + `enriched_knowledge`

**详见：** 
- `./layer-2-knowledge/fact-checker.md`
- `./layer-2-knowledge/knowledge-enricher.md`

#### Step 3: 生成层（Layer 3）

**输入：** Layer 1 + Layer 2 的完整信息包

**处理：**
1. **模板路由**：
   - 根据 `domain` + `topic_type` + `subject` 选择页面结构
   - 从 `page-role-sequences.json` 加载正确序列

2. **知识注入**：
   - 将查验和补充的知识融入每页内容
   - 确保内容有深度、有依据

3. **提示词生成**：
   - 每页生成完整的AI绘画提示词
   - 应用质量约束（4K、中文、清晰文字）

**输出：** 完整PPT提示词包（Markdown + JSON）

**详见：** `./layer-3-generation/generation-engine.md`

#### Step 4: 知识层 - 审核（Layer 2）

**输入：** 生成的提示词包

**处理：**
1. **事实审核**：核对是否符合查验结果
2. **逻辑审核**：检查前后一致性
3. **教育审核**：评估年级适宜性
4. **风格审核**：确保视觉统一

**输出：** `audit_report`

**决策：**
- `pass` → 交付用户
- `pass_with_notes` → 交付用户（附备注）
- `needs_revision` → 返回修改建议
- `failed` → 标记失败，建议重试

**详见：** `./layer-2-knowledge/accuracy-auditor.md`

## 主题类型与页面结构

### 智能路由表

| 输入特征 | 识别为 | 使用模板 | 页面结构 |
|----------|--------|----------|----------|
| 诗词/古诗/李白/杜甫 | textbook_subject + poem + chinese | 诗词模板 | 12页：封面→诗人→背景→原诗→赏析→总结 |
| 课文/故事/司马光 | textbook_subject + prose + chinese | 课文模板 | 14页：封面→作者→课文→故事线→字词→总结 |
| 数学/分数/方程/几何 | textbook_subject + concept + math | 数学模板 | 14页：封面→导入→定义→推导→例题→练习→总结 |
| 英语/单词/对话/语法 | textbook_subject + language + english | 英语模板 | 14页：封面→词汇→句型→对话→听力→文化→总结 |
| 恐龙/宇宙/动物/植物 | science_communication + knowledge | 科普模板 | 12页：封面→问题→概念→分类→应用→总结 |
| 秦始皇/李白/苏轼 | historical_figure + biography | 人物模板 | 16页：封面→背景→生平→事件→品质→评价→总结 |
| 篮球/钢琴/绘画 | interest_skill + tutorial | 技能模板 | 14页：封面→简介→准备→步骤→纠错→练习→总结 |

### 关键修复：页面角色映射

**问题根源（已解决）：**
- v1.x 使用单一的语文课文页面结构
- 导致：数学出现"作者生平"、英语出现"古文"、体育出现"课文朗读"

**v2.0 解决方案：**
- 每种主题类型有独立的 `pageRoleSequence`
- 定义在 `./references/page-role-sequences.json`
- 按 `theme_family` + `topic_type` + `subject` 动态选择

**示例对比：**

```
语文《将进酒》页面结构：
1. 封面  2. 学习目标  3. 诗人简介  4. 创作背景  5. 原诗呈现
6. 字词释义  7. 诗句解读  8. 意境想象  9. 赏析讨论  10. 主旨情感
11. 背诵默写  12. 封底

数学《分数的认识》页面结构：
1. 封面  2. 学习目标  3. 情境导入（分披萨）  4. 概念定义  5. 图形直观
6. 公式推导  7. 例题精讲  8. 变式练习  9. 易错提醒  10. 探究活动
11. 巩固练习  12. 知识梳理  13. 课后作业  14. 封底

英语《Weather》页面结构：
1. 封面  2. 学习目标  3. 词汇学习  4. 语音训练  5. 句型结构
6. 对话情境（一）  7. 对话情境（二）  8. 听力输入  9. 角色扮演
10. 文化小贴士  11. 巩固练习  12. 知识总结  13. 课后任务  14. 封底
```

## 使用示例

### 示例1：模糊输入 → 智能补全

**用户输入：**
```
做一个《将进酒》的PPT
```

**系统自动推断：**
- `topic`: 将进酒
- `domain`: textbook_subject
- `topic_type`: poem
- `subject`: chinese
- `grade_level`: senior_high
- `author`: 李白（自动识别）
- `dynasty`: 唐代（自动识别）
- `fact_check_needed`: true（触发查验）

**输出：** 完整的10-12页诗词PPT提示词，含准确的历史信息和文学背景

### 示例2：跨学科主题

**用户输入：**
```
做一个关于恐龙的科普PPT，给小学生
```

**系统自动推断：**
- `domain`: science_communication
- `topic_type`: knowledge_exploration
- `grade_level`: primary_4_6
- `fact_check_needed`: true

**页面结构：** 科普模板（无"作者生平"、无"生字学习"）
- 第3页：引入问题（而非作者背景）
- 第4页：恐龙分类（而非课文朗读）
- 第5页：特征详解（而非字词学习）

### 示例3：兴趣技能

**用户输入：**
```
篮球运球技巧教学，10页
```

**系统自动推断：**
- `domain`: interest_skill
- `topic_type`: skill_tutorial
- `subject`: pe

**页面结构：** 技能模板
- 第3页：项目简介
- 第4页：基本规则
- 第5页：安全须知
- 第6-7页：技术分解
- 第8页：动作示范
- （无"作者"、无"课文"、无"古文"）

## 输出格式规范（Output Format Specification）

**⚠️ 此为 Kimi Code CLI 底层逻辑，所有输出必须遵循**

### 文件格式要求

每次输出必须包含以下格式：
1. **Markdown (.md)** - 主文件，包含完整提示词内容
2. **PDF (.pdf)** - 便于打印和分享的格式

### 目录结构规范

```
output/
└── YYYY-MM-DD-描述/                    # 总文件夹
    ├── 01-主题一名称/                  # 主题1文件夹
    │   ├── 主题一名称.md               # MD文件
    │   └── 主题一名称.pdf              # PDF文件
    ├── 02-主题二名称/                  # 主题2文件夹
    │   ├── 主题二名称.md
    │   └── 主题二名称.pdf
    └── 03-主题三名称/                  # 主题3文件夹
        ├── 主题三名称.md
        └── 主题三名称.pdf
```

### 命名规则

| 层级 | 格式 | 示例 |
|------|------|------|
| 总文件夹 | `YYYY-MM-DD-描述` | `2026-03-05-批量生成5主题` |
| 主题文件夹 | `序号-主题名称` | `01-桃花源记-文言文` |
| 文件 | `主题名称.格式` | `桃花源记-文言文.md` |

### 示例

**单个主题输出：**
```
2026-03-05-静夜思/
├── 静夜思.md
└── 静夜思.pdf
```

**批量主题输出（本次执行）：**
```
2026-03-05-批量生成5主题/
├── 01-桃花源记-文言文/
│   ├── 桃花源记-文言文.md
│   └── 桃花源记-文言文.pdf
├── 02-数学-余数的概念/
│   ├── 数学-余数的概念.md
│   └── 数学-余数的概念.pdf
├── 03-英语-小熊猫与小浣熊/
│   ├── 英语-小熊猫与小浣熊.md
│   └── 英语-小熊猫与小浣熊.pdf
├── 04-历史-穿越回秦朝/
│   ├── 历史-穿越回秦朝.md
│   └── 历史-穿越回秦朝.pdf
└── 05-科学-黑洞的形成/
    ├── 科学-黑洞的形成.md
    └── 科学-黑洞的形成.pdf
```

### 配置文件

详见：`./config/output-format.json`

### PDF生成工具

使用脚本：`./scripts/md-to-pdf.py`

```bash
# 单个文件转换
python ./scripts/md-to-pdf.py <md文件路径>

# 批量转换（按规范目录结构）
python ./scripts/md-to-pdf.py --batch <总文件夹路径>
```

---

## Hard Requirements（硬约束）

- 所有提示词必须使用中文
- 除非明确为英语课，否则画面中禁止英文单词、拉丁字母
- 所有图片提示词必须明确要求 `4K` 或更高分辨率
- 如需文字承载，必须强调 `文字清晰可读、无错字、无乱码`
- 默认比例 `16:9`，切换比例时清晰度要求不变
- **输出格式：每次输出必须包含 MD + PDF 两种格式**
- **目录结构：必须按规范创建总文件夹和主题子文件夹**

## Batch Generation（批量生成）

对于30-500个主题，使用Node.js批处理脚本：

```bash
node ./scripts/generate-batch.mjs \
  --template ./examples/sima-guang-template.json \
  --batch ./examples/batch-topics.json \
  --out-dir ./output
```

**特性：**
- ✅ 自动根据主题类型选择页面结构
- ✅ 智能事实查验
- ✅ 自动进度显示
- ✅ 错误跳过机制

## Supporting Files

### 核心架构文档
- `./layer-1-understanding/request-parser.md` - 需求解析
- `./layer-2-knowledge/fact-checker.md` - 事实查验
- `./layer-2-knowledge/knowledge-enricher.md` - 知识补充
- `./layer-2-knowledge/accuracy-auditor.md` - 准确性审核
- `./layer-3-generation/generation-engine.md` - 生成引擎

### 参考配置
- `./references/page-role-mappings.md` - 页面角色映射说明
- `./references/page-role-sequences.json` - 页面序列定义
- `./references/migratable-field-matrix.md` - 字段标准化
- `./references/template-routing-engine.md` - 模板路由
- `./references/historical-fidelity-engine.md` - 历史人物一致性

### 示例与工具
- `./examples/sima-guang-template.json` - 模板结构
- `./examples/batch-topics.json` - 批量输入示例
- `./scripts/generate-batch.mjs` - 批处理脚本

## Changelog

### v2.0（当前版本）
- ✨ **三层架构**：理解层 → 知识层 → 生成层
- ✨ **智能路由**：按主题类型自动选择页面结构
- ✨ **事实查验**：自动核实历史/科学/文学事实
- ✨ **知识补充**：自动补充背景知识和延伸内容
- ✨ **准确性审核**：生成后自动质量把关
- ✨ **模糊输入处理**：从简短主题推断完整信息
- ✨ **跨学科支持**：支持学科教育、兴趣技能、科普、人文等全品类
- 🐛 **修复**：解决"数学出现作者生平"等跨学科错配问题

### v1.1
- 🐛 修复 `historicalFigureProfile` 默认值缺失
- 🐛 修复批处理脚本路径文档错误
- ✨ 增加批处理进度显示
- ✨ 增强历史人物推断逻辑

### v1.0
- 🎉 初始版本：模板迁移基础功能

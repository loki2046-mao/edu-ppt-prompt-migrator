# 三层架构完整流程示例

以《将进酒》为例，展示从用户输入到最终输出的完整流程。

---

## 用户输入

```
做一个《将进酒》的PPT
```

---

## Step 1: Layer 1 理解层

### 输入
```
raw_input: "做一个《将进酒》的PPT"
```

### 处理过程

**1.1 提取核心主题**
- 识别关键词："将进酒"
- 匹配已知诗词库：李白《将进酒》

**1.2 推断领域和类型**
```
"将进酒" + "诗"关键词 → textbook_subject + poem + chinese
```

**1.3 推断年级**
```
《将进酒》是高中必修内容 → grade_level: senior_high
```

**1.4 自动补全知识要点**
- 作者：李白
- 朝代：唐代
- 体裁：乐府诗
- 风格：豪放派
- 核心知识点：8个

### 输出：parsed_request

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

---

## Step 2: Layer 2 知识层 - 查验与补充

### 2.1 事实查验器

**触发条件：** `fact_check_needed: true`

**查验内容：**

| 问题 | 答案 | 置信度 | 来源 |
|------|------|--------|------|
| 李白生卒年？ | 701-762 | high | 《旧唐书》《新唐书》 |
| 《将进酒》创作时间？ | 约752年（天宝年间） | medium | 学者考证 |
| 创作背景？ | 离开长安后与友人饮酒 | medium | 诗歌内容推断 |
| 诗歌体裁？ | 乐府诗 | high | 文学史共识 |

### 输出：fact_check_report

```json
{
  "fact_check_report": {
    "topic": "将进酒",
    "check_date": "2026-03-05",
    "results": [
      {
        "category": "文学",
        "question": "李白生卒年",
        "answer": "701-762",
        "confidence": "high",
        "source": "《旧唐书》《新唐书》"
      },
      {
        "category": "文学",
        "question": "《将进酒》创作时间",
        "answer": "约752年（天宝年间）",
        "confidence": "medium",
        "source": "学者考证",
        "notes": "建议在PPT中标注为'约752年'"
      },
      {
        "category": "文学",
        "question": "诗歌体裁",
        "answer": "乐府诗",
        "confidence": "high",
        "source": "文学史共识"
      }
    ],
    "warnings": [
      {
        "type": "存疑信息",
        "content": "创作具体时间无确切记载",
        "suggestion": "PPT中标注'约752年'或'天宝年间'"
      }
    ]
  }
}
```

### 2.2 知识补充器

**补充内容：**

```json
{
  "enriched_knowledge": {
    "topic": "将进酒",
    "categories": {
      "literary_context": {
        "author_profile": {
          "name": "李白",
          "courtesy_name": "太白",
          "art_name": "青莲居士",
          "life_span": "701-762",
          "literary_status": "诗仙，唐代最伟大的浪漫主义诗人之一",
          "major_works": [
            "《蜀道难》",
            "《梦游天姥吟留别》",
            "《行路难》",
            "《月下独酌》"
          ]
        },
        "creation_background": {
          "time": "约752年（天宝十一年）",
          "location": "嵩山（今河南登封）",
          "occasion": "与友人岑勋、元丹丘饮酒",
          "mood": "离开长安后，政治理想受挫，借酒抒怀"
        },
        "poetic_style": {
          "school": "浪漫主义/豪放派",
          "characteristics": ["想象奇特", "夸张大胆", "情感奔放", "语言自然"]
        }
      },
      "historical_context": {
        "dynasty": "唐代",
        "period": "天宝年间（盛唐转衰）",
        "political_climate": "唐玄宗后期，朝政腐败，安史之乱前夕"
      }
    },
    "teaching_suggestions": [
      "第3页诗人简介：重点介绍李白的豪放风格",
      "第4页创作背景：结合离开长安的经历",
      "第7-8页赏析：对比李白与杜甫的风格差异"
    ]
  }
}
```

---

## Step 3: Layer 3 生成层

### 3.1 模板路由

**输入：**
```
domain: textbook_subject
topic_type: poem
subject: chinese
```

**路由决策：**
```
匹配 → 诗词模板（chinese-poem）
默认页数：12页
```

### 3.2 加载页面结构

从 `page-role-sequences.json` 加载：

```json
{
  "sequence": "chinese-poem",
  "roles": [
    { "page": 1, "role": "cover", "type": "A" },
    { "page": 2, "role": "goal", "type": "D" },
    { "page": 3, "role": "author-profile", "type": "B", "label": "诗人简介" },
    { "page": 4, "role": "historical-context", "type": "B", "label": "创作背景" },
    { "page": 5, "role": "poem-display", "type": "C", "label": "原诗呈现" },
    { "page": 6, "role": "vocabulary", "type": "D", "label": "字词释义" },
    { "page": 7, "role": "poem-analysis", "type": "C", "label": "诗句解读" },
    { "page": 8, "role": "imagery-visualization", "type": "C", "label": "意境想象" },
    { "page": 9, "role": "appreciation-discussion", "type": "E", "label": "赏析讨论" },
    { "page": 10, "role": "theme-emotion", "type": "F", "label": "主旨情感" },
    { "page": 11, "role": "recitation", "type": "D", "label": "背诵默写" },
    { "page": 12, "role": "ending", "type": "A" }
  ]
}
```

### 3.3 知识注入与提示词生成

**第3页示例（诗人简介）：**

**注入前（模板）：**
```
页面：作者介绍
画面：国风背景，诗人形象
文字：作者姓名、朝代、代表作
```

**注入后（生成）：**
```markdown
### 第3页｜李白简介

**页面信息：**
- 类型：B型（图文并排型）
- 功能：介绍诗人基本信息与创作风格
- 布局：左图右文

**画面描述：**
水墨风格，李白（701-762）饮酒赋诗的场景。
李白身着唐代文人服饰，手持酒杯，神情豪迈洒脱。
背景是唐代长安城的远景，远处可见终南山轮廓。
画面采用工笔与写意结合的风格，墨色浓淡相宜。

**文字内容：**
- 李白（701-762），字太白，号青莲居士
- 唐代伟大的浪漫主义诗人，被誉为"诗仙"
- 代表作：《将进酒》《蜀道难》《梦游天姥吟留别》《行路难》
- 诗歌风格：豪放飘逸、想象奇特、语言自然

**提示词：**
高审美中文教学插画风格，强调文化意境与清晰教学层级。
为一页语文PPT生成插画，主题是"李白诗人简介"，页面类型为"图文并排型"。
画面：水墨风格，李白（701-762）饮酒赋诗的场景，李白身着唐代文人服饰，
手持酒杯，神情豪迈洒脱，背景是唐代长安城的远景，远处是终南山轮廓。
画面整体采用工笔与写意结合的风格，墨色浓淡相宜，大面积留白。
要求：4K及以上清晰度，中文文字清晰可读、无错字、无乱码，无英文字母。
```

### 3.4 完整输出

生成12页完整的提示词包（略，详见输出文件）

---

## Step 4: Layer 2 审核层

### 准确性审核

**审核维度：**

| 维度 | 状态 | 问题 | 建议 |
|------|------|------|------|
| 事实准确性 | ✅ pass | 无错误 | - |
| 逻辑一致性 | ✅ pass | 无矛盾 | - |
| 教育适宜性 | ✅ pass | 适合高中 | - |
| 风格一致性 | ⚠️ pass_with_notes | 第11页文字较多 | 考虑分2页 |

### 审核报告

```json
{
  "audit_report": {
    "topic": "将进酒",
    "overall_status": "pass_with_notes",
    "summary": {
      "total_pages": 12,
      "issues_count": 0,
      "warnings_count": 1,
      "notes_count": 1
    },
    "notes": [
      {
        "page": 11,
        "type": "内容密度",
        "content": "背诵默写页文字较多，可能影响视觉效果",
        "suggestion": "可考虑拆分为2页，或精简内容"
      }
    ]
  }
}
```

---

## 最终交付

### 输出文件

```
output/
├── 将进酒.md          # Markdown阅读版
├── 将进酒.json        # 结构化数据版
└── README.md          # 审核报告摘要
```

### 使用说明

1. **查看审核报告**：了解内容置信度和注意事项
2. **阅读Markdown版**：人工复核提示词内容
3. **使用JSON版**：程序化处理或批量修改
4. **按需调整**：根据审核建议修改特定页面

---

## 对比：v1.x vs v2.0

### v1.x 可能产生的问题

```
❌ 页面结构不匹配：
   - 使用了语文课文模板（生字学习、写字指导）
   - 对《将进酒》来说，不需要"生字学习"两页

❌ 内容可能不准确：
   - 李白生卒年可能写成701-761（错误）
   - 创作背景可能编造

❌ 知识深度不足：
   - 只有基本信息，缺少文学背景
   - 没有相关作品推荐
```

### v2.0 的改进

```
✅ 正确的页面结构：
   - 识别为诗词类型
   - 使用诗词专用模板
   - 页面：封面→诗人→背景→原诗→赏析→总结

✅ 准确的内容：
   - 李白701-762（已查验）
   - 创作时间约752年（标注置信度）

✅ 丰富的知识：
   - 详细的作者介绍
   - 完整的创作背景
   - 相关作品推荐
   - 教学建议
```

---

## 总结

三层架构的工作流程：

```
用户输入: "做一个《将进酒》的PPT"
    ↓
Layer 1: 解析 → 推断为"高中语文诗词"
    ↓
Layer 2: 查验 → 核实李白生平、创作背景
         补充 → 文学背景、相关作品
    ↓
Layer 3: 路由 → 选择"诗词模板"
         生成 → 12页完整提示词
    ↓
Layer 2: 审核 → 确认准确性
    ↓
交付: 完整的PPT提示词包
```

**核心价值：**
- 从模糊输入到精准输出
- 保证事实准确性
- 避免跨学科错配
- 提供教学深度

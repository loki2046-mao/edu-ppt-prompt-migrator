# Education Migration Framework

教育课件迁移框架

## Goal（目标）

将一个成功的 PPT 提示词包转换为可复用的生成系统。

## Layer Model（分层模型）

### Layer A: Template DNA（模板基因）

这些是在迁移中应该保持稳定的部分：

| 元素 | 说明 |
|------|------|
| deck rhythm | 课件节奏 |
| page-type system | 页面类型系统 |
| page-role sequence | 页面角色序列 |
| visual tone | 视觉基调 |
| framing language | 框架语言 |
| image composition rules | 图像构图规则 |
| prompt scaffolding | 提示词脚手架 |
| negative constraints | 负面约束 |
| clarity and resolution rules | 清晰度和分辨率规则 |

### Layer B: Topic Variables（主题变量）

这些是每个项目应该变化的部分：

| 元素 | 说明 |
|------|------|
| domain | 领域 |
| theme family | 主题家族 |
| topic title | 主题标题 |
| topic type | 主题类型 |
| subject | 学科 |
| unit or lesson | 单元或课程 |
| age group | 年龄段 |
| key knowledge point | 核心知识点 |
| examples or story world | 示例或故事世界 |
| chapter count | 页数 |

## Extraction Checklist（提取清单）

当阅读一个优秀的参考课件时，提取以下要素：

### 1. 页面角色

- `cover` - 封面
- `lead-in` - 导入
- `context` - 背景
- `concept explanation` - 概念讲解
- `example page` - 示例页
- `exercise page` - 练习页
- `recap page` - 复盘页
- `ending page` - 结束页

### 2. 提示词有效因素

- 视觉一致性
- 清晰的构图语言
- 特定教学场景
- 可重复的词句模式
- 幻灯片级功能清晰
- 可复用的风格前缀
- 固定的清晰度约束（如 4K、文字可读）

### 3. 区分内容与风格

**风格示例：**
- 低饱和水墨课堂风格
- 温暖的教育插画
- 儿童友好的扁平课件布局

**内容示例：**
- 司马光
- 唐诗意象
- 分数
- 英语天气词汇

**类别示例：**
- 课本课文
- 诗词鉴赏
- 通用课堂主题
- 自然知识
- 天文知识
- 物理或化学原理
- 生活知识

## Page Role Defaults（默认页面角色）

对于教育课件，使用以下基准顺序（除非用户提供更好的结构）：

1. **Cover** - 封面
2. **Hook or lesson situation** - 导入或课程情境
3. **Background or key question** - 背景或核心问题
4. **Core concept part 1** - 核心概念 1
5. **Core concept part 2** - 核心概念 2
6. **Core concept part 3** - 核心概念 3
7. **Example or application** - 示例或应用
8. **Interaction or practice** - 互动或练习
9. **Summary** - 总结
10. **Homework or extension** - 作业或延伸

**短课件**：压缩中间概念页  
**长课件**：在练习前扩展更多概念或示例页

## Common Page Types（常见页面类型）

### `A` 封面型
- 全出血主视觉
- 大标题叠加

### `B` 图文并排型
- 左图右文，或镜像
- 适合讲解和分析

### `C` 全图叙事型
- 一个强故事场景
- 底部文字条或叠加

### `D` 文字聚焦型
- 小型装饰插图
- 大文字区域

### `E` 互动引导型
- 中心问题
- 周围提示气泡或线索

### `F` 总结升华型
- 图文均衡
- 适合收尾和延伸

## Migration Rules（迁移规则）

### Same-subject migration（同学科迁移）

**示例：**
- `司马光砸缸` → `静夜思`
- `分数的初步认识` → `分数大小比较`

**保持：**
- 教育语调
- 页面类型家族
- 页面角色节奏
- 提示词结构
- 视觉系统
- 分辨率底线

**改变：**
- 故事世界
- 核心教学点
- 示例
- 练习设计

### Cross-subject migration（跨学科迁移）

**示例：**
- 语文 → 数学
- 语文 → 英语

**保持：**
- 课件节奏
- 教学清晰度
- 课件感觉
- 清晰度要求

**改变：**
- 图像符号
- 知识可视化风格
- 练习页面机制

### Education to non-subject migration（教育到非学科迁移）

**示例：**
- 课本课文 → 恐龙
- 课本课文 → 天文

**保持：**
- 演示节奏
- 讲解-应用结构
- 清晰度要求

**改变：**
- 不再适用的课堂特定符号
- 不再迁移的学科隐喻

### Education-and-knowledge category rule（教育与知识品类规则）

如果主题属于教育或知识，即使不是传统学校学科，也应该使用此迁移系统。

**示例：**
- 森林生态
- 植物生长
- 动物栖息地
- 恐龙知识
- 太阳系
- 简单机械
- 化学变化
- 安全教育
- 情绪学习

**决定因素**不是主题是否在教科书学科内。  
**决定因素**是课件是否仍然需要：
- 结构化讲解
- 教学清晰度
- 视觉场景
- 逐页知识传递

## Bulk Generation Rules（批量生成规则）

对于 30+ 主题：

- ✅ 强制先归一化
- ✅ 每条记录一个主题
- ✅ 生成前冻结模板 DNA
- ✅ 除非明确要求，否则不要即兴发挥每行风格
- ✅ 输出结构化文件，而非一个巨大的混合响应
- ✅ 将相同的 4K 或更高规则带入每一行

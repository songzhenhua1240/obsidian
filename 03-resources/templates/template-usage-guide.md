---
title: "模板使用指南"
tags: ["指南", "模板", "使用说明", "{{date: YYYY}}"]
created: "{{date: YYYY-MM-DDTHH:mm:ss}}"
modified: "{{date: YYYY-MM-DDTHH:mm:ss}}"
type: resource
status: published
priority: medium
area: learning
description: "Obsidian 模板系统的使用指南和最佳实践"
---
# 模板使用指南

> 📚 *统一模板规范，提升笔记质量*

## 🎯 模板系统概述

### 模板类型
这个 vault 包含以下几种类型的模板：

#### 1. 笔记模板
| 模板名称 | 用途 | 适用场景 |
|---------|------|---------|
| [[note-template]] | 通用笔记模板 | 日常笔记、会议记录、想法记录 |
| [[daily-work-template]] | 工作日报模板 | 每日工作进度记录 |
| [[journal-template]] | 日记模板 | 个人日记、心情记录 |

#### 2. 项目模板
| 模板名称 | 用途 | 适用场景 |
|---------|------|---------|
| [[project-template]] | 项目管理模板 | 项目规划、任务管理 |
| [[area-template]] | 领域管理模板 | 工作领域、生活领域管理 |
| [[resource-template]] | 资源管理模板 | 学习资源、工具资源管理 |
| [[archive-template]] | 归档管理模板 | 项目归档、资料归档 |

#### 3. 专用模板
| 模板名称 | 用途 | 适用场景 |
|---------|------|---------|
| [[book-note-template]] | 读书笔记模板 | 书籍阅读记录 |
| [[weekly-work-summary-template]] | 周报模板 | 工作周总结 |
| [[monthly-work-summary-template]] | 月报模板 | 工作月总结 |

---

## 🚀 快速使用指南

### 使用 Templater 插件

#### 1. 安装插件
在 Obsidian 的插件市场中安装 **Templater** 插件。

#### 2. 基本使用方法
```markdown
1. 按下 `Cmd/Ctrl + N` 创建新文件
2. 选择 "New from template"
3. 选择所需的模板
4. 文件将自动创建并填充模板内容
```

#### 3. 快速命令
```markdown
- "Templater: Create new note from template"
- "Templater: Insert template"
- "Templater: Open template folder"
```

### 使用 QuickAdd 插件

#### 1. 安装插件
在 Obsidian 的插件市场中安装 **QuickAdd** 插件。

#### 2. 配置模板
1. 打开 QuickAdd 设置
2. 添加新的命令
3. 选择 "Create note from template"
4. 选择模板和保存位置

---

## 📝 模板详细说明

### 通用笔记模板 ([[note-template]])
**适用场景：** 日常笔记、会议记录、想法记录

**Frontmatter 字段：**
```yaml
title: "文件标题"
tags: []
created: "2024-12-27T10:00:00"
modified: "2024-12-27T10:00:00"
type: note  # project, area, resource, archive, journal
status: draft  # draft, published, archived
priority: medium  # low, medium, high
area: ""  # work, life, learning, health
project: ""
related: []
```

**使用方法：**
1. 选择通用笔记模板
2. 填写标题和相关信息
3. 编写具体内容
4. 使用标签进行分类

### 工作日报模板 ([[daily-work-template]])
**适用场景：** 每日工作进度记录

**主要特点：**
- 任务清单管理
- 工作时间记录
- 完成率统计
- 明日计划安排

**使用方法：**
1. 每天早上或晚上使用
2. 记录当日完成的任务
3. 统计工作时间和完成率
4. 安排明日计划

### 项目管理模板 ([[project-template]])
**适用场景：** 项目规划、任务管理

**主要特点：**
- 项目概述和目标
- 团队成员管理
- 时间线和里程碑
- 预算和资源管理

**使用方法：**
1. 项目启动时创建
2. 填写项目基本信息
3. 制定详细计划
4. 定期更新进展

### 领域管理模板 ([[area-template]])
**适用场景：** 工作领域、生活领域管理

**主要特点：**
- 领域概览和统计
- 项目和任务管理
- 团队协作管理
- 资源和工具管理

**使用方法：**
1. 为每个领域创建一个
2. 管理该领域的所有项目
3. 统计领域整体表现
4. 协调资源分配

---

## 🎨 模板自定义

### 修改模板

#### 1. 修改 Frontmatter
打开模板文件，修改 `---` 之间的元数据：

```yaml
title: "新标题"
tags: ["新标签", "自定义"]
description: "新的描述"
```

#### 2. 修改内容结构
在模板内容部分，可以：
- 添加新的章节
- 修改现有标题
- 调整布局结构
- 增加提示信息

#### 3. 添加变量
使用 Templater 的变量语法：

```markdown
{{title}} - 当前文件名
{{date: YYYY-MM-DD}} - 当前日期
{{time: HH:mm}} - 当前时间
{{user}} - 用户名
```

### 创建自定义模板

#### 1. 复制现有模板
```markdown
1. 复制一个现有模板
2. 修改 Frontmatter 和内容
3. 保存到模板目录
4. 更新 QuickAdd 配置
```

#### 2. 从头创建模板
```markdown
1. 创建新的 Markdown 文件
2. 添加 Frontmatter
3. 编写模板内容
4. 添加变量和占位符
5. 保存到模板目录
```

#### 3. 模板命名规范
```markdown
- 使用英文和连字符
- 格式：template-name.md
- 示例：meeting-notes-template.md
```

---

## 🔧 高级功能

### 条件渲染
使用 Templater 的条件语法：

```markdown
<%* if (condition) { %>
  显示内容1
<%* } else { %>
  显示内容2
<%* } %>
```

### 循环处理
使用 Templater 的循环语法：

```markdown
<%* for (let item of items) { %>
- 项目：{{item}}
<%* } %>
```

### 函数调用
使用 JavaScript 函数：

```markdown
<%*
const today = moment().format('YYYY-MM-DD');
const week = moment().isoWeek();
%>
今天是：{{today}}
本周是：第{{week}}周
```

---

## 📊 模板统计

### 模板使用统计
```dataview
TABLE WITHOUT ID
  count(file) as 使用次数,
  file.frontmatter.template as 模板类型
FROM "06-journal/daily"
WHERE file.frontmatter.template != null
GROUP BY file.frontmatter.template
SORT 使用次数 DESC
```

### 模板效果分析
```dataview
TABLE WITHOUT ID
  round(avg(file.frontmatter.completion_percentage), 1) as 平均完成率,
  count(file) as 使用数量
FROM "06-journal/daily"
WHERE file.frontmatter.template = "daily-work-template"
GROUP BY file.frontmatter.template
```

---

## 🎯 最佳实践

### 1. 模板选择原则
```markdown
- 选择合适的模板类型
- 根据内容复杂度选择模板
- 保持模板的一致性
- 避免过度定制
```

### 2. 内容填写规范
```markdown
- 填写完整的 Frontmatter
- 使用标准化的标签
- 保持内容的结构化
- 添加相关的链接
```

### 3. 模板维护建议
```markdown
- 定期更新模板内容
- 收集用户反馈
- 持续改进模板设计
- 保持模板库的整洁
```

---

## 🚨 常见问题

### 问题1：模板无法正常使用
**解决方案：**
1. 检查 Templater 插件是否安装
2. 确认模板文件路径正确
3. 重启 Obsidian 插件

### 问题2：变量无法正常显示
**解决方案：**
1. 检查变量语法是否正确
2. 确认 Templater 插件版本
3. 查看控制台错误信息

### 问题3：模板创建的文件位置不对
**解决方案：**
1. 检查 QuickAdd 配置
2. 修改模板中的路径
3. 确认目录权限设置

### 问题4：无法找到自定义模板
**解决方案：**
1. 检查模板文件是否在正确目录
2. 重启 QuickAdd 插件
3. 重新加载模板列表

---

## 📞 获取帮助

### 插件文档
- **Templater 插件文档：** [GitHub 仓库](https://github.com/SilentVoid13/Templater)
- **QuickAdd 插件文档：** [GitHub 仓库](https://github.com/chhoumann/quickadd)

### 社区支持
- **Obsidian 官方论坛：** [community.obsidian.md](https://forum.obsidian.md/)
- **中文社区：** [Obsidian 中文论坛](https://forum.obsidian.tencent.com/)

### 联系方式
- **模板问题：** [[技术支持]]
- **功能建议：** [[功能建议]]
- **Bug 报告：** [[Bug 报告]]

---

## 📋 模板更新日志

### v1.0.0 ({{date: YYYY-MM-DD}})
- ✅ **初始版本：** 创建基础模板系统
- ✅ **模板类型：** 包含7种常用模板
- ✅ **使用指南：** 详细的使用说明
- ✅ **最佳实践：** 模板使用最佳实践

### v0.9.0 (2024-12-20)
- 🔧 **测试版本：** 模板系统测试
- 🔧 **功能验证：** 各类模板功能验证

---

## 🎯 下一步计划

### 近期计划
- [ ] **模板扩展：** 增加5-10个新的专用模板
- [ ] **功能优化：** 优化模板创建流程
- [ ] **用户体验：** 改进模板使用体验

### 长期计划
- [ ] **AI 集成：** 集成 AI 功能辅助模板填充
- [ ] **自动化：** 实现更多自动化功能
- [ ] **协作功能：** 支持团队协作模板

---

> 🌟 *统一模板，提升效率*
> 📚 *规范内容，便于管理*
> 💪 *持续改进，精益求精*

---

## 🏷️ 相关资源

### 模板相关
- [[通用笔记模板]]
- [[项目管理模板]]
- [[工作日报模板]]
- [[读书笔记模板]]

### 工具相关
- [[Templater 插件]]
- [[QuickAdd 插件]]
- [[Dataview 插件]]

### 管理相关
- [[项目管理规范]]
- [[文档管理规范]]
- [[知识管理规范]]

---

### 版本信息
- **当前版本：** v1.0.0
- **维护状态：** 活跃维护
- **更新频率：** 每月更新
- **兼容性：** Obsidian v1.0+

---

> 🚀 *模板系统是知识管理的基础设施*
> 🎯 *统一规范，提升效率*
> 💪 *让知识管理变得更加简单*
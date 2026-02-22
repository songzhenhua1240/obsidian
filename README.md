# PARA 知识管理系统

> 🎯 基于 PARA 模型的个人知识管理系统

## 📁 目录结构

```
para-sample-vault2/
├── 01-projects/           # 项目目录 (PARA - Projects)
│   ├── active/           # 进行中的项目
│   ├── planning/          # 规划中的项目
│   └── completed/        # 已完成项目
├── 02-areas/             # 领域目录 (PARA - Areas)
│   ├── work/             # 工作领域
│   ├── life/             # 生活领域
│   ├── learning/         # 学习领域
│   └── health/           # 健康领域
├── 03-resources/         # 资源目录 (PARA - Resources)
│   ├── templates/        # 模板文件
│   ├── components/       # 可复用组件
│   ├── references/       # 参考资料
│   └── assets/           # 图片和附件
├── 04-archives/          # 归档目录 (PARA - Archives)
├── 05-inbox/             # 收件箱 (未分类内容)
└── 06-journal/           # 日记目录
    ├── daily/            # 日记 (YYYY-MM-DD)
    ├── weekly/           # 周记 (YYYY-WW)
    └── monthly/          # 月记 (YYYY-MM)
```

## 🏷️ 文件命名规范

- **日期格式：** `YYYY-MM-DD`
- **标题格式：** 使用连字符连接的英文
- **特殊字符：** 避免使用中文括号和特殊符号

## 📝 Frontmatter 模板

### 通用笔记模板
```yaml
---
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
---
```

### 日记模板
```yaml
---
title: "2024-12-27"
tags: ["日记", "2024", "12", "27"]
created: "2024-12-27T10:00:00"
modified: "2024-12-27T10:00:00"
type: journal
status: published
priority: low
area: life
journal_type: daily
---
```

### 项目模板
```yaml
---
title: "项目名称"
tags: ["项目", "project_type"]
created: "2024-12-27T10:00:00"
modified: "2024-12-27T10:00:00"
type: project
status: planning  # planning, active, completed, on-hold
priority: medium  # low, medium, high
area: ""  # work, life, learning
project_lead: ""
team_members: []
start_date: ""
end_date: ""
budget: ""
related: []
---
```

## 🎯 使用指南

### PARA 模型说明
- **Projects (项目)：** 有明确目标的临时性项目
- **Areas (领域)：** 需要持续关注的长期领域
- **Resources (资源)：** 可复用的参考资料和模板
- **Archives (归档)：** 已完成的项目和过时的内容

### 文件分类规则
1. **项目文件：** 放在 `01-projects/` 对应的子目录中
2. **领域文件：** 放在 `02-areas/` 对应的子目录中
3. **资源文件：** 放在 `03-resources/` 对应的子目录中
4. **归档文件：** 放在 `04-archives/` 中
5. **日记文件：** 放在 `06-journal/` 对应的子目录中
6. **未分类文件：** 暂时放在 `05-inbox/` 中

## 🔧 工具和插件

### 推荐插件
- **Templater：** 自动化模板生成
- **Dataview：** 数据查询和统计
- **Kanban：** 看板视图
- **Excalidraw：** 绘图功能
- **QuickAdd：** 快速添加文件

### 样式设置
- 使用 **Composer** 主题
- 采用 **Minimal** 风格
- 支持深色模式

## 📊 统计信息

- **目录数量：** 6 个主要目录
- **模板数量：** 4 个标准模板
- **文件类型：** Markdown 格式
- **同步支持：** 支持多设备同步

---

> 🌟 *这是一个持续优化的知识管理系统*
> 📚 *让知识管理变得简单而高效*
> 🎯 *每天进步一点点*

---

## 如何切换主题配色？

模板使用了 Components 的配套主题 [Composer](https://mp.weixin.qq.com/s/uLoA28WmILE1nsnpQGZ2Uw)，主题有三套配色方案，可以在「设置→第三方插件：Style Settings」里切换配色方案。

## 说明
- 不同的==领域==会在 `02-areas/` 目录下以一个直接子目录表示，子目录下用于存放==项目==文件
- 每个领域也会有一个同名的 md 文件，每个项目的 area 属性会以双链的形式关联到领域 md 文件
	- 便于通过反链统计到领域项目数
	- 便于在关系图谱中体现出来领域和项目的关系
- 每个领域会有一个关联的 components 文件，相当于该领域的可视化管理入口 ，存放在 `03-resources/components/` 目录下

## 书库
> [!important]
> 请先打开插件配置，在 weread 插件里扫码登录微信读书，然后再到[[书库.components|书库]]同步微信读书笔记到本地库

## 日记
新建的日记默认会保存的 `06-journal/daily/` 目录下，可以在「设置→日记」里修改`新建日期的保存位置`自定义。

## 如何集成本库到个人的知识库？
将本库的文件夹复制到个人的库下即可，但是由于各个按钮是根据文件路径来打开指定页面的，所以需要按需更新一下相关按钮的配置

# obsidian

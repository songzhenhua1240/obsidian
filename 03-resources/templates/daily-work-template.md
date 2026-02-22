---
title: "{{date: YYYY-MM-DD}}-daily-work"
tags: ["工作", "日报", "{{date: YYYY}}", "{{date: MM}}", "{{date: DD}}"]
created: "{{date: YYYY-MM-DDTHH:mm:ss}}"
modified: "{{date: YYYY-MM-DDTHH:mm:ss}}"
type: journal
status: published
priority: high
area: work
journal_type: daily_work
template: daily-work

# 📋 人员信息字段
employee_name: ""           # 员工姓名
employee_id: ""              # 员工工号
department: ""               # 所属部门
position: ""                 # 职位
supervisor: ""               # 直接主管
project_name: ""             # 当前项目
team_name: ""                # 团队名称
office_location: ""         # 办公地点

# 📊 工作统计字段
completion_percentage: 0     # 完成率 (0-100)
focus_hours: 0              # 专注时长
actual_hours: 0             # 实际工作时长
meeting_hours: 0             # 会议时长
planned_tasks: 0            # 计划任务数
completed_tasks: 0          # 完成任务数
work_mood: ""               # 工作状态 (excellent/good/normal/needs_improvement)

# 🎯 重点项目信息
key_achievements: ""        # 今日关键成果
challenges_encountered: ""   # 遇到的挑战
skills_applied: []          # 应用技能
learning_points: []         # 学习要点
---
# {{date: YYYY-MM-DD}} 工作日报

## 👤 基本信息总览

### 📋 人员信息
- **员工姓名：** {{employee_name}}
- **员工工号：** {{employee_id}}
- **所属部门：** {{department}}
- **职位：** {{position}}
- **直接主管：** {{supervisor}}
- **办公地点：** {{office_location}}

### 🎯 项目信息
- **当前项目：** {{project_name}}
- **团队名称：** {{team_name}}

---

## 📊 今日工作概览

### 🎯 工作效率
- **今日完成度：** {{completion_percentage}}%
- **专注时长：** {{focus_hours}}小时
- **实际工作时长：** {{actual_hours}}小时
- **会议时长：** {{meeting_hours}}小时
- **工作状态：** {{work_mood}}

### 📈 任务统计
- **计划任务数：** {{planned_tasks}}个
- **完成任务数：** {{completed_tasks}}个
- **完成率：** {{completion_percentage}}%

### 📝 今日总结
> 今日整体工作情况概述...

---

## 📋 今日工作清单

### ✅ 已完成任务
```tasks
not done
due on {{date: YYYY-MM-DD}}
done on {{date: YYYY-MM-DD}}
```

- [ ] 任务1 - 项目名称
- [ ] 任务2 - 项目名称
- [ ] 任务3 - 项目名称

### 🔄 进行中任务
```tasks
not done
due after {{date: YYYY-MM-DD}}
scheduled on {{date: YYYY-MM-DD}}
```

- [ ] 任务4 - 项目名称
- [ ] 任务5 - 项目名称

### ⏳ 待开始任务
```tasks
not done
due before {{date: YYYY-MM-DD}}
```

- [ ] 任务6 - 项目名称
- [ ] 任务7 - 项目名称

---

## 🎯 今日重点成果

### ✅ 关键成果
- **核心贡献：** {{key_achievements}}
- **项目进度：** 在 "{{project_name}}" 中的关键进展

### 💡 技术成长
```dataview
TABLE
  skill,
  "✅" as 掌握
FROM "06-journal/daily"
WHERE contains(file.frontmatter.skills_applied, skill)
FLATTEN skills_applied as skill
```

### 🚀 遇到的挑战
**挑战详情：** {{challenges_encountered}}

### 📚 学习要点
**今日学习：** {{learning_points}}

### 🔄 团队协作
- **协作内容：**
- **沟通效果：**
- **改进建议：**

---

## 💼 工作详情

### 📈 数据统计
| 项目 | 计划 | 实际 | 完成率 |
|------|------|------|--------|
| 任务1 | 3h | 2h | 66% |
| 任务2 | 2h | 3h | 150% |
| 任务3 | 1h | 1h | 100% |

### 📝 工作日志
**08:30-09:00** - 晨会 & 今日计划
**09:00-10:30** - 任务1开发
**10:30-12:00** - 任务2评审
**13:30-15:00** - 任务3实现
**15:00-16:30** - 技术文档编写
**16:30-18:00** - 代码审查 & 测试

---

## 🚨 遇到的问题

### 技术难题
- **问题描述：**
- **尝试的解决方案：**
- **需要帮助的地方：**

### 流程问题
- **问题描述：**
- **改进建议：**

### 资源需求
- **所需资源：**
- **申请状态：**

---

## 📈 明日计划

### 🎯 核心目标
- [ ] 目标1 - 优先级：高
- [ ] 目标2 - 优先级：中
- [ ] 目标3 - 优先级：低

### 📋 任务清单
```tasks
not done
due before {{next: YYYY-MM-DD}}
```

- [ ] 任务8 - 项目名称
- [ ] 任务9 - 项目名称
- [ ] 任务10 - 项目名称

### ⚡ 准备事项
- [ ] 准备会议材料
- [ ] 代码部署准备
- [ ] 文档更新

---

## 🏷️ 人员标签

### 📊 个人信息
- [[{{employee_name}}]]
- #{{employee_name}}
- #{{department}}
- #{{position}}
- #{{team_name}}

### 📈 绩效标签
- #{{completion_percentage}}%完成率
- #{{work_mood}}
- #{{focus_hours}}h专注

### 🎯 项目标签
- #{{project_name}}
- #团队协作
- #技术成长

---

## 📝 学习与成长

### 📚 新知识点
- **学习内容：**
- **实践应用：**
- **掌握程度：**

### 💡 改进建议
- **工作流程：**
- **时间管理：**
- **技能提升：**

---

## 👥 团队协作

### 🤝 协作记录
- **会议参与：**
- **代码协作：**
- **问题讨论：**

### 📞 沟通总结
- **沟通效率：**
- **协作效果：**
- **改进方向：**

---

## 🏷️ 标签管理

### 相关项目
- [[项目A]]
- [[项目B]]
- [[项目C]]

### 技术标签
- #开发
- #测试
- #文档
- #会议

---

## 📊 数据统计

### 工作时长
- **计划工作：** 8小时
- **实际工作：** {{actual_hours}}小时
- **专注时间：** {{focus_hours}}小时
- **会议时间：** {{meeting_hours}}小时

### 任务完成
- **计划任务：** {{planned_tasks}}个
- **完成任务：** {{completed_tasks}}个
- **完成率：** {{completion_percentage}}%

---

## 🔄 自动汇总字段

### 本周汇总
- [[{{date: YYYY-MM}}-week-{{date: WW}}-work-summary]]

### 月度汇总
- [[{{date: YYYY-MM}}-monthly-work-summary]]

### 季度汇总
- [[{{date: YYYY}}-Q{{quarter}}-work-summary]]

---

> 📝 *工作日报记录于 {{date: YYYY-MM-DD}}*
> 🎯 *持续进步，追求卓越*
> 🌟 *今日的努力，明天的收获*
---

## 📋 模板说明

### 🎯 多人员管理功能
**新增字段说明：**
- `employee_name`: 员工姓名 - 个人标识
- `employee_id`: 员工工号 - 唯一标识
- `department`: 所属部门 - 组织架构
- `position`: 职位 - 岗位信息
- `supervisor`: 直接主管 - 管理关系
- `project_name`: 当前项目 - 项目分配
- `team_name`: 团队名称 - 团队归属

### 📊 工作统计字段
**核心统计：**
- `completion_percentage`: 完成率 (0-100)
- `focus_hours`: 专注时长
- `actual_hours`: 实际工作时长
- `meeting_hours`: 会议时长
- `planned_tasks`: 计划任务数
- `completed_tasks`: 完成任务数
- `work_mood`: 工作状态 (excellent/good/normal/needs_improvement)

### 💡 技能成长字段
**能力追踪：**
- `key_achievements`: 关键成果记录
- `challenges_encountered`: 挑战描述
- `skills_applied`: 应用技能列表
- `learning_points`: 学习要点记录

### 🚀 使用方法
1. 使用 `Templater` 插件快速创建日报
2. 填写人员信息字段
3. 更新工作统计数据
4. 使用 `Tasks` 插件管理任务清单
5. 系统自动生成个人标签

### 📈 汇总规则
- 个人日报自动汇总到团队统计
- 支持部门、项目、团队多维度统计
- 使用 `Dataview` 插件生成团队报表
- 标签系统支持快速检索和分析

---

## 🎉 模板优化完成！

**优化内容：**
✅ 增加多人员管理字段
✅ 优化数据统计结构
✅ 添加技能成长追踪
✅ 完善标签系统
✅ 增强自动化功能

**使用提示：**
- 首次使用时请填写完整的人员信息
- 每日报自动生成个人工作档案
- 系统支持团队数据自动汇总
---
title: "{{title}}"
tags: ["领域", "{{area_name}}", "{{date: YYYY}}"]
created: "{{date: YYYY-MM-DDTHH:mm:ss}}"
modified: "{{date: YYYY-MM-DDTHH:mm:ss}}"
type: area
status: active
priority: high
area: "{{area_name}}"
description: "{{area_description}}"
---
# {{title}}

> 💼 *{{area_description}}*

## 📊 领域概览

### 核心指标
- **活跃项目：** {{active_projects}}
- **进行中任务：** {{active_tasks}}
- **本月完成率：** {{month_completion_rate}}%
- **团队规模：** {{team_size}}

### 工作重点
- 🎯 **战略目标**：{{strategic_goals}}
- 🚀 **项目进展**：{{project_progress}}
- 👥 **团队协作**：{{team_collaboration}}
- 💡 **创新突破**：{{innovation}}

---

## 🎯 当前项目

### 进行中项目
```dataview
TABLE WITHOUT ID
  file.link as 项目,
  choice(file.frontmatter.status == "completed", "✅", choice(file.frontmatter.status == "active", "🔄", "⏳")) as 状态,
  choice(file.frontmatter.priority == "high", "🔴", choice(file.frontmatter.priority == "medium", "🟡", "🟢")) as 优先级,
  file.frontmatter.progress as 进度,
  file.frontmatter.end_date as 截止日期
FROM "01-projects/active"
WHERE file.frontmatter.area = "{{area_name}}"
SORT file.frontmatter.priority DESC, file.frontmatter.progress DESC
```

### 规划中项目
```dataview
TABLE WITHOUT ID
  file.link as 项目,
  file.frontmatter.start_date as 开始日期,
  file.frontmatter.end_date as 结束日期,
  file.frontmatter.priority as 优先级
FROM "01-projects/planning"
WHERE file.frontmatter.area = "{{area_name}}"
SORT file.frontmatter.priority DESC
```

---

## 📋 领域任务

### 今日任务
```tasks
not done
due on {{date: YYYY-MM-DD}}
area from "{{title}}"
```

### 本周任务
```tasks
not done
due after {{date: YYYY-MM-DD}}
due before {{next: YYYY-MM-DD}}
area from "{{title}}"
```

### 逾期任务
```tasks
not done
before {{date: YYYY-MM-DD}}
area from "{{title}}"
```

---

## 💼 工作流程

### 标准流程
1. **需求分析** → 2. **方案设计** → 3. **开发实施** → 4. **测试验证** → 5. **部署上线** → 6. **运维监控**

### 质量标准
- **代码质量**：{{code_quality}}
- **文档完整性**：{{documentation}}
- **测试覆盖率**：{{test_coverage}}
- **用户满意度**：{{user_satisfaction}}

---

## 👥 团队协作

### 团队成员
- **项目负责人**：{{project_manager}}
- **开发工程师**：{{developers}}
- **测试工程师**：{{testers}}
- **产品经理**：{{product_manager}}
- **设计师**：{{designers}}

### 协作工具
- **项目管理**：{{project_management}}
- **代码管理**：{{code_management}}
- **文档管理**：{{documentation}}
- **沟通工具**：{{communication}}

---

## 📈 领域统计

### 月度统计
```dataview
TABLE WITHOUT ID
  count(file) as 工作日,
  round(avg(file.frontmatter.completion_percentage), 1) as 平均完成率,
  sum(file.frontmatter.focus_hours) as 总专注时长,
  sum(file.frontmatter.meeting_hours) as 总会议时长
FROM "06-journal/daily"
WHERE date >= date(this.file.name, "-1M") AND date <= date(this.file.name, "-0d")
WHERE contains(file.tags, "{{area_name}}")
```

### 项目统计
```dataview
TABLE WITHOUT ID
  count(file) as 项目数,
  round(avg(file.frontmatter.progress), 1) as 平均进度,
  count(file) WHERE file.frontmatter.status = "completed" as 已完成
FROM "01-projects"
WHERE file.frontmatter.area = "{{area_name}}"
```

---

## 🎯 领域目标

### 年度目标
- [ ] {{goal_1}}
- [ ] {{goal_2}}
- [ ] {{goal_3}}

### 季度目标
- [ ] {{q1_goal_1}}
- [ ] {{q1_goal_2}}

### 月度目标
- [ ] {{month_goal_1}}
- [ ] {{month_goal_2}}

---

## 📚 领域资源

### 文档资源
- [[工作流程文档]]
- [[项目管理指南]]
- [[技术规范文档]]
- [[团队协作手册]]

### 模板资源
- [[daily-work-template]]
- [[weekly-work-summary-template]]
- [[monthly-work-summary-template]]

### 工具资源
- [[项目管理工具]]
- [[开发工具]]
- [[测试工具]]
- [[部署工具]]

---

## 🏆 成功案例

### 近期成就
- **项目A成功上线** 🎉
- **效率提升30%** 📈
- **客户满意度95%** ⭐

### 最佳实践
- **敏捷开发**：{{agile_practice}}
- **持续集成**：{{ci_practice}}
- **自动化测试**：{{automation_practice}}

---

## 🔧 领域改进

### 改进措施
- **流程优化**：{{process_improvement}}
- **技术升级**：{{tech_upgrade}}
- **人员培训**：{{training}}

### 问题解决
- **技术难题**：{{technical_issues}}
- **流程瓶颈**：{{process_bottlenecks}}
- **资源限制**：{{resource_constraints}}

---

## 📝 工作日志

### 重要会议
- **会议记录**：{{meeting_notes}}
- **决策要点**：{{decisions}}
- **行动计划**：{{action_items}}

### 工作总结
- **周总结**：[[{{date: YYYY}}-week-{{date: WW}}-work-summary]]
- **月总结**：[[{{date: YYYY-MM}}-monthly-work-summary]]
- **季总结**：[[{{date: YYYY}}-Q{{quarter}}-work-summary]]

---

## 🔄 关联链接

### 相关领域
- [[学习]] - 技能提升
- [[生活]] - 工作生活平衡

### 相关项目
- [[核心项目A]]
- [[核心项目B]]

### 相关资源
- [[工作模板]]
- [[工作工具]]

---

> 🎯 *持续改进，追求卓越*
> 💪 *团队协作，共创辉煌*
> 🌟 *每一个成功都源于不懈的努力*

---

## 📋 快速操作

### 创建工作日报
```button
name 创建工作日报
action templater:append_template
template daily-work-template.md
target 06-journal/daily/{{date: YYYY-MM-DD}}-daily-work.md
```

### 创建周报
```button
name 创建周报
action templater:append_template
template weekly-work-summary-template.md
target 06-journal/weekly/{{date: YYYY}}-week-{{date: WW}}-work-summary.md
```

### 创建月报
```button
name 创建月报
action templater:append_template
template monthly-work-summary-template.md
target 06-journal/monthly/{{date: YYYY-MM}}-monthly-work-summary.md
```

---

## 📊 统计面板

### 今日统计
```dataview
TABLE WITHOUT ID
  choice(count(TASK) where due = date(today) and completed, count(TASK) where due = date(today) and completed, 0) as 已完成任务,
  choice(count(TASK) where due = date(today) and !completed, count(TASK) where due = date(today) and !completed, 0) as 未完成任务,
  choice(count(TASK) where due = date(today) and completed, round(count(TASK) where due = date(today) and completed * 100.0 / count(TASK) where due = date(today)), 0) as 完成率
FROM ""
```

### 本周统计
```dataview
TABLE WITHOUT ID
  count(file) as 工作日,
  round(avg(file.frontmatter.completion_percentage), 1) as 平均完成率,
  sum(file.frontmatter.focus_hours) as 总专注时长
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 week) AND date <= date(today)
WHERE contains(file.tags, "{{area_name}}")
```

### 项目统计
```dataview
TABLE WITHOUT ID
  count(file) as 项目总数,
  round(avg(file.frontmatter.progress), 1) as 平均进度,
  count(file) WHERE file.frontmatter.status = "completed" as 已完成项目
FROM "01-projects"
WHERE file.frontmatter.area = "{{area_name}}"
```

---

## 🎯 下一步行动

### 紧急任务
- [ ] {{urgent_task_1}}
- [ ] {{urgent_task_2}}

### 重要任务
- [ ] {{important_task_1}}
- [ ] {{important_task_2}}

### 常规任务
- [ ] {{routine_task_1}}
- [ ] {{routine_task_2}}

---

> 🚀 *行动是最好的策略*
> 🎯 *目标明确，执行到位*
> 💪 *全力以赴，成就梦想*
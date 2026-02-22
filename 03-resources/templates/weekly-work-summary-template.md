---
title: "{{date: YYYY}}-week-{{date: WW}}-work-summary"
tags: ["工作", "周报", "{{date: YYYY}}", "{{date: MM}}", "week-{{date: WW}}", "团队统计"]
created: "{{date: YYYY-MM-DDTHH:mm:ss}}"
modified: "{{date: YYYY-MM-DDTHH:mm:ss}}"
type: journal
status: published
priority: high
area: work
journal_type: weekly_summary
template: weekly-work-summary

# 📊 团队统计字段
team_lead_name: ""            # 团队负责人
team_size: 0                  # 团队人数
department_name: ""           # 部门名称
reporting_period: ""          # 报告周期

# 📈 周度统计字段
week_completion_rate: 0       # 周度完成率
core_goals_completed: 0       # 完成核心目标数
total_core_goals: 0           # 总核心目标数
milestones_achieved: 0        # 里程碑达成数

# ⏱️ 时间统计字段
week_hours: 0                 # 周工作时长
last_week_hours: 0            # 上周工作时长
hours_change: 0              # 工作时长变化
week_tasks_done: 0           # 周完成任务数
last_week_tasks_done: 0      # 上周完成任务数
tasks_change: 0               # 任务完成变化
week_meetings: 0              # 周会议时长
last_week_meetings: 0         # 上周会议时长
meetings_change: 0            # 会议时长变化

# 🎯 成果字段
tech_stack: ""                # 技术栈
technical_challenges: ""       # 技术挑战
learning_outcomes: ""         # 学习成果
meeting_count: 0              # 会议次数
collaboration_projects: 0     # 协作项目数
communication_quality: ""     # 沟通质量

# 💡 改进字段
improvement_rate: 0           # 改进率
meeting_efficiency: 0         # 会议效率
code_quality_score: 0         # 代码质量评分
documentation_completeness: 0 # 文档完整性
cross_team_projects: 0        # 跨团队项目
knowledge_sharing: 0          # 知识分享

# 🚨 问题字段
technical_issues: ""          # 技术问题
solutions: ""                 # 解决方案
lessons_learned: ""           # 经验总结
process_issues: ""            # 流程问题
improvement_suggestions: ""    # 改进建议
implementation_plan: ""        # 实施计划
personnel_needs: ""           # 人员需求
technical_needs: ""           # 技术需求
budget_needs: ""              # 预算需求

# 📊 图表数据字段
monday_hours: 0               # 周一工时
tuesday_hours: 0              # 周二工时
wednesday_hours: 0            # 周三工时
thursday_hours: 0             # 周四工时
friday_hours: 0               # 周五工时
completed_tasks: 0            # 已完成任务
in_progress_tasks: 0         # 进行中任务
not_started_tasks: 0         # 未开始任务
development_hours: 0          # 开发工时
meeting_hours: 0              # 会议工时
documentation_hours: 0        # 文档工时
testing_hours: 0              # 测试工时
other_hours: 0                # 其他工时

# 🎯 目标字段
goal_1_description: ""        # 目标1描述
goal_1_priority: ""           # 目标1优先级
goal_2_description: ""        # 目标2描述
goal_2_priority: ""           # 目标2优先级
goal_3_description: ""        # 目标3描述
goal_3_priority: ""           # 目标3优先级

# 💡 学习字段
new_tech_skills: ""           # 新技术技能
new_soft_skills: ""           # 新软技能
new_management_skills: ""     # 新管理技能
knowledge_growth: ""          # 知识增长
ability_improvement: ""       # 能力提升
experience_accumulation: ""   # 经验积累

# 👥 团队字段
led_projects: 0               # 主导项目
participated_projects: 0      # 参与项目
supported_projects: 0         # 支持项目
effective_meetings: 0        # 有效会议
issues_resolved: 0           # 问题解决
knowledge_share_sessions: 0   # 知识分享

# 🏆 成就字段
personal_achievement: ""      # 个人成就
skill_certification: ""       # 技能认证
innovation_breakthrough: ""    # 创新突破
team_achievement: ""           # 团队成就
project_success: ""          # 项目成功
quality_improvement: ""      # 质量提升
---
# {{date: YYYY}}年第{{date: WW}}周工作总结

## 📊 团队工作概览

### 👥 团队基本信息
- **团队负责人：** {{team_lead_name}}
- **团队人数：** {{team_size}}人
- **所属部门：** {{department_name}}
- **报告周期：** {{reporting_period}}

---

## 📈 团队效率总览

### 🎯 团队目标达成
- **团队完成率：** {{week_completion_rate}}%
- **核心目标完成：** {{core_goals_completed}}/{{total_core_goals}}
- **里程碑达成：** {{milestones_achieved}}个

### 📊 团队效率统计
| 指标 | 本周 | 上周 | 变化 | 趋势 |
|------|------|------|------|------|
| 团队总工时 | {{week_hours}}h | {{last_week_hours}}h | {{hours_change}}% | {{hours_trend}} |
| 完成任务 | {{week_tasks_done}}个 | {{last_week_tasks_done}}个 | {{tasks_change}}% | {{tasks_trend}} |
| 会议时长 | {{week_meetings}}h | {{last_week_meetings}}h | {{meetings_change}}% | {{meetings_trend}} |
| 人均工时 | {{week_hours/team_size}}h | {{last_week_hours/team_size}}h | {{hours_change/team_size}}% | 人均趋势 |

### 👥 员工表现排行
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  department as 部门,
  round(avg(completion_percentage), 1) + "%" as 平均完成率,
  sum(actual_hours) + "h" as 总工时,
  sum(completed_tasks) as 完成任务
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6 AND
  date <= date(this.file.name) AND
  employee_name != ""
GROUP BY employee_name
SORT 平均完成率 DESC
```

---

## 📋 每日工作回顾

### 周一 ({{date: YYYY-MM-DD}})
```dataview
TABLE WITHOUT ID
  file.name,
  choice(regexmatch("(✅|完成|done)", file.content), "✅", "❌") as 状态,
  choice(regexmatch("问题|困难|issue", file.content), "⚠️", "✅") as 状态
FROM "06-journal/daily"
WHERE date(format(this.file.name, "YYYY-MM-DD")) = this.file.name AND contains(file.tags, "工作")
```

**当日重点：**
- [ ] 重点任务1
- [ ] 重点任务2

### 周二 ({{date: YYYY-MM-DD}})
**当日重点：**
- [ ] 重点任务3
- [ ] 重点任务4

### 周三 ({{date: YYYY-MM-DD}})
**当日重点：**
- [ ] 重点任务5
- [ ] 重点任务6

### 周四 ({{date: YYYY-MM-DD}})
**当日重点：**
- [ ] 重点任务7
- [ ] 重点任务8

### 周五 ({{date: YYYY-MM-DD}})
**当日重点：**
- [ ] 重点任务9
- [ ] 重点任务10

---

## 🎯 本周核心成果

### 1. 项目进展
```dataview
TABLE WITHOUT ID
  file.link,
  choice(file.frontmatter.status == "completed", "✅", choice(file.frontmatter.status == "active", "🔄", "⏳")) as 状态,
  choice(file.frontmatter.priority == "high", "🔴", choice(file.frontmatter.priority == "medium", "🟡", "🟢")) as 优先级
FROM "01-projects"
WHERE file.frontmatter.status != "archived"
SORT file.frontmatter.priority DESC
```

**关键完成：**
- **项目A：** 完成了核心模块开发
- **项目B：** 修复了5个关键bug
- **项目C：** 完成了用户界面设计

### 2. 技术突破
- **技术栈：** {{tech_stack}}
- **解决难题：** {{technical_challenges}}
- **学习成果：** {{learning_outcomes}}

### 3. 团队协作
- **会议次数：** {{meeting_count}}
- **协作项目：** {{collaboration_projects}}
- **沟通效果：** {{communication_quality}}

---

## 💼 团队工作详情分析

### 📈 团队数据统计
```dataview
TABLE WITHOUT ID
  count(file) as 工作日数,
  sum(rows.file.frontmatter.completed_tasks) as 总完成任务,
  sum(rows.file.frontmatter.actual_hours) as 总工作时长,
  sum(rows.file.frontmatter.meeting_hours) as 总会议时长,
  sum(rows.file.frontmatter.focus_hours) as 总专注时长,
  round(sum(rows.file.frontmatter.completed_tasks) / count(rows.file.frontmatter.planned_tasks) * 100, 1) as 完成率,
  round(sum(rows.file.frontmatter.actual_hours) / count(file), 1) + "h" as 人均日工时,
  round(sum(rows.file.frontmatter.focus_hours) / sum(rows.file.frontmatter.actual_hours) * 100, 1) + "%" as 专注效率
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6 AND
  date <= date(this.file.name) AND
  contains(file.tags, "工作") AND
  employee_name != ""
```

### 📊 项目贡献分析
```dataview
TABLE WITHOUT ID
  project_name as 项目,
  count(employee_name) as 参与人数,
  sum(actual_hours) + "h" as 投入工时,
  round(avg(completion_percentage), 1) + "%" as 项目完成率,
  max(actual_hours) + "h" as 最高工时,
  min(actual_hours) + "h" as 最低工时
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6 AND
  date <= date(this.file.name) AND
  project_name != ""
FLATTEN project_name as project_name
GROUP BY project_name
SORT 投入工时 DESC
```

### 📝 工作亮点
1. **效率提升：**
   - 任务完成率提升{{improvement_rate}}%
   - 会议效率提高{{meeting_efficiency}}%

2. **质量改进：**
   - 代码质量评分：{{code_quality_score}}
   - 文档完整性：{{documentation_completeness}}%

3. **团队协作：**
   - 跨团队协作项目：{{cross_team_projects}}
   - 知识分享次数：{{knowledge_sharing}}

---

## 🚨 本周遇到的问题

### 技术难题
- **问题描述：** {{technical_issues}}
- **解决方案：** {{solutions}}
- **经验总结：** {{lessons_learned}}

### 流程问题
- **问题描述：** {{process_issues}}
- **改进建议：** {{improvement_suggestions}}
- **实施计划：** {{implementation_plan}}

### 资源需求
- **人员需求：** {{personnel_needs}}
- **技术需求：** {{technical_needs}}
- **预算需求：** {{budget_needs}}

---

## 📊 详细数据分析

### 每日工作时长
```chart
bar
title 每日工作时长
"周一", {{monday_hours}}
"周二", {{tuesday_hours}}
"周三", {{wednesday_hours}}
"周四", {{thursday_hours}}
"周五", {{friday_hours}}
```

### 任务完成情况
```chart
pie
title 任务完成情况
"已完成", {{completed_tasks}}
"进行中", {{in_progress_tasks}}
"未开始", {{not_started_tasks}}
```

### 工作分布
```chart
pie
title 工作类型分布
"开发", {{development_hours}}
"会议", {{meeting_hours}}
"文档", {{documentation_hours}}
"测试", {{testing_hours}}
"其他", {{other_hours}}
```

---

## 🎯 下周工作计划

### 🎯 核心目标
1. **目标1：** {{goal_1_description}} - 优先级：{{goal_1_priority}}
2. **目标2：** {{goal_2_description}} - 优先级：{{goal_2_priority}}
3. **目标3：** {{goal_3_description}} - 优先级：{{goal_3_priority}}

### 📋 任务清单
```dataview
TABLE WITHOUT ID
  text as 任务,
  priority as 优先级,
  area as 领域,
  status as 状态
FROM "01-projects"
WHERE file.frontmatter.status != "completed"
SORT file.frontmatter.priority DESC, file.frontmatter.area ASC
LIMIT 10
```

### ⚡ 重点任务
- [ ] 任务1 - 项目A
- [ ] 任务2 - 项目B
- [ ] 任务3 - 项目C

---

## 💡 学习与成长

### 📚 新技能掌握
- **技术技能：** {{new_tech_skills}}
- **软技能：** {{new_soft_skills}}
- **管理技能：** {{new_management_skills}}

### 🎯 个人发展
- **知识增长：** {{knowledge_growth}}
- **能力提升：** {{ability_improvement}}
- **经验积累：** {{experience_accumulation}}

---

## 👥 团队协作深度分析

### 🤝 团队协作矩阵
```dataview
TABLE WITHOUT ID
  employee_name as 员工,
  project_name as 项目,
  round(avg(completion_percentage), 1) + "%" as 完成率,
  sum(actual_hours) + "h" as 投入工时,
  count(employee_name) as 协作次数
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6 AND
  date <= date(this.file.name) AND
  project_name != ""
FLATTEN project_name as project_name
GROUP BY employee_name, project_name
SORT 投入工时 DESC
LIMIT 15
```

### 📊 协作效果统计
- **主导项目：** {{led_projects}}个
- **参与项目：** {{participated_projects}}个
- **支持项目：** {{supported_projects}}个
- **有效会议：** {{effective_meetings}}次
- **问题解决：** {{issues_resolved}}个
- **知识分享：** {{knowledge_share_sessions}}次

### 📞 跨部门协作
```dataview
TABLE WITHOUT ID
  department as 部门,
  count(file) as 协作次数,
  round(avg(completion_percentage), 1) + "%" as 协作完成率,
  sum(actual_hours) + "h" as 协作工时
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6 AND
  date <= date(this.file.name) AND
  department != ""
FLATTEN department as department
GROUP BY department
SORT 协作工时 DESC
```

### 🎯 技能共享分析
```dataview
TABLE WITHOUT ID
  unique(skills_applied) as 团队技能,
  count(skills_applied) as 使用次数,
  count(employee_name) as 掌握人数,
  round(count(employee_name)/{{team_size}}*100, 1) + "%" as 技能覆盖率
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6 AND
  date <= date(this.file.name) AND
  skills_applied != null
FLATTEN skills_applied as skill
GROUP BY skill
SORT 使用次数 DESC
LIMIT 10
```

---

## 🏆 本周成就

### 个人成就
- **最佳表现：** {{personal_achievement}}
- **技能认证：** {{skill_certification}}
- **创新突破：** {{innovation_breakthrough}}

### 团队成就
- **团队目标：** {{team_achievement}}
- **项目成功：** {{project_success}}
- **质量提升：** {{quality_improvement}}

---

## 📝 下周重点准备

### 📊 数据分析
- [ ] 分析本周工作数据
- [ ] 识别效率提升点
- [ ] 制定改进计划

### 🎯 目标设定
- [ ] 设定下周目标
- [ ] 分解关键任务
- [ ] 准备所需资源

### 📋 计划制定
- [ ] 制定详细计划
- [ ] 协调团队资源
- [ ] 准备应急预案

---

## 🔄 汇总链接

### 相关报表
- [[{{date: YYYY-MM}}-monthly-work-summary]] - 月度汇总
- [[{{date: YYYY}}-Q{{quarter}}-work-summary]] - 季度汇总

### 支撑文档
- [[工作计划]]
- [[项目管理]]
- [[团队协作]]

---

## 🔄 团队管理建议

### 🎯 基于数据的优化建议

#### 人力配置优化
```dataview
TABLE WITHOUT ID
  employee_name as 员工,
  avg(actual_hours) + "h" as 负荷评估,
  avg(completion_percentage) + "%" as 绩效评估,
  choice(
    avg(actual_hours) > 9 and avg(completion_percentage) < 70,
    "⚠️ 过载低效",
    choice(
      avg(actual_hours) < 7 and avg(completion_percentage) > 85,
      "🌟 高效轻松",
      choice(
        avg(actual_hours) > 9 and avg(completion_percentage) > 85,
        "🔥 超人表现",
        "😊 正常状态"
      )
    )
  ) as 建议
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6 AND
  date <= date(this.file.name) AND
  employee_name != ""
GROUP BY employee_name
SORT 绩效评估 DESC
```

#### 技能培养建议
```dataview
TABLE WITHOUT ID
  skill_name as 技能,
  count(employee_name) as 掌握人数,
  round(count(employee_name)/{{team_size}}*100, 1) + "%" as 覆盖率,
  choice(
    round(count(employee_name)/{{team_size}}*100, 1) < 50,
    "🔴 需要培训",
    choice(
      round(count(employee_name)/{{team_size}}*100, 1) < 80,
      "🟡 建议普及",
      "🟢 基础良好"
    )
  ) as 培训建议
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6 AND
  date <= date(this.file.name) AND
  skills_applied != null
FLATTEN skills_applied as skill_name
GROUP BY skill_name
SORT 掌握人数 DESC
LIMIT 10
```

#### 项目风险预警
```dataview
TABLE WITHOUT ID
  project_name as 项目,
  avg(completion_percentage) + "%" as 当前完成率,
  count(employee_name) as 参与人数,
  sum(actual_hours) + "h" as 总投入工时,
  choice(
    avg(completion_percentage) < 65,
    "🔴 高风险",
    choice(
      avg(completion_percentage) < 80,
      "🟡 中风险",
      "🟢 低风险"
    )
  ) as 风险等级,
  choice(
    count(employee_name) < 2,
    "人力不足",
    choice(
      count(employee_name) > 4,
      "人力过剩",
      "人力合理"
    )
  ) as 人力状况
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6 AND
  date <= date(this.file.name) AND
  project_name != ""
FLATTEN project_name as project_name
GROUP BY project_name
SORT 风险等级 ASC, 当前完成率 DESC
```

---

> 📝 *团队周报总结于 {{date: YYYY-MM-DD}}*
> 👥 *团队协作，共创卓越*
> 🌟 *基于数据驱动，实现持续优化*

---

## 📋 团队统计模板说明

### 🎯 多人员管理功能

#### 新增字段说明
**团队管理字段：**
- `team_lead_name`: 团队负责人
- `team_size`: 团队人数
- `department_name`: 部门名称
- `reporting_period`: 报告周期

**统计字段：**
- `week_completion_rate`: 周度完成率
- `core_goals_completed`: 核心目标完成数
- `milestones_achieved`: 里程碑达成数

### 📊 团队数据分析功能

#### 实时统计查询
- **团队效率总览**：自动计算团队整体效率
- **员工表现排行**：基于完成率和工时统计
- **项目贡献分析**：各项目参与度和贡献度
- **协作深度分析**：跨部门协作和技能共享

#### 智能管理建议
- **人力配置优化**：基于工作负荷和绩效评估
- **技能培养建议**：团队技能覆盖率和培训需求
- **项目风险预警**：项目进度和人力配置风险

### 🚀 使用方法

#### 周报创建
1. 使用 `Templater` 插件创建周报
2. 系统自动汇总日报数据
3. 生成团队统计报表
4. 提供管理建议

#### 数据分析
- **实时更新**：每次打开自动计算最新数据
- **多维度分析**：支持部门、项目、人员等多维度
- **智能预警**：自动识别异常情况和风险点

#### 团队管理
- **人力调配**：基于数据的人力资源优化建议
- **技能培养**：团队技能图谱和发展建议
- **项目监控**：项目风险预警和进度跟踪

### 📊 数据来源与准确性

#### 数据来源
- **日报数据**：`06-journal/daily/` 中的日报文件
- **项目数据**：`01-projects/` 中的项目信息
- **团队信息**：日报模板中的人员字段

#### 数据准确性
- **实时计算**：每次读取时自动计算，确保数据最新
- **智能筛选**：基于日期和标签进行数据筛选
- **容错处理**：对缺失数据进行容错处理

### 🔧 技术实现

#### 核心技术栈
- **Dataview**：数据查询和统计
- **Templater**：模板自动化
- **Charts**：可视化图表
- **Tasks**：任务管理

#### 自动化功能
- **数据汇总**：从日报自动汇总到周报
- **统计计算**：自动计算各种统计指标
- **建议生成**：基于数据自动生成管理建议

---

🎉 **团队统计功能已全面上线！**

**主要特性：**
✅ 完整的多人员管理体系
✅ 实时团队数据统计
✅ 智能管理建议生成
✅ 多维度分析支持
✅ 项目风险预警
✅ 技能培养建议

**使用提示：**
- 确保日报数据填写完整
- 定期查看团队统计面板
- 基于数据做出管理决策
- 持续优化团队效能

---

### 推荐插件
- **Templater：** 模板自动化
- **Dataview：** 数据查询和统计
- **Charts：** 图表生成
- **Tasks：** 任务管理
- **Calendar：** 日历视图
- **Periodic Notes：** 定期笔记
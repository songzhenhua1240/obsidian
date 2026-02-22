# {{date: YYYY}}年第{{date: WW}}周工作日记

## 👤 基本信息

### 📋 个人信息
- **员工姓名：** {{employee_name}}
- **员工工号：** {{employee_id}}
- **所属部门：** {{department}}
- **职位：** {{position}}
- **直接主管：** {{supervisor}}
- **团队名称：** {{team_name}}
- **报告周期：** {{reporting_period}}

### 📊 周度概览
- **周开始日期：** {{week_start_date}}
- **周结束日期：** {{week_end_date}}
- **总工作时长：** {{total_work_hours}}小时
- **专注时长：** {{focus_hours}}小时
- **总会议时长：** {{total_meeting_hours}}小时
- **完成任务数：** {{completed_tasks}}个
- **计划任务数：** {{planned_tasks}}个
- **周完成率：** {{completion_percentage}}%
- **工作状态：** {{work_mood_overall}}

### 🎯 团队协作信息
- **项目参与度：** {{project_engagement_level}}
- **技能应用：** {{skills_applied}}
- **知识分享：** {{knowledge_sharing}}
- **协作评价：** {{collaboration_rating}}

---

## 📋 每日工作记录

### 周一 ({{date: 2025-01-07}})
#### 🎯 工作重点
- [ ] 任务1：任务描述
- [ ] 任务2：任务描述
- [ ] 任务3：任务描述

#### 💼 工作内容
```tasks
not done
due on 2025-01-06
short mode
```

```dataview
TABLE WITHOUT ID
  text AS 任务描述,
  status AS 状态,
  due AS 截止日期
FROM "06-journal/daily"
WHERE due = date("2025-01-06")
SORT due ASC
LIMIT 10
```

### 📋 基于日报的任务汇总
```dataview
TABLE WITHOUT ID
  list AS 今日任务,
  sum(tasks.completed) AS 完成数,
  sum(tasks.planned) AS 计划数
FROM "06-journal/daily"
WHERE file.name.contains("daily") AND date = date("2025-01-06")
GROUP BY file.link
```

#### 📝 详细记录
- **上午工作：**
- **下午工作：**
- **会议记录：**
- **遇到的问题：**
- **解决方案：**

#### 📈 今日成果
- **完成任务：**
- **进度情况：**
- **学习收获：**

---

### 周二 ({{date: YYYY-MM-DD}})
#### 🎯 工作重点
- [ ] 任务1：任务描述
- [ ] 任务2：任务描述
- [ ] 任务3：任务描述

#### 💼 工作内容
```tasks
not done
due on 2025-01-07
short mode
```

```dataview
TABLE WITHOUT ID
  text AS 任务描述,
  status AS 状态,
  due AS 截止日期
FROM "06-journal/daily"
WHERE due = date("2025-01-07")
SORT due ASC
LIMIT 10
```

### 📋 基于日报的任务汇总
```dataview
TABLE WITHOUT ID
  list AS 今日任务,
  sum(tasks.completed) AS 完成数,
  sum(tasks.planned) AS 计划数
FROM "06-journal/daily"
WHERE file.name.contains("daily") AND date = date("2025-01-07")
GROUP BY file.link
```

#### 📝 详细记录
- **上午工作：**
- **下午工作：**
- **会议记录：**
- **遇到的问题：**
- **解决方案：**

#### 📈 今日成果
- **完成任务：**
- **进度情况：**
- **学习收获：**

---

### 周三 ({{date: YYYY-MM-DD}})
#### 🎯 工作重点
- [ ] 任务1：任务描述
- [ ] 任务2：任务描述
- [ ] 任务3：任务描述

#### 💼 工作内容
```tasks
not done
due on 2025-01-08
short mode
```

```dataview
TABLE WITHOUT ID
  text AS 任务描述,
  status AS 状态,
  due AS 截止日期
FROM "06-journal/daily"
WHERE due = date("2025-01-08")
SORT due ASC
LIMIT 10
```

### 📋 基于日报的任务汇总
```dataview
TABLE WITHOUT ID
  list AS 今日任务,
  sum(tasks.completed) AS 完成数,
  sum(tasks.planned) AS 计划数
FROM "06-journal/daily"
WHERE file.name.contains("daily") AND date = date("2025-01-08")
GROUP BY file.link
```

#### 📝 详细记录
- **上午工作：**
- **下午工作：**
- **会议记录：**
- **遇到的问题：**
- **解决方案：**

#### 📈 今日成果
- **完成任务：**
- **进度情况：**
- **学习收获：**

---

### 周四 ({{date: YYYY-MM-DD}})
#### 🎯 工作重点
- [ ] 任务1：任务描述
- [ ] 任务2：任务描述
- [ ] 任务3：任务描述

#### 💼 工作内容
```tasks
not done
due on 2025-01-09
short mode
```

```dataview
TABLE WITHOUT ID
  text AS 任务描述,
  status AS 状态,
  due AS 截止日期
FROM "06-journal/daily"
WHERE due = date("2025-01-09")
SORT due ASC
LIMIT 10
```

### 📋 基于日报的任务汇总
```dataview
TABLE WITHOUT ID
  list AS 今日任务,
  sum(tasks.completed) AS 完成数,
  sum(tasks.planned) AS 计划数
FROM "06-journal/daily"
WHERE file.name.contains("daily") AND date = date("2025-01-09")
GROUP BY file.link
```

#### 📝 详细记录
- **上午工作：**
- **下午工作：**
- **会议记录：**
- **遇到的问题：**
- **解决方案：**

#### 📈 今日成果
- **完成任务：**
- **进度情况：**
- **学习收获：**

---

### 周五 ({{date: YYYY-MM-DD}})
#### 🎯 工作重点
- [ ] 任务1：任务描述
- [ ] 任务2：任务描述
- [ ] 任务3：任务描述

#### 💼 工作内容
```tasks
not done
due on 2025-01-10
short mode
```

```dataview
TABLE WITHOUT ID
  text AS 任务描述,
  status AS 状态,
  due AS 截止日期
FROM "06-journal/daily"
WHERE due = date("2025-01-10")
SORT due ASC
LIMIT 10
```

### 📋 基于日报的任务汇总
```dataview
TABLE WITHOUT ID
  list AS 今日任务,
  sum(tasks.completed) AS 完成数,
  sum(tasks.planned) AS 计划数
FROM "06-journal/daily"
WHERE file.name.contains("daily") AND date = date("2025-01-10")
GROUP BY file.link
```

#### 📝 详细记录
- **上午工作：**
- **下午工作：**
- **会议记录：**
- **遇到的问题：**
- **解决方案：**

#### 📈 今日成果
- **完成任务：**
- **进度情况：**
- **学习收获：**

---

## 🎯 本周总结

### ✅ 本周关键成果
{{key_achievements}}

### 🚨 本周主要挑战
{{main_challenges}}

### 📚 本周学习总结
{{learning_summary}}

### 📊 本周数据统计
| 项目 | 数值 | 说明 |
|------|------|------|
| 总工作时长 | {{total_work_hours}}h | 包含会议时间 |
| 纯工作时间 | {{total_work_hours - total_meeting_hours}}h | 排除会议时间 |
| 会议时长 | {{total_meeting_hours}}h | 参加会议时间 |
| 计划任务 | {{total_tasks_planned}}个 | 本周计划任务数 |
| 完成任务 | {{total_tasks_completed}}个 | 实际完成任务数 |
| 完成率 | {{week_completion_rate}}% | 任务完成率 |
| 工作状态 | {{work_mood_overall}} | 整体工作状态 |

---

## 📝 周末反思

### 💡 工作亮点
1. **效率提升：**
2. **质量改进：**
3. **创新突破：**

### 🤔 待改进方面
1. **时间管理：**
2. **技能提升：**
3. **沟通协作：**

### 🎯 个人成长
- **技能掌握：**
- **经验积累：**
- **能力提升：**

---

## 🚀 下周计划

### 🎯 核心目标
#### 下周目标1：{{下周目标1}}
- **具体行动：**
- **预期成果：**
- **时间安排：**

#### 下周目标2：{{下周目标2}}
- **具体行动：**
- **预期成果：**
- **时间安排：**

#### 下周目标3：{{下周目标3}}
- **具体行动：**
- **预期成果：**
- **时间安排：**

### 📋 下周任务清单
```tasks
not done
due before {{next: YYYY-MM-DD}}
```

### ⚡ 准备事项
- [ ] 准备会议材料
- [ ] 项目文档更新
- [ ] 技术方案设计
- [ ] 团队沟通安排
- [ ] 进度跟踪计划

---

## 🏷️ 标签管理

### 个人信息标签
- [[{{employee_name}}]]
- #{{employee_name}}
- #{{department}}
- #{{position}}
- #{{team_name}}

### 工作统计标签
- #{{week_completion_rate}}%完成率
- #{{total_work_hours}}h工时
- #{{work_mood_overall}}
- #团队协作

### 项目相关标签
- #项目进度
- #技术方案
- #问题解决
- #学习成长

---

## 📊 自动统计信息

### 本周数据汇总
```dataview
TABLE WITHOUT ID
  file.link as 文件,
  choice(date >= date(this.file.name) - 6 and date <= date(this.file.name), "✅", "❌") as 本周记录
FROM "06-journal/daily"
WHERE contains(file.name, "daily-work") AND employee_name = "{{employee_name}}"
SORT date DESC
```

### 团队对比信息
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  round(avg(completion_percentage), 1) + "%" as 平均完成率,
  sum(actual_hours) + "h" as 总工时
FROM "06-journal/daily"
WHERE date >= date(this.file.name) - 6 AND date <= date(this.file.name) AND employee_name != ""
GROUP BY employee_name
SORT 平均完成率 DESC
```

---

## 📊 团队统计对比

### 👥 团队数据总览
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  department as 部门,
  total_work_hours + "h" as 工时,
  focus_hours + "h" as 专注时长,
  completed_tasks + "/" + planned_tasks + " 任务" as 任务,
  completion_percentage + "%" as 完成率,
  work_mood_overall as 状态
FROM "06-journal/周记"
WHERE file.name >= date(this.file.name) - 6 and file.name <= date(this.file.name)
SORT 完成率 DESC
```

### 🏢 部门效率对比
```dataview
TABLE WITHOUT ID
  department as 部门,
  count(employee_name) as 人数,
  round(sum(total_work_hours), 1) + "h" as 总工时,
  round(sum(focus_hours), 1) + "h" as 专注时长,
  round(avg(completion_percentage), 1) + "%" as 平均完成率
FROM "06-journal/周记"
WHERE file.name >= date(this.file.name) - 6 and file.name <= date(this.file.name)
GROUP BY department
SORT 平均完成率 DESC
```

### 📈 个人趋势分析
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  round(sum(total_work_hours), 1) + "h" as 总工时,
  round(avg(completion_percentage), 1) + "%" as 平均完成率,
  round(sum(completed_tasks)/sum(planned_tasks)*100, 1) + "%" as 任务完成率
FROM "06-journal/周记"
WHERE file.name >= date(this.file.name) - 13 and file.name <= date(this.file.name)
  AND employee_name = "{{employee_name}}"
GROUP BY employee_name
```

### 🎯 团队表现指标
```dataview
TABLE WITHOUT ID
  "团队平均完成率" as 指标,
  round(avg(completion_percentage), 1) + "%" as 当前周,
  round(avg(completion_percentage), 1) + "%" as 上周,
  choice(avg(completion_percentage) > 85, "🟢 优秀", choice(avg(completion_percentage) > 70, "🟡 良好", "🔴 待改进")) as 状态
FROM "06-journal/周记"
WHERE file.name >= date(this.file.name) - 6 and file.name <= date(this.file.name)
```

---

## 🔄 自动汇总提醒

### ⏰ 周五汇总
- **提醒时间**：每周五下午5:00
- **执行命令**：
  ```javascript
  <%* await (await import("03-resources/scripts/weekly-diary-summary-generator.js")).main(); %>
  ```
- **生成内容**：团队工作汇总报告

### 📝 数据完整性检查
- **员工参与率**：{{employee_name}} 的本周记录
- **数据质量**：{{completion_percentage}}% 完整度
- **统计更新**：每周五自动更新

---

> 📝 *本周工作日记于 {{date: YYYY-MM-DD}} 完成记录*
> 👥 *感谢 {{employee_name}} 的辛勤工作*
> 🌟 *团队协作，共创卓越*
> 📊 *数据驱动，持续改进*
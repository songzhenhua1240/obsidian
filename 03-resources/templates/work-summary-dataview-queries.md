# 工作汇总 Dataview 查询

> 📊 这些 Dataview 查询可以用于工作日报、周报、月报的自动数据汇总

---

## 🔍 今日工作统计

### 基础统计
```dataview
TABLE
  date(file.frontmatter.created) as 创建时间,
  file.frontmatter.title as 文件名,
  choice(file.frontmatter.completion_percentage >= 100, "✅", "🔄") as 状态,
  file.frontmatter.completion_percentage as 完成率,
  file.frontmatter.focus_hours as 专注时长
FROM "06-journal/daily"
WHERE date(file.frontmatter.created) = date(today)
AND contains(file.tags, "工作")
SORT file.frontmatter.completion_percentage DESC
```

### 任务完成情况
```dataview
TASK
WHERE due = date(today) AND completed
GROUP BY file.link
FLATTEN file.frontmatter.completion_percentage as 完成率
SORT 完成率 DESC
LIMIT 10
```

---

## 📈 本周工作统计

### 本周日报汇总
```dataview
TABLE
  count(file) as 工作日,
  sum(file.frontmatter.completion_percentage) as 总完成率,
  round(avg(file.frontmatter.completion_percentage), 1) as 平均完成率,
  sum(file.frontmatter.focus_hours) as 总专注时长,
  sum(file.frontmatter.meeting_hours) as 总会议时长
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 week) AND date <= date(today)
AND contains(file.tags, "工作")
```

### 本周任务完成情况
```dataview
TASK
WHERE due >= date(today) - dur(1 week) AND due <= date(today) AND completed
GROUP BY due
FLATTEN file.frontmatter.area as 领域
GROUP BY 领域
SORT count(rows) DESC
```

---

## 📊 月度工作统计

### 月度日报汇总
```dataview
TABLE
  count(file) as 工作日数,
  sum(file.frontmatter.completion_percentage) as 总完成率,
  round(avg(file.frontmatter.completion_percentage), 1) as 平均完成率,
  sum(file.frontmatter.focus_hours) as 总专注时长,
  sum(file.frontmatter.meeting_hours) as 总会议时长,
  max(file.frontmatter.focus_hours) as 最高专注时长,
  min(file.frontmatter.focus_hours) as 最低专注时长
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 month) AND date <= date(today)
AND contains(file.tags, "工作")
```

### 月度项目进展
```dataview
TABLE
  file.frontmatter.title as 项目名称,
  file.frontmatter.status as 状态,
  file.frontmatter.priority as 优先级,
  file.frontmatter.progress as 进度,
  choice(file.frontmatter.status = "completed", "✅", choice(file.frontmatter.status = "active", "🔄", "⏳")) as 状态图标
FROM "01-projects"
WHERE date(file.frontmatter.created) >= date(today) - dur(1 month)
SORT file.frontmatter.priority DESC, file.frontmatter.progress DESC
```

---

## 🎯 项目进度追踪

### 进行中项目
```dataview
TABLE
  file.link as 项目,
  file.frontmatter.status as 状态,
  file.frontmatter.priority as 优先级,
  file.frontmatter.progress as 进度,
  choice(file.frontmatter.status = "completed", "✅", choice(file.frontmatter.status = "active", "🔄", "⏳")) as 状态图标
FROM "01-projects"
WHERE file.frontmatter.status != "archived"
SORT file.frontmatter.priority DESC, file.frontmatter.progress DESC
```

### 项目里程碑
```dataview
TABLE
  file.link as 项目,
  file.frontmatter.status as 状态,
  file.frontmatter.start_date as 开始日期,
  file.frontmatter.end_date as 结束日期,
  choice(file.frontmatter.status = "completed", "✅", choice(file.frontmatter.status = "active", "🔄", "⏳")) as 状态图标
FROM "01-projects"
WHERE file.frontmatter.end_date != null
SORT file.frontmatter.end_date ASC
```

---

## 💼 工作效率分析

### 每日效率趋势
```dataview
LINE
YROUND avg(file.frontmatter.completion_percentage)
LABEL "完成率趋势"
FROM "06-journal/daily"
WHERE date >= date(today) - dur(2 weeks) AND date <= date(today)
AND contains(file.tags, "工作")
GROUP BY date(file.frontmatter.created)
```

### 工作时间分布
```dataview
TABLE
  round(avg(file.frontmatter.focus_hours), 1) as 平均专注时长,
  round(avg(file.frontmatter.meeting_hours), 1) as 平均会议时长,
  round(avg(file.frontmatter.focus_hours + file.frontmatter.meeting_hours), 1) as 平均总工作时长
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 month) AND date <= date(today)
AND contains(file.tags, "工作")
GROUP BY week(file.frontmatter.created)
```

---

## 👥 团队协作统计

### 团队成员贡献
```dataview
TABLE
  file.frontmatter.created_by as 成员,
  count(file) as 工作日,
  round(avg(file.frontmatter.completion_percentage), 1) as 平均完成率,
  sum(file.frontmatter.focus_hours) as 总专注时长
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 month) AND date <= date(today)
AND contains(file.tags, "工作")
GROUP BY file.frontmatter.created_by
SORT 平均完成率 DESC
```

### 项目协作情况
```dataview
TABLE
  file.frontmatter.title as 项目,
  file.frontmatter.team_members as 团队成员,
  count(file.frontmatter.team_members) as 团队人数,
  file.frontmatter.status as 状态,
  file.frontmatter.progress as 进度
FROM "01-projects"
WHERE file.frontmatter.status != "archived"
SORT file.frontmatter.progress DESC
```

---

## 🏆 个人成就统计

### 月度成就
```dataview
TABLE
  file.frontmatter.title as 成就名称,
  file.frontmatter.date as 成就日期,
  file.frontmatter.category as 成就类别,
  file.frontmatter.level as 成就等级
FROM "04-archives"
WHERE file.frontmatter.type = "achievement"
AND date(file.frontmatter.date) >= date(today) - dur(1 month)
SORT file.frontmatter.date DESC
```

### 技能成长
```dataview
TABLE
  file.frontmatter.skill_name as 技能名称,
  file.frontmatter.level as 当前等级,
  file.frontmatter.progress as 学习进度,
  file.frontmatter.last_updated as 最后更新
FROM "03-resources/references"
WHERE file.frontmatter.type = "skill"
SORT file.frontmatter.progress DESC
```

---

## 📊 可视化图表查询

### 完成率趋势
```dataview
CHART
BAR
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 month) AND date <= date(today)
AND contains(file.tags, "工作")
GROUP BY date(file.frontmatter.created)
YROUND avg(file.frontmatter.completion_percentage)
TITLE "月度完成率趋势"
```

### 工作类型分布
```dataview
CHART
PIE
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 month) AND date <= date(today)
AND contains(file.tags, "工作")
GROUP BY file.frontmatter.work_type
YROUND count(file)
TITLE "月度工作类型分布"
```

### 专注时间分析
```dataview
CHART
HISTOGRAM
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 month) AND date <= date(today)
AND contains(file.tags, "工作")
GROUP BY round(file.frontmatter.focus_hours)
YROUND count(file)
TITLE "专注时长分布"
```

---

## 🔧 高级查询

### 工作效率预警
```dataview
TABLE
  file.link as 文件,
  file.frontmatter.completion_percentage as 完成率,
  choice(file.frontmatter.completion_percentage < 60, "⚠️", "✅") as 警告
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 week) AND date <= date(today)
AND contains(file.tags, "工作")
AND file.frontmatter.completion_percentage < 60
SORT file.frontmatter.completion_percentage ASC
```

### 项目风险预警
```dataview
TABLE
  file.link as 项目,
  file.frontmatter.status as 状态,
  file.frontmatter.progress as 进度,
  file.frontmatter.end_date as 截止日期,
  choice(file.frontmatter.progress < 50 AND file.frontmatter.status != "completed", "⚠️", "✅") as 风险
FROM "01-projects"
WHERE file.frontmatter.end_date != null
AND date(file.frontmatter.end_date) >= date(today)
AND file.frontmatter.progress < 50
SORT date(file.frontmatter.end_date) ASC
```

---

## 🎯 数据导出查询

### 周报数据导出
```dataview
TABLE
  date(file.frontmatter.created) as 日期,
  file.frontmatter.title as 标题,
  file.frontmatter.completion_percentage as 完成率,
  file.frontmatter.focus_hours as 专注时长,
  file.frontmatter.meeting_hours as 会议时长,
  file.frontmatter.achievements as 主要成果
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 week) AND date <= date(today)
AND contains(file.tags, "工作")
SORT date(file.frontmatter.created) ASC
```

### 月度工作总结
```dataview
TABLE
  week(file.frontmatter.created) as 周数,
  count(file) as 工作日,
  round(avg(file.frontmatter.completion_percentage), 1) as 平均完成率,
  sum(file.frontmatter.focus_hours) as 总专注时长,
  sum(file.frontmatter.meeting_hours) as 总会议时长
FROM "06-journal/daily"
WHERE date >= date(today) - dur(1 month) AND date <= date(today)
AND contains(file.tags, "工作")
GROUP BY week(file.frontmatter.created)
SORT week(file.frontmatter.created) ASC
```

---

## 📋 使用说明

### 前置条件
1. 确保已安装 **Dataview** 插件
2. 文件已添加相应的 Frontmatter
3. 使用标准化的模板创建文件

### 前置要求
- 日报文件使用 `daily-work-template.md`
- 周报文件使用 `weekly-work-summary-template.md`
- 月报文件使用 `monthly-work-summary-template.md`
- 项目文件使用 `project-template.md`

### 注意事项
1. 数据准确性：确保 Frontmatter 数据准确填写
2. 日期格式：统一使用 `YYYY-MM-DD` 格式
3. 标签系统：正确使用 `工作` 等标签
4. 查询更新：每次刷新文件时查询会自动更新

---

> 🌟 *这些查询可以帮助您实现工作数据的自动化汇总*
> 📊 *让数据为您的决策提供有力支持*
> 🎯 *持续优化，追求卓越*
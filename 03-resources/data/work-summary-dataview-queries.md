# 🔍 Dataview 多维度统计查询

> **团队日报数据分析工具**
> *支持实时数据查询和多维度分析*

---

## 📊 实时查询

### 今日团队状态
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  department as 部门,
  project_name as 项目,
  completion_percentage + "%" as 完成率,
  actual_hours + "h" as 工作时长,
  work_mood as 状态
FROM "06-journal/daily"
WHERE
  date = date(this.file.name)
  AND employee_name != ""
  AND completion_percentage > 0
SORT 完成率 DESC
```

### 本周团队表现
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  avg(completion_percentage) + "%" as 平均完成率,
  sum(actual_hours) + "h" as 总工时,
  sum(completed_tasks) as 完成任务
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 6
  AND date <= date(this.file.name)
  AND employee_name != ""
GROUP BY employee_name
SORT 平均完成率 DESC
```

---

## 🎯 多维度分析

### 部门维度分析

#### 部门效率排名
```dataview
TABLE WITHOUT ID
  department as 部门,
  count(file) as 人数,
  round(avg(completion_percentage), 1) + "%" as 平均完成率,
  round(sum(actual_hours), 1) + "h" as 总工时,
  round(avg(actual_hours), 1) + "h" as 人均工时
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 30
  AND department != ""
GROUP BY department
SORT 平均完成率 DESC
```

#### 部门工作时长分布
```dataview
TABLE WITHOUT ID
  department as 部门,
  round(sum(actual_hours), 1) + "h" as 工作时长,
  round(sum(meeting_hours), 1) + "h" as 会议时长,
  round(sum(actual_hours - meeting_hours), 1) + "h" as 纯工作时间,
  round((sum(actual_hours - meeting_hours) / sum(actual_hours)) * 100, 1) + "%" as 工作效率
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 30
  AND department != ""
GROUP BY department
SORT 工作时长 DESC
```

### 项目维度分析

#### 项目参与度分析
```dataview
TABLE WITHOUT ID
  project_name as 项目,
  count(employee_name) as 参与人数,
  round(avg(completion_percentage), 1) + "%" as 项目完成率,
  round(sum(actual_hours), 1) + "h" as 总投入工时,
  round(avg(actual_hours), 1) + "h" as 人均工时
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 30
  AND project_name != ""
  AND employee_name != ""
FLATTEN project_name as project_name
GROUP BY project_name
SORT 项目完成率 DESC
```

#### 项目时间投入分析
```dataview
TABLE WITHOUT ID
  project_name as 项目,
  sum(actual_hours) + "h" as 总工时,
  sum(meeting_hours) + "h" as 会议工时,
  sum(actual_hours - meeting_hours) + "h" as 开发工时,
  round((sum(actual_hours - meeting_hours) / sum(actual_hours)) * 100, 1) + "%" as 开发效率
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 30
  AND project_name != ""
FLATTEN project_name as project_name
GROUP BY project_name
SORT 总工时 DESC
```

---

## 📅 时间维度分析

### 月度趋势分析

#### 月度效率趋势
```dataview
TABLE WITHOUT ID
  format(date, "YYYY-MM") as 月份,
  count(file) as 工作日,
  round(avg(completion_percentage), 1) + "%" as 平均完成率,
  round(sum(actual_hours), 1) + "h" as 总工时,
  round(avg(actual_hours), 1) + "h" as 人均日工时,
  round(sum(actual_hours) / count(file), 1) + "h" as 平均日工时
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 180  // 最近6个月
  AND employee_name != ""
GROUP BY format(date, "YYYY-MM")
SORT 月份 ASC
```

#### 周环比分析
```dataview
TABLE WITHOUT ID
  week as 周期,
  count(file) as 工作日,
  round(avg(completion_percentage), 1) + "%" as 周平均完成率,
  round(sum(actual_hours), 1) + "h" as 周总工时,
  round(avg(actual_hours), 1) + "h" as 人均日工时
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 42  // 最近6周
  AND employee_name != ""
GROUP BY week(format(date, "YYYY-WW"))
SORT 周期 ASC
```

---

## 👥 人员维度分析

### 个人绩效追踪

#### 个人效率历史
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  round(avg(completion_percentage), 1) + "%" as 平均完成率,
  max(completion_percentage) + "%" as 最高完成率,
  min(completion_percentage) + "%" as 最低完成率,
  round(avg(actual_hours), 1) + "h" as 平均日工时,
  sum(completed_tasks) as 总完成任务
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 30
  AND employee_name != ""
GROUP BY employee_name
SORT 平均完成率 DESC
```

#### 个人技能成长
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  length(skills_applied) + length(learning_points) as 技能点数,
  unique(skills_applied) as 掌握技能,
  round(avg(completion_percentage), 1) + "%" as 完成率
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 60
  AND employee_name != ""
  AND (skills_applied != null OR learning_points != null)
GROUP BY employee_name
SORT 技能点数 DESC
```

### 员工对比分析

#### 效率vs工时散点图（表格形式）
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  round(avg(actual_hours), 1) + "h" as 工时,
  round(avg(completion_percentage), 1) + "%" as 完成率,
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
  ) as 状态评估
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 30
  AND employee_name != ""
GROUP BY employee_name
SORT 工时 DESC
```

---

## 📈 高级分析查询

### 效率与工时关联分析
```dataview
TABLE WITHOUT ID
  correlation(
    actual_hours,
    completion_percentage,
    "pearson"
  ) as 相关系数
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 60
  AND employee_name != ""
FLATTEN employee_name as employee
```

### 异常工作模式检测
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  date as 日期,
  actual_hours as 工时,
  completion_percentage as 完成率,
  choice(
    actual_hours > 10 and completion_percentage < 60,
    "⚠️ 过载低效",
    choice(
      actual_hours < 6 and completion_percentage > 90,
      "🚀 高效省力",
      "😊 正常"
    )
  ) as 异常检测
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 30
  AND (actual_hours > 10 OR actual_hours < 6)
  AND employee_name != ""
SORT 日期 DESC, 工时 DESC
```

---

## 🎯 管理决策支持

### 人力资源调配建议
```dataview
TABLE WITHOUT ID
  employee_name as 员工,
  department as 部门,
  avg(actual_hours) + "h" as 负荷评估,
  avg(completion_percentage) + "%" as 绩效评估,
  choice(
    avg(actual_hours) > 9 and avg(completion_percentage) < 70,
    "需要减压",
    choice(
      avg(actual_hours) < 7 and avg(completion_percentage) > 85,
      "可增加任务",
      "状态正常"
    )
  ) as 建议措施
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 30
  AND employee_name != ""
GROUP BY employee_name
SORT 绩效评估 DESC
```

### 项目风险预警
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
  date >= date(this.file.name) - 30
  AND project_name != ""
FLATTEN project_name as project_name
GROUP BY project_name
SORT 风险等级 ASC, 当前完成率 DESC
```

---

## 🔄 自定义时间范围查询

### 自定义查询模板
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  avg(completion_percentage) + "%" as 完成率,
  sum(actual_hours) + "h" as 工时,
  sum(completed_tasks) as 任务
FROM "06-journal/daily"
WHERE
  date >= date("2025-01-01")  // 开始日期
  AND date <= date("2025-01-31")  // 结束日期
  AND employee_name != ""
GROUP BY employee_name
SORT 完成率 DESC
```

### 最近N天查询模板
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  avg(completion_percentage) + "%" as 平均完成率,
  count(file) as 工作日
FROM "06-journal/daily"
WHERE
  date >= date(this.file.name) - 14  // 最近14天
  AND employee_name != ""
GROUP BY employee_name
SORT 平均完成率 DESC
```

---

## 📋 使用说明

### 基础操作
1. **实时查询**：每次打开都会自动计算最新数据
2. **数据筛选**：修改WHERE条件可以筛选特定时间范围
3. **排序方式**：使用SORT子句可以按不同字段排序
4. **分组统计**：使用GROUP BY可以进行分组汇总

### 自定义技巧
- 修改时间范围：调整`date >= date(this.file.name) - N`中的N值
- 添加筛选条件：在WHERE子句中增加更多条件
- 计算字段：使用`field + "单位"`可以格式化输出
- 状态判断：使用`choice()`函数可以实现智能状态判断

### 数据维护
- 确保日报模板填写完整
- 定期检查数据质量
- 及时更新员工信息
- 保持数据结构一致性

---

## 🎉 优化建议

### 短期优化
1. **数据完整性**：确保所有日报都填写了必要字段
2. **查询性能**：对于大量数据，建议缩小时间范围
3. **界面美观**：可以添加更多图标和颜色标识

### 长期规划
1. **自动化报表**：结合Calendar插件实现定时推送
2. **数据可视化**：集成Chart插件生成图表
3. **智能预警**：设置阈值实现自动提醒

---

📝 *查询文档创建时间：{{date: YYYY-MM-DD}}*
🔄 *最后更新：{{date: YYYY-MM-DD HH:mm}}*
🔍 *提示：复制查询代码到任意页面即可使用，数据会自动实时更新*
# 📊 团队周记统计面板

> 📝 *最后更新：2025-01-11* | 👥 *参与人数：3人* | 📅 *统计周期：2025年第1周*

---

## 🎯 团队概览

### 整体表现统计
```dataview
TABLE
  count(rows) AS 参与人数,
  sum(总工作时长) AS 团队总工时,
  sum(专注时长) AS 团队专注工时,
  sum(总会议时长) AS 团队会议工时,
  avg(周完成率) AS 平均完成率,
  max(周完成率) AS 最高完成率,
  min(周完成率) AS 最低完成率,
  sum(完成任务数) AS 总完成任务,
  sum(计划任务数) AS 总计划任务
FROM "06-journal/周记"
WHERE file.name.contains("week")
```

### 效率排名
```dataview
TABLE
  员工姓名,
  所属部门,
  职位,
  总工作时长,
  专注时长,
  总会议时长,
  完成任务数,
  计划任务数,
  round(完成任务数 / 计划任务数 * 100, 2) + "%" AS 完成率,
  工作状态,
  (专注时长 / 总工作时长 * 100) + "%" AS 专注度
FROM "06-journal/周记"
WHERE file.name.contains("week")
SORT 周完成率 DESC
```

---

## 📈 部门工作分析

### 部门工时分布
```dataview
TABLE
  所属部门,
  count(rows) AS 部门人数,
  sum(总工作时长) AS 部门总工时,
  avg(总工作时长) AS 人均工时,
  avg(周完成率) AS 部门平均完成率,
  max(工作状态) AS 部门状态
FROM "06-journal/周记"
WHERE file.name.contains("week")
GROUP BY 所属部门
SORT 部门总工时 DESC
```

### 部门专注度对比
```dataview
TABLE
  所属部门,
  avg(专注时长) AS 平均专注时长,
  avg(总工作时长) AS 平均总工时,
  round(avg(专注时长) / avg(总工作时长) * 100, 1) + "%" AS 平均专注度
FROM "06-journal/周记"
WHERE file.name.contains("week")
GROUP BY 所属部门
SORT 平均专注度 DESC
```

---

## ⏰ 时间分配分析

### 会议时间占比分析
```dataview
TABLE
  员工姓名,
  所属部门,
  总工作时长,
  总会议时长,
  round(总会议时长 / 总工作时长 * 100, 1) + "%" AS 会议占比,
  专注时长,
  round(专注时长 / 总工作时长 * 100, 1) + "%" AS 专注度,
  工作状态
FROM "06-journal/周记"
WHERE file.name.contains("week")
SORT 会议占比 ASC
```

### 工作时间结构
```dataview
TABLE
  所属部门,
  avg(总工作时长) AS 平均工作时长,
  avg(总会议时长) AS 平均会议时长,
  avg(专注时长) AS 平均专注时长,
  round(avg(会议时长) / avg(工作时长) * 100, 1) + "%" AS 会议占比,
  round(avg(专注时长) / avg(工作时长) * 100, 1) + "%" AS 专注占比
FROM "06-journal/周记"
WHERE file.name.contains("week")
GROUP BY 所属部门
```

---

## 🎯 项目参与度

### 项目参与统计
```dataview
TABLE
  员工姓名,
  所属部门,
  list(projectName) AS 参与项目,
  count(projectName) AS 参与项目数,
  sum(projectHours) AS 项目总工时
FROM "06-journal/周记"
WHERE file.name.contains("week")
FLATTEN 多行(匹配出的内容) AS matched
WHERE matched contains "项目"
GROUP BY 员工姓名, 所属部门
SORT 项目总工时 DESC
```

### 技能应用分析
```dataview
TABLE
  技能类别,
  count(rows) AS 应用次数,
  涉及员工,
  应用场景
FROM "06-journal/周记"
WHERE file.name.contains("week")
FLATTEN file.content AS content
WHERE content.contains("JavaScript") OR content.contains("React") OR content.contains("Vue") OR content.contains("Figma") OR content.contains("需求分析")
FLATTEN 多行(匹配出的内容) AS skill
WHERE skill contains技能
GROUP BY 技能类别
```

---

## 📋 工作成果统计

### 任务完成情况
```dataview
TABLE
  员工姓名,
  所属部门,
  完成任务数,
  计划任务数,
  round(完成任务数 / 计划任务数 * 100, 2) + "%" AS 完成率,
  工作状态,
  关键成果
FROM "06-journal/周记"
WHERE file.name.contains("week")
SORT 完成任务数 DESC
```

### 成果质量评估
```dataview
TABLE
  员工姓名,
  成果数量,
  高质量成果,
  创新突破,
  用户反馈
FROM "06-journal/周记"
WHERE file.name.contains("week") AND file.content.contains("完成")
FLATTEN file.content AS content
WHERE content.contains("用户体验") OR content.contains("性能提升") OR content.contains("创新")
```

---

## 🚨 异常检测与预警

### 工作负荷异常
```dataview
TABLE
  员工姓名,
  所属部门,
  总工作时长,
  工作状态,
  异常类型
FROM "06-journal/周记"
WHERE file.name.contains("week") AND (总工作时长 > 45 OR 总工作时长 < 35)
```

### 完成率异常
```dataview
TABLE
  员工姓名,
  所属部门,
  周完成率,
  工作状态,
  异常原因
FROM "06-journal/周记"
WHERE file.name.contains("week") AND (周完成率 < 60 OR 周完成率 > 95)
```

---

## 📊 数据可视化

### 工时分布图表
```dataview
TABLE
  员工姓名,
  bar(总工作时长, 40) AS 工时,
  bar(专注时长, 40) AS 专注,
  bar(会议时长, 40) AS 会议
FROM "06-journal/周记"
WHERE file.name.contains("week")
```

### 完成率对比
```dataview
TABLE
  员工姓名,
  bar(周完成率, 100) + "%" AS 完成率,
  所属部门,
  工作状态
FROM "06-journal/周记"
WHERE file.name.contains("week")
SORT 周完成率 DESC
```

---

## 💡 管理建议

### 基于数据的团队优化建议

#### 高绩效特征识别
```dataview
TABLE
  员工姓名,
  所属部门,
  周完成率,
  专注度,
  会议占比,
  高绩效特征
FROM "06-journal/周记"
WHERE file.name.contains("week") AND 周完成率 >= 80
SORT 专注度 DESC
```

#### 改进建议生成
```dataview
TABLE
  部门,
  问题类型,
  影响人数,
  优化建议,
  预期效果
FROM "06-journal/周记"
WHERE file.name.contains("week")
GROUP BY 部门
```

### 资源配置建议

#### 人力资源配置
```dataview
TABLE
  员工姓名,
  当前负载,
  技能匹配度,
  建议项目分配,
  优先级
FROM "06-journal/周记"
WHERE file.name.contains("week") AND file.content.contains("项目开发")
```

#### 技能发展建议
```dataview
TABLE
  员工姓名,
  现有技能,
  缺失技能,
  建议学习方向,
  学习优先级
FROM "06-journal/周记"
WHERE file.name.contains("week") AND file.content.contains("学习收获")
```

---

## 🔥 重点关注项

### 本周重点关注
- **高负荷员工**：钱振飞（40小时）- 适度关注
- **完成率偏低**：葛光耀（75%）- 需要关注
- **会议时间过多**：技术部团队 - 建议优化

### 改进行动计划
1. **葛光耀**：提升任务完成率，加强时间管理
2. **技术部**：优化会议效率，减少会议时间
3. **产品部**：提高技能培训频率

---

## 📈 趋势分析

### 环比变化
```dataview
TABLE
  当前周期,
  上一周期,
  变化率,
  变化原因
FROM "06-journal/周记"
WHERE file.name.contains("week") AND file.name.contains("2025-week-01")
```

### 预测分析
```dataview
TABLE
  员工姓名,
  当前完成率,
  趋势预测,
  未来预期,
  风险评估
FROM "06-journal/周记"
WHERE file.name.contains("week")
```

---

> 📊 *数据来源：06-journal/周记目录下的所有周记文件*
> 🔄 *更新频率：每周五自动更新*
> ⚠️ *注意：数据基于员工自报，可能存在统计偏差*

---

## 🛠️ 技术说明

### 数据提取方式
- 使用Dataview插件进行实时数据查询
- 基于Frontmatter元数据结构化存储
- 支持自定义查询和扩展

### 自定义查询
您可以基于此模板创建自己的查询：

```dataview
TABLE
  您的字段
FROM "06-journal/周记"
WHERE 条件
SORT 排序字段
```

---

🎯 *团队周记统计面板 - 让数据驱动管理决策*
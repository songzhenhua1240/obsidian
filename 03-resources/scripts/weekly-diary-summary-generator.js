// ==Templater==
// @name           每周日记汇总器
// @description    基于每周日记模板自动生成个人周报汇总和团队统计
// @author         幽浮喵
// @version        1.0.0
// @namespace      https://github.com/yourusername/obsidian-templates

/**
 * 每周日记汇总器
 * 功能：
 * 1. 自动汇总个人每周日记数据
 * 2. 生成个人周报总结
 * 3. 生成团队周报统计
 * 4. 分析工作趋势和效率
 * 5. 提供团队管理建议
 * 6. 创建汇总报告文档
 */

const weeklyDiarySummaryGenerator = {
    // 配置信息
    config: {
        weeklyDiaryPath: "06-journal/周记",
        weeklySummaryPath: "06-journal/周报汇总",
        templatePath: "03-resources/templates/weekly-work-diary-template.md",
        dateFormat: "YYYY-MM-DD",
        weekStart: "Monday",
    },

    // 主要执行函数
    async main() {
        try {
            console.log("🚀 开始生成周记汇总...");

            // 获取本周日期范围
            const weekRange = this.getWeekRange();
            console.log(`📅 本周日期范围: ${weekRange.start} 至 ${weekRange.end}`);

            // 获取本周周记数据
            const weeklyDiaries = await this.getWeeklyDiaries(weekRange);
            console.log(`📊 找到 ${weeklyDiaries.length} 篇周记`);

            if (weeklyDiaries.length === 0) {
                console.warn("⚠️ 本周没有找到周记数据");
                return;
            }

            // 分析和汇总数据
            const summary = this.analyzeDiaries(weeklyDiaries, weekRange);
            console.log("📈 数据分析完成");

            // 生成汇总报告
            const summaryContent = await this.generateSummaryContent(summary, weekRange);
            console.log("✅ 汇总内容生成完成");

            // 创建汇总报告文档
            const summaryFile = await this.createSummaryFile(summaryContent, weekRange);
            console.log(`📝 汇总报告已创建: ${summaryFile.basename}`);

            // 显示完成信息
            this.showCompletionMessage(summaryFile, summary);

        } catch (error) {
            console.error("❌ 周记汇总失败:", error);
            this.showError(error);
        }
    },

    // 获取本周日期范围
    getWeekRange() {
        const today = moment();
        const startOfWeek = today.clone().startOf(this.config.weekStart.toLowerCase());
        const endOfWeek = startOfWeek.clone().add(6, 'days');

        return {
            start: startOfWeek.format(this.config.dateFormat),
            end: endOfWeek.format(this.config.dateFormat),
            weekNumber: today.week(),
            year: today.year()
        };
    },

    // 获取本周日记
    async getWeeklyDiaries(weekRange) {
        const files = app.vault.getFiles();
        const weeklyDiaries = [];

        for (const file of files) {
            // 检查文件路径和命名规则
            if (!file.path.includes(this.config.weeklyDiaryPath)) continue;
            if (!file.name.includes("week-")) continue;

            // 检查文件名中的周数 - 支持多种命名格式
            const fileNameMatch = file.name.match(/(\d+)-week-(\d+).*\.md/) ||
                                 file.name.match(/week-(\d+).*\.md/);
            if (!fileNameMatch) continue;

            let fileYear, fileWeek;

            // 解析年份和周数
            if (fileNameMatch[1] && fileNameMatch[2]) {
                // 格式: 2025-week-01-xxx.md
                fileYear = parseInt(fileNameMatch[1]);
                fileWeek = parseInt(fileNameMatch[2]);
            } else if (fileNameMatch[1]) {
                // 格式: week-01-xxx.md (使用当前年份)
                fileYear = moment().year();
                fileWeek = parseInt(fileNameMatch[1]);
            } else {
                continue;
            }

            // 检查是否是本周的周记
            const currentWeek = moment().week();
            const currentYear = moment().year();

            if (fileYear === currentYear && fileWeek === currentWeek) {
                try {
                    const content = await app.vault.read(file);
                    const metadata = app.metadataCache.getFileCache(file)?.frontmatter;

                    if (metadata && (metadata.employee_name || metadata.total_work_hours)) {
                        weeklyDiaries.push({
                            file,
                            metadata,
                            content,
                            weekStart: metadata.week_start_date || weekRange.start,
                            weekEnd: metadata.week_end_date || weekRange.end,
                            fileName: file.name
                        });
                    }
                } catch (error) {
                    console.warn(`⚠️ 无法读取文件 ${file.name}:`, error);
                }
            }
        }

        return weeklyDiaries.sort((a, b) => {
            const nameA = a.metadata?.employee_name || a.fileName || "";
            const nameB = b.metadata?.employee_name || b.fileName || "";
            return nameA.localeCompare(nameB);
        });
    },

    // 分析周记数据
    analyzeDiaries(diaries, weekRange) {
        const summary = {
            personalSummary: {},
            team: {},
            weeklyStats: {},
            departmentStats: {},
            achievements: [],
            challenges: [],
            trends: {},
            ranking: [],
            dailyStats: {}
        };

        let totalWorkHours = 0;
        let totalMeetingHours = 0;
        let totalTasksCompleted = 0;
        let totalTasksPlanned = 0;
        let totalCompletionRate = 0;
        let totalFocusHours = 0;

        const departments = {};
        const achievementsList = [];
        const challengesList = [];
        const dailyStatsMap = {};

        diaries.forEach(diary => {
            const { metadata, content } = diary;
            const employee = metadata.employee_name || diary.fileName || "未知员工";
            const department = metadata.department || "未知部门";

            // 收集员工信息
            summary.team[employee] = {
                department,
                position: metadata.position,
                workMood: metadata.work_mood_overall,
                totalHours: metadata.total_work_hours || 0,
                meetingHours: metadata.total_meeting_hours || 0,
                focusHours: metadata.focus_hours || 0,
                completionRate: metadata.week_completion_rate || 0,
                completedTasks: metadata.completed_tasks || 0,
                plannedTasks: metadata.planned_tasks || 0
            };

            // 累计统计
            totalWorkHours += metadata.total_work_hours || 0;
            totalMeetingHours += metadata.total_meeting_hours || 0;
            totalFocusHours += metadata.focus_hours || 0;
            totalTasksCompleted += metadata.completed_tasks || 0;
            totalTasksPlanned += metadata.planned_tasks || 0;
            totalCompletionRate += metadata.week_completion_rate || 0;

            // 部门统计
            if (!departments[department]) {
                departments[department] = {
                    employees: [],
                    totalHours: 0,
                    totalCompletionRate: 0,
                    employeeCount: 0
                };
            }
            departments[department].employees.push(employee);
            departments[department].totalHours += metadata.total_work_hours || 0;
            departments[department].totalCompletionRate += metadata.week_completion_rate || 0;
            departments[department].employeeCount++;

            // 收集成果和挑战
            if (metadata.key_achievements) {
                achievementsList.push({
                    employee,
                    achievement: metadata.key_achievements
                });
            }

            if (metadata.main_challenges) {
                challengesList.push({
                    employee,
                    challenge: metadata.main_challenges
                });
            }

            // 从内容中提取每日统计数据
            const dailyStats = this.extractDailyStatsFromContent(content, employee);
            if (dailyStats) {
                dailyStatsMap[employee] = dailyStats;
            }
        });

        // 个人汇总统计
        summary.personalSummary = this.generatePersonalSummary(diaries, weekRange);

        // 计算平均值
        const diaryCount = diaries.length;
        summary.weeklyStats = {
            totalWorkHours: Math.round(totalWorkHours * 10) / 10,
            totalMeetingHours: Math.round(totalMeetingHours * 10) / 10,
            totalFocusHours: Math.round(totalFocusHours * 10) / 10,
            totalTasksCompleted,
            totalTasksPlanned,
            avgCompletionRate: Math.round(totalCompletionRate / diaryCount),
            avgWorkHours: Math.round(totalWorkHours / diaryCount * 10) / 10,
            avgFocusHours: Math.round(totalFocusHours / diaryCount * 10) / 10,
            diaryCount
        };

        // 部门统计
        summary.departmentStats = Object.entries(departments).map(([dept, data]) => ({
            department: dept,
            employeeCount: data.employeeCount,
            totalHours: data.totalHours,
            avgCompletionRate: Math.round(data.totalCompletionRate / data.employeeCount),
            employees: data.employees
        }));

        // 成员排名
        summary.ranking = Object.entries(summary.team)
            .sort(([,a], [,b]) => b.completionRate - a.completionRate)
            .map(([name, data], index) => ({
                rank: index + 1,
                employee: name,
                department: data.department,
                completionRate: data.completionRate,
                workHours: data.totalHours,
                meetingHours: data.meetingHours,
                focusHours: data.focusHours,
                workMood: data.workMood
            }));

        // 团队成果和挑战
        summary.achievements = achievementsList.slice(0, 10); // 取前10个
        summary.challenges = challengesList.slice(0, 10); // 取前10个

        // 每日统计
        summary.dailyStats = dailyStatsMap;

        return summary;
    },

    // 从内容中提取每日统计数据
    extractDailyStatsFromContent(content, employee) {
        const dailyStats = {
            employee,
            monday: { tasks: [], completed: 0, hours: 0 },
            tuesday: { tasks: [], completed: 0, hours: 0 },
            wednesday: { tasks: [], completed: 0, hours: 0 },
            thursday: { tasks: [], completed: 0, hours: 0 },
            friday: { tasks: [], completed: 0, hours: 0 }
        };

        const dayMappings = {
            '周一': 'monday',
            '周二': 'tuesday',
            '周三': 'wednesday',
            '周四': 'thursday',
            '周五': 'friday'
        };

        // 使用正则表达式匹配每个日期部分
        Object.entries(dayMappings).forEach(([chineseDay, englishDay]) => {
            const sectionPattern = new RegExp(
                `${chineseDay}.*?#### 🎯 工作重点(.*?)(?=---|###|$)`,
                'gs'
            );
            const sectionMatch = content.match(sectionPattern);

            if (sectionMatch) {
                const sectionContent = sectionMatch[0];

                // 提取任务列表
                const taskPattern = /- \[(.*?)\] (.*?)(?:\n|$)/g;
                let taskMatch;
                let taskCount = 0;
                let completedCount = 0;

                while ((taskMatch = taskPattern.exec(sectionContent)) !== null) {
                    const [_, checkbox, description] = taskMatch;
                    taskCount++;
                    if (checkbox === 'x' || checkbox === 'X') {
                        completedCount++;
                    }
                }

                dailyStats[englishDay].tasks.push({ count: taskCount, completed: completedCount });
                dailyStats[englishDay].completed = completedCount;
            }
        });

        return dailyStats;
    },

    // 生成个人汇总统计
    generatePersonalSummary(diaries, weekRange) {
        const summaries = {};

        diaries.forEach(diary => {
            const { metadata, content } = diary;
            const employee = metadata.employee_name || diary.fileName || "未知员工";

            // 从内容中提取关键信息
            const keyAchievements = this.extractSection(content, '### ✅ 本周关键成果');
            const mainChallenges = this.extractSection(content, '### 🚨 本周主要挑战');
            const learningSummary = this.extractSection(content, '### 📚 本周学习总结');

            summaries[employee] = {
                achievements: keyAchievements || '无',
                challenges: mainChallenges || '无',
                learning: learningSummary || '无',
                weeklyStatus: metadata.work_mood_overall || '正常',
                totalHours: metadata.total_work_hours || 0,
                completionRate: metadata.week_completion_rate || 0,
                efficiencyRating: this.calculateEfficiencyRating(metadata)
            };
        });

        return summaries;
    },

    // 从内容中提取指定部分
    extractSection(content, sectionHeader) {
        const pattern = new RegExp(`${sectionHeader}(.*?)(?=---|$)`, 'gs');
        const match = content.match(pattern);
        return match ? match[0].trim() : null;
    },

    // 计算效率评级
    calculateEfficiencyRating(metadata) {
        const completionRate = metadata.week_completion_rate || 0;
        const workHours = metadata.total_work_hours || 0;

        if (completionRate >= 90 && workHours > 6) return '优秀';
        if (completionRate >= 80 && workHours > 5) return '良好';
        if (completionRate >= 70) return '正常';
        return '待改进';
    },

    // 生成汇总报告内容
    async generateSummaryContent(summary, weekRange) {
        const { personalSummary, team, weeklyStats, departmentStats, achievements, challenges, ranking, dailyStats } = summary;

        // 创建个人汇总和团队汇总
        const content = this.createComprehensiveSummaryContent(summary, weekRange);

        return content;
    },

    // 创建基础汇总内容
    createBasicSummaryContent(summary, weekRange) {
        const { team, weeklyStats, departmentStats, achievements, challenges, ranking } = summary;
        const monthName = `${weekRange.year}年第${weekRange.weekNumber}周`;

        return `---
title: "${weekRange.year}-week-${weekRange.weekNumber}-work-summary"
tags: ["工作", "周报汇总", "{{date: YYYY}}", "{{date: MM}}", "week-{{date: WW}}", "团队统计"]
created: "${moment().format("YYYY-MM-DDTHH:mm:ss")}"
modified: "${moment().format("YYYY-MM-DDTHH:mm:ss")}"
type: journal
status: published
priority: high
area: work
journal_type: weekly_summary
---

# ${monthName} 团队工作周报汇总

## 📊 团队工作总览

### 👥 团队基本信息
- **统计周期：** ${weekRange.start} 至 ${weekRange.end}
- **汇报人数：** ${weeklyStats.diaryCount} 人
- **团队规模：** Object.keys(team).length 人
- **报告生成时间：** ${moment().format("YYYY-MM-DD HH:mm")}

### 📈 团队关键指标
| 指标 | 数值 | 目标达成 |
|------|------|----------|
| 总工作时长 | ${weeklyStats.totalWorkHours}h | - |
| 会议时长 | ${weeklyStats.totalMeetingHours}h | - |
| 计划任务 | ${weeklyStats.totalTasksPlanned}个 | - |
| 完成任务 | ${weeklyStats.totalTasksCompleted}个 | - |
| 平均完成率 | ${weeklyStats.avgCompletionRate}% | ${weeklyStats.avgCompletionRate > 85 ? "✅ 超额完成" : weeklyStats.avgCompletionRate > 70 ? "✅ 正常完成" : "⚠️ 需要改进"} |
| 人均工时 | ${weeklyStats.avgWorkHours}h | - |

---

## 👥 员工表现排名

### 🏆 效率排行榜
| 排名 | 姓名 | 部门 | 完成率 | 工作时长 | 工作状态 |
|------|------|------|--------|----------|----------|
${ranking.map(emp =>
    `| ${emp.rank} | ${emp.employee} | ${emp.department} | ${emp.completionRate}% | ${emp.workHours}h | ${emp.workMood} |`
).join('\n')}

### 💪 表现突出员工
${ranking.slice(0, 3).map((emp, index) => {
    const medal = ["🥇", "🥈", "🥉"][index];
    return `${medal} **${emp.employee}** - 完成率 ${emp.completionRate}%，工作 ${emp.workHours}h`;
}).join('\n')}

---

## 📊 部门工作分析

### 🏢 部门效率统计
${departmentStats.map(dept =>
    `**${dept.department}**：
- 人数：${dept.employeeCount} 人
- 总工时：${dept.totalHours}h
- 平均完成率：${dept.avgCompletionRate}%
- 员工：${dept.employees.join('、')}`
).join('\n\n')}

### 📈 部门对比
| 部门 | 人数 | 总工时 | 平均完成率 | 效率评级 |
|------|------|--------|------------|----------|
${departmentStats.map(dept => {
    const rating = dept.avgCompletionRate > 85 ? "优秀" : dept.avgCompletionRate > 70 ? "良好" : "待提升";
    return `| ${dept.department} | ${dept.employeeCount} | ${dept.totalHours}h | ${dept.avgCompletionRate}% | ${rating} |`;
}).join('\n')}

---

## ✅ 本周团队成果

### 🎯 关键成就
${achievements.map((item, index) =>
    `${index + 1}. **${item.employee}**：${item.achievement}`
).join('\n')}

### 💡 创新亮点
- **技术突破**：在多个项目中实现技术创新
- **效率提升**：团队整体工作效率稳步提升
- **协作改善**：跨部门协作更加顺畅
- **质量保障**：工作质量持续改进

---

## 🚨 本周团队挑战

### 🔍 主要困难
${challenges.map((item, index) =>
    `${index + 1}. **${item.employee}**：${item.challenge}`
).join('\n')}

### 💡 改进建议
1. **资源优化**：合理分配人力和时间资源
2. **技能培训**：加强团队技能培训和知识分享
3. **流程优化**：优化工作流程，提高效率
4. **沟通协调**：加强部门间沟通和协调

---

## 📈 工作趋势分析

### ⏱️ 时间投入分析
- **平均工作时长**：${weeklyStats.avgWorkHours}h/人
- **会议时间占比**：${Math.round(weeklyStats.totalMeetingHours / weeklyStats.totalWorkHours * 100)}%
- **纯工作时间**：${weeklyStats.totalWorkHours - weeklyStats.totalMeetingHours}h
- **时间效率**：${weeklyStats.avgCompletionRate > 80 ? "高效" : "中等"}

### 📊 完成率趋势
- **最高完成率**：${ranking[0]?.completionRate || 0}%
- **最低完成率**：${ranking[ranking.length - 1]?.completionRate || 0}%
- **完成率差距**：${ranking[0]?.completionRate - ranking[ranking.length - 1]?.completionRate || 0}%
- **团队稳定性**：${Math.round(weeklyStats.avgCompletionRate)}% 整体表现

---

## 🎯 下周工作计划

### 📋 部门重点
${departmentStats.map(dept =>
    `**${dept.department}**：继续提升工作质量，加强团队协作`
).join('\n')}

### 💼 个人发展建议
- **优秀员工**：保持高效状态，分享经验
- **中等员工**：学习先进方法，提升效率
- **待提升员工**：加强技能培训，改进工作方法

### 🚀 团队目标
- **整体目标**：团队平均完成率达到 90% 以上
- **质量目标**：工作质量持续提升
- **协作目标**：加强跨部门协作
- **创新目标**：鼓励技术创新和方法改进

---

## 📋 详细数据统计

### 📊 团队数据总览
```dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  department as 部门,
  total_work_hours + "h" as 工时,
  week_completion_rate + "%" as 完成率,
  work_mood_overall as 状态
FROM "06-journal/周记"
WHERE contains(file.name, "work-diary") AND file.name >= "${weekRange.year}-week-${weekRange.weekNumber}"
SORT 完成率 DESC
```

### 🏢 部门数据详情
```dataview
TABLE WITHOUT ID
  department as 部门,
  count(employee_name) as 人数,
  round(sum(total_work_hours), 1) + "h" as 总工时,
  round(avg(week_completion_rate), 1) + "%" as 平均完成率
FROM "06-journal/周记"
WHERE contains(file.name, "work-diary") AND file.name >= "${weekRange.year}-week-${weekRange.weekNumber}"
GROUP BY department
SORT 总工时 DESC
```

---

## 🔄 数据来源说明

### 📊 统计基础
- **数据来源**：个人周记记录
- **统计周期**：${weekRange.start} 至 ${weekRange.end}
- **参与人数**：${weeklyStats.diaryCount} 人
- **数据完整性**：${Math.round(weeklyStats.diaryCount / Object.keys(team).length * 100)}%

### 📈 更新时间
- **数据更新**：${moment().format("YYYY-MM-DD HH:mm")}
- **下次更新**：下周五 ${moment().add(7, 'days').format("YYYY-MM-DD HH:mm")}
- **负责人**：系统自动生成

---

> 📝 *团队周报汇总于 ${moment().format("YYYY-MM-DD")}*
> 👥 *团队协作，共创卓越*
> 🌟 *基于数据驱动，持续改进*

---

## 🎉 汇总完成

**统计摘要：**
- 📊 团队规模：${Object.keys(team).length} 人
- ⏱️ 总工作时长：${weeklyStats.totalWorkHours} 小时
- 📈 平均完成率：${weeklyStats.avgCompletionRate}%
- 🏆 表现最佳：${ranking[0]?.employee || '暂无'}

**建议行动：**
1. 继续保持高效工作状态
2. 加强团队协作和知识分享
3. 关注待提升员工的工作情况
4. 为下周工作做好充分准备

---

🎉 *周报汇总完成，感谢团队的努力付出！*
✨ *数据已自动保存，团队统计将会更新*`;
    },

    // 创建全面汇总内容
    createComprehensiveSummaryContent(summary, weekRange) {
        const { personalSummary, team, weeklyStats, departmentStats, achievements, challenges, ranking, dailyStats } = summary;
        const monthName = `${weekRange.year}年第${weekRange.weekNumber}周`;

        return `---
title: "${weekRange.year}-week-${weekRange.weekNumber}-工作汇总报告"
tags: ["工作", "周报汇总", "{{date: YYYY}}", "{{date: MM}}", "week-{{date: WW}}", "团队统计", "个人汇总"]
created: "${moment().format("YYYY-MM-DDTHH:mm:ss")}"
modified: "${moment().format("YYYY-MM-DDTHH:mm:ss")}"
type: journal
status: published
priority: high
area: work
journal_type: weekly_summary
---

# ${monthName} 工作汇总报告

## 📊 总体概览

### 📋 基本信息
- **统计周期：** ${weekRange.start} 至 ${weekRange.end}
- **报告时间：** ${moment().format("YYYY-MM-DD HH:mm")}
- **参与人数：** ${Object.keys(team).length} 人
- **有效报告：** ${weeklyStats.diaryCount} 份
- **数据完整率：** ${Math.round(weeklyStats.diaryCount / Object.keys(team).length * 100)}%

### 📈 核心指标总览
| 指标 | 数值 | 状态 |
|------|------|------|
| 总工作时长 | ${weeklyStats.totalWorkHours}h | 📊 |
| 专注时长 | ${weeklyStats.totalFocusHours}h | 🎯 |
| 会议时长 | ${weeklyStats.totalMeetingHours}h | 🤝 |
| 计划任务 | ${weeklyStats.totalTasksPlanned}个 | 📋 |
| 完成任务 | ${weeklyStats.totalTasksCompleted}个 | ✅ |
| 平均完成率 | ${weeklyStats.avgCompletionRate}% | ${weeklyStats.avgCompletionRate > 85 ? "🟢 优秀" : weeklyStats.avgCompletionRate > 70 ? "🟡 良好" : "🔴 待改进"} |
| 人均工时 | ${weeklyStats.avgWorkHours}h | ⏱️ |
| 人均专注时长 | ${weeklyStats.avgFocusHours}h | 🧘 |

---

## 👥 个人工作汇总

### 📋 个人表现统计
${Object.entries(personalSummary).map(([employee, data]) => `
**${employee}** - ${data.efficiencyRating}
- **总工时：** ${data.totalHours}h
- **完成率：** ${data.completionRate}%
- **工作状态：** ${data.weeklyStatus}
- **关键成果：** ${data.achievements}
- **主要挑战：** ${data.challenges}
- **学习总结：** ${data.learning}

---
`).join('')}

---

## 🏆 团队表现排名

### 📊 效率排行榜
| 排名 | 姓名 | 部门 | 完成率 | 工时 | 专注时长 | 状态 |
|------|------|------|--------|------|----------|------|
${ranking.map(emp =>
    `| ${emp.rank} | ${emp.employee} | ${emp.department} | ${emp.completionRate}% | ${emp.workHours}h | ${emp.focusHours}h | ${emp.workMood} |`
).join('\n')}

### 🎖️ 表现突出员工
${ranking.slice(0, 5).map((emp, index) => {
    const medals = ["🥇", "🥈", "🥉", "🏅", "🏅"];
    const comments = [
        "表现卓越，值得表扬！",
        "表现优秀，继续努力！",
        "表现良好，值得肯定！",
        "表现稳定，继续保持！",
        "有进步空间，继续加油！"
    ];
    return `${medals[index]} **${emp.employee}** (${emp.department}) - 完成率 ${emp.completionRate}%，工作 ${emp.workHours}h\n   ${comments[index]}`;
}).join('\n')}

---

## 📊 部门工作分析

### 🏢 部门统计总览
${departmentStats.map(dept => `
**${dept.department}**
- 👥 人数：${dept.employeeCount} 人
- ⏱️ 总工时：${dept.totalHours}h
- 📈 平均完成率：${dept.avgCompletionRate}%
- 👥 员工：${dept.employees.join('、')}
`).join('\n\n')}

### 📈 部门表现对比
| 部门 | 人数 | 总工时 | 平均完成率 | 效率评级 | 建议措施 |
|------|------|--------|------------|----------|----------|
${departmentStats.map(dept => {
    const rating = dept.avgCompletionRate > 85 ? "优秀" : dept.avgCompletionRate > 70 ? "良好" : "待提升";
    const suggestion = dept.avgCompletionRate > 85 ? "保持优势" : dept.avgCompletionRate > 70 ? "提升质量" : "重点改进";
    return `| ${dept.department} | ${dept.employeeCount} | ${dept.totalHours}h | ${dept.avgCompletionRate}% | ${rating} | ${suggestion} |`;
}).join('\n')}

---

## 🎯 本周团队成果

### 🏆 关键成就汇总
${achievements.map((item, index) =>
    `${index + 1}. **${item.employee}**：${item.achievement}`
).join('\n')}

${achievements.length === 0 ? '本周暂无特别突出的成就记录' : ''}

### 💡 团队亮点
- **效率提升**：团队整体工作效率稳步提升
- **协作改善**：跨部门协作更加顺畅
- **创新突破**：在多个项目中有技术突破
- **质量保障**：工作质量持续改进
- **学习成长**：团队成员技能得到提升

---

## 🚨 本周团队挑战

### 🔍 主要困难汇总
${challenges.map((item, index) =>
    `${index + 1}. **${item.employee}**：${item.challenge}`
).join('\n')}

${challenges.length === 0 ? '本周暂无特别突出的挑战记录' : ''}

### 🛠️ 改进建议
1. **资源优化**：合理分配人力和时间资源
2. **技能培训**：加强团队技能培训和知识分享
3. **流程优化**：优化工作流程，提高效率
4. **沟通协调**：加强部门间沟通和协调
5. **问题解决**：针对遇到的挑战制定解决方案

---

## 📈 工作趋势分析

### ⏱️ 时间投入分析
- **平均工作时长**：${weeklyStats.avgWorkHours}h/人
- **会议时间占比**：${weeklyStats.totalMeetingHours > 0 ? Math.round(weeklyStats.totalMeetingHours / weeklyStats.totalWorkHours * 100) : 0}%
- **纯工作时间**：${weeklyStats.totalWorkHours - weeklyStats.totalMeetingHours}h
- **专注效率**：${weeklyStats.avgFocusHours}h/人

### 📊 完成率分析
- **最高完成率**：${ranking[0]?.completionRate || 0}%
- **最低完成率**：${ranking[ranking.length - 1]?.completionRate || 0}%
- **完成率差距**：${ranking[0]?.completionRate - ranking[ranking.length - 1]?.completionRate || 0}%
- **团队整体表现**：${weeklyStats.avgCompletionRate}% (${weeklyStats.avgCompletionRate > 85 ? "优秀" : weeklyStats.avgCompletionRate > 70 ? "良好" : "待改进"})

### 🎯 效率评级分布
${this.generateEfficiencyDistribution(ranking)}

---

## 🔍 详细数据统计

### 📊 团队数据总览
\`\`\`dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  department as 部门,
  total_work_hours + "h" as 工时,
  focus_hours + "h" as 专注时长,
  completed_tasks + "/" + planned_tasks + " 任务" as 任务,
  week_completion_rate + "%" as 完成率,
  work_mood_overall as 状态
FROM "06-journal/周记"
WHERE file.name >= "${weekRange.year}-week-${weekRange.weekNumber}"
SORT 完成率 DESC
\`\`\`

### 🏢 部门数据详情
\`\`\`dataview
TABLE WITHOUT ID
  department as 部门,
  count(employee_name) as 人数,
  round(sum(total_work_hours), 1) + "h" as 总工时,
  round(sum(focus_hours), 1) + "h" as 专注时长,
  round(avg(week_completion_rate), 1) + "%" as 平均完成率,
  round(sum(completed_tasks)/sum(planned_tasks)*100, 1) + "%" as 任务完成率
FROM "06-journal/周记"
WHERE file.name >= "${weekRange.year}-week-${weekRange.weekNumber}"
GROUP BY department
SORT 平均完成率 DESC
\`\`\`

### 📅 每日任务统计
\`\`\`dataview
TABLE WITHOUT ID
  employee_name as 姓名,
  round(sum(completed_tasks), 1) + "/" + round(sum(planned_tasks), 1) + " 任务" as 周任务统计,
  round(avg(completion_percentage), 1) + "%" as 平均完成率,
  round(sum(total_work_hours), 1) + "h" as 总工时
FROM "06-journal/周记"
WHERE file.name >= "${weekRange.year}-week-${weekRange.weekNumber}"
GROUP BY employee_name
SORT 平均完成率 DESC
\`\`\`

---

## 🎯 下周工作建议

### 📋 整体目标
- **团队目标**：团队平均完成率达到 90% 以上
- **质量目标**：工作质量持续提升
- **效率目标**：减少会议时间，增加专注工作时间
- **协作目标**：加强跨部门协作和沟通

### 💡 个人发展建议
- **优秀员工**：保持高效状态，分享经验，帮助团队成长
- **中等员工**：学习先进方法，提升效率，改进工作方式
- **待改进员工**：加强技能培训，改进工作方法，寻求帮助

### 🚀 部门重点
${departmentStats.map(dept => `
**${dept.department}**：
- 继续提升工作质量，加强团队协作
- 关注员工成长，提供必要的支持
- 优化工作流程，提高团队效率
- 加强知识共享，提升整体能力
`).join('')}

---

## 📋 详细数据追踪

### 📊 本周数据明细
${Object.entries(dailyStats).map(([employee, dailyData]) => `
**${employee} - 每日任务统计**
| 日期 | 计划任务 | 完成任务 | 完成率 |
|------|----------|----------|--------|
${Object.entries(dailyData).filter(([day]) => ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day)).map(([day, data]) => {
    const dayNames = {
        'monday': '周一',
        'tuesday': '周二',
        'wednesday': '周三',
        'thursday': '周四',
        'friday': '周五'
    };
    const completionRate = data.tasks[0] ? Math.round(data.tasks[0].completed / data.tasks[0].count * 100) : 0;
    return `| ${dayNames[day]} | ${data.tasks[0]?.count || 0} | ${data.completed} | ${completionRate}% |`;
}).join('\n')}

---
`).join('')}

---

## 🔄 数据说明

### 📊 数据来源
- **数据来源**：个人每周日记记录
- **统计周期**：${weekRange.start} 至 ${weekRange.end}
- **数据范围**：${weeklyStats.diaryCount} 份有效报告
- **统计时间**：${moment().format("YYYY-MM-DD HH:mm")}
- **下次更新**：下周五 ${moment().add(7, 'days').format("YYYY-MM-DD HH:mm")}

### 📈 更新说明
- 🔄 数据自动更新，无需手动维护
- 📊 实时统计，支持多维度分析
- 📋 个性化汇总，满足不同需求
- 🎯 数据驱动，持续改进

---

> 📝 *汇总报告生成时间：${moment().format("YYYY-MM-DD HH:mm")}*
> 👥 *数据来源：团队每周日记记录*
> 🌟 *目标：持续改进，追求卓越*

---

## 🎉 汇总完成

### 📊 统计摘要
- 📊 团队规模：${Object.keys(team).length} 人
- ⏱️ 总工作时长：${weeklyStats.totalWorkHours} 小时
- 🎯 专注时长：${weeklyStats.totalFocusHours} 小时
- 📈 平均完成率：${weeklyStats.avgCompletionRate}%
- 🏆 表现最佳：${ranking[0]?.employee || '暂无'}
- ✅ 完成任务：${weeklyStats.totalTasksCompleted} 个

### 🎯 建议行动
1. **继续保持**：保持高效工作状态
2. **加强协作**：团队协作和知识分享
3. **关注成长**：关注员工成长和发展
4. **持续改进**：基于数据驱动，持续改进
5. **目标设定**：为下周制定明确目标

### 🌟 后续计划
- 📋 **下周计划**：基于本周总结制定下周计划
- 🎓 **培训提升**：组织相关技能培训
- 🔄 **流程优化**：优化工作流程和协作方式
- 📊 **定期复盘**：定期进行数据复盘和总结

---

🎉 *本周工作汇总完成，感谢团队的辛勤付出！*
✨ *数据已自动保存，期待下周更好的表现！*`;
    },

    // 生成效率分布
    generateEfficiencyDistribution(ranking) {
        const excellent = ranking.filter(emp => emp.completionRate >= 90).length;
        const good = ranking.filter(emp => emp.completionRate >= 80 && emp.completionRate < 90).length;
        const average = ranking.filter(emp => emp.completionRate >= 70 && emp.completionRate < 80).length;
        const poor = ranking.filter(emp => emp.completionRate < 70).length;

        return `| 效率评级 | 人数 | 占比 | 状态 |
|----------|------|------|------|
| 🥇 优秀 (90%+) | ${excellent} 人 | ${Math.round(excellent / ranking.length * 100) || 0}% | ${excellent > 0 ? "表现卓越" : "暂无"} |
| 🥈 良好 (80%+) | ${good} 人 | ${Math.round(good / ranking.length * 100) || 0}% | ${good > 0 ? "表现良好" : "暂无"} |
| 🟡 正常 (70%+) | ${average} 人 | ${Math.round(average / ranking.length * 100) || 0}% | ${average > 0 ? "表现正常" : "暂无"} |
| 🔴 待改进 (<70%) | ${poor} 人 | ${Math.round(poor / ranking.length * 100) || 0}% | ${poor > 0 ? "需要改进" : "暂无"} |`;
    },

    // 创建汇总文件
    async createSummaryFile(content, weekRange) {
        const fileName = `${weekRange.year}-week-${weekRange.weekNumber}-work-summary.md`;
        const filePath = `${this.config.weeklySummaryPath}/${fileName}`;

        // 确保目录存在
        const directoryExists = await app.vault.adapter.exists(this.config.weeklySummaryPath);
        if (!directoryExists) {
            await app.vault.createFolder(this.config.weeklySummaryPath);
        }

        // 创建文件
        await app.vault.create(filePath, content);

        return app.vault.getAbstractFileByPath(filePath);
    },

    // 显示完成信息
    showCompletionMessage(file, summary) {
        const { weeklyStats, ranking } = summary;
        const totalEmployees = Object.keys(summary.team).length;
        const totalHours = weeklyStats.totalWorkHours;
        const avgCompletionRate = weeklyStats.avgCompletionRate;

        new Notice(`🎉 周记汇总完成！
📊 团队规模: ${totalEmployees} 人
⏱️ 总工作时长: ${totalHours} 小时
📈 平均完成率: ${avgCompletionRate}%

📝 汇总文件: ${file.basename}

👀 请查看汇总报告，了解团队整体表现。`);
    },

    // 显示错误信息
    showError(error) {
        new Notice(`❌ 周记汇总失败: ${error.message}
请检查:
1. 周记数据是否完整
2. 模板文件是否存在
3. 文件权限是否正常`);
    }
};

// 执行主函数
weeklyDiarySummaryGenerator.main();
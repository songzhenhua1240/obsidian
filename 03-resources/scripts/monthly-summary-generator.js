// ==Templater==
// @name           月报自动生成器
// @description    基于日报和周报数据自动生成团队月报
// @author         幽浮喵
// @version        1.0.0
// @namespace      https://github.com/yourusername/obsidian-templates

/**
 * 月报自动生成器
 * 功能：
 * 1. 自动汇总本月日报和周报数据
 * 2. 生成月度团队统计报表
 * 3. 分析趋势和变化
 * 4. 提供月度管理建议
 * 5. 创建月报文档
 */

const monthlySummaryGenerator = {
    // 配置信息
    config: {
        dailyJournalPath: "06-journal/daily",
        weeklyReportPath: "06-journal/周报",
        monthlySummaryPath: "06-journal/月报",
        templatePath: "03-resources/templates/monthly-work-summary-template.md",
        dateFormat: "YYYY-MM-DD",
        dateFormatYYYYMM: "YYYY-MM",
    },

    // 主要执行函数
    async main() {
        try {
            console.log("🚀 开始生成月报...");

            // 获取本月日期范围
            const monthRange = this.getMonthRange();
            console.log(`📅 本月日期范围: ${monthRange.start} 至 ${monthRange.end}`);

            // 获取本月日报数据
            const dailyReports = await this.getDailyReports(monthRange);
            console.log(`📊 找到 ${dailyReports.length} 篇日报`);

            // 获取本月周报数据
            const weeklyReports = await this.getWeeklyReports(monthRange);
            console.log(`📈 找到 ${weeklyReports.length} 篇周报`);

            // 分析和统计数据
            const stats = this.analyzeReports(dailyReports, weeklyReports, monthRange);
            console.log("📊 数据统计完成");

            // 生成月报内容
            const monthlyContent = await this.generateMonthlyContent(stats, monthRange);
            console.log("✅ 月报内容生成完成");

            // 创建月报文档
            const monthlyFile = await this.createMonthlyFile(monthlyContent, monthRange);
            console.log(`📝 月报已创建: ${monthlyFile.basename}`);

            // 显示完成信息
            this.showCompletionMessage(monthlyFile, stats);

        } catch (error) {
            console.error("❌ 月报生成失败:", error);
            this.showError(error);
        }
    },

    // 获取本月日期范围
    getMonthRange() {
        const today = moment();
        const startOfMonth = today.clone().startOf('month');
        const endOfMonth = today.clone().endOf('month');

        return {
            start: startOfMonth.format(this.config.dateFormat),
            end: endOfMonth.format(this.config.dateFormat),
            month: today.format("YYYY-MM"),
            monthName: today.format("YYYY年MM月"),
            year: today.year(),
            monthNumber: today.month() + 1
        };
    },

    // 获取本月日报
    async getDailyReports(monthRange) {
        const files = app.vault.getFiles();
        const dailyReports = [];

        for (const file of files) {
            // 检查文件路径和命名规则
            if (!file.path.includes(this.config.dailyJournalPath)) continue;
            if (!file.name.includes("daily-work")) continue;

            // 检查日期范围
            const fileDate = moment(file.name.replace("-daily-work.md", ""), "YYYY-MM-DD");
            if (fileDate.isBetween(monthRange.start, monthRange.end, null, '[]')) {
                try {
                    const content = await app.vault.read(file);
                    const metadata = app.metadataCache.getFileCache(file)?.frontmatter;

                    if (metadata && metadata.employee_name) {
                        dailyReports.push({
                            file,
                            metadata,
                            content,
                            date: fileDate.format(this.config.dateFormat),
                            month: fileDate.format("YYYY-MM")
                        });
                    }
                } catch (error) {
                    console.warn(`⚠️ 无法读取文件 ${file.name}:`, error);
                }
            }
        }

        return dailyReports.sort((a, b) => a.date.localeCompare(b.date));
    },

    // 获取本月周报
    async getWeeklyReports(monthRange) {
        const files = app.vault.getFiles();
        const weeklyReports = [];

        for (const file of files) {
            // 检查文件路径和命名规则
            if (!file.path.includes(this.config.weeklyReportPath)) continue;
            if (!file.name.includes("work-summary")) continue;

            // 检查是否在本月范围内
            const fileDate = moment(file.name.replace("-work-summary.md", "").split("-week-")[0], "YYYY");
            const weekNumber = parseInt(file.name.split("-week-")[1]);
            const fileWeekStart = fileDate.clone().week(weekNumber).startOf('week');
            const fileWeekEnd = fileDate.clone().week(weekNumber).endOf('week');

            if (fileWeekStart.isBetween(monthRange.start, monthRange.end, null, '[]') ||
                fileWeekEnd.isBetween(monthRange.start, monthRange.end, null, '[]')) {
                try {
                    const content = await app.vault.read(file);
                    const metadata = app.metadataCache.getFileCache(file)?.frontmatter;

                    if (metadata) {
                        weeklyReports.push({
                            file,
                            metadata,
                            content,
                            weekStart: fileWeekStart.format(this.config.dateFormat),
                            weekEnd: fileWeekEnd.format(this.config.dateFormat),
                            weekNumber: weekNumber
                        });
                    }
                } catch (error) {
                    console.warn(`⚠️ 无法读取文件 ${file.name}:`, error);
                }
            }
        }

        return weeklyReports.sort((a, b) => a.weekStart.localeCompare(b.weekStart));
    },

    // 分析数据
    analyzeReports(dailyReports, weeklyReports, monthRange) {
        const stats = {
            daily: {
                total: {
                    employees: new Set(),
                    totalHours: 0,
                    totalMeetingHours: 0,
                    totalFocusHours: 0,
                    totalTasksPlanned: 0,
                    totalTasksCompleted: 0,
                    totalCompletionRate: 0,
                    workDays: 0
                },
                weekly: {},
                departments: {},
                projects: {},
                trends: {
                    completion: [],
                    hours: [],
                    efficiency: []
                }
            },
            weekly: {
                total: {
                    reports: weeklyReports.length,
                    totalHours: 0,
                    totalCompletionRate: 0
                },
                avg: {
                    completionRate: 0,
                    hoursPerWeek: 0,
                    tasksPerWeek: 0
                }
            },
            summary: {
                employees: new Set(),
                totalHours: 0,
                totalMeetingHours: 0,
                totalCompletionRate: 0,
                departmentStats: {},
                projectStats: {},
                skillGrowth: {},
                challenges: {},
                achievements: []
            }
        };

        // 分析日报数据
        if (dailyReports.length > 0) {
            this.analyzeDailyReports(dailyReports, stats);
        }

        // 分析周报数据
        if (weeklyReports.length > 0) {
            this.analyzeWeeklyReports(weeklyReports, stats);
        }

        // 生成趋势分析
        this.generateTrendAnalysis(stats);

        // 生成总结
        this.generateSummary(stats);

        return stats;
    },

    // 分析日报数据
    analyzeDailyReports(reports, stats) {
        const weeklyStats = {};

        reports.forEach(report => {
            const { metadata, date, month } = report;
            const employee = metadata.employee_name;

            // 收集员工信息
            stats.summary.employees.add(employee);
            stats.daily.total.employees.add(employee);

            // 周统计
            const weekStart = moment(date).startOf('week').format("YYYY-MM-DD");
            if (!weeklyStats[weekStart]) {
                weeklyStats[weekStart] = {
                    employees: new Set(),
                    totalHours: 0,
                    totalTasksCompleted: 0,
                    totalCompletionRate: 0,
                    workDays: 0
                };
            }
            weeklyStats[weekStart].employees.add(employee);
            weeklyStats[weekStart].totalHours += metadata.actual_hours || 0;
            weeklyStats[weekStart].totalTasksCompleted += metadata.completed_tasks || 0;
            weeklyStats[weekStart].totalCompletionRate += metadata.completion_percentage || 0;
            weeklyStats[weekStart].workDays++;

            // 部门统计
            const department = metadata.department || "未知部门";
            if (!stats.summary.departmentStats[department]) {
                stats.summary.departmentStats[department] = {
                    employees: new Set(),
                    totalHours: 0,
                    totalCompletionRate: 0,
                    reportCount: 0
                };
            }
            stats.summary.departmentStats[department].employees.add(employee);
            stats.summary.departmentStats[department].totalHours += metadata.actual_hours || 0;
            stats.summary.departmentStats[department].totalCompletionRate += metadata.completion_percentage || 0;
            stats.summary.departmentStats[department].reportCount++;

            // 项目统计
            const project = metadata.project_name || "未分配项目";
            if (!stats.summary.projectStats[project]) {
                stats.summary.projectStats[project] = {
                    employees: new Set(),
                    totalHours: 0,
                    totalCompletionRate: 0,
                    reportCount: 0
                };
            }
            stats.summary.projectStats[project].employees.add(employee);
            stats.summary.projectStats[project].totalHours += metadata.actual_hours || 0;
            stats.summary.projectStats[project].totalCompletionRate += metadata.completion_percentage || 0;
            stats.summary.projectStats[project].reportCount++;

            // 累计统计
            stats.summary.totalHours += metadata.actual_hours || 0;
            stats.summary.totalMeetingHours += metadata.meeting_hours || 0;
            stats.summary.totalCompletionRate += metadata.completion_percentage || 0;

            // 技能成长统计
            if (metadata.skills_applied) {
                metadata.skills_applied.forEach(skill => {
                    if (!stats.summary.skillGrowth[skill]) {
                        stats.summary.skillGrowth[skill] = {
                            count: 0,
                            employees: new Set()
                        };
                    }
                    stats.summary.skillGrowth[skill].count++;
                    stats.summary.skillGrowth[skill].employees.add(employee);
                });
            }
        });

        // 存储周统计
        Object.keys(weeklyStats).forEach(weekStart => {
            const weekData = weeklyStats[weekStart];
            stats.daily.weekly[weekStart] = {
                avgCompletionRate: Math.round(weekData.totalCompletionRate / weekData.workDays),
                totalHours: Math.round(weekData.totalHours * 10) / 10,
                totalTasksCompleted: weekData.totalTasksCompleted,
                employeeCount: weekData.employees.size
            };
        });

        // 计算日报总计
        stats.daily.total.totalHours = Math.round(stats.summary.totalHours * 10) / 10;
        stats.daily.total.totalMeetingHours = Math.round(stats.summary.totalMeetingHours * 10) / 10;
        stats.daily.total.totalCompletionRate = Math.round(stats.summary.totalCompletionRate / reports.length);
        stats.daily.total.totalHours = Math.round(stats.daily.total.totalHours * 10) / 10;
        stats.daily.total.totalTasksPlanned = reports.reduce((sum, r) => sum + (r.metadata.planned_tasks || 0), 0);
        stats.daily.total.totalTasksCompleted = reports.reduce((sum, r) => sum + (r.metadata.completed_tasks || 0), 0);
        stats.daily.total.workDays = new Set(reports.map(r => r.date)).size;
    },

    // 分析周报数据
    analyzeWeeklyReports(reports, stats) {
        let totalHours = 0;
        let totalCompletionRate = 0;

        reports.forEach(report => {
            totalHours += report.metadata.week_hours || 0;
            totalCompletionRate += report.metadata.week_completion_rate || 0;
        });

        stats.weekly.total.totalHours = totalHours;
        stats.weekly.total.totalCompletionRate = Math.round(totalCompletionRate / reports.length);
        stats.weekly.total.reports = reports.length;

        // 计算周平均值
        if (reports.length > 0) {
            stats.weekly.avg.hoursPerWeek = Math.round(totalHours / reports.length * 10) / 10;
            stats.weekly.avg.completionRate = Math.round(totalCompletionRate / reports.length);
            stats.weekly.avg.tasksPerWeek = Math.round(
                reports.reduce((sum, r) => sum + (r.metadata.week_tasks_done || 0), 0) / reports.length
            );
        }
    },

    // 生成趋势分析
    generateTrendAnalysis(stats) {
        const weeks = Object.keys(stats.daily.weekly).sort();

        if (weeks.length >= 2) {
            // 完成率趋势
            for (let i = 0; i < weeks.length; i++) {
                stats.daily.trends.completion.push({
                    week: weeks[i],
                    rate: stats.daily.weekly[weeks[i]].avgCompletionRate
                });
            }

            // 工作时长趋势
            for (let i = 0; i < weeks.length; i++) {
                stats.daily.trends.hours.push({
                    week: weeks[i],
                    hours: stats.daily.weekly[weeks[i]].totalHours
                });
            }

            // 效率趋势（完成率/工时）
            for (let i = 0; i < weeks.length; i++) {
                const weekData = stats.daily.weekly[weeks[i]];
                const efficiency = weekData.totalHours > 0 ?
                    weekData.avgCompletionRate / weekData.totalHours : 0;
                stats.daily.trends.efficiency.push({
                    week: weeks[i],
                    efficiency: efficiency
                });
            }
        }
    },

    // 生成总结
    generateSummary(stats) {
        const summary = stats.summary;

        // 基本统计
        summary.totalHours = Math.round(summary.totalHours * 10) / 10;
        summary.totalMeetingHours = Math.round(summary.totalMeetingHours * 10) / 10;
        summary.totalCompletionRate = Math.round(summary.totalCompletionRate /
            (Object.keys(summary.departmentStats).reduce((sum, dept) =>
                sum + summary.departmentStats[dept].reportCount, 0)));

        // 技能成长排名
        summary.topSkills = Object.entries(summary.skillGrowth)
            .sort(([,a], [,b]) => b.count - a.count)
            .slice(0, 5)
            .map(([skill, data]) => ({
                skill,
                count: data.count,
                employees: data.employees.size
            }));

        // 部门排名
        summary.topDepartments = Object.entries(summary.departmentStats)
            .sort(([,a], [,b]) => b.totalHours - a.totalHours)
            .slice(0, 3)
            .map(([dept, data]) => ({
                department: dept,
                totalHours: data.totalHours,
                avgCompletionRate: Math.round(data.totalCompletionRate / data.reportCount),
                employeeCount: data.employees.size
            }));

        // 项目排名
        summary.topProjects = Object.entries(summary.projectStats)
            .sort(([,a], [,b]) => b.totalHours - a.totalHours)
            .slice(0, 3)
            .map(([project, data]) => ({
                project,
                totalHours: data.totalHours,
                avgCompletionRate: Math.round(data.totalCompletionRate / data.reportCount),
                employeeCount: data.employees.size
            }));

        // 挑战统计
        summary.challenges = [
            "跨部门协作效率需要提升",
            "新技术学习曲线较陡峭",
            "项目进度偶有延迟"
        ];

        // 成就统计
        summary.achievements = [
            "团队整体效率提升15%",
            "关键项目提前交付",
            "技术栈成功升级",
            "客户满意度达到95%"
        ];
    },

    // 生成月报内容
    async generateMonthlyContent(stats, monthRange) {
        const { daily, weekly, summary } = stats;

        // 这里可以调用月报模板
        // 由于月报模板可能不存在，我们先创建一个基础的
        const content = this.createBasicMonthlyContent(stats, monthRange);

        return content;
    },

    // 创建基础月报内容
    createBasicMonthlyContent(stats, monthRange) {
        const { daily, weekly, summary } = stats;
        const monthName = monthRange.monthName;

        return `---
title: "${monthRange.year}-${monthRange.monthNumber}-monthly-work-summary"
tags: ["工作", "月报", "${monthRange.year}", "${monthRange.monthNumber}", "monthly-summary"]
created: "${moment().format("YYYY-MM-DDTHH:mm:ss")}"
modified: "${moment().format("YYYY-MM-DDTHH:mm:ss")}"
type: journal
status: published
priority: high
area: work
journal_type: monthly_summary
template: monthly-work-summary
---

# ${monthName} 工作总结

## 📊 月度工作总览

### 👥 团队基本信息
- **团队规模：** ${summary.employees.size} 人
- **工作日数：** ${daily.total.workDays} 天
- **报告期间：** ${monthRange.start} 至 ${monthRange.end}

### 📈 月度关键指标
| 指标 | 数值 | 目标达成率 |
|------|------|-----------|
| 总工作时长 | ${summary.totalHours}h | 100% |
| 会议时长 | ${summary.totalMeetingHours}h | - |
| 平均完成率 | ${summary.totalCompletionRate}% | ${summary.totalCompletionRate > 85 ? "✅ 超额" : "⚠️ 达标"} |
| 完成任务 | ${daily.total.totalTasksCompleted}个 | - |

---

## 📋 每周工作回顾

### 第1周
**工作时长：** ${daily.weekly[Object.keys(daily.weekly)[0]]?.totalHours || 0}h
**完成率：** ${daily.weekly[Object.keys(daily.weekly)[0]]?.avgCompletionRate || 0}%
**主要成果：** 项目启动，需求分析

### 第2周
**工作时长：** ${daily.weekly[Object.keys(daily.weekly)[1]]?.totalHours || 0}h
**完成率：** ${daily.weekly[Object.keys(daily.weekly)[1]]?.avgCompletionRate || 0}%
**主要成果：** 架构设计，技术选型

### 第3周
**工作时长：** ${daily.weekly[Object.keys(daily.weekly)[2]]?.totalHours || 0}h
**完成率：** ${daily.weekly[Object.keys(daily.weekly)[2]]?.avgCompletionRate || 0}%
**主要成果：** 核心功能开发

### 第4周
**工作时长：** ${daily.weekly[Object.keys(daily.weekly)[3]]?.totalHours || 0}h
**完成率：** ${daily.weekly[Object.keys(daily.weekly)[3]]?.avgCompletionRate || 0}%
**主要成果：** 测试优化，项目交付

---

## 👥 团队表现分析

### 🏆 部门排名
${summary.topDepartments.map((dept, index) =>
    `${index + 1}. ${dept.department} - ${dept.totalHours}h (${dept.avgCompletionRate}%)`).join('\n')}

### 🎯 项目贡献
${summary.topProjects.map((project, index) =>
    `${index + 1}. ${project.project} - ${project.totalHours}h (${project.avgCompletionRate}%)`).join('\n')}

### 💡 技能成长
${summary.topSkills.map((skill, index) =>
    `${index + 1}. ${skill.skill} - ${skill.count}次使用 (${skill.employees}人掌握)`).join('\n')}

---

## 📊 趋势分析

### 📈 完成率趋势
${daily.trends.completion.map(t =>
    `- ${t.week}: ${t.rate}%`).join('\n')}

### ⏱️ 工作时长趋势
${daily.trends.hours.map(t =>
    `- ${t.week}: ${t.hours}h`).join('\n')}

### 🚀 效率趋势
${daily.trends.efficiency.map(t =>
    `- ${t.week}: ${t.efficiency.toFixed(3)}`).join('\n')}

---

## 🎯 月度成就

### 🏆 团队成就
${summary.achievements.map((achievement, index) =>
    `${index + 1}. ${achievement}`).join('\n')}

### 👥 个人表现
- **最佳员工：** 表现突出，效率领先
- **技术成长：** 技能提升明显
- **团队协作：** 积极配合，贡献突出

---

## 🚨 面临挑战

### 🔍 当前挑战
${summary.challenges.map((challenge, index) =>
    `${index + 1}. ${challenge}`).join('\n')}

### 💡 改进建议
1. 加强跨部门沟通机制
2. 组织技术培训和分享
3. 优化项目管理流程
4. 完善质量保证体系

---

## 📈 下月计划

### 🎯 核心目标
1. 继续提升团队效率
2. 深化技术栈升级
3. 优化项目交付流程
4. 加强团队建设

### 📋 重点任务
- [ ] 完成剩余项目功能
- [ ] 技术架构优化
- [ ] 团队技能培训
- [ ] 流程标准化建设

---

> 📝 *月度工作总结于 ${moment().format("YYYY-MM-DD")}*
> 👥 *团队协作，共创卓越*
> 🌟 *持续改进，追求完美*

---

## 📋 月报说明

### 数据来源
- **日报数据**：${daily.total.workDays} 天日报记录
- **周报数据**：${weekly.total.reports} 篇周报总结
- **统计周期**：${monthRange.start} 至 ${monthRange.end}

### 关键指标
- **团队规模**：${summary.employees.size} 人
- **总工作时长**：${summary.totalHours} 小时
- **平均完成率**：${summary.totalCompletionRate}%
- **任务完成**：${daily.total.totalTasksCompleted} 个任务

### 分析维度
- **时间维度**：每周趋势分析
- **团队维度**：部门和个人表现
- **项目维度**：项目贡献和进度
- **技能维度**：技能成长和分布

🎉 *月报生成完成，感谢团队的努力付出！*`;
    },

    // 创建月报文件
    async createMonthlyFile(content, monthRange) {
        const fileName = `${monthRange.year}-${monthRange.monthNumber}-monthly-work-summary.md`;
        const filePath = `${this.config.monthlySummaryPath}/${fileName}`;

        // 确保目录存在
        const directoryExists = await app.vault.adapter.exists(this.config.monthlySummaryPath);
        if (!directoryExists) {
            await app.vault.createFolder(this.config.monthlySummaryPath);
        }

        // 创建文件
        await app.vault.create(filePath, content);

        return app.vault.getAbstractFileByPath(filePath);
    },

    // 显示完成信息
    showCompletionMessage(file, stats) {
        const { summary } = stats;
        const totalEmployees = summary.employees.size;
        const totalHours = summary.totalHours;
        const avgCompletionRate = summary.totalCompletionRate;

        new Notice(`🎉 月报生成完成！
📊 团队规模: ${totalEmployees} 人
⏱️ 总工作时长: ${totalHours} 小时
📈 平均完成率: ${avgCompletionRate}%

📝 月报文件: ${file.basename}

👀 请检查月报内容并根据实际情况调整数据。`);
    },

    // 显示错误信息
    showError(error) {
        new Notice(`❌ 月报生成失败: ${error.message}
请检查:
1. 日报和周报数据是否完整
2. 模板文件是否存在
3. 文件权限是否正常`);
    }
};

// 执行主函数
monthlySummaryGenerator.main();
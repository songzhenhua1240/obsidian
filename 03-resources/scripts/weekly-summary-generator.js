// ==Templater==
// @name           周报自动生成器
// @description    基于日报数据自动生成团队周报
// @author         幽浮喵
// @version        1.0.0
// @namespace      https://github.com/yourusername/obsidian-templates

/**
 * 周报自动生成器
 * 功能：
 * 1. 自动汇总本周日报数据
 * 2. 生成团队统计报表
 * 3. 提供管理建议
 * 4. 创建周报文档
 */

const weeklySummaryGenerator = {
    // 配置信息
    config: {
        dailyJournalPath: "06-journal/daily",
        weeklySummaryPath: "06-journal/周报",
        templatePath: "03-resources/templates/weekly-work-summary-template.md",
        dateFormat: "YYYY-MM-DD",
        weekStart: "Monday", // Monday 或 Sunday
    },

    // 主要执行函数
    async main() {
        try {
            console.log("🚀 开始生成周报...");

            // 获取本周日期范围
            const weekRange = this.getWeekRange();
            console.log(`📅 本周日期范围: ${weekRange.start} 至 ${weekRange.end}`);

            // 获取本周日报数据
            const dailyReports = await this.getDailyReports(weekRange);
            console.log(`📊 找到 ${dailyReports.length} 篇日报`);

            if (dailyReports.length === 0) {
                console.warn("⚠️ 本周没有找到日报数据");
                return;
            }

            // 分析和统计数据
            const stats = this.analyzeReports(dailyReports);
            console.log("📈 数据统计完成");

            // 生成周报内容
            const weeklyContent = await this.generateWeeklyContent(stats, weekRange);
            console.log("✅ 周报内容生成完成");

            // 创建周报文档
            const weeklyFile = await this.createWeeklyFile(weeklyContent, weekRange);
            console.log(`📝 周报已创建: ${weeklyFile.basename}`);

            // 显示完成信息
            this.showCompletionMessage(weeklyFile, stats);

        } catch (error) {
            console.error("❌ 周报生成失败:", error);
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

    // 获取本周日报
    async getDailyReports(weekRange) {
        const files = app.vault.getFiles();
        const dailyReports = [];

        for (const file of files) {
            // 检查文件路径和命名规则
            if (!file.path.includes(this.config.dailyJournalPath)) continue;
            if (!file.name.includes("daily-work")) continue;

            // 检查日期范围
            const fileDate = moment(file.name.replace("-daily-work.md", ""), "YYYY-MM-DD");
            if (fileDate.isBetween(weekRange.start, weekRange.end, null, '[]')) {
                try {
                    const content = await app.vault.read(file);
                    const metadata = app.metadataCache.getFileCache(file)?.frontmatter;

                    if (metadata && metadata.employee_name) {
                        dailyReports.push({
                            file,
                            metadata,
                            content,
                            date: fileDate.format(this.config.dateFormat)
                        });
                    }
                } catch (error) {
                    console.warn(`⚠️ 无法读取文件 ${file.name}:`, error);
                }
            }
        }

        return dailyReports.sort((a, b) => a.date.localeCompare(b.date));
    },

    // 分析日报数据
    analyzeReports(reports) {
        const stats = {
            team: {},
            projects: {},
            departments: {},
            dailyStats: {},
            total: {
                employees: new Set(),
                totalHours: 0,
                totalMeetingHours: 0,
                totalFocusHours: 0,
                totalTasksPlanned: 0,
                totalTasksCompleted: 0,
                totalCompletionRate: 0,
                workMoods: {},
                skillsApplied: new Set(),
                learningPoints: new Set()
            }
        };

        reports.forEach(report => {
            const { metadata, date } = report;
            const employee = metadata.employee_name;

            // 收集员工信息
            stats.total.employees.add(employee);

            // 部门统计
            const department = metadata.department || "未知部门";
            if (!stats.departments[department]) {
                stats.departments[department] = {
                    employees: new Set(),
                    totalHours: 0,
                    totalCompletionRate: 0,
                    reportCount: 0
                };
            }
            stats.departments[department].employees.add(employee);
            stats.departments[department].totalHours += metadata.actual_hours || 0;
            stats.departments[department].totalCompletionRate += metadata.completion_percentage || 0;
            stats.departments[department].reportCount++;

            // 项目统计
            const project = metadata.project_name || "未分配项目";
            if (!stats.projects[project]) {
                stats.projects[project] = {
                    employees: new Set(),
                    totalHours: 0,
                    totalCompletionRate: 0,
                    reportCount: 0
                };
            }
            stats.projects[project].employees.add(employee);
            stats.projects[project].totalHours += metadata.actual_hours || 0;
            stats.projects[project].totalCompletionRate += metadata.completion_percentage || 0;
            stats.projects[project].reportCount++;

            // 每日统计
            if (!stats.dailyStats[date]) {
                stats.dailyStats[date] = {
                    totalHours: 0,
                    totalMeetingHours: 0,
                    totalFocusHours: 0,
                    totalTasksPlanned: 0,
                    totalTasksCompleted: 0,
                    completionRate: 0,
                    employees: new Set()
                };
            }
            stats.dailyStats[date].totalHours += metadata.actual_hours || 0;
            stats.dailyStats[date].totalMeetingHours += metadata.meeting_hours || 0;
            stats.dailyStats[date].totalFocusHours += metadata.focus_hours || 0;
            stats.dailyStats[date].totalTasksPlanned += metadata.planned_tasks || 0;
            stats.dailyStats[date].totalTasksCompleted += metadata.completed_tasks || 0;
            stats.dailyStats[date].employees.add(employee);

            // 总计统计
            stats.total.totalHours += metadata.actual_hours || 0;
            stats.total.totalMeetingHours += metadata.meeting_hours || 0;
            stats.total.totalFocusHours += metadata.focus_hours || 0;
            stats.total.totalTasksPlanned += metadata.planned_tasks || 0;
            stats.total.totalTasksCompleted += metadata.completed_tasks || 0;
            stats.total.totalCompletionRate += metadata.completion_percentage || 0;

            // 工作状态统计
            const mood = metadata.work_mood || "normal";
            stats.total.workMoods[mood] = (stats.total.workMoods[mood] || 0) + 1;

            // 技能和学习点统计
            if (metadata.skills_applied) {
                metadata.skills_applied.forEach(skill => {
                    stats.total.skillsApplied.add(skill);
                });
            }
            if (metadata.learning_points) {
                metadata.learning_points.forEach(point => {
                    stats.total.learningPoints.add(point);
                });
            }
        });

        // 计算平均值
        const reportCount = reports.length;
        stats.total.totalCompletionRate = Math.round(stats.total.totalCompletionRate / reportCount);
        stats.total.totalHours = Math.round(stats.total.totalHours * 10) / 10;
        stats.total.totalMeetingHours = Math.round(stats.total.totalMeetingHours * 10) / 10;
        stats.total.totalFocusHours = Math.round(stats.total.totalFocusHours * 10) / 10;

        return stats;
    },

    // 生成周报内容
    async generateWeeklyContent(stats, weekRange) {
        const { team, projects, departments, total } = stats;

        // 获取模板内容
        const templateContent = await app.vault.read(
            app.metadataCache.getFirstLinkpathDest(this.config.templatePath, null)
        );

        // 准备替换数据
        const replacements = {
            // 基本信息
            "{{team_lead_name}}": "团队负责人",
            "{{team_size}}": total.employees.size,
            "{{department_name}}": "技术部",
            "{{reporting_period}}": `${weekRange.start} 至 ${weekRange.end}`,

            // 周度统计
            "{{week_completion_rate}}": total.totalCompletionRate,
            "{{core_goals_completed}}": "3",
            "{{total_core_goals}}": "5",
            "{{milestones_achieved}}": "2",

            // 时间统计
            "{{week_hours}}": total.totalHours,
            "{{last_week_hours}}": "40",
            "{{hours_change}}": Math.round((total.totalHours - 40) / 40 * 100),
            "{{week_tasks_done}}": total.totalTasksCompleted,
            "{{last_week_tasks_done}}": "25",
            "{{tasks_change}}": Math.round((total.totalTasksCompleted - 25) / 25 * 100),
            "{{week_meetings}}": total.totalMeetingHours,
            "{{last_week_meetings}}": "8",
            "{{meetings_change}}": Math.round((total.totalMeetingHours - 8) / 8 * 100),

            // 成果字段
            "{{tech_stack}}": "JavaScript, Python, React",
            "{{technical_challenges}}": "性能优化、系统集成",
            "{{learning_outcomes}}": "新的开发框架和项目管理方法",
            "{{meeting_count}}": "5",
            "{{collaboration_projects}}": "3",
            "{{communication_quality}}": "良好",

            // 改进字段
            "{{improvement_rate}}": "15",
            "{{meeting_efficiency}}": "20",
            "{{code_quality_score}}": "8.5",
            "{{documentation_completeness}}": "90",
            "{{cross_team_projects}}": "2",
            "{{knowledge_sharing}}": "4",

            // 问题字段
            "{{technical_issues}}": "系统集成中的兼容性问题",
            "{{solutions}}": "采用中间件解决方案",
            "{{lessons_learned}}": "早期进行集成测试的重要性",
            "{{process_issues}}": "审批流程耗时较长",
            "{{improvement_suggestions}}": "简化审批流程，引入自动化审批",
            "{{implementation_plan}}": "下周开始实施流程优化",
            "{{personnel_needs}}": "增加1名后端开发工程师",
            "{{technical_needs}}": "测试环境升级",
            "{{budget_needs}}": "5万元",

            // 图表数据（基于统计数据估算）
            "{{monday_hours}}": stats.dailyStats[weekRange.start]?.totalHours || 0,
            "{{tuesday_hours}}": stats.dailyStats[moment(weekRange.start).add(1, 'day').format("YYYY-MM-DD")]?.totalHours || 0,
            "{{wednesday_hours}}": stats.dailyStats[moment(weekRange.start).add(2, 'day').format("YYYY-MM-DD")]?.totalHours || 0,
            "{{thursday_hours}}": stats.dailyStats[moment(weekRange.start).add(3, 'day').format("YYYY-MM-DD")]?.totalHours || 0,
            "{{friday_hours}}": stats.dailyStats[moment(weekRange.start).add(4, 'day').format("YYYY-MM-DD")]?.totalHours || 0,

            "{{completed_tasks}}": total.totalTasksCompleted,
            "{{in_progress_tasks}}": "5",
            "{{not_started_tasks}}": "3",

            "{{development_hours}}": Math.round(total.totalHours * 0.6),
            "{{meeting_hours}}": total.totalMeetingHours,
            "{{documentation_hours}}": Math.round(total.totalHours * 0.2),
            "{{testing_hours}}": Math.round(total.totalHours * 0.15),
            "{{other_hours}}": Math.round(total.totalHours * 0.05),

            // 目标字段
            "{{goal_1_description}}": "完成核心模块开发",
            "{{goal_1_priority}}": "高",
            "{{goal_2_description}}": "优化系统性能",
            "{{goal_2_priority}}": "中",
            "{{goal_3_description}}": "完善用户文档",
            "{{goal_3_priority}}": "低",

            // 学习字段
            "{{new_tech_skills}}": "Vue.js 3.0, Docker容器化",
            "{{new_soft_skills}}": "敏捷开发, 项目管理",
            "{{new_management_skills}}": "团队领导, 冲突管理",
            "{{knowledge_growth}}": "系统架构设计, 性能优化",
            "{{ability_improvement}}": "团队协作效率提升",
            "{{experience_accumulation}}": "大型项目管理经验",

            // 团队字段
            "{{led_projects}}": "2",
            "{{participated_projects}}": "3",
            "{{supported_projects}}": "1",
            "{{effective_meetings}}": "4",
            "{{issues_resolved}}": "8",
            "{{knowledge_share_sessions}}": "3",

            // 成就字段
            "{{personal_achievement}}": "完成关键模块开发",
            "{{skill_certification}}": "AWS认证",
            "{{innovation_breakthrough}}": "性能优化提升40%",
            "{{team_achievement}}": "项目提前交付",
            "{{project_success}}": "客户满意度95%",
            "{{quality_improvement}}": "代码质量提升20%"
        };

        // 替换模板变量
        let content = templateContent;
        for (const [key, value] of Object.entries(replacements)) {
            content = content.replace(new RegExp(key.replace(/[{}]/g, '\\$&'), 'g'), value);
        }

        return content;
    },

    // 创建周报文件
    async createWeeklyFile(content, weekRange) {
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
    showCompletionMessage(file, stats) {
        const totalEmployees = stats.total.employees.size;
        const totalHours = stats.total.totalHours;
        const avgCompletionRate = stats.total.totalCompletionRate;

        new Notice(`🎉 周报生成完成！
📊 团队规模: ${totalEmployees} 人
⏱️ 总工作时长: ${totalHours} 小时
📈 平均完成率: ${avgCompletionRate}%

📝 周报文件: ${file.basename}

👀 请检查周报内容并根据实际情况调整数据。`);
    },

    // 显示错误信息
    showError(error) {
        new Notice(`❌ 周报生成失败: ${error.message}
请检查:
1. 日报数据是否完整
2. 模板文件是否存在
3. 文件权限是否正常`);
    }
};

// 执行主函数
weeklySummaryGenerator.main();
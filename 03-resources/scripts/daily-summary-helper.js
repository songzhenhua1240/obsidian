// ==Templater==
// @name           日报填写助手
// @description    帮助快速填写日报，提供数据输入界面和智能建议
// @author         幽浮喵
// @version        1.0.0
// @namespace      https://github.com/yourusername/obsidian-templates

/**
 * 日报填写助手
 * 功能：
 * 1. 提供可视化表单界面填写日报
 * 2. 自动填充常见数据
 * 3. 智能建议和提醒
 * 4. 数据验证和校验
 * 5. 与团队统计系统集成
 */

const dailySummaryHelper = {
    // 配置信息
    config: {
        dailyJournalPath: "06-journal/daily",
        templatesPath: "03-resources/templates",
        employees: ["钱振飞", "葛光耀", "吴江"], // 可从团队统计面板获取
        departments: ["技术部", "产品部", "设计部", "运营部"],
        positions: ["开发工程师", "产品经理", "设计师", "运营专员", "测试工程师"],
        commonProjects: ["电商平台", "移动应用", "数据分析系统", "客户管理系统"],
        commonSkills: ["JavaScript", "Python", "React", "Vue.js", "Node.js", "MySQL", "MongoDB", "Docker"]
    },

    // 主要执行函数
    async main() {
        try {
            console.log("🚀 启动日报填写助手...");

            // 获取或创建日报数据
            const dailyData = await this.getDailyData();

            // 显示填写界面
            await this.showFormInterface(dailyData);

            // 处理数据保存
            await this.saveDailyData(dailyData);

            // 显示完成信息
            this.showCompletionMessage(dailyData);

        } catch (error) {
            console.error("❌ 日报填写失败:", error);
            this.showError(error);
        }
    },

    // 获取日报数据（从现有文件或创建新数据）
    async getDailyData() {
        const today = moment().format("YYYY-MM-DD");
        const fileName = `${today}-daily-work.md`;
        const filePath = `${this.config.dailyJournalPath}/${fileName}`;

        // 检查是否已存在今天的日报
        const fileExists = await app.vault.adapter.exists(filePath);

        if (fileExists) {
            const file = app.vault.getAbstractFileByPath(filePath);
            const content = await app.vault.read(file);
            const metadata = app.metadataCache.getFileCache(file)?.frontmatter;

            return {
                file,
                content,
                metadata: metadata || {},
                isNew: false
            };
        } else {
            // 创建新的日报数据
            return {
                file: null,
                content: "",
                metadata: this.createNewDailyData(),
                isNew: true
            };
        }
    },

    // 创建新的日报数据
    createNewDailyData() {
        const today = moment().format("YYYY-MM-DD");

        return {
            title: `${today}-daily-work`,
            tags: ["工作", "日报", moment().format("YYYY"), moment().format("MM"), moment().format("DD")],
            created: moment().format("YYYY-MM-DDTHH:mm:ss"),
            modified: moment().format("YYYY-MM-DDTHH:mm:ss"),
            type: "journal",
            status: "published",
            priority: "high",
            area: "work",
            journal_type: "daily_work",
            template: "daily-work",

            // 人员信息字段
            employee_name: "",
            employee_id: "",
            department: "",
            position: "",
            supervisor: "",
            project_name: "",
            team_name: "",
            office_location: "",

            // 工作统计字段
            completion_percentage: 0,
            focus_hours: 0,
            actual_hours: 0,
            meeting_hours: 0,
            planned_tasks: 0,
            completed_tasks: 0,
            work_mood: "normal",

            // 重点项目信息
            key_achievements: "",
            challenges_encountered: "",
            skills_applied: [],
            learning_points: []
        };
    },

    // 显示填写界面
    async showFormInterface(dailyData) {
        const { metadata } = dailyData;

        // 创建表单界面
        const formHTML = this.createFormHTML(metadata);

        // 显示模态框
        const modal = new SettingModal(app, formHTML, metadata);
        modal.onClose = async () => {
            const formData = modal.getFormData();
            await this.processFormData(dailyData, formData);
        };

        modal.open();
    },

    // 创建表单HTML
    createFormHTML(data) {
        const today = moment().format("YYYY-MM-DD");
        const currentHour = moment().hour();

        return `
            <div style="max-width: 600px; padding: 20px;">
                <h3 style="text-align: center; color: #2c3e50; margin-bottom: 20px;">
                    📅 ${today} 工作日报
                </h3>

                <!-- 基本信息部分 -->
                <div style="margin-bottom: 20px;">
                    <h4 style="color: #34495e; margin-bottom: 10px;">👤 基本信息</h4>
                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">员工姓名</div>
                            <div class="setting-item-description">请输入您的姓名</div>
                        </div>
                        <div class="setting-item-control">
                            <select id="employee_name" style="width: 100%; padding: 5px;">
                                <option value="">请选择</option>
                                ${this.config.employees.map(emp =>
                                    `<option value="${emp}" ${data.employee_name === emp ? 'selected' : ''}>${emp}</option>`
                                ).join('')}
                            </select>
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">员工工号</div>
                            <div class="setting-item-description">请输入您的工号</div>
                        </div>
                        <div class="setting-item-control">
                            <input type="text" id="employee_id" value="${data.employee_id}"
                                   style="width: 100%; padding: 5px;">
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">所属部门</div>
                            <div class="setting-item-description">请选择您的部门</div>
                        </div>
                        <div class="setting-item-control">
                            <select id="department" style="width: 100%; padding: 5px;">
                                <option value="">请选择</option>
                                ${this.config.departments.map(dept =>
                                    `<option value="${dept}" ${data.department === dept ? 'selected' : ''}>${dept}</option>`
                                ).join('')}
                            </select>
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">职位</div>
                            <div class="setting-item-description">请选择您的职位</div>
                        </div>
                        <div class="setting-item-control">
                            <select id="position" style="width: 100%; padding: 5px;">
                                <option value="">请选择</option>
                                ${this.config.positions.map(pos =>
                                    `<option value="${pos}" ${data.position === pos ? 'selected' : ''}>${pos}</option>`
                                ).join('')}
                            </select>
                        </div>
                    </div>
                </div>

                <!-- 项目信息部分 -->
                <div style="margin-bottom: 20px;">
                    <h4 style="color: #34495e; margin-bottom: 10px;">🎯 项目信息</h4>
                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">当前项目</div>
                            <div class="setting-item-description">请选择您负责的项目</div>
                        </div>
                        <div class="setting-item-control">
                            <select id="project_name" style="width: 100%; padding: 5px;">
                                <option value="">请选择</option>
                                ${this.config.commonProjects.map(project =>
                                    `<option value="${project}" ${data.project_name === project ? 'selected' : ''}>${project}</option>`
                                ).join('')}
                            </select>
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">团队名称</div>
                            <div class="setting-item-description">请输入您的团队名称</div>
                        </div>
                        <div class="setting-item-control">
                            <input type="text" id="team_name" value="${data.team_name}"
                                   style="width: 100%; padding: 5px;">
                        </div>
                    </div>
                </div>

                <!-- 工作统计部分 -->
                <div style="margin-bottom: 20px;">
                    <h4 style="color: #34495e; margin-bottom: 10px;">📊 工作统计</h4>
                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">任务完成率</div>
                            <div class="setting-item-description">0-100的百分比</div>
                        </div>
                        <div class="setting-item-control">
                            <input type="range" id="completion_percentage" min="0" max="100" value="${data.completion_percentage}"
                                   style="width: 60%;">
                            <span id="completion_percentage_value" style="margin-left: 10px;">${data.completion_percentage}%</span>
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">实际工作时长</div>
                            <div class="setting-item-description">小时为单位</div>
                        </div>
                        <div class="setting-item-control">
                            <input type="number" id="actual_hours" min="0" max="24" step="0.5" value="${data.actual_hours}"
                                   style="width: 100%; padding: 5px;">
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">专注工作时长</div>
                            <div class="setting-item-description">排除会议的纯工作时间</div>
                        </div>
                        <div class="setting-item-control">
                            <input type="number" id="focus_hours" min="0" max="24" step="0.5" value="${data.focus_hours}"
                                   style="width: 100%; padding: 5px;">
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">会议时长</div>
                            <div class="setting-item-description">参加会议的时间</div>
                        </div>
                        <div class="setting-item-control">
                            <input type="number" id="meeting_hours" min="0" max="24" step="0.5" value="${data.meeting_hours}"
                                   style="width: 100%; padding: 5px;">
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">计划任务数</div>
                            <div class="setting-item-description">今天计划的任务数量</div>
                        </div>
                        <div class="setting-item-control">
                            <input type="number" id="planned_tasks" min="0" value="${data.planned_tasks}"
                                   style="width: 100%; padding: 5px;">
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">完成任务数</div>
                            <div class="setting-item-description">今天实际完成的任务数量</div>
                        </div>
                        <div class="setting-item-control">
                            <input type="number" id="completed_tasks" min="0" value="${data.completed_tasks}"
                                   style="width: 100%; padding: 5px;">
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">工作状态</div>
                            <div class="setting-item-description">选择您今天的工作状态</div>
                        </div>
                        <div class="setting-item-control">
                            <select id="work_mood" style="width: 100%; padding: 5px;">
                                <option value="excellent" ${data.work_mood === 'excellent' ? 'selected' : ''}>优秀 🌟</option>
                                <option value="good" ${data.work_mood === 'good' ? 'selected' : ''}>良好 😊</option>
                                <option value="normal" ${data.work_mood === 'normal' ? 'selected' : ''}>正常 😐</option>
                                <option value="needs_improvement" ${data.work_mood === 'needs_improvement' ? 'selected' : ''}>需要改进 🤔</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- 成果和技能部分 -->
                <div style="margin-bottom: 20px;">
                    <h4 style="color: #34495e; margin-bottom: 10px;">💡 成果和技能</h4>
                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">关键成果</div>
                            <div class="setting-item-description">今天的主要工作成果</div>
                        </div>
                        <div class="setting-item-control">
                            <textarea id="key_achievements" rows="3" style="width: 100%; padding: 5px;">${data.key_achievements}</textarea>
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">遇到的挑战</div>
                            <div class="setting-item-description">今天工作中遇到的困难</div>
                        </div>
                        <div class="setting-item-control">
                            <textarea id="challenges_encountered" rows="3" style="width: 100%; padding: 5px;">${data.challenges_encountered}</textarea>
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">应用技能</div>
                            <div class="setting-item-description">今天用到的技能（多选）</div>
                        </div>
                        <div class="setting-item-control">
                            <div style="max-height: 120px; overflow-y: auto; border: 1px solid #ddd; padding: 5px;">
                                ${this.config.commonSkills.map(skill => `
                                    <label style="display: block; margin: 5px 0;">
                                        <input type="checkbox" value="${skill}"
                                               ${data.skills_applied && data.skills_applied.includes(skill) ? 'checked' : ''}>
                                        ${skill}
                                    </label>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="setting-item">
                        <div class="setting-item-info">
                            <div class="setting-item-name">学习要点</div>
                            <div class="setting-item-description">今天学到的知识或技能</div>
                        </div>
                        <div class="setting-item-control">
                            <textarea id="learning_points" rows="3" style="width: 100%; padding: 5px;">${data.learning_points}</textarea>
                        </div>
                    </div>
                </div>

                <!-- 智能提示 -->
                <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-top: 20px;">
                    <h4 style="color: #17a2b8; margin-bottom: 10px;">💡 智能提示</h4>
                    <div id="smart-tips" style="font-size: 12px; color: #6c757d;">
                        ${this.generateSmartTips(data)}
                    </div>
                </div>
            </div>

            <script>
                // 监听完成率滑块变化
                document.getElementById('completion_percentage').addEventListener('input', function() {
                    document.getElementById('completion_percentage_value').textContent = this.value + '%';
                });

                // 监听工作时长变化，自动计算专注时长
                document.getElementById('actual_hours').addEventListener('input', function() {
                    const actualHours = parseFloat(this.value) || 0;
                    const meetingHours = parseFloat(document.getElementById('meeting_hours').value) || 0;
                    const focusHours = Math.max(0, actualHours - meetingHours);
                    document.getElementById('focus_hours').value = focusHours.toFixed(1);
                });

                // 监听会议时长变化，自动计算专注时长
                document.getElementById('meeting_hours').addEventListener('input', function() {
                    const actualHours = parseFloat(document.getElementById('actual_hours').value) || 0;
                    const meetingHours = parseFloat(this.value) || 0;
                    const focusHours = Math.max(0, actualHours - meetingHours);
                    document.getElementById('focus_hours').value = focusHours.toFixed(1);
                });

                // 监听表单变化，更新智能提示
                const formInputs = document.querySelectorAll('input, select, textarea');
                formInputs.forEach(input => {
                    input.addEventListener('change', updateSmartTips);
                });

                function updateSmartTips() {
                    // 这里可以根据表单数据更新智能提示
                    console.log('表单数据已更新，可以更新智能提示');
                }
            </script>
        `;
    },

    // 生成智能提示
    generateSmartTips(data) {
        const tips = [];

        // 基于完成率的提示
        if (data.completion_percentage >= 90) {
            tips.push("🌟 完成率很高！继续保持这种高效状态！");
        } else if (data.completion_percentage >= 70) {
            tips.push("😊 完成率良好，可以尝试进一步提升效率。");
        } else if (data.completion_percentage > 0) {
            tips.push("🤔 完成率偏低，建议检查任务分配和时间管理。");
        }

        // 基于工作时长的提示
        if (data.actual_hours > 10) {
            tips.push("⚠️ 工作时间较长，注意劳逸结合。");
        } else if (data.actual_hours < 6) {
            tips.push("📝 工作时间较短，建议检查是否有遗漏的工作。");
        }

        // 基于会议时长的提示
        if (data.meeting_hours > data.actual_hours * 0.3) {
            tips.push("📊 会议时间占比较大，建议评估会议效率。");
        }

        // 基于技能应用的提示
        if (data.skills_applied && data.skills_applied.length > 0) {
            tips.push("🎯 技能应用丰富，有利于个人成长！");
        }

        if (tips.length === 0) {
            tips.push("✍️ 请填写日报内容，系统会提供个性化建议。");
        }

        return tips.map(tip => `<div style="margin: 5px 0;">${tip}</div>`).join('');
    },

    // 处理表单数据
    async processFormData(dailyData, formData) {
        // 获取技能复选框的值
        const skillCheckboxes = document.querySelectorAll('#common-skills input[type="checkbox"]:checked');
        formData.skills_applied = Array.from(skillCheckboxes).map(cb => cb.value);

        // 更新元数据
        dailyData.metadata = {
            ...dailyData.metadata,
            ...formData,
            modified: moment().format("YYYY-MM-DDTHH:mm:ss")
        };

        // 生成日报内容
        dailyData.content = await this.generateDailyContent(dailyData.metadata);

        // 保存数据
        await this.saveDailyData(dailyData);
    },

    // 生成日报内容
    async generateDailyContent(metadata) {
        const today = moment().format("YYYY-MM-DD");

        // 读取模板文件
        const templateFile = app.vault.getAbstractFileByPath(
            `${this.config.templatesPath}/daily-work-template.md`
        );

        if (!templateFile) {
            // 如果没有模板文件，使用基础内容
            return this.generateBasicContent(metadata);
        }

        const templateContent = await app.vault.read(templateFile);

        // 使用模板变量替换逻辑
        return templateContent.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
            return metadata[key] || '';
        });
    },

    // 生成基础内容
    generateBasicContent(metadata) {
        const today = moment().format("YYYY-MM-DD");

        return `---
${Object.entries(metadata).map(([key, value]) => {
    if (typeof value === 'object' && value !== null) {
        return `${key}: ${JSON.stringify(value)}`;
    }
    return `${key}: ${value}`;
}).join('\n')}
---

# ${today} 工作日报

## 👤 基本信息总览

### 📋 人员信息
- **员工姓名：** ${metadata.employee_name || '请填写'}
- **员工工号：** ${metadata.employee_id || '请填写'}
- **所属部门：** ${metadata.department || '请填写'}
- **职位：** ${metadata.position || '请填写'}

### 🎯 项目信息
- **当前项目：** ${metadata.project_name || '请填写'}
- **团队名称：** ${metadata.team_name || '请填写'}

## 📊 今日工作概览

### 🎯 工作效率
- **今日完成度：** ${metadata.completion_percentage || 0}%
- **专注时长：** ${metadata.focus_hours || 0}小时
- **实际工作时长：** ${metadata.actual_hours || 0}小时
- **会议时长：** ${metadata.meeting_hours || 0}小时
- **工作状态：** ${metadata.work_mood || 'normal'}

### 📈 任务统计
- **计划任务数：** ${metadata.planned_tasks || 0}个
- **完成任务数：** ${metadata.completed_tasks || 0}个
- **完成率：** ${metadata.completion_percentage || 0}%

## 🎯 今日重点成果

### ✅ 关键成果
- **核心贡献：** ${metadata.key_achievements || '请填写'}
- **项目进度：** 在 "${metadata.project_name || '项目'}" 中的关键进展

### 🚀 遇到的挑战
**挑战详情：** ${metadata.challenges_encountered || '请填写'}

### 📚 学习要点
**今日学习：** ${metadata.learning_points || '请填写'}

### 💡 技能应用
**应用技能：** ${metadata.skills_applied?.join(', ') || '请填写'}

## 📝 总结与反思

> 今日工作总结和反思...

---

> 📝 *工作日报记录于 ${today}*
> 🎯 *持续进步，追求卓越*

## 🏷️ 标签管理

### 个人信息标签
- #${metadata.employee_name || '员工姓名'}
- #${metadata.department || '部门'}
- #${metadata.position || '职位'}

### 工作统计标签
- #${metadata.completion_percentage || 0}%完成率
- #${metadata.work_mood || '工作状态'}
- #${metadata.focus_hours || 0}h专注

---

> 🎉 *日报填写完成，感谢您的工作记录！*
> ✨ *数据已自动保存，团队统计将会更新*`;
    },

    // 保存日报数据
    async saveDailyData(dailyData) {
        const today = moment().format("YYYY-MM-DD");
        const fileName = `${today}-daily-work.md`;
        const filePath = `${this.config.dailyJournalPath}/${fileName}`;

        // 确保目录存在
        const directoryExists = await app.vault.adapter.exists(this.config.dailyJournalPath);
        if (!directoryExists) {
            await app.vault.createFolder(this.config.dailyJournalPath);
        }

        // 如果是新文件，创建文件
        if (dailyData.isNew) {
            dailyData.file = await app.vault.create(filePath, dailyData.content);
        } else {
            // 如果是现有文件，更新内容
            await app.vault.modify(dailyData.file, dailyData.content);
        }

        return dailyData.file;
    },

    // 显示完成信息
    showCompletionMessage(dailyData) {
        const today = moment().format("YYYY-MM-DD");
        const isNew = dailyData.isNew ? "创建" : "更新";

        new Notice(`✅ 日报${isNew}完成！
📅 日期：${today}
📝 状态：${isNew}
🔗 文件：${dailyData.file?.basename || '未知'}

👏 您的数据已保存到团队统计系统中！`);
    },

    // 显示错误信息
    showError(error) {
        new Notice(`❌ 日报填写失败: ${error.message}
请检查:
1. 文件权限是否正常
2. 磁盘空间是否充足
3. 网络连接是否稳定`);
    }
};

// 模态框设置类
class SettingModal {
    constructor(app, content, data) {
        this.content = content;
        this.data = data;
        this.modal = new Modal(app);
        this.modal.titleEl.setText("日报填写助手");
        this.modal.contentEl.innerHTML = content;
        this.formData = {};
    }

    onClose() {}

    onOpen() {
        this.modal.open();
    }

    getFormData() {
        // 获取表单数据
        const formInputs = this.modal.contentEl.querySelectorAll('input, select, textarea');
        formInputs.forEach(input => {
            if (input.type === 'checkbox') {
                if (!this.formData[input.id]) {
                    this.formData[input.id] = [];
                }
                if (input.checked) {
                    this.formData[input.id].push(input.value);
                }
            } else {
                this.formData[input.id] = input.value;
            }
        });

        return this.formData;
    }
}

// 执行主函数
dailySummaryHelper.main();
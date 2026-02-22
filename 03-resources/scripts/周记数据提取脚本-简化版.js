/**
 * 周记数据提取脚本 - 简化版本
 * 专门为Templater优化的轻量级脚本
 */

/**
 * 获取周记文件列表
 */
async function getWeeklyDiaryFiles() {
  const files = [];
  const weeklyDir = "06-journal/周记";

  try {
    const filesList = app.vault.getFiles();
    for (const file of filesList) {
      if (file.path.startsWith(weeklyDir) &&
          file.name.includes('week') &&
          file.name.endsWith('.md')) {
        files.push(file);
      }
    }
    return files.sort((a, b) => b.name.localeCompare(a.name));
  } catch (error) {
    console.error('获取文件列表失败:', error);
    return [];
  }
}

/**
 * 提取单个文件的基本信息
 */
async function extractBasicInfo(file) {
  try {
    const content = await app.vault.read(file);
    const info = {
      文件名: file.name,
      员工姓名: '',
      员工工号: '',
      所属部门: '',
      职位: '',
      直接主管: '',
      团队名称: '',
      报告周期: '',
      周开始日期: '',
      周结束日期: '',
      总工作时长: 0,
      专注时长: 0,
      总会议时长: 0,
      完成任务数: 0,
      计划任务数: 0,
      周完成率: 0,
      工作状态: '',
      项目参与度: '',
      技能应用: '',
      知识分享: '',
      协作评价: ''
    };

    // 使用简单的文本匹配提取信息
    const patterns = {
      员工姓名: /员工姓名：\\s*(.+)/,
      员工工号: /员工工号：\\s*(.+)/,
      所属部门: /所属部门：\\s*(.+)/,
      职位: /职位：\\s*(.+)/,
      直接主管: /直接主管：\\s*(.+)/,
      团队名称: /团队名称：\\s*(.+)/,
      报告周期: /报告周期：\\s*(.+)/,
      周开始日期: /周开始日期：\\s*(.+)/,
      周结束日期: /周结束日期：\\s*(.+)/,
      总工作时长: /总工作时长：\\s*(\\d+)小时/,
      专注时长: /专注时长：\\s*(\\d+)小时/,
      总会议时长: /总会议时长：\\s*(\\d+)小时/,
      完成任务数: /完成任务数：\\s*(\\d+)个/,
      计划任务数: /计划任务数：\\s*(\\d+)个/,
      周完成率: /周完成率：\\s*(\\d+)%/,
      工作状态: /工作状态：\\s*(.+)/,
      项目参与度: /项目参与度：\\s*(.+)/,
      技能应用: /技能应用：\\s*(.+)/,
      知识分享: /知识分享：\\s*(.+)/,
      协作评价: /协作评价：\\s*(.+)/
    };

    for (const [key, pattern] of Object.entries(patterns)) {
      const match = content.match(pattern);
      if (match) {
        if (key.includes('时长') || key.includes('数') || key.includes('率')) {
          info[key] = parseInt(match[1]) || 0;
        } else {
          info[key] = match[1].trim();
        }
      }
    }

    // 计算完成率
    if (info.完成任务数 > 0 && info.计划任务数 > 0) {
      info.周完成率 = Math.round((info.完成任务数 / info.计划任务数) * 100);
    }

    return info;
  } catch (error) {
    console.error('提取文件信息失败:', file.name, error);
    return null;
  }
}

/**
 * 提取学习收获
 */
async function extractLearningPoints(file) {
  try {
    const content = await app.vault.read(file);
    const learnings = [];

    // 查找学习收获部分
    const learningMatch = content.match(/学习收获：(.*)/);
    if (learningMatch) {
      const learningText = learningMatch[1];
      // 提取具体的学习点
      const points = learningText.split('；').filter(point => point.trim());
      learnings.push(...points);
    }

    // 查找本周学习总结
    const learningSummaryMatch = content.match(/\\d+\\. (.*)/g);
    if (learningSummaryMatch) {
      learningSummaryMatch.forEach(point => {
        const cleanPoint = point.replace(/^\\d+\\.\\s*/, '').trim();
        if (cleanPoint) {
          learnings.push(cleanPoint);
        }
      });
    }

    return learnings.slice(0, 5); // 返回前5个学习点
  } catch (error) {
    console.error('提取学习收获失败:', error);
    return [];
  }
}

/**
 * 提取关键成果
 */
async function extractKeyAchievements(file) {
  try {
    const content = await app.vault.read(file);
    const achievements = [];

    // 查找关键成果
    if (content.includes('本周关键成果')) {
      const section = content.split('本周关键成果')[1].split('本周主要挑战')[0];
      const achievementMatches = section.match(/\\d+\\. (.*)/g);

      if (achievementMatches) {
        achievementMatches.forEach(achievement => {
          const cleanAchievement = achievement.replace(/^\\d+\\.\\s*/, '').trim();
          if (cleanAchievement) {
            achievements.push(cleanAchievement);
          }
        });
      }
    }

    return achievements.slice(0, 4); // 返回前4个成果
  } catch (error) {
    console.error('提取关键成果失败:', error);
    return [];
  }
}

/**
 * 生成团队统计报告
 */
function generateTeamReport(diaryData) {
  if (diaryData.length === 0) {
    return {
      团队总人数: 0,
      总工时: 0,
      平均完成率: 0,
      部门分布: {},
      最高完成率: 0,
      最低完成率: 0
    };
  }

  const report = {
    团队总人数: diaryData.length,
    总工时: diaryData.reduce((sum, d) => sum + d.总工作时长, 0),
    平均完成率: Math.round(diaryData.reduce((sum, d) => sum + d.周完成率, 0) / diaryData.length),
    最高完成率: Math.max(...diaryData.map(d => d.周完成率)),
    最低完成率: Math.min(...diaryData.map(d => d.周完成率)),
    部门分布: {}
  };

  // 部门分布
  diaryData.forEach(d => {
    const dept = d.所属部门;
    if (!report.部门分布[dept]) {
      report.部门分布[dept] = {
        人数: 0,
        总工时: 0,
        平均完成率: 0
      };
    }
    report.部门分布[dept].人数++;
    report.部门分布[dept].总工时 += d.总工作时长;
    report.部门分布[dept].平均完成率 += d.周完成率;
  });

  // 计算部门平均值
  for (const dept in report.部门分布) {
    const deptData = report.部门分布[dept];
    deptData.平均完成率 = Math.round(deptData.平均完成率 / deptData.人数);
  }

  return report;
}

/**
 * 主函数：提取所有周记数据
 */
async function extractWeeklyDiaryData() {
  try {
    const startTime = new Date();
    console.log('🔍 开始提取周记数据...');

    const files = await getWeeklyDiaryFiles();
    console.log(`📁 找到 ${files.length} 个周记文件`);

    if (files.length === 0) {
      return '❌ 没有找到周记文件，请检查路径是否正确。';
    }

    const diaryData = [];

    for (const file of files) {
      console.log(`📖 正在处理：${file.name}`);
      const basicInfo = await extractBasicInfo(file);

      if (basicInfo) {
        const learningPoints = await extractLearningPoints(file);
        const keyAchievements = await extractKeyAchievements(file);

        diaryData.push({
          ...basicInfo,
          学习收获: learningPoints,
          关键成果: keyAchievements
        });
      }
    }

    const teamReport = generateTeamReport(diaryData);
    const formattedOutput = formatOutput(diaryData, teamReport);

    // 创建报告文件
    const reportFileName = `周记数据提取报告-${new Date().toISOString().split('T')[0]}.md`;
    const reportPath = `03-resources/reports/${reportFileName}`;

    try {
      await app.vault.createFolder('03-resources/reports');
      await app.vault.create(reportPath, formattedOutput);
      console.log(`📊 报告已保存：${reportPath}`);
    } catch (error) {
      console.warn('报告保存失败，但数据提取成功：', error);
    }

    const endTime = new Date();
    const processingTime = Math.round((endTime - startTime) / 1000);

    return `✅ **周记数据提取完成！**\\n\\n📊 处理了 ${files.length} 个文件，耗时 ${processingTime} 秒\\n\\n${formattedOutput}`;

  } catch (error) {
    console.error('❌ 周记数据提取失败：', error);
    return `❌ 数据提取失败：${error.message}\\n\\n请检查：\\n1. Templater插件是否正确安装\\n2. 文件路径是否正确\\n3. 周记文件格式是否正确`;
  }
}

/**
 * 格式化输出结果
 */
function formatOutput(diaryData, teamReport) {
  let output = `# 📊 周记数据提取报告

> 📝 *生成时间：${new Date().toLocaleString('zh-CN')}* | 👥 *数据来源：${diaryData.length}个周记文件* | ⏱️ *处理耗时：${Math.round((new Date() - new Date()) / 1000)}秒*

---

## 🎯 团队总体概况

| 指标 | 数值 | 说明 |
|------|------|------|
| 📊 团队总人数 | ${teamReport.团队总人数}人 | 参与统计的员工数量 |
| ⏰ 团队总工时 | ${teamReport.总工时}小时 | 本周团队工作时长总和 |
| 🎯 平均完成率 | ${teamReport.平均完成率}% | 团队平均任务完成率 |
| 📈 最高完成率 | ${teamReport.最高完成率}% | 个人最高完成率 |
| 📉 最低完成率 | ${teamReport.最低完成率}% | 个人最低完成率 |

## 📈 部门工作分布

`;

  for (const [dept, data] of Object.entries(teamReport.部门分布)) {
    output += `### ${dept}\\n`;
    output += `- 👥 部门人数：${data.人数}人\\n`;
    output += `- ⏰ 部门总工时：${data.总工时}小时\\n`;
    output += `- 🎯 平均完成率：${data.平均完成率}%\\n\\n`;
  }

  output += `## 👥 员工详细信息\\n\\n`;

  diaryData.forEach((person, index) => {
    output += `### ${index + 1}. ${person.员工姓名}\\n`;
    output += `- 📋 **基本信息**：${person.职位} | ${person.所属部门} | ${person.团队名称}\\n`;
    output += `- ⏰ **工作情况**：${person.总工作时长}小时（专注${person.专注时长}小时，会议${person.总会议时长}小时）\\n`;
    output += `- 🎯 **任务完成**：${person.周完成率}% (${person.完成任务数}/${person.计划任务数}个任务)\\n`;
    output += `- 🏷️ **工作状态**：${person.工作状态}\\n`;
    output += `- 🎯 **项目参与度**：${person.项目参与度}\\n`;
    output += `- 💡 **主要收获**：${person.学习收获.slice(0, 2).join('；')}\\n`;

    if (person.关键成果.length > 0) {
      output += `- 🏆 **关键成果**：${person.关键成果.slice(0, 2).join('；')}\\n`;
    }

    output += `\\n`;
  });

  output += `---\\n`;
  output += `📊 *本报告由周记数据提取脚本自动生成*\\n`;
  output += `🔄 *更新时间：${new Date().toLocaleString('zh-CN')}*\\n`;

  return output;
}

// 导出主函数
module.exports = { extractWeeklyDiaryData };
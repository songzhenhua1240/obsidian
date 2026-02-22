/**
 * 周记数据提取脚本
 * 功能：从所有周记文件中提取关键指标，生成统计报告
 * 使用方法：在Templater中调用 <%- await extractWeeklyDiaryData() %>
 */

const fs = require('fs');
const path = require('path');

/**
 * 获取指定目录下的所有周记文件
 */
function getWeeklyDiaryFiles(directory) {
  const files = [];
  const fullPath = path.join(obsidian Vault.adapter.basePath, directory);

  if (!fs.existsSync(fullPath)) {
    return files;
  }

  const filesList = fs.readdirSync(fullPath);

  filesList.forEach(file => {
    if (file.includes('week') && file.endsWith('.md')) {
      files.push({
        name: file,
        path: path.join(fullPath, file),
        relativePath: path.join(directory, file)
      });
    }
  });

  return files.sort((a, b) => b.name.localeCompare(a.name));
}

/**
 * 提取单个周记文件的基本信息
 */
function extractBasicInfo(fileContent, fileName) {
  const info = {
    fileName,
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

  // 正则表达式匹配基本信息
  const patterns = {
    员工姓名: /员工姓名：\s*(.+)/,
    员工工号: /员工工号：\s*(.+)/,
    所属部门: /所属部门：\s*(.+)/,
    职位: /职位：\s*(.+)/,
    直接主管: /直接主管：\s*(.+)/,
    团队名称: /团队名称：\s*(.+)/,
    报告周期: /报告周期：\s*(.+)/,
    周开始日期: /周开始日期：\s*(.+)/,
    周结束日期: /周结束日期：\s*(.+)/,
    总工作时长: /总工作时长：\s*(\d+)小时/,
    专注时长: /专注时长：\s*(\d+)小时/,
    总会议时长: /总会议时长：\s*(\d+)小时/,
    完成任务数: /完成任务数：\s*(\d+)个/,
    计划任务数: /计划任务数：\s*(\d+)个/,
    周完成率: /周完成率：\s*(\d+)%/,
    工作状态: /工作状态：\s*(.+)/,
    项目参与度: /项目参与度：\s*(.+)/,
    技能应用: /技能应用：\s*(.+)/,
    知识分享: /知识分享：\s*(.+)/,
    协作评价: /协作评价：\s*(.+)/
  };

  for (const [key, pattern] of Object.entries(patterns)) {
    const match = fileContent.match(pattern);
    if (match) {
      if (key.includes('时长') || key.includes('数') || key.includes('率')) {
        info[key] = parseInt(match[1]) || 0;
      } else {
        info[key] = match[1].trim();
      }
    }
  }

  // 计算完成率（如果没有的话）
  if (info.完成任务数 > 0 && info.计划任务数 > 0) {
    info.周完成率 = Math.round((info.完成任务数 / info.计划任务数) * 100);
  }

  return info;
}

/**
 * 提取每日工作记录
 */
function extractDailyWorkRecords(fileContent) {
  const records = [];

  // 匹配每日工作记录
  const dailySectionPattern = /### (周[一二三四五]) \((\d{4}-\d{2}-\d{2})\)/g;
  let match;

  while ((match = dailySectionPattern.exec(fileContent)) !== null) {
    const dayOfWeek = match[1];
    const date = match[2];

    // 提取工作重点
    const taskPattern = new RegExp(`### ${dayOfWeek} \\(${date}\\)[\\s\\S]*?#### 🎯 工作重点[\\s\\S]*?((?:- \\[.\\] .*\\n)*?)(?=#### |---|$)`, 'g');
    const taskMatch = fileContent.match(taskPattern);
    const tasks = [];

    if (taskMatch) {
      const taskList = taskMatch[0].split('\n').filter(line => line.startsWith('- ['));
      tasks.push(...taskList);
    }

    // 提取工作内容
    const workPattern = new RegExp(`### ${dayOfWeek} \\(${date}\\)[\\s\\S]*?#### 💼 工作内容[\\s\\S]*?((?:- \\*\\*[^*]+\\*\\*：[^\\n]*\\n)*?)(?=#### |---|$)`, 'g');
    const workMatch = fileContent.match(workPattern);
    const workContent = workMatch ? workMatch[0] : '';

    // 提取时间记录
    const timePattern = /(\d{1,2}:\d{1,2})-(\d{1,2}:\d{1,2})[^：]*：([^\\n]*)/g;
    const timeBlocks = [];
    let timeMatch;

    while ((timeMatch = timePattern.exec(workContent)) !== null) {
      timeBlocks.push({
        开始时间: timeMatch[1],
        结束时间: timeMatch[2],
        工作内容: timeMatch[3].trim()
      });
    }

    records.push({
      工作日: dayOfWeek,
      日期: date,
      任务重点: tasks,
      时间记录: timeBlocks,
      工作内容: workContent
    });
  }

  return records;
}

/**
 * 提取项目信息
 */
function extractProjectInfo(dailyRecords) {
  const projects = {};
  const timePattern = /(\d{1,2}:\d{1,2})-(\d{1,2}:\d{1,2})/;

  dailyRecords.forEach(record => {
    record.时间记录.forEach(timeBlock => {
      const content = timeBlock.工作内容;
      const projectMatch = content.match(/项目([ABCDEF])开发/);

      if (projectMatch) {
        const projectName = `项目${projectMatch[1]}`;
        const duration = calculateDuration(timeBlock.开始时间, timeBlock.结束时间);

        if (!projects[projectName]) {
          projects[projectName] = {
            参与人数: 0,
            总工时: 0,
            时间记录: []
          };
        }

        projects[projectName].参与人数++;
        projects[projectName].总工时 += duration;
        projects[projectName].时间记录.push({
          日期: record.日期,
          工作日: record.工作日,
          开始时间: timeBlock.开始时间,
          结束时间: timeBlock.结束时间,
          工作内容: content,
          持续时间: duration
        });
      }
    });
  });

  return projects;
}

/**
 * 计算时间差（分钟）
 */
function calculateDuration(startTime, endTime) {
  const start = parseTime(startTime);
  const end = parseTime(endTime);
  return Math.round((end - start) / 60000); // 转换为分钟
}

/**
 * 解析时间字符串为分钟数
 */
function parseTime(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * 提取问题解决记录
 */
function extractProblemSolving(fileContent) {
  const problems = [];

  const problemPattern = /遇到的问题：(.*)\\n解决方案：(.*)/g;
  let match;

  while ((match = problemPattern.exec(fileContent)) !== null) {
    problems.push({
      问题: match[1].trim(),
      解决方案: match[2].trim()
    });
  }

  return problems;
}

/**
 * 提取学习收获
 */
function extractLearningPoints(fileContent) {
  const learnings = [];

  const learningPattern = /学习收获：(.*)/g;
  let match;

  while ((match = learningPattern.exec(fileContent)) !== null) {
    learnings.push(match[1].trim());
  }

  return learnings;
}

/**
 * 提取关键成果
 */
function extractKeyAchievements(fileContent) {
  const achievements = [];

  const achievementPattern = /\\d+\\. (.*)/g;
  let match;

  if (fileContent.includes('本周关键成果')) {
    const section = fileContent.split('本周关键成果')[1].split('本周主要挑战')[0];
    while ((match = achievementPattern.exec(section)) !== null) {
      achievements.push(match[1].trim());
    }
  }

  return achievements;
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
      项目统计: {},
      问题统计: {},
      学习统计: {}
    };
  }

  const report = {
    团队总人数: diaryData.length,
    总工时: diaryData.reduce((sum, d) => sum + d.总工作时长, 0),
    平均完成率: Math.round(diaryData.reduce((sum, d) => sum + d.周完成率, 0) / diaryData.length),
    部门分布: {},
    项目统计: {},
    问题统计: {},
    学习统计: {},
    时间分配: {
      专注时间: diaryData.reduce((sum, d) => sum + d.专注时长, 0),
      会议时间: diaryData.reduce((sum, d) => sum + d.总会议时长, 0),
      会议占比: 0
    }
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

  // 计算会议占比
  if (report.时间分配.总工时 > 0) {
    report.时间分配.会议占比 = Math.round(
      (report.时间分配.会议时间 / report.时间分配.总工时) * 100
    );
  }

  // 汇总所有项目、问题、学习内容
  diaryData.forEach(d => {
    // 项目统计
    if (d.项目参与度) {
      const projects = d.项目参与度.split('、');
      projects.forEach(project => {
        if (project.trim()) {
          if (!report.项目统计[project]) {
            report.项目统计[project] = 0;
          }
          report.项目统计[project]++;
        }
      });
    }

    // 问题统计
    if (d.问题解决记录) {
      d.问题解决记录.forEach(problem => {
        if (!report.问题统计[problem.问题]) {
          report.问题统计[problem.问题] = 0;
        }
        report.问题统计[problem.问题]++;
      });
    }

    // 学习统计
    if (d.学习收获) {
      d.学习收获.forEach(learning => {
        if (learning && learning.trim()) {
          if (!report.学习统计[learning]) {
            report.学习统计[learning] = 0;
          }
          report.学习统计[learning]++;
        }
      });
    }
  });

  return report;
}

/**
 * 格式化输出结果
 */
function formatOutput(diaryData, teamReport) {
  let output = `# 📊 周记数据提取报告

> 生成时间：${new Date().toLocaleString('zh-CN')} | 数据来源：${diaryData.length}个周记文件

## 🎯 团队总体概况

- 📊 **团队总人数**：${teamReport.团队总人数}人
- ⏰ **团队总工时**：${teamReport.总工时}小时
- 🎯 **平均完成率**：${teamReport.平均完成率}%
- 💼 **会议时间占比**：${teamReport.时间分配.会议占比}%

## 📈 部门工作分布

`;

  for (const [dept, data] of Object.entries(teamReport.部门分布)) {
    output += `- **${dept}**：${data.人数}人，${data.总工时}小时，平均完成率${data.平均完成率}%\n`;
  }

  output += `\n## 🎯 项目参与情况

`;

  for (const [project, count] of Object.entries(teamReport.项目统计)) {
    output += `- **${project}**：${count}人参与\n`;
  }

  output += `\n## 🚨 常见问题统计

`;

  for (const [problem, count] of Object.entries(teamReport.问题统计)) {
    output += `- **${problem}**：出现${count}次\n`;
  }

  output += `\n## 📚 学习内容统计

`;

  for (const [learning, count] of Object.entries(teamReport.学习统计)) {
    output += `- **${learning}**：${count}人学习\n`;
  }

  output += `\n## 👥 详细个人信息

`;

  diaryData.forEach(person => {
    output += `\n### ${person.员工姓名} (${person.所属部门})
- 📋 **职位**：${person.职位}
- ⏰ **工作时长**：${person.总工作时长}小时（专注${person.专注时长}小时，会议${person.总会议时长}小时）
- 🎯 **完成率**：${person.周完成率}% (${person.完成任务数}/${person.计划任务数}个任务)
- 🏷️ **工作状态**：${person.工作状态}
- 🎯 **项目参与度**：${person.项目参与度}
- 💡 **关键收获**：${person.学习收获.slice(0, 2).join('；')}
`;
  });

  return output;
}

/**
 * 主函数：提取所有周记数据
 */
async function extractWeeklyDiaryData() {
  try {
    const diaryFiles = getWeeklyDiaryFiles('06-journal/周记');
    const diaryData = [];

    console.log(`🔍 找到 ${diaryFiles.length} 个周记文件`);

    for (const file of diaryFiles) {
      try {
        const fileContent = await app.vault.read(file);
        const basicInfo = extractBasicInfo(fileContent, file.name);
        const dailyRecords = extractDailyWorkRecords(fileContent);
        const projectInfo = extractProjectInfo(dailyRecords);
        const problemSolving = extractProblemSolving(fileContent);
        const learningPoints = extractLearningPoints(fileContent);
        const keyAchievements = extractKeyAchievements(fileContent);

        const diaryEntry = {
          ...basicInfo,
          每日工作记录: dailyRecords,
          项目信息: projectInfo,
          问题解决记录: problemSolving,
          学习收获: learningPoints,
          关键成果: keyAchievements
        };

        diaryData.push(diaryEntry);

        console.log(`✅ 已处理：${basicInfo.员工姓名} - ${file.name}`);

      } catch (error) {
        console.error(`❌ 处理文件 ${file.name} 时出错：`, error);
      }
    }

    const teamReport = generateTeamReport(diaryData);
    const formattedOutput = formatOutput(diaryData, teamReport);

    // 创建报告文件
    const reportFileName = `周记数据提取报告-${new Date().toISOString().split('T')[0]}.md`;
    await app.vault.create(
      path.join('03-resources/reports', reportFileName),
      formattedOutput
    );

    console.log(`📊 报告已生成：${reportFileName}`);

    return formattedOutput;

  } catch (error) {
    console.error('❌ 周记数据提取失败：', error);
    return `❌ 数据提取失败：${error.message}`;
  }
}

// 导出函数供Templater使用
module.exports = {
  extractWeeklyDiaryData,
  getWeeklyDiaryFiles,
  extractBasicInfo,
  extractDailyWorkRecords,
  extractProjectInfo,
  generateTeamReport
};

// 如果直接运行此脚本
if (typeof require !== 'undefined' && require.main === module) {
  extractWeeklyDiaryData().then(result => {
    console.log(result);
  }).catch(error => {
    console.error(error);
  });
}
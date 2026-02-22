/**
 * 周记数据提取脚本 - 基础版
 * 专门为Templater优化的轻量级脚本
 */

async function extractWeeklyDiaryData() {
  try {
    console.log('🔍 开始提取周记数据...');

    // 获取所有周记文件
    const files = [];
    const weeklyDir = "06-journal/周记";

    // 使用vault API获取文件
    const allFiles = app.vault.getFiles();
    for (const file of allFiles) {
      if (file.path.startsWith(weeklyDir) &&
          file.name.includes('week') &&
          file.name.endsWith('.md')) {
        files.push(file);
      }
    }

    console.log(`📁 找到 ${files.length} 个周记文件`);

    if (files.length === 0) {
      return '❌ 没有找到周记文件，请检查路径是否正确。';
    }

    const diaryData = [];

    // 处理每个文件
    for (const file of files) {
      try {
        console.log(`📖 正在处理：${file.name}`);
        const content = await app.vault.read(file);

        // 提取基本信息
        const info = {
          文件名: file.name,
          员工姓名: '',
          员工工号: '',
          所属部门: '',
          职位: '',
          总工作时长: 0,
          专注时长: 0,
          总会议时长: 0,
          完成任务数: 0,
          计划任务数: 0,
          周完成率: 0,
          工作状态: ''
        };

        // 简单的文本匹配
        const patterns = {
          员工姓名: /员工姓名：\\s*(.+)/,
          员工工号: /员工工号：\\s*(.+)/,
          所属部门: /所属部门：\\s*(.+)/,
          职位: /职位：\\s*(.+)/,
          总工作时长: /总工作时长：\\s*(\\d+)小时/,
          专注时长: /专注时长：\\s*(\\d+)小时/,
          总会议时长: /总会议时长：\\s*(\\d+)小时/,
          完成任务数: /完成任务数：\\s*(\\d+)个/,
          计划任务数: /计划任务数：\\s*(\\d+)个/,
          周完成率: /周完成率：\\s*(\\d+)%/,
          工作状态: /工作状态：\\s*(.+)/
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

        diaryData.push(info);

      } catch (error) {
        console.error(`❌ 处理文件 ${file.name} 失败：`, error);
      }
    }

    // 生成团队统计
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

    return `✅ **周记数据提取完成！**\\n\\n📊 处理了 ${files.length} 个文件\\n\\n${formattedOutput}`;

  } catch (error) {
    console.error('❌ 周记数据提取失败：', error);
    return `❌ 数据提取失败：${error.message}\\n\\n请检查：\\n1. Templater插件是否正确安装\\n2. 文件路径是否正确\\n3. 周记文件格式是否正确`;
  }
}

function generateTeamReport(diaryData) {
  if (diaryData.length === 0) {
    return {
      团队总人数: 0,
      总工时: 0,
      平均完成率: 0,
      部门分布: {}
    };
  }

  const report = {
    团队总人数: diaryData.length,
    总工时: diaryData.reduce((sum, d) => sum + d.总工作时长, 0),
    平均完成率: Math.round(diaryData.reduce((sum, d) => sum + d.周完成率, 0) / diaryData.length),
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

function formatOutput(diaryData, teamReport) {
  let output = `# 📊 周记数据提取报告\\n\\n`;
  output += `> 📝 *生成时间：${new Date().toLocaleString('zh-CN')}* | 👥 *数据来源：${diaryData.length}个周记文件*\\n\\n`;
  output += `---\\n\\n`;
  output += `## 🎯 团队总体概况\\n\\n`;
  output += `| 指标 | 数值 | 说明 |\\n`;
  output += `|------|------|------|\\n`;
  output += `| 📊 团队总人数 | ${teamReport.团队总人数}人 | 参与统计的员工数量 |\\n`;
  output += `| ⏰ 团队总工时 | ${teamReport.总工时}小时 | 本周团队工作时长总和 |\\n`;
  output += `| 🎯 平均完成率 | ${teamReport.平均完成率}% | 团队平均任务完成率 |\\n\\n`;

  output += `## 📈 部门工作分布\\n\\n`;

  for (const [dept, data] of Object.entries(teamReport.部门分布)) {
    output += `### ${dept}\\n`;
    output += `- 👥 部门人数：${data.人数}人\\n`;
    output += `- ⏰ 部门总工时：${data.总工时}小时\\n`;
    output += `- 🎯 平均完成率：${data.平均完成率}%\\n\\n`;
  }

  output += `## 👥 员工详细信息\\n\\n`;

  diaryData.forEach((person, index) => {
    output += `### ${index + 1}. ${person.员工姓名}\\n`;
    output += `- 📋 **基本信息**：${person.职位} | ${person.所属部门}\\n`;
    output += `- ⏰ **工作情况**：${person.总工作时长}小时（专注${person.专注时长}小时，会议${person.总会议时长}小时）\\n`;
    output += `- 🎯 **任务完成**：${person.周完成率}% (${person.完成任务数}/${person.计划任务数}个任务)\\n`;
    output += `- 🏷️ **工作状态**：${person.工作状态}\\n\\n`;
  });

  output += `---\\n`;
  output += `📊 *本报告由周记数据提取脚本自动生成*\\n`;

  return output;
}

// 导出主函数
module.exports = { extractWeeklyDiaryData };
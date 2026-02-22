/**
 * 调试脚本 - 用于测试各种功能
 */

// 最简单的函数
async function simpleTest() {
  console.log('🔍 开始简单测试...');

  try {
    // 测试1：检查app对象
    if (typeof app === 'undefined') {
      throw new Error('app 对象不存在');
    }
    console.log('✅ app 对象存在');

    // 测试2：检查vault
    if (!app.vault) {
      throw new Error('vault 不存在');
    }
    console.log('✅ vault 存在');

    // 测试3：获取文件
    const files = app.vault.getFiles();
    console.log('✅ 获取文件成功，总数：', files.length);

    // 测试4：查找周记文件
    const weeklyFiles = files.filter(f =>
      f.name.includes('week') &&
      f.name.endsWith('.md') &&
      f.path.includes('周记')
    );
    console.log('✅ 找到周记文件：', weeklyFiles.length);

    weeklyFiles.forEach(f => {
      console.log('  - ', f.name, f.path);
    });

    // 测试5：读取文件内容
    if (weeklyFiles.length > 0) {
      const firstFile = weeklyFiles[0];
      const content = await app.vault.read(firstFile);
      console.log('✅ 读取文件成功，内容长度：', content.length);
      console.log('内容预览：', content.substring(0, 200));

      // 测试6：匹配信息
      const nameMatch = content.match(/员工姓名：\s*(.+)/);
      if (nameMatch) {
        console.log('✅ 匹配员工姓名：', nameMatch[1]);
      } else {
        console.log('❌ 未找到员工姓名');
      }
    }

    return '✅ 简单测试完成！';

  } catch (error) {
    console.log('❌ 测试失败：', error.message);
    return `❌ 测试失败：${error.message}`;
  }
}

// 数据提取函数
async function extractSimpleData() {
  console.log('📊 开始数据提取...');

  try {
    const files = app.vault.getFiles();
    const weeklyFiles = files.filter(f =>
      f.name.includes('week') &&
      f.name.endsWith('.md') &&
      f.path.includes('周记')
    );

    const results = [];

    for (const file of weeklyFiles) {
      try {
        const content = await app.vault.read(file);

        // 简单匹配
        const data = {
          文件名: file.name,
          员工姓名: '',
          部门: '',
          工作时长: 0,
          完成率: 0
        };

        // 使用简单的正则表达式
        const patterns = {
          员工姓名: /员工姓名：\s*(.+)/,
          部门: /所属部门：\s*(.+)/,
          工作时长: /总工作时长：\s*(\d+)小时/,
          完成率: /周完成率：\s*(\d+)%/
        };

        for (const [key, pattern] of Object.entries(patterns)) {
          const match = content.match(pattern);
          if (match) {
            if (key.includes('时长') || key.includes('率')) {
              data[key] = parseInt(match[1]) || 0;
            } else {
              data[key] = match[1].trim();
            }
          }
        }

        results.push(data);
        console.log('✅ 处理完成：', data.员工姓名);

      } catch (error) {
        console.log('❌ 处理文件失败：', file.name, error.message);
      }
    }

    // 生成报告
    const report = generateReport(results);
    console.log('✅ 数据提取完成');

    return report;

  } catch (error) {
    console.log('❌ 数据提取失败：', error.message);
    return `❌ 数据提取失败：${error.message}`;
  }
}

// 生成报告
function generateReport(data) {
  if (data.length === 0) {
    return '❌ 没有找到数据';
  }

  let output = `# 📊 简单数据报告\n\n`;
  output += `> 📝 生成时间：${new Date().toLocaleString('zh-CN')}\n\n`;
  output += `## 🎯 总体概况\n\n`;
  output += `- 📊 处理文件数：${data.length}个\n\n`;

  output += `## 👥 个人详情\n\n`;

  data.forEach((item, index) => {
    output += `### ${index + 1}. ${item.员工姓名}\n`;
    output += `- 📋 部门：${item.部门}\n`;
    output += `- ⏰ 工作时长：${item.工作时长}小时\n`;
    output += `- 🎯 完成率：${item.完成率}%\n\n`;
  });

  return output;
}

// 导出函数
module.exports = {
  simpleTest,
  extractSimpleData
};
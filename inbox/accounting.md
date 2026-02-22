---
tags:
  - flow
---
```dataviewjs
// === DataviewJS 时间收入卷宗数据（覆盖为主） ===
let currentDate = new Date();

// 全局配置，如需请修改
const HOUR_PROPERTY = "时间";       // 时间字段名
const INCOME_PROPERTY = "收入";     // 收入字段名
const folderPath = "inbox"; // 日记路径
const HOURLY_WAGE = 150; // 1小时工作收益，请调整
// 收入梯度颜色范围配置
const INCOME_GRADIENTS = [
  { min: 0, max: 100, color: "rgba(40, 167, 69, 0.3)" },  // 0-100元：轻量级
  { min: 100, max: 500, color: "rgba(40, 167, 69, 0.5)" }, // 100-500元：轻度重
  { min: 500, max: 1000, color: "rgba(40, 167, 69, 0.7)" },// 500-1000元：中度重
  { min: 1000, max: Infinity, color: "rgba(40, 167, 69, 0.9)" }// 1000元以上：重度重
];
const rootStyles = getComputedStyle(document.documentElement);
const normalizedFolderPath = folderPath.replace(/^\/+|\/+$/g, "");

// --- 辅助函数：日期解析与格式化 ---
function parseDiaryFileName(fileName) {
  const dateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
  const matchResult = fileName.match(dateRegex);
  if (!matchResult) return null;
  const year = parseInt(matchResult[1], 10);
  const month = parseInt(matchResult[2], 10) - 1;
  const day = parseInt(matchResult[3], 10);
  const validDate = new Date(year, month, day);
  return (validDate.getFullYear() === year && validDate.getMonth() === month && validDate.getDate() === day) ? validDate : null;
}

function formatToDiaryFileName(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// --- 辅助函数：加载工时/收入数据 ---
async function loadPropertyContent(propertyKey) {
  const notes = dv.pages(`"${normalizedFolderPath}"`).where(p => p[propertyKey] !== undefined && p[propertyKey] !== null);
  const propertyContentMap = {};

  for (const note of notes) {
    if (!note?.file?.name) continue;
    const noteDate = parseDiaryFileName(note.file.name);
    if (!noteDate) continue;

    const unifiedDateKey = formatToDiaryFileName(noteDate);
    const propertyValue = note[propertyKey];
    const values = Array.isArray(propertyValue) ? propertyValue : [propertyValue];
    const validValues = values.filter(v => !isNaN(Number(v))).map(v => Number(v));

    if (validValues.length > 0) {
      propertyContentMap[unifiedDateKey] = {
        text: validValues.join("h"),
        total: validValues.reduce((sum, v) => sum + v, 0) // 求和结果
      };
    }
  }
  return propertyContentMap;
}

// --- 函数：计算周收入 ---
function calculateWeekIncome(incomeMap, targetDate) {
  // 处理日期对象以适配本地化
  const date = new Date(targetDate);
  // 计算本周周一的日期（第一天为周一）
  const day = date.getDay() || 7; // 转换为周一为第一天，周日为7
  const monday = new Date(date);
  monday.setDate(date.getDate() - (day - 1));
  
  // 计算本周周日的日期
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  let weekIncome = 0;
  const current = new Date(monday);
  
  // 遍历本周所有日期并累加收入
  while (current <= sunday) {
    const dateKey = formatToDiaryFileName(current);
    if (incomeMap[dateKey]) {
      weekIncome += incomeMap[dateKey].total;
    }
    current.setDate(current.getDate() + 1);
  }
  
  return {
    total: weekIncome,
    start: monday,
    end: sunday
  };
}

// --- 函数：计算月收入 ---
function calculateMonthIncome(incomeMap, year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let monthIncome = 0;
  
  // 遍历本月所有日期并累加收入
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateKey = formatToDiaryFileName(date);
    if (incomeMap[dateKey]) {
      monthIncome += incomeMap[dateKey].total;
    }
  }
  
  return monthIncome;
}

// --- 辅助函数：检查今日记录 ---
async function checkTodayRecord() {
  const today = new Date();
  const todayFileName = formatToDiaryFileName(today);
  const todayFilePath = `${normalizedFolderPath}/${todayFileName}`;
  let todayPage;
  try {
    todayPage = await dv.page(todayFilePath);
  } catch (e) {
    todayPage = null;
  }

  // 今日时间处理
  let hourRaw = todayPage?.[HOUR_PROPERTY] || [];
  const hourList = Array.isArray(hourRaw) ? hourRaw : [hourRaw];
  const validHourList = hourList.filter(item => 
    item != null && !isNaN(Number(item))
  ).map(Number);
  const todayTotalHour = validHourList.reduce((sum, item) => sum + item, 0);
  const hourContent = validHourList.length > 0 ? validHourList.join("h") : "0";

  // 今日收入处理
  let incomeRaw = todayPage?.[INCOME_PROPERTY] || [];
  const incomeList = Array.isArray(incomeRaw) ? incomeRaw : [incomeRaw];
  const validIncomeList = incomeList.filter(item => 
    item != null && !isNaN(Number(item))
  ).map(Number);
  const todayTotalIncome = validIncomeList.reduce((sum, item) => sum + item, 0);
  const incomeContent = validIncomeList.length > 0 ? validIncomeList.join("元") : "0";


  return {
    todayTotalHour, hourContent,
    todayTotalIncome, incomeContent,
    maxIncome: 1000
  };
}

// --- 辅助函数：确保文件有工时和收入属性 ---
async function ensureProperties(file) {
  let content = await app.vault.read(file);
  let hasFrontmatter = content.startsWith('---');
  let frontmatterEndIndex = -1;

  if (hasFrontmatter) {
    frontmatterEndIndex = content.indexOf('---', 3);
    if (frontmatterEndIndex === -1) {
      frontmatterEndIndex = content.length;
    } else {
      frontmatterEndIndex += 3;
    }
  }

  let frontmatterContent = hasFrontmatter ? content.substring(0, frontmatterEndIndex) : '';
  let bodyContent = hasFrontmatter ? content.substring(frontmatterEndIndex) : content;

  // 检查是否已有属性
  const hasHour = frontmatterContent.includes(`${HOUR_PROPERTY}:`);
  const hasIncome = frontmatterContent.includes(`${INCOME_PROPERTY}:`);

  if (hasHour && hasIncome) {
    return;
  }

  let newFrontmatter = '';
  if (!hasFrontmatter) {
    newFrontmatter = `---
${HOUR_PROPERTY}: 
${INCOME_PROPERTY}: 
---
`;
    content = newFrontmatter + bodyContent;
  } else {
    let lines = frontmatterContent.split('\n');
    let insertIndex = lines.length - 1;
    if (!hasHour) {
      lines.splice(insertIndex, 0, `${HOUR_PROPERTY}: `);
      insertIndex++;
    }
    if (!hasIncome) {
      lines.splice(insertIndex, 0, `${INCOME_PROPERTY}: `);
    }
    newFrontmatter = lines.join('\n');
    content = newFrontmatter + bodyContent;
  }

  await app.vault.modify(file, content);
}

// --- 核心函数：创建输入框弹窗 ---
function createInputModal(title, placeholder, confirmCallback) {
  // 创建弹窗容器（遮罩层）
  const modalOverlay = document.createElement("div");
  modalOverlay.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.5); z-index: 9999; display: flex;
    justify-content: center; align-items: center;
  `;

  // 创建弹窗主体
  const modal = document.createElement("div");
  modal.style.cssText = `
    background: var(--background-primary); border-radius: 12px;
    padding: 24px; width: 90%; max-width: 400px; box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  `;

  // 弹窗标题
  const modalTitle = document.createElement("h3");
  modalTitle.style.cssText = `
    margin: 0 0 16px 0; color: var(--text-normal); font-size: 18px;
    text-align: center;
  `;
  modalTitle.textContent = title;

  // 输入框
  const input = document.createElement("input");
  input.type = "number";
  input.step = "0.1";
  input.min = "0";
  input.placeholder = placeholder;
  input.style.cssText = `
    width: 100%; padding: 12px; margin-bottom: 16px;
    border: 1px solid var(--background-modifier-border);
    border-radius: 8px; background: var(--background-secondary);
    color: var(--text-normal); font-size: 16px; box-sizing: border-box;
  `;

  // 按钮容器
  const buttonContainer = document.createElement("div");
  buttonContainer.style.cssText = `
    display: flex; gap: 12px; justify-content: center;
  `;

  // 取消按钮
  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "取消";
  cancelBtn.style.cssText = `
    padding: 10px 24px; border-radius: 8px; border: 1px solid var(--background-modifier-border);
    background: var(--background-secondary); color: var(--text-normal); cursor: pointer;
    font-size: 16px; transition: background 0.2s;
  `;
  cancelBtn.addEventListener("click", () => {
    document.body.removeChild(modalOverlay);
  });

  // 确认按钮
  const confirmBtn = document.createElement("button");
  confirmBtn.textContent = "确认";
  confirmBtn.style.cssText = `
    padding: 10px 24px; border-radius: 8px; border: none;
    background: var(--interactive-accent); color: white; cursor: pointer;
    font-size: 16px; transition: background 0.2s;
  `;
  confirmBtn.addEventListener("click", async () => {
    const inputValue = parseFloat(input.value.trim());
    if (isNaN(inputValue) || inputValue < 0) {
      alert("请输入有效的正数");
      return;
    }
    await confirmCallback(inputValue);
    document.body.removeChild(modalOverlay);
    renderCalendar(currentDate);
  });

  // 组装弹窗
  buttonContainer.appendChild(cancelBtn);
  buttonContainer.appendChild(confirmBtn);
  modal.appendChild(modalTitle);
  modal.appendChild(input);
  modal.appendChild(buttonContainer);
  modalOverlay.appendChild(modal);
  document.body.appendChild(modalOverlay);

  input.focus();
}

// --- 核心函数：更新今日日记的工时/收入数据（固定为替换模式）---
async function updateTodayProperty(propertyKey, value) {
  const today = new Date();
  const todayFileName = formatToDiaryFileName(today);
  const todayFilePath = `${normalizedFolderPath}/${todayFileName}.md`;
  
  // 确保今日日记存在且有对应属性
  let todayFile = app.vault.getAbstractFileByPath(todayFilePath);
  if (!todayFile) {
    try {
      const frontmatter = `---
${HOUR_PROPERTY}:
${INCOME_PROPERTY}:
---
`;
      todayFile = await app.vault.create(todayFilePath, frontmatter);
    } catch (error) {
      console.error("创建今日文件失败:", error);
      alert("创建今日日记文件失败，请检查文件夹权限");
      return;
    }
  } else {
    await ensureProperties(todayFile);
  }

  // 读取日记内容并解析frontmatter
  let content = await app.vault.read(todayFile);
  const frontmatterStartIndex = content.indexOf('---');
  const frontmatterEndIndex = content.indexOf('---', frontmatterStartIndex + 3);
  if (frontmatterStartIndex === -1 || frontmatterEndIndex === -1) {
    alert("日记格式异常，无法更新数据");
    return;
  }

  // 提取frontmatter内容并分割为行
  const frontmatterContent = content.substring(frontmatterStartIndex, frontmatterEndIndex + 3);
  const bodyContent = content.substring(frontmatterEndIndex + 3);
  const frontmatterLines = frontmatterContent.split('\n').filter(line => line.trim() !== '');

  // 查找并更新目标属性（固定为替换模式）
  let propertyUpdated = false;
  const updatedLines = frontmatterLines.map(line => {
    if (line.trim().startsWith(`${propertyKey}:`)) {
      propertyUpdated = true;
      // 直接替换原值，无附加逻辑
      return `${propertyKey}: ${value}`;
    }
    return line;
  });

  if (!propertyUpdated) {
    updatedLines.splice(-1, 0, `${propertyKey}: ${value}`);
  }

  // 重组内容并写回文件
  const newContent = updatedLines.join('\n') + bodyContent;
  await app.vault.modify(todayFile, newContent);
}

// --- 核心函数：快速添加工时（自动计算收入，替换模式）---
async function addHourQuick() {
  createInputModal(
    "快速添加时间, 1小时=" + HOURLY_WAGE + "元",
    "请输入工作时间（支持小数，如1.5）",
    async (hourValue) => {
      // 添加工时（替换模式）
      await updateTodayProperty(HOUR_PROPERTY, hourValue);
      // 自动计算收入并添加（替换模式）
      const incomeValue = (hourValue * HOURLY_WAGE).toFixed(2);
      await updateTodayProperty(INCOME_PROPERTY, incomeValue);
    }
  );
}

// --- 核心函数：快速添加收入（直接输入，替换模式）---
async function addIncomeQuick() {
  createInputModal(
    "快速添加收入",
    "请输入收入金额（整数，单位元）",
    async (incomeValue) => {
      // 添加收入（替换模式）
      await updateTodayProperty(INCOME_PROPERTY, incomeValue.toFixed(2));
    }
  );
}

// --- 主函数：渲染日历 ---
async function renderCalendar(targetDate) {
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  const monthNames = ["一月","二月","三月","四月","五月","六月","七月","八月","九月","十月","十一月","十二月"];
  
  // 日历网格参数
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const firstDayMondayBased = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // 加载数据
  const hourContentMap = await loadPropertyContent(HOUR_PROPERTY);
  const incomeContentMap = await loadPropertyContent(INCOME_PROPERTY);
  const todayRecord = await checkTodayRecord();
  
// 新增：计算周收入和月收入
  const weekStats = calculateWeekIncome(incomeContentMap, new Date());
  const monthIncome = calculateMonthIncome(incomeContentMap, year, month);

// 移除旧日历
  const oldCalendar = document.querySelector(".my-calendar-root");
  if (oldCalendar) oldCalendar.remove();
  const calendarRoot = dv.el("div", null, { cls: "my-calendar-root" });

  // 日历头部
  const header = calendarRoot.createEl("div", { cls: "calendar-header" });

// 月份导航 + 快捷按钮容器
  const headerLeft = header.createEl("div", { cls: "header-left" });
  headerLeft.style.cssText = "display: flex; align-items: center; gap: 1.5vw; flex-wrap: nowrap;";

// 月份导航
  const monthNav = headerLeft.createEl("div", { cls: "month-navigation" });
  const prevMonthBtn = monthNav.createEl("button", { text: "<" });
  const calendarTitle = monthNav.createEl("span", {
    text: `${year}年 ${monthNames[month]}`,
    cls: "calendar-title"
  });
  const nextMonthBtn = monthNav.createEl("button", { text: ">" });

// 快捷按钮组
  const quickBtnGroup = headerLeft.createEl("div", { cls: "quick-btn-group" });
  quickBtnGroup.style.cssText = "display: flex; gap: 0.8vw;";

// 添加工时按钮
  const addHourBtn = quickBtnGroup.createEl("button", { text: "添加工时" });
  addHourBtn.style.cssText = `
    padding: 0.3vw 0.8vw; min-height: 2.5vw; cursor: pointer; font-size: 1vw; 
    border-radius: 0.8vw; border: none; background: var(--interactive-accent); 
    color: white; transition: background 0.2s ease; height: clamp(20px, 3vw, 36px) !important;
  `;
  addHourBtn.addEventListener("click", addHourQuick);

// 添加收入按钮
  const addIncomeBtn = quickBtnGroup.createEl("button", { text: "添加收入" });
  addIncomeBtn.style.cssText = `
    padding: 0.3vw 0.8vw; min-height: 2.5vw; cursor: pointer; font-size: 1vw; 
    border-radius: 0.8vw; border: none; background: #2B60EC; 
    color: white; transition: background 0.2s ease; height: clamp(20px, 3vw, 36px) !important;
  `;
  addIncomeBtn.addEventListener("click", addIncomeQuick);

// 统计信息区域（包含今日、本周、本月）
  const statsContainer = header.createEl("div", { cls: "stats-container" });
  statsContainer.style.cssText = `
    flex: 1; display: flex; flex-wrap: wrap; gap: 1.5vw; 
    justify-content: flex-end; align-items: center;
  `;
  
// 今日状态
  const todayStatus = statsContainer.createEl("div", { cls: "today-status" });
  todayStatus.textContent = 
    `今日: ${todayRecord.todayTotalHour.toFixed(1)}h | ${todayRecord.todayTotalIncome}元`;
  
// 新增：本周收入
  const weekStatus = statsContainer.createEl("div", { cls: "week-status" });
  const weekStartStr = `${weekStats.start.getMonth() + 1}-${weekStats.start.getDate()}`;
  const weekEndStr = `${weekStats.end.getMonth() + 1}-${weekStats.end.getDate()}`;
  weekStatus.textContent = `本周: ${weekStats.total}元`;
  
// 新增：本月收入
  const monthStatus = statsContainer.createEl("div", { cls: "month-status" });
  monthStatus.textContent = `${month + 1}月: ${monthIncome}元`;

// 月份切换事件
  prevMonthBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar(currentDate);
  });
  nextMonthBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar(currentDate);
  });

  header.appendChild(headerLeft);

// 星期标题行
  const weekHeader = calendarRoot.createEl("div", { cls: "week-header" });
  ["周一", "周二", "周三", "周四", "周五", "周六", "周日"].forEach(weekDay => {
    weekHeader.createEl("div", { text: weekDay, cls: "week-day" });
  });

// 日历网格（每日卡片）
  const calendarGrid = calendarRoot.createEl("div", { cls: "calendar-grid" });

// 填充月初空白卡片
  for (let i = 0; i < firstDayMondayBased; i++) {
    calendarGrid.createEl("div", { cls: "day-card empty-card" });
  }

// 渲染每日卡片
  for (let dayCount = 1; dayCount <= daysInMonth; dayCount++) {
    const currentDayDate = new Date(year, month, dayCount);
    const unifiedDateKey = formatToDiaryFileName(currentDayDate);
    const currentDayFilePath = `${folderPath}/${unifiedDateKey}`;

// 创建卡片
    const dayCard = calendarGrid.createEl("div", { cls: "day-card" });
    const today = new Date();
// 标记今日卡片
    if (dayCount === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
      dayCard.classList.add("today-card");
    }

// 点击跳转：打开/创建日记
    dayCard.addEventListener("click", async (e) => {
      if (e.target.closest(".day-title-link")) return;
      e.preventDefault();
      const filePath = `${currentDayFilePath}.md`;
      const existingFile = app.vault.getAbstractFileByPath(filePath);
      if (existingFile) {
        await ensureProperties(existingFile);
        app.workspace.openLinkText(filePath, "", false);
      } else {
        try {
          const frontmatter = `---
时间:
收入:
---
`;
          await app.vault.create(filePath, frontmatter);
          app.workspace.openLinkText(filePath, "", false);
        } catch (error) {
          console.error("创建文件失败:", error);
          alert("创建日记文件失败，请检查文件夹权限");
        }
      }
    });

// 卡片内部结构
    const cardOverlay = dayCard.createEl("div", { cls: "day-overlay" });
    const dateTitleWrap = cardOverlay.createEl("div", { cls: "day-title-container" });
    const dateTitleLink = dateTitleWrap.createEl("a", { 
      text: String(dayCount), 
      href: "#", 
      cls: (hourContentMap[unifiedDateKey] || incomeContentMap[unifiedDateKey]) 
        ? "day-title-link has-content" 
        : "day-title-link" 
    });

// 日期链接点击事件
    dateTitleLink.addEventListener("click", async (e) => {
      e.preventDefault();
      const filePath = `${currentDayFilePath}.md`;
      const existingFile = app.vault.getAbstractFileByPath(filePath);
      if (existingFile) {
        await ensureProperties(existingFile);
        app.workspace.openLinkText(filePath, "", false);
      } else {
        try {
          const frontmatter = `---
时间:
收入:
---
`;
          await app.vault.create(filePath, frontmatter);
          app.workspace.openLinkText(filePath, "", false);
        } catch (error) {
          console.error("创建文件失败:", error);
          alert("创建日记文件失败，请检查文件夹权限");
        }
      }
    });

// 收入梯度背景
    const dayIncome = incomeContentMap[unifiedDateKey]?.total || 0;
    let targetColor = "";
    for (const gradient of INCOME_GRADIENTS) {
      if (dayIncome >= gradient.min && dayIncome < gradient.max) {
        targetColor = gradient.color;
        break;
      }
    }
    if (dayIncome > 0 && targetColor) {
      const greenWrapper = cardOverlay.createEl("div", { cls: "day-green-wrapper" });
      greenWrapper.style.height = "100%";
      greenWrapper.style.backgroundColor = targetColor;
    }

// 渲染工时文本
    if (hourContentMap[unifiedDateKey]) {
      const hourText = `${hourContentMap[unifiedDateKey].total.toFixed(1)}h`;
      const hourDiv = cardOverlay.createEl("div", { cls: "day-hour" });
      hourDiv.innerHTML = hourText;
    }
// 渲染收入文本
    if (incomeContentMap[unifiedDateKey]) {
      const incomeTotal = incomeContentMap[unifiedDateKey].total;
      const incomeText = `${incomeTotal}元`;
      const incomeDiv = cardOverlay.createEl("div", { cls: "day-income" });
      incomeDiv.innerHTML = incomeText;
    }
  }

// 日历样式（新增统计区域样式）
  const oldStyle = document.getElementById("calendar-style");
  if (oldStyle) oldStyle.remove();
  const style = document.createElement("style");
  style.id = "calendar-style";
  style.textContent = `
    /* 基础布局 */
    .my-calendar-root { margin: 1vw auto; text-align: center; max-width: 90vw; }
    .calendar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1vw; gap: 1vw; flex-wrap: wrap; font-size: 1vw; }
    .header-left { display: flex; align-items: center; gap: 1.5vw; flex-wrap: nowrap; }
    .month-navigation { display: flex; align-items: center; gap: 1vw; white-space: nowrap; }
    .month-navigation button { padding: 0.3vw 0.8vw; min-width: 2.5vw; min-height: 2.5vw; cursor: pointer; font-size: 1vw; border-radius: 0.8vw; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); transition: background 0.2s ease; height: clamp(20px, 3vw, 36px) !important; }
    .month-navigation button:hover { background: var(--background-primary); }
    .calendar-title { font-weight: 700; font-size: clamp(14px, 2vw, 18px); }
    
    /* 统计信息样式（新增） */
    .stats-container { color: var(--text-normal); }
    .today-status, .week-status, .month-status { 
      font-size: clamp(12px, 1.5vw, 16px) !important; 
      white-space: nowrap;
      padding: 0.3vw 0.5vw;
      border-radius: 0.5vw;
    }
    .week-status { background-color: rgba(40, 167, 69, 0.1); }
    .month-status { background-color: rgba(34, 139, 230, 0.1); }
    
    .quick-btn-group { display: flex; gap: 0.8vw; }
    .quick-btn-group button:hover { opacity: 0.9; }

    /* 星期行 */
    .week-header { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.8vw; margin-bottom: 0.8vw; }
    .week-day { text-align: center; font-weight: 600; padding: 0.5vw 0; font-size: clamp(12px, 1.5vw, 16px) !important; color: var(--text-muted); }

    /* 日期卡片网格 */
    .calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.8vw; }
    .day-card { border: 1px solid var(--background-modifier-border); border-radius: 1.2vw; height: 12vw; max-height: 150px; box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden; background: var(--background-secondary) !important; position: relative; transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer; }
    .day-card:hover { box-shadow: 0 0.5vw 1vw rgba(0,0,0,0.1); transform: translateY(-0.2vw); }
    .day-card.empty-card { border: none; background: transparent !important; cursor: default; }

    /* 卡片内部层级 */
    .day-overlay { position: absolute; inset: 0; width: 100%; height: 100%; box-sizing: border-box; }
    .day-title-container { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 3; pointer-events: none; }

    /* 日期链接样式 */
    .day-title-link { position: absolute; display: flex; justify-content: center; align-items: center; font-size: 3vw; font-weight: 700; color: var(--text-normal); opacity: 0.2; text-decoration: none; transition: color 0.2s, opacity 0.2s; width: 100%; height: 100%; pointer-events: auto; }
    .day-title-link.has-content { font-size: 1.8vw; top: 0; right: 0; left: auto; bottom: auto; justify-content: flex-end; align-items: flex-start; opacity: 1; color: white; width: auto; height: auto; padding: 0.3vw 0.6vw; background-color: rgba(80, 80, 80, 0.2); border-radius: 0 0 0 1vw; }
    .day-card.today-card .day-title-link.has-content { background-color: var(--interactive-accent); color: white !important}

    /* 背景样式 */
    .day-green-wrapper { position: absolute; bottom: 0; left: 0; width: 100%; z-index: 1; }

    .day-card.today-card .day-title-link {
     color: var(--interactive-accent) !important;
     opacity: 1; 
    }
    
    .day-card.today-card {
      border: 1px solid var(--interactive-accent) !important;
     }

    /* 工时样式 */
    .day-hour { 
      position: absolute; 
      top: 50%; 
      left: auto; 
      width: 80%; 
      margin: 0 auto; 
      left: 0; right: 0; 
      transform: translateY(-50%); 
      font-size: clamp(14px, 1.8vw, 18px);
      color: white; 
      text-align: center; 
      z-index: 2; 
      font-weight: 600;
      box-sizing: border-box; 
      padding: 0.2vw 1vw; 
      background: #2B60EC;
      border-radius: 0.5vw; 
    }

    /* 收入样式 */
    .day-income { 
      position: absolute; 
      top: 68%; 
      left: auto; 
      width: 80%; 
      margin: 0 auto; 
      left: 0; right: 0; 
      font-size: clamp(14px, 1.8vw, 18px);
      color: white; 
      text-align: center; 
      z-index: 2; 
      font-weight: 800;
      box-sizing: border-box; 
      padding: 0.2vw 0.5vw; 
      background: #E84D3B;
      border-radius: 0.5vw; 
    }

    /* 响应式适配 */
    @media (max-width: 768px) {
      .day-card { height: 15vw; }
      .day-title-link.has-content { font-size: 2.5vw; padding: 0.2vw 0.4vw; }
      .day-hour, .day-income { font-size: clamp(12px, 1.5vw, 16px); }
      .day-income { top: 70%; }
      .quick-btn-group button { font-size: clamp(10px, 1.2vw, 14px) !important; padding: 0.3vw 0.6vw; }
      .calendar-title { font-size: clamp(12px, 1.8vw, 16px); }
      .stats-container { justify-content: center; width: 100%; }
    }
  `;
  document.head.appendChild(style);
}

// 初始渲染当前月份日历
renderCalendar(currentDate);
```




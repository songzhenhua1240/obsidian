---
tags:
  - flow
---

```dataviewjs
// === DataviewJS 宸ユ椂鏀跺叆鏃ュ巻鑴氭湰锛堝甫鍛�/鏈堢粺璁★級 ===
let currentDate = new Date();

// 鏍稿績閰嶇疆锛堝彲鎸夐渶淇敼锛�
const HOUR_PROPERTY = "宸ユ椂";       // 宸ユ椂灞炴€у悕
const INCOME_PROPERTY = "鏀跺叆";     // 鏀跺叆灞炴€у悕
const folderPath = "01-鐢熸椿绠＄悊/鏃ヨ"; // 鏃ヨ璺緞
const HOURLY_WAGE = 150; // 1宸ユ椂瀵瑰簲鐨勯噾棰濓紝鍙慨鏀�
// 鏀跺叆姊害瀵瑰簲鐨勭豢鑹叉繁搴�
const INCOME_GRADIENTS = [
  { min: 0, max: 100, color: "rgba(40, 167, 69, 0.3)" },  // 0-100鍏冿細鏈€娴呯豢
  { min: 100, max: 500, color: "rgba(40, 167, 69, 0.5)" }, // 100-500鍏冿細涓祬缁�
  { min: 500, max: 1000, color: "rgba(40, 167, 69, 0.7)" },// 500-1000鍏冿細涓繁缁�
  { min: 1000, max: Infinity, color: "rgba(40, 167, 69, 0.9)" }// 1000鍏冧互涓婏細鏈€娣辩豢
];
const rootStyles = getComputedStyle(document.documentElement);
const normalizedFolderPath = folderPath.replace(/^\/+|\/+$/g, "");

// --- 杈呭姪鍑芥暟锛氭棩鏈熻В鏋愪笌鏍煎紡鍖� ---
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

// --- 杈呭姪鍑芥暟锛氬姞杞藉伐鏃�/鏀跺叆鏁版嵁 ---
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
        text: validValues.join("銆�"),
        total: validValues.reduce((sum, v) => sum + v, 0) // 姹傚拰缁撴灉
      };
    }
  }
  return propertyContentMap;
}

// --- 鏂板锛氳绠楀懆鏀跺叆 ---
function calculateWeekIncome(incomeMap, targetDate) {
  // 澶嶅埗鏃ユ湡瀵硅薄閬垮厤淇敼鍘熷璞�
  const date = new Date(targetDate);
  // 璁＄畻鏈懆涓€鐨勬棩鏈燂紙鍛ㄤ竴涓轰竴鍛ㄧ涓€澶╋級
  const day = date.getDay() || 7; // 杞崲涓哄懆涓€涓�1锛屽懆鏃ヤ负7
  const monday = new Date(date);
  monday.setDate(date.getDate() - (day - 1));
  
  // 璁＄畻鏈懆鏃ョ殑鏃ユ湡
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  let weekIncome = 0;
  const current = new Date(monday);
  
  // 閬嶅巻鏈懆鎵€鏈夋棩鏈熷苟绱姞鏀跺叆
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

// --- 鏂板锛氳绠楁湀鏀跺叆 ---
function calculateMonthIncome(incomeMap, year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let monthIncome = 0;
  
  // 閬嶅巻鏈湀鎵€鏈夋棩鏈熷苟绱姞鏀跺叆
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateKey = formatToDiaryFileName(date);
    if (incomeMap[dateKey]) {
      monthIncome += incomeMap[dateKey].total;
    }
  }
  
  return monthIncome;
}

// --- 杈呭姪鍑芥暟锛氳绠椾粖鏃ユ暟鎹� ---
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

  // 浠婃棩宸ユ椂澶勭悊
  let hourRaw = todayPage?.[HOUR_PROPERTY] || [];
  const hourList = Array.isArray(hourRaw) ? hourRaw : [hourRaw];
  const validHourList = hourList.filter(item => 
    item != null && !isNaN(Number(item))
  ).map(Number);
  const todayTotalHour = validHourList.reduce((sum, item) => sum + item, 0);
  const hourContent = validHourList.length > 0 ? validHourList.join("銆�") : "鏃�";

  // 浠婃棩鏀跺叆澶勭悊
  let incomeRaw = todayPage?.[INCOME_PROPERTY] || [];
  const incomeList = Array.isArray(incomeRaw) ? incomeRaw : [incomeRaw];
  const validIncomeList = incomeList.filter(item => 
    item != null && !isNaN(Number(item))
  ).map(Number);
  const todayTotalIncome = validIncomeList.reduce((sum, item) => sum + item, 0);
  const incomeContent = validIncomeList.length > 0 ? validIncomeList.join("銆�") : "鏃�";


  return {
    todayTotalHour, hourContent,
    todayTotalIncome, incomeContent,
    maxIncome: 1000
  };
}

// --- 杈呭姪鍑芥暟锛氱‘淇濇枃浠舵湁宸ユ椂鍜屾敹鍏ュ睘鎬� ---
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

  // 妫€鏌ユ槸鍚﹀凡鏈夊睘鎬�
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

// --- 鏍稿績鍑芥暟锛氬垱寤鸿緭鍏ユ寮圭獥 ---
function createInputModal(title, placeholder, confirmCallback) {
  // 鍒涘缓寮圭獥瀹瑰櫒锛堥伄缃╁眰锛�
  const modalOverlay = document.createElement("div");
  modalOverlay.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.5); z-index: 9999; display: flex;
    justify-content: center; align-items: center;
  `;

  // 鍒涘缓寮圭獥涓讳綋
  const modal = document.createElement("div");
  modal.style.cssText = `
    background: var(--background-primary); border-radius: 12px;
    padding: 24px; width: 90%; max-width: 400px; box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  `;

  // 寮圭獥鏍囬
  const modalTitle = document.createElement("h3");
  modalTitle.style.cssText = `
    margin: 0 0 16px 0; color: var(--text-normal); font-size: 18px;
    text-align: center;
  `;
  modalTitle.textContent = title;

  // 杈撳叆妗�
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

  // 鎸夐挳瀹瑰櫒
  const buttonContainer = document.createElement("div");
  buttonContainer.style.cssText = `
    display: flex; gap: 12px; justify-content: center;
  `;

  // 鍙栨秷鎸夐挳
  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "鍙栨秷";
  cancelBtn.style.cssText = `
    padding: 10px 24px; border-radius: 8px; border: 1px solid var(--background-modifier-border);
    background: var(--background-secondary); color: var(--text-normal); cursor: pointer;
    font-size: 16px; transition: background 0.2s;
  `;
  cancelBtn.addEventListener("click", () => {
    document.body.removeChild(modalOverlay);
  });

  // 纭鎸夐挳
  const confirmBtn = document.createElement("button");
  confirmBtn.textContent = "纭";
  confirmBtn.style.cssText = `
    padding: 10px 24px; border-radius: 8px; border: none;
    background: var(--interactive-accent); color: white; cursor: pointer;
    font-size: 16px; transition: background 0.2s;
  `;
  confirmBtn.addEventListener("click", async () => {
    const inputValue = parseFloat(input.value.trim());
    if (isNaN(inputValue) || inputValue < 0) {
      alert("璇疯緭鍏ユ湁鏁堢殑闈炶礋鏁板€硷紒");
      return;
    }
    await confirmCallback(inputValue);
    document.body.removeChild(modalOverlay);
    renderCalendar(currentDate);
  });

  // 缁勮寮圭獥
  buttonContainer.appendChild(cancelBtn);
  buttonContainer.appendChild(confirmBtn);
  modal.appendChild(modalTitle);
  modal.appendChild(input);
  modal.appendChild(buttonContainer);
  modalOverlay.appendChild(modal);
  document.body.appendChild(modalOverlay);

  input.focus();
}

// --- 鏍稿績鍑芥暟锛氭洿鏂颁粖鏃ユ棩璁扮殑宸ユ椂/鏀跺叆鏁版嵁锛堝浐瀹氫负鏇挎崲妯″紡锛�---
async function updateTodayProperty(propertyKey, value) {
  const today = new Date();
  const todayFileName = formatToDiaryFileName(today);
  const todayFilePath = `${normalizedFolderPath}/${todayFileName}.md`;
  
  // 纭繚浠婃棩鏃ヨ瀛樺湪涓旀湁瀵瑰簲灞炴€�
  let todayFile = app.vault.getAbstractFileByPath(todayFilePath);
  if (!todayFile) {
    const frontmatter = `---
${HOUR_PROPERTY}: 
${INCOME_PROPERTY}: 
---
`;
    todayFile = await app.vault.create(todayFilePath, frontmatter);
  } else {
    await ensureProperties(todayFile);
  }

  // 璇诲彇鏃ヨ鍐呭骞惰В鏋恌rontmatter
  let content = await app.vault.read(todayFile);
  const frontmatterStartIndex = content.indexOf('---');
  const frontmatterEndIndex = content.indexOf('---', frontmatterStartIndex + 3);
  if (frontmatterStartIndex === -1 || frontmatterEndIndex === -1) {
    alert("鏃ヨ鏍煎紡寮傚父锛屾棤娉曟洿鏂版暟鎹紒");
    return;
  }

  // 鎻愬彇frontmatter鍐呭骞跺垎鍓蹭负琛�
  const frontmatterContent = content.substring(frontmatterStartIndex, frontmatterEndIndex + 3);
  const bodyContent = content.substring(frontmatterEndIndex + 3);
  const frontmatterLines = frontmatterContent.split('\n').filter(line => line.trim() !== '');

  // 鏌ユ壘骞舵洿鏂扮洰鏍囧睘鎬э紙鍥哄畾涓烘浛鎹㈡ā寮忥級
  let propertyUpdated = false;
  const updatedLines = frontmatterLines.map(line => {
    if (line.trim().startsWith(`${propertyKey}:`)) {
      propertyUpdated = true;
      // 鐩存帴鏇挎崲鍘熸湁鍊硷紝鏃犺拷鍔犻€昏緫
      return `${propertyKey}: ${value}`;
    }
    return line;
  });

  if (!propertyUpdated) {
    updatedLines.splice(-1, 0, `${propertyKey}: ${value}`);
  }

  // 閲嶇粍鍐呭骞跺啓鍥炴枃浠�
  const newContent = updatedLines.join('\n') + bodyContent;
  await app.vault.modify(todayFile, newContent);
}

// --- 鏍稿績鍑芥暟锛氬揩鎹锋坊鍔犲伐鏃讹紙鑷姩璁＄畻鏀跺叆锛屾浛鎹㈡ā寮忥級---
async function addHourQuick() {
  createInputModal(
    `蹇嵎娣诲姞宸ユ椂锛�1宸ユ椂=${HOURLY_WAGE}鍏冿級`, 
    "璇疯緭鍏ュ伐鏃讹紙鏀寔灏忔暟锛屽1.5锛�", 
    async (hourValue) => {
      // 娣诲姞宸ユ椂锛堟浛鎹㈡ā寮忥級
      await updateTodayProperty(HOUR_PROPERTY, hourValue);
      // 鑷姩璁＄畻鏀跺叆骞舵坊鍔狅紙鏇挎崲妯″紡锛�
      const incomeValue = (hourValue * HOURLY_WAGE).toFixed(2);
      await updateTodayProperty(INCOME_PROPERTY, incomeValue);
    }
  );
}

// --- 鏍稿績鍑芥暟锛氬揩鎹锋坊鍔犳敹鍏ワ紙鐩存帴杈撳叆锛屾浛鎹㈡ā寮忥級---
async function addIncomeQuick() {
  createInputModal(
    "蹇嵎娣诲姞鏀跺叆", 
    "璇疯緭鍏ユ敹鍏ラ噾棰濓紙鍏冿紝鏀寔灏忔暟锛�", 
    async (incomeValue) => {
      // 娣诲姞鏀跺叆锛堟浛鎹㈡ā寮忥級
      await updateTodayProperty(INCOME_PROPERTY, incomeValue.toFixed(2));
    }
  );
}

// --- 涓诲嚱鏁帮細娓叉煋鏃ュ巻 ---
async function renderCalendar(targetDate) {
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  const monthNames = ["涓€鏈�","浜屾湀","涓夋湀","鍥涙湀","浜旀湀","鍏湀","涓冩湀","鍏湀","涔濇湀","鍗佹湀","鍗佷竴鏈�","鍗佷簩鏈�"];
  
  // 鏃ュ巻缃戞牸鍙傛暟
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const firstDayMondayBased = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // 鍔犺浇鏁版嵁
  const hourContentMap = await loadPropertyContent(HOUR_PROPERTY);
  const incomeContentMap = await loadPropertyContent(INCOME_PROPERTY);
  const todayRecord = await checkTodayRecord();
  
  // 鏂板锛氳绠楀懆鏀跺叆鍜屾湀鏀跺叆
  const weekStats = calculateWeekIncome(incomeContentMap, new Date());
  const monthIncome = calculateMonthIncome(incomeContentMap, year, month);

  // 绉婚櫎鏃ф棩鍘�
  const oldCalendar = document.querySelector(".my-calendar-root");
  if (oldCalendar) oldCalendar.remove();
  const calendarRoot = dv.el("div", null, { cls: "my-calendar-root" });

  // 鏃ュ巻澶撮儴
  const header = calendarRoot.createEl("div", { cls: "calendar-header" });
  
  // 鏈堜唤瀵艰埅 + 蹇嵎鎸夐挳瀹瑰櫒
  const headerLeft = header.createEl("div", { cls: "header-left" });
  headerLeft.style.cssText = "display: flex; align-items: center; gap: 1.5vw; flex-wrap: nowrap;";

  // 鏈堜唤瀵艰埅
  const monthNav = headerLeft.createEl("div", { cls: "month-navigation" });
  const prevMonthBtn = monthNav.createEl("button", { text: "<" });
  const calendarTitle = monthNav.createEl("span", { 
    text: `${year}骞� ${monthNames[month]}`, 
    cls: "calendar-title" 
  });
  const nextMonthBtn = monthNav.createEl("button", { text: ">" });

  // 蹇嵎鎸夐挳缁�
  const quickBtnGroup = headerLeft.createEl("div", { cls: "quick-btn-group" });
  quickBtnGroup.style.cssText = "display: flex; gap: 0.8vw;";

  // 娣诲姞宸ユ椂鎸夐挳
  const addHourBtn = quickBtnGroup.createEl("button", { text: "娣诲姞宸ユ椂" });
  addHourBtn.style.cssText = `
    padding: 0.3vw 0.8vw; min-height: 2.5vw; cursor: pointer; font-size: 1vw; 
    border-radius: 0.8vw; border: none; background: var(--interactive-accent); 
    color: white; transition: background 0.2s ease; height: clamp(20px, 3vw, 36px) !important;
  `;
  addHourBtn.addEventListener("click", addHourQuick);

  // 娣诲姞鏀跺叆鎸夐挳
  const addIncomeBtn = quickBtnGroup.createEl("button", { text: "娣诲姞鏀跺叆" });
  addIncomeBtn.style.cssText = `
    padding: 0.3vw 0.8vw; min-height: 2.5vw; cursor: pointer; font-size: 1vw; 
    border-radius: 0.8vw; border: none; background: #2B60EC; 
    color: white; transition: background 0.2s ease; height: clamp(20px, 3vw, 36px) !important;
  `;
  addIncomeBtn.addEventListener("click", addIncomeQuick);

  // 缁熻淇℃伅鍖哄煙锛堝寘鍚粖鏃ャ€佹湰鍛ㄣ€佹湰鏈堬級
  const statsContainer = header.createEl("div", { cls: "stats-container" });
  statsContainer.style.cssText = `
    flex: 1; display: flex; flex-wrap: wrap; gap: 1.5vw; 
    justify-content: flex-end; align-items: center;
  `;
  
  // 浠婃棩鐘舵€�
  const todayStatus = statsContainer.createEl("div", { cls: "today-status" });
  todayStatus.textContent = 
    `浠婃棩锛�${todayRecord.todayTotalHour.toFixed(1)}h | ${todayRecord.todayTotalIncome}鍏僠;
  
  // 鏂板锛氭湰鍛ㄦ敹鍏�
  const weekStatus = statsContainer.createEl("div", { cls: "week-status" });
  const weekStartStr = `${weekStats.start.getMonth() + 1}-${weekStats.start.getDate()}`;
  const weekEndStr = `${weekStats.end.getMonth() + 1}-${weekStats.end.getDate()}`;
  weekStatus.textContent = `鏈懆锛�${weekStats.total}鍏僠;
  
  // 鏂板锛氭湰鏈堟敹鍏�
  const monthStatus = statsContainer.createEl("div", { cls: "month-status" });
  monthStatus.textContent = `${month + 1}鏈堬細${monthIncome}鍏僠;

  // 鏈堜唤鍒囨崲浜嬩欢
  prevMonthBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar(currentDate);
  });
  nextMonthBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar(currentDate);
  });

  header.appendChild(headerLeft);

  // 鏄熸湡鏍囬鏍�
  const weekHeader = calendarRoot.createEl("div", { cls: "week-header" });
  ["鍛ㄤ竴", "鍛ㄤ簩", "鍛ㄤ笁", "鍛ㄥ洓", "鍛ㄤ簲", "鍛ㄥ叚", "鍛ㄦ棩"].forEach(weekDay => {
    weekHeader.createEl("div", { text: weekDay, cls: "week-day" });
  });

  // 鏃ュ巻缃戞牸锛堟瘡鏃ュ崱鐗囷級
  const calendarGrid = calendarRoot.createEl("div", { cls: "calendar-grid" });

  // 濉厖鏈堝垵绌虹櫧鍗＄墖
  for (let i = 0; i < firstDayMondayBased; i++) {
    calendarGrid.createEl("div", { cls: "day-card empty-card" });
  }

  // 娓叉煋姣忔棩鍗＄墖
  for (let dayCount = 1; dayCount <= daysInMonth; dayCount++) {
    const currentDayDate = new Date(year, month, dayCount);
    const unifiedDateKey = formatToDiaryFileName(currentDayDate);
    const currentDayFilePath = `${folderPath}/${unifiedDateKey}`;

    // 鍒涘缓鍗＄墖
    const dayCard = calendarGrid.createEl("div", { cls: "day-card" });
    const today = new Date();
    // 鏍囪浠婃棩鍗＄墖
    if (dayCount === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
      dayCard.classList.add("today-card");
    }

    // 鐐瑰嚮璺宠浆锛氭墦寮€/鍒涘缓鏃ヨ
    dayCard.addEventListener("click", async (e) => {
      if (e.target.closest(".day-title-link")) return;
      e.preventDefault();
      const filePath = `${currentDayFilePath}.md`;
      const existingFile = app.vault.getAbstractFileByPath(filePath);
      if (existingFile) {
        await ensureProperties(existingFile);
        app.workspace.openLinkText(filePath, "", false);
      } else {
        const frontmatter = `---
宸ユ椂: 
鏀跺叆: 
---
`;
        await app.vault.create(filePath, frontmatter);
        app.workspace.openLinkText(filePath, "", false);
      }
    });

    // 鍗＄墖鍐呴儴缁撴瀯
    const cardOverlay = dayCard.createEl("div", { cls: "day-overlay" });
    const dateTitleWrap = cardOverlay.createEl("div", { cls: "day-title-container" });
    const dateTitleLink = dateTitleWrap.createEl("a", { 
      text: String(dayCount), 
      href: "#", 
      cls: (hourContentMap[unifiedDateKey] || incomeContentMap[unifiedDateKey]) 
        ? "day-title-link has-content" 
        : "day-title-link" 
    });

    // 鏃ユ湡閾炬帴鐐瑰嚮浜嬩欢
    dateTitleLink.addEventListener("click", async (e) => {
      e.preventDefault();
      const filePath = `${currentDayFilePath}.md`;
      const existingFile = app.vault.getAbstractFileByPath(filePath);
      if (existingFile) {
        await ensureProperties(existingFile);
        app.workspace.openLinkText(filePath, "", false);
      } else {
        const frontmatter = `---
宸ユ椂: 
鏀跺叆: 
---
`;
        await app.vault.create(filePath, frontmatter);
        app.workspace.openLinkText(filePath, "", false);
      }
    });

    // 鏀跺叆姊害鑳屾櫙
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

    // 娓叉煋宸ユ椂鏂囨湰
    if (hourContentMap[unifiedDateKey]) {
      const hourText = `${hourContentMap[unifiedDateKey].total.toFixed(1)}h`;
      const hourDiv = cardOverlay.createEl("div", { cls: "day-hour" });
      hourDiv.innerHTML = hourText;
    }
    // 娓叉煋鏀跺叆鏂囨湰
    if (incomeContentMap[unifiedDateKey]) {
      const incomeTotal = incomeContentMap[unifiedDateKey].total;
      const incomeText = `${incomeTotal}鍏僠;
      const incomeDiv = cardOverlay.createEl("div", { cls: "day-income" });
      incomeDiv.innerHTML = incomeText;
    }
  }

  // 鏃ュ巻鏍峰紡锛堟柊澧炵粺璁″尯鍩熸牱寮忥級
  const oldStyle = document.getElementById("calendar-style");
  if (oldStyle) oldStyle.remove();
  const style = document.createElement("style");
  style.id = "calendar-style";
  style.textContent = `
    /* 鍩虹甯冨眬 */
    .my-calendar-root { margin: 1vw auto; text-align: center; max-width: 90vw; }
    .calendar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1vw; gap: 1vw; flex-wrap: wrap; font-size: 1vw; }
    .header-left { display: flex; align-items: center; gap: 1.5vw; flex-wrap: nowrap; }
    .month-navigation { display: flex; align-items: center; gap: 1vw; white-space: nowrap; }
    .month-navigation button { padding: 0.3vw 0.8vw; min-width: 2.5vw; min-height: 2.5vw; cursor: pointer; font-size: 1vw; border-radius: 0.8vw; border: 1px solid var(--background-modifier-border); background: var(--background-secondary); transition: background 0.2s ease; height: clamp(20px, 3vw, 36px) !important; }
    .month-navigation button:hover { background: var(--background-primary); }
    .calendar-title { font-weight: 700; font-size: clamp(14px, 2vw, 18px); }
    
    /* 缁熻淇℃伅鏍峰紡锛堟柊澧烇級 */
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

    /* 鏄熸湡鏍� */
    .week-header { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.8vw; margin-bottom: 0.8vw; }
    .week-day { text-align: center; font-weight: 600; padding: 0.5vw 0; font-size: clamp(12px, 1.5vw, 16px) !important; color: var(--text-muted); }

    /* 鏃ユ湡鍗＄墖缃戞牸 */
    .calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.8vw; }
    .day-card { border: 1px solid var(--background-modifier-border); border-radius: 1.2vw; height: 12vw; max-height: 150px; box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden; background: var(--background-secondary) !important; position: relative; transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer; }
    .day-card:hover { box-shadow: 0 0.5vw 1vw rgba(0,0,0,0.1); transform: translateY(-0.2vw); }
    .day-card.empty-card { border: none; background: transparent !important; cursor: default; }

    /* 鍗＄墖鍐呴儴灞傜骇 */
    .day-overlay { position: absolute; inset: 0; width: 100%; height: 100%; box-sizing: border-box; }
    .day-title-container { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 3; pointer-events: none; }

    /* 鏃ユ湡閾炬帴鏍峰紡 */
    .day-title-link { position: absolute; display: flex; justify-content: center; align-items: center; font-size: 3vw; font-weight: 700; color: var(--text-normal); opacity: 0.2; text-decoration: none; transition: color 0.2s, opacity 0.2s; width: 100%; height: 100%; pointer-events: auto; }
    .day-title-link.has-content { font-size: 1.8vw; top: 0; right: 0; left: auto; bottom: auto; justify-content: flex-end; align-items: flex-start; opacity: 1; color: white; width: auto; height: auto; padding: 0.3vw 0.6vw; background-color: rgba(80, 80, 80, 0.2); border-radius: 0 0 0 1vw; }
    .day-card.today-card .day-title-link.has-content { background-color: var(--interactive-accent); color: white !important}

    /* 鑳屾櫙鏍峰紡 */
    .day-green-wrapper { position: absolute; bottom: 0; left: 0; width: 100%; z-index: 1; }

    .day-card.today-card .day-title-link {
     color: var(--interactive-accent) !important;
     opacity: 1; 
    }
    
    .day-card.today-card {
      border: 1px solid var(--interactive-accent) !important;
     }

    /* 宸ユ椂鏍峰紡 */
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

    /* 鏀跺叆鏍峰紡 */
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

    /* 鍝嶅簲寮忛€傞厤 */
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

// 鍒濆娓叉煋褰撳墠鏈堟棩鍘�
renderCalendar(currentDate);
```
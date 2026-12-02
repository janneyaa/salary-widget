// ============= 状态 =============
let config = null;
let monthWorkdays = 0;
let pastWorkdaysThisMonth = 0;
let todayIsWorkday = false;
let lastRefreshDate = null;

// ============= 工具 =============
function parseHM(hm) {
  const [h, m] = hm.split(':').map(Number);
  return { h, m };
}

function toSeconds(hm) {
  const { h, m } = parseHM(hm);
  return h * 3600 + m * 60;
}

function nowSecondsOfDay(d = new Date()) {
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000;
}

function fmtMoney(n, decimals = 2) {
  if (!isFinite(n)) return '¥0.00';
  const sign = n < 0 ? '-' : '';
  n = Math.abs(n);
  return `${sign}¥${n.toFixed(decimals)}`;
}

// 格式化时长（秒）为 "Xh Ym" 或 "Ym"
function fmtDuration(seconds) {
  if (seconds < 0 || !isFinite(seconds)) return '—';
  if (seconds < 60) return '<1m';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// ============= 核心计算 =============
function getDailyWorkSeconds() {
  const workDuration = toSeconds(config.workEnd) - toSeconds(config.workStart);
  const lunchDuration = toSeconds(config.lunchEnd) - toSeconds(config.lunchStart);
  return workDuration - lunchDuration;
}

function getDailySalary() {
  if (monthWorkdays === 0) return 0;
  return config.monthlySalary / monthWorkdays;
}

function getSecondSalary() {
  const dws = getDailyWorkSeconds();
  if (dws <= 0) return 0;
  return getDailySalary() / dws;
}

function getTodayEarned(now = new Date()) {
  if (!todayIsWorkday) return 0;

  const nowSec = nowSecondsOfDay(now);
  const workStartSec = toSeconds(config.workStart);
  const workEndSec = toSeconds(config.workEnd);
  const lunchStartSec = toSeconds(config.lunchStart);
  const lunchEndSec = toSeconds(config.lunchEnd);

  // 还没上班
  if (nowSec < workStartSec) return 0;

  // 已下班
  if (nowSec >= workEndSec) return getDailySalary();

  const secSalary = getSecondSalary();

  // 在午休区间
  if (nowSec >= lunchStartSec && nowSec < lunchEndSec) {
    const workedSec = lunchStartSec - workStartSec;
    return secSalary * workedSec;
  }

  // 午休前
  if (nowSec < lunchStartSec) {
    return secSalary * (nowSec - workStartSec);
  }

  // 午休后
  const morningWorked = lunchStartSec - workStartSec;
  const afternoonWorked = nowSec - lunchEndSec;
  return secSalary * (morningWorked + afternoonWorked);
}

function getMonthEarned(now = new Date()) {
  const dailySalary = getDailySalary();
  return pastWorkdaysThisMonth * dailySalary + getTodayEarned(now);
}

// 今天已工作秒数（扣除午休）
function getTodayWorkedSeconds(now = new Date()) {
  if (!todayIsWorkday) return 0;
  const nowSec = nowSecondsOfDay(now);
  const workStartSec = toSeconds(config.workStart);
  const workEndSec = toSeconds(config.workEnd);
  const lunchStartSec = toSeconds(config.lunchStart);
  const lunchEndSec = toSeconds(config.lunchEnd);

  if (nowSec < workStartSec) return 0;
  if (nowSec >= workEndSec) return getDailyWorkSeconds();

  if (nowSec >= lunchStartSec && nowSec < lunchEndSec) {
    return lunchStartSec - workStartSec;
  }
  if (nowSec < lunchStartSec) {
    return nowSec - workStartSec;
  }
  return (lunchStartSec - workStartSec) + (nowSec - lunchEndSec);
}

// 距下班还有多少秒（含剩余的午休）
function getRemainWorkSeconds(now = new Date()) {
  if (!todayIsWorkday) return 0;
  const nowSec = nowSecondsOfDay(now);
  const workStartSec = toSeconds(config.workStart);
  const workEndSec = toSeconds(config.workEnd);
  const lunchStartSec = toSeconds(config.lunchStart);
  const lunchEndSec = toSeconds(config.lunchEnd);
  const lunchDuration = lunchEndSec - lunchStartSec;

  if (nowSec < workStartSec) return getDailyWorkSeconds();
  if (nowSec >= workEndSec) return 0;

  // 现在在午休前
  if (nowSec < lunchStartSec) {
    return (workEndSec - nowSec) - lunchDuration;
  }
  // 现在在午休中
  if (nowSec < lunchEndSec) {
    return workEndSec - lunchEndSec;
  }
  // 现在在午休后
  return workEndSec - nowSec;
}

function getStatus(now = new Date()) {
  if (!todayIsWorkday) return '今天不上班 🎉';

  const nowSec = nowSecondsOfDay(now);
  const workStartSec = toSeconds(config.workStart);
  const workEndSec = toSeconds(config.workEnd);
  const lunchStartSec = toSeconds(config.lunchStart);
  const lunchEndSec = toSeconds(config.lunchEnd);

  if (nowSec < workStartSec) return `${config.workStart} 上班`;
  if (nowSec >= workEndSec) return '今天下班啦 ✨';
  if (nowSec >= lunchStartSec && nowSec < lunchEndSec) return '午休中 🍱';
  return `时薪 ${fmtMoney(getSecondSalary() * 3600, 2)}/h`;
}

// ============= 节假日数据刷新 =============
async function refreshDateContext() {
  const now = new Date();
  const dateStr = HolidayAPI.formatDate(now);

  if (lastRefreshDate === dateStr) return;
  lastRefreshDate = dateStr;

  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  [monthWorkdays, pastWorkdaysThisMonth, todayIsWorkday] = await Promise.all([
    HolidayAPI.countWorkdaysInMonth(y, m),
    HolidayAPI.countPastWorkdays(y, m, d),
    HolidayAPI.isWorkday(now),
  ]);
}

// ============= 渲染循环 =============
function render() {
  if (!config) return;

  const now = new Date();
  const today = getTodayEarned(now);
  const month = getMonthEarned(now);

  document.getElementById('todayAmount').textContent = fmtMoney(today, 2);
  document.getElementById('monthAmount').textContent = fmtMoney(month, 2);
  document.getElementById('status').textContent = getStatus(now);

  // 时间 + 工作日信息
  document.getElementById('workedTime').textContent = todayIsWorkday
    ? fmtDuration(getTodayWorkedSeconds(now))
    : '休息日';
  document.getElementById('remainTime').textContent = todayIsWorkday
    ? fmtDuration(getRemainWorkSeconds(now))
    : '—';

  // 本月：已工作 = 过去的工作日 + (今天是工作日且已过上班时间 ? 1 : 0)
  const todayCounted = todayIsWorkday && nowSecondsOfDay(now) >= toSeconds(config.workStart) ? 1 : 0;
  const monthWorked = pastWorkdaysThisMonth + todayCounted;
  const monthRemain = Math.max(0, monthWorkdays - monthWorked);
  document.getElementById('monthWorkedDays').textContent = `${monthWorked}天`;
  document.getElementById('monthRemainDays').textContent = `${monthRemain}天`;

  // ========== 动画触发 ==========
  triggerAnimations(today);
}

// ============= 动画系统 =============
const BILL_EMOJIS = ['💵', '💰'];
let lastWholeYuan = -1;
let lastHundred = -1;
let paydayFired = false;  // 今天是否已触发过"下班撒花"
let lastPaydayDate = null;

function pickBill() {
  return BILL_EMOJIS[Math.floor(Math.random() * BILL_EMOJIS.length)];
}

// 单张掉落（从顶部中间）
function dropBill(options = {}) {
  const fx = document.getElementById('fxLayer');
  const bill = document.createElement('div');
  bill.className = 'bill' + (options.big ? ' big' : '');
  bill.textContent = pickBill();
  const widgetWidth = fx.clientWidth || 240;
  const centerOffset = widgetWidth / 2 - 10;
  const jitter = (Math.random() - 0.5) * 60;  // ±30px
  bill.style.left = (centerOffset + jitter + (options.offsetX || 0)) + 'px';
  bill.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
  fx.appendChild(bill);
  setTimeout(() => bill.remove(), 2000);
}

// 钞票雨（多张错落掉落 + 覆盖全宽）
function dropBillRain(count = 20) {
  const fx = document.getElementById('fxLayer');
  const widgetWidth = fx.clientWidth || 240;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const bill = document.createElement('div');
      bill.className = 'bill' + (Math.random() > 0.5 ? ' big' : '');
      bill.textContent = pickBill();
      bill.style.left = (Math.random() * (widgetWidth - 20)) + 'px';
      bill.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      bill.style.animationDuration = (1.4 + Math.random() * 0.8) + 's';
      fx.appendChild(bill);
      setTimeout(() => bill.remove(), 2500);
    }, i * 40);
  }
}

// 烟花式爆炸（从中心向外喷射）
function fireworkBills(count = 40) {
  const fx = document.getElementById('fxLayer');
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const bill = document.createElement('div');
      bill.className = 'bill firework' + (Math.random() > 0.3 ? ' big' : '');
      bill.textContent = pickBill();
      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 100;
      bill.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
      bill.style.setProperty('--dy', Math.sin(angle) * distance + 'px');
      bill.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      fx.appendChild(bill);
      setTimeout(() => bill.remove(), 1600);
    }, i * 25);
  }
}

// 数字脉冲
function pulseAmount() {
  const el = document.getElementById('todayAmount');
  el.classList.remove('pulse');
  void el.offsetWidth; // 强制重排以重启动画
  el.classList.add('pulse');
  setTimeout(() => el.classList.remove('pulse'), 500);
}

// 窗口震动
function shakeWidget() {
  const el = document.getElementById('widget');
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
  setTimeout(() => el.classList.remove('shake'), 500);
}

// 到账卡片
function showPaydayCard(amount) {
  const card = document.getElementById('paydayCard');
  document.getElementById('paydayAmount').textContent = '¥' + amount.toFixed(2);
  card.classList.remove('hidden');
  setTimeout(() => card.classList.add('hidden'), 4000);
}

// 动画触发器
function triggerAnimations(today) {
  const wholeYuan = Math.floor(today);
  const hundred = Math.floor(today / 100);

  // 每 +1 元：连掉 3 张（更有爽感）
  if (wholeYuan > lastWholeYuan && lastWholeYuan >= 0) {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => dropBill(), i * 120);
    }
  }

  // 每 +100 元：钞票雨（20 张）+ 数字脉冲
  if (hundred > lastHundred && lastHundred >= 0) {
    dropBillRain(20);
    pulseAmount();
  }

  // 下班时刻（或下班后首次打开）
  const now = new Date();
  const todayKey = HolidayAPI.formatDate(now);
  const nowSec = nowSecondsOfDay(now);
  const workEndSec = toSeconds(config.workEnd);
  const isAfterWork = todayIsWorkday && nowSec >= workEndSec;

  if (isAfterWork && lastPaydayDate !== todayKey) {
    lastPaydayDate = todayKey;
    const earned = getDailySalary();
    fireworkBills(40);
    shakeWidget();
    setTimeout(() => showPaydayCard(earned), 300);
  }

  lastWholeYuan = wholeYuan;
  lastHundred = hundred;
}

// ============= 配置视图 =============
const MAIN_SIZE = { width: 240, height: 180 };
const CONFIG_SIZE = { width: 260, height: 260 };

function showMainView() {
  document.getElementById('mainView').classList.remove('hidden');
  document.getElementById('configView').classList.add('hidden');
  window.api.resize(MAIN_SIZE);
}

function showConfigView() {
  document.getElementById('salaryInput').value = config.monthlySalary;
  document.getElementById('workStartInput').value = config.workStart;
  document.getElementById('workEndInput').value = config.workEnd;
  document.getElementById('lunchStartInput').value = config.lunchStart;
  document.getElementById('lunchEndInput').value = config.lunchEnd;

  document.getElementById('mainView').classList.add('hidden');
  document.getElementById('configView').classList.remove('hidden');
  window.api.resize(CONFIG_SIZE);
}

async function saveConfigFromUI() {
  const newCfg = {
    monthlySalary: Number(document.getElementById('salaryInput').value) || 0,
    workStart: document.getElementById('workStartInput').value || '09:30',
    workEnd: document.getElementById('workEndInput').value || '19:00',
    lunchStart: document.getElementById('lunchStartInput').value || '12:30',
    lunchEnd: document.getElementById('lunchEndInput').value || '14:00',
  };
  config = await window.api.saveConfig(newCfg);
  lastRefreshDate = null; // 强制重新计算
  await refreshDateContext();
  render();
  showMainView();
}

// ============= 启动 =============
async function init() {
  config = await window.api.getConfig();
  await refreshDateContext();
  render();

  // 每 100ms 刷新
  setInterval(() => {
    render();
  }, 100);

  // 每分钟检查一次是否跨天
  setInterval(() => {
    refreshDateContext();
  }, 60 * 1000);

  // 事件绑定
  document.getElementById('configBtn').addEventListener('click', showConfigView);
  document.getElementById('cancelBtn').addEventListener('click', showMainView);
  document.getElementById('saveBtn').addEventListener('click', saveConfigFromUI);
  document.getElementById('closeBtn').addEventListener('click', () => {
    if (confirm('确定退出 Salary Widget 吗？')) {
      window.api.quit();
    }
  });

  window.api.onOpenConfig(() => showConfigView());
}

init().catch((e) => {
  console.error(e);
  document.getElementById('status').textContent = '启动失败';
});

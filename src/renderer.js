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
let lastWholeYuan = -1;
function render() {
  if (!config) return;

  const now = new Date();
  const today = getTodayEarned(now);
  const month = getMonthEarned(now);

  document.getElementById('todayAmount').textContent = fmtMoney(today, 4);
  document.getElementById('monthAmount').textContent = fmtMoney(month, 2);
  document.getElementById('status').textContent = getStatus(now);

  // 整元闪烁效果（简易版）
  const wholeYuan = Math.floor(today);
  if (wholeYuan > lastWholeYuan && lastWholeYuan >= 0) {
    const el = document.getElementById('todayAmount');
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 150);
  }
  lastWholeYuan = wholeYuan;
}

// ============= 配置视图 =============
function showMainView() {
  document.getElementById('mainView').classList.remove('hidden');
  document.getElementById('configView').classList.add('hidden');
}

function showConfigView() {
  document.getElementById('salaryInput').value = config.monthlySalary;
  document.getElementById('workStartInput').value = config.workStart;
  document.getElementById('workEndInput').value = config.workEnd;
  document.getElementById('lunchStartInput').value = config.lunchStart;
  document.getElementById('lunchEndInput').value = config.lunchEnd;

  document.getElementById('mainView').classList.add('hidden');
  document.getElementById('configView').classList.remove('hidden');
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

  window.api.onOpenConfig(() => showConfigView());
}

init().catch((e) => {
  console.error(e);
  document.getElementById('status').textContent = '启动失败';
});

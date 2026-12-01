// 节假日数据：从 NateScarlet/holiday-cn 加载
// 数据格式：{ year: 2026, days: [{ name, date: 'YYYY-MM-DD', isOffDay: true/false }] }

const HOLIDAY_CN_URL = (year) =>
  `https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/${year}.json`;

let cache = { year: null, data: null, loadedAt: 0 };

async function loadHolidays(year) {
  if (cache.year === year && cache.data) return cache.data;

  try {
    const res = await fetch(HOLIDAY_CN_URL(year));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cache = { year, data, loadedAt: Date.now() };
    localStorage.setItem(`holidays-${year}`, JSON.stringify(data));
    return data;
  } catch (e) {
    console.warn('节假日 API 请求失败，使用缓存:', e);
    const cached = localStorage.getItem(`holidays-${year}`);
    if (cached) {
      const data = JSON.parse(cached);
      cache = { year, data, loadedAt: Date.now() };
      return data;
    }
    return { year, papers: [], days: [] };
  }
}

// 判断某一天是不是工作日
// 规则：
//   1. 如果在 holiday-cn 的 days 里：isOffDay 为 true 则是假期，为 false 则是调休补班
//   2. 否则：周一到周五 是工作日，周六日 不是
async function isWorkday(date) {
  const year = date.getFullYear();
  const dateStr = formatDate(date);
  const holidays = await loadHolidays(year);

  const match = holidays.days?.find((d) => d.date === dateStr);
  if (match) {
    return !match.isOffDay; // isOffDay=true 是放假（不是工作日），false 是补班（是工作日）
  }

  const dow = date.getDay();
  return dow >= 1 && dow <= 5;
}

function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 计算本月工作日数
async function countWorkdaysInMonth(year, month) {
  // month: 0-11
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let count = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    if (await isWorkday(new Date(year, month, d))) count++;
  }
  return count;
}

// 计算从月初到指定日期（不含当天）有多少已过的工作日
async function countPastWorkdays(year, month, day) {
  let count = 0;
  for (let d = 1; d < day; d++) {
    if (await isWorkday(new Date(year, month, d))) count++;
  }
  return count;
}

window.HolidayAPI = {
  isWorkday,
  countWorkdaysInMonth,
  countPastWorkdays,
  formatDate,
};

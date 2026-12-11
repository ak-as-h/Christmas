/**
 * @typedef {Object} CountdownSnapshot
 * @property {boolean} isChristmas
 * @property {number} nights
 * @property {number} hours
 * @property {number} minutes
 * @property {number} seconds
 * @property {string} formatted
 */

/**
 * @typedef {Object} AdventDateStatus
 * @property {boolean} isDecember
 * @property {boolean} previewMode
 * @property {number | null} todayDay
 */

/**
 * Computes countdown to Dec 25 00:00 in local time.
 * @param {Date} [now=new Date()]
 * @returns {CountdownSnapshot}
 */
export function getChristmasCountdown(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  if (month === 11 && date === 25) {
    return {
      isChristmas: true,
      nights: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formatted: "IT'S CHRISTMAS",
    };
  }

  const targetYear = month === 11 && date > 25 ? year + 1 : year;
  const target = new Date(targetYear, 11, 25, 0, 0, 0, 0);
  const diffMs = Math.max(0, target.getTime() - now.getTime());

  const totalSeconds = Math.floor(diffMs / 1000);
  const nights = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, '0');
  const nightLabel = nights === 1 ? 'NIGHT' : 'NIGHTS';

  return {
    isChristmas: false,
    nights,
    hours,
    minutes,
    seconds,
    formatted: `${pad(nights)} ${nightLabel} · ${pad(hours)} HRS · ${pad(minutes)} MIN`,
  };
}

/**
 * Returns December status for the advent calendar.
 * @param {Date} [now=new Date()]
 * @returns {AdventDateStatus}
 */
export function getAdventDateStatus(now = new Date()) {
  const isDecember = now.getMonth() === 11;
  return {
    isDecember,
    previewMode: !isDecember,
    todayDay: isDecember ? now.getDate() : null,
  };
}

/**
 * Returns true when an advent door is unlocked for the given date.
 * @param {number} day
 * @param {Date} [now=new Date()]
 * @returns {boolean}
 */
export function isAdventDoorUnlocked(day, now = new Date()) {
  if (now.getMonth() !== 11) return true;
  return day <= now.getDate();
}

/**
 * Returns true when an advent door corresponds to today's date in December.
 * @param {number} day
 * @param {Date} [now=new Date()]
 * @returns {boolean}
 */
export function isAdventDoorToday(day, now = new Date()) {
  return now.getMonth() === 11 && now.getDate() === day;
}

/**
 * Returns remaining nights until a locked advent door unlocks.
 * @param {number} day
 * @param {Date} [now=new Date()]
 * @returns {number}
 */
export function nightsUntilAdventDoor(day, now = new Date()) {
  if (now.getMonth() !== 11) return 0;
  return Math.max(0, day - now.getDate());
}

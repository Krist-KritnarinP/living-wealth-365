import { getBangkokDateKey } from "../../lib/security.js";

export const RANGE_DAYS = {
  today: 1,
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

export function getDateWindowKeys(days) {
  const keys = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    keys.push(getBangkokDateKey(d));
  }
  return keys;
}

export function classifyActivityStatus(user) {
  const lastTouch = user.lastActiveAt || user.lastLoginAt;
  if (!lastTouch) return "DORMANT";
  const diffDays = (Date.now() - new Date(lastTouch).getTime()) / (24 * 60 * 60 * 1000);
  if (diffDays <= 7) return "ACTIVE";
  if (diffDays <= 30) return "WARM";
  return "DORMANT";
}

export function mergeJsonCounters(target, source) {
  if (!source || typeof source !== "object" || Array.isArray(source)) return;
  for (const [k, v] of Object.entries(source)) {
    target[k] = (target[k] || 0) + (Number(v) || 0);
  }
}

export function escapeCsvCell(val) {
  let s = String(val ?? "");
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

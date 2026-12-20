/**
 * 📜 Activity Logger & Audit Trail Utility
 * Tracks and persists all critical admin actions to Supabase DB (with localStorage cache).
 */
import { activityLogsApi } from '../api';

const STORAGE_KEY = 'lw365_activity_logs_v1';

/**
 * Get cached activity logs synchronously for immediate first paint
 */
export function getActivityLogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to parse activity logs', e);
  }
  return [];
}

/**
 * Fetch latest activity logs from Supabase DB (cross-device) and update local cache
 */
export async function fetchActivityLogs() {
  try {
    const logs = await activityLogsApi.getAll();
    if (Array.isArray(logs)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
      return logs;
    }
  } catch (err) {
    console.warn('[ActivityLogger] Using cached logs:', err?.message || err);
  }
  return getActivityLogs();
}

/**
 * Log a new admin activity (optimistic local cache + async Supabase DB persistence)
 */
export function logActivity({
  actionType = 'UPDATE',
  entityType = 'SYSTEM',
  targetTitle = '',
  details = '',
  adminName = 'ทีมงาน Living Wealth 365',
  adminEmail = 'admin@livingwealth365.com',
  securityPin = '',
}) {
  try {
    const currentLogs = getActivityLogs();
    const newLog = {
      id: `log-${Date.now()}-${Math.round(Math.random() * 1e4)}`,
      timestamp: new Date().toISOString(),
      adminName: adminName || 'ทีมงาน Living Wealth 365',
      adminEmail: adminEmail || 'admin@livingwealth365.com',
      actionType,
      entityType,
      targetTitle: targetTitle || 'รายการในระบบ',
      details: details || '',
      securityPin: securityPin || 'N/A',
    };

    const updated = [newLog, ...currentLogs].slice(0, 300);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('lw365_activity_logged', { detail: newLog }));

    // Persist to Supabase DB in background (auth via HttpOnly Cookie or Bearer token)
    activityLogsApi
      .create({
        actionType,
        entityType,
        targetTitle: targetTitle || 'รายการในระบบ',
        details: details || '',
        securityPin: securityPin || 'N/A',
      })
      .catch((err) => {
        if (err?.response?.status !== 401 && err?.response?.status !== 403) {
          console.warn('[ActivityLogger] Remote save skipped:', err?.message || err);
        }
      });

    return newLog;
  } catch (e) {
    console.error('Failed to log activity', e);
    return null;
  }
}

/**
 * Clear all activity logs from both Supabase DB and local cache
 */
export async function clearActivityLogs() {
  try {
    await activityLogsApi.clear();
  } catch (err) {
    console.warn('[ActivityLogger] Remote clear failed:', err?.message || err);
  }
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('lw365_activity_logged'));
  } catch (e) {
    console.error('Failed to clear logs', e);
  }
}

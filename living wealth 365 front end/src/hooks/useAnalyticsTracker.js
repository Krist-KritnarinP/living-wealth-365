import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { analyticsApi } from '../api';
import { useCookieConsent } from '../context/CookieConsentContext';
import { useAuth } from '../context/AuthContext';

const DAILY_VISITOR_KEY = 'lw365_visited_day';

function getTodayKey() {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function detectTrafficSource() {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = params.get('utm_source');
    if (utm) return utm;
    const ref = document.referrer;
    if (!ref) return 'direct';
    const refHost = new URL(ref).hostname.toLowerCase();
    if (refHost === window.location.hostname.toLowerCase()) return '';
    return refHost;
  } catch {
    return 'direct';
  }
}

function detectToolFromPath(path) {
  if (path.startsWith('/tools/retirement-budget')) return 'คำนวณงบเกษียณ';
  if (path.startsWith('/tax')) return 'วางแผนภาษี';
  if (path.startsWith('/life')) return 'Life Map 6 มิติ';
  if (path.startsWith('/wealth')) return 'เปรียบเทียบประกันชีวิต';
  if (path.startsWith('/non-life')) return 'ประกันวินาศภัย';
  return null;
}

/**
 * 📊 Lean PDPA-Compliant Analytics Tracker (ไม่มี Active Now polling, ไม่ทำ Fingerprinting)
 * - ชั้น 1: Cookieless Pageview Counter (+1 ต่อหน้า/วัน, ไม่เก็บ PII/ID)
 * - ชั้น 2: เฉพาะเมื่อ consent.analytics === true ส่งสรุปรอบการเข้าชม 1 ครั้งตอนปิดแท็บผ่าน sendBeacon
 */
export function useAnalyticsTracker() {
  const location = useLocation();
  const { consent } = useCookieConsent();
  const { currentUser } = useAuth();

  const visitPathsRef = useRef([]);
  const visitToolsRef = useRef(new Set());
  const visibleStartRef = useRef(0);
  const accumulatedMsRef = useRef(0);
  const sentSummaryRef = useRef(false);
  const sentSourceRef = useRef(false);

  const isAdmin = currentUser?.role === 'ADMIN';

  const consentRef = useRef(consent.analytics);
  useEffect(() => {
    consentRef.current = consent.analytics;
  }, [consent.analytics]);

  // 1. บันทึก Pageview แบบ Cookieless ทุกครั้งที่เปลี่ยนหน้า (ยกเว้นหน้า Admin)
  // แยกจาก consent.analytics เพื่อไม่ให้ยิงซ้ำเมื่อผู้ใช้กดเปลี่ยนการตั้งค่าคุกกี้บนหน้าเดิม
  useEffect(() => {
    const path = location.pathname;
    if (isAdmin || path.startsWith('/admin')) return;

    const source = !sentSourceRef.current ? detectTrafficSource() : undefined;
    sentSourceRef.current = true;

    analyticsApi.collect({
      type: 'PAGE_VIEW',
      path,
      source: source || undefined,
    });

    if (consentRef.current) {
      if (!visitPathsRef.current.includes(path)) {
        visitPathsRef.current = [...visitPathsRef.current.slice(-19), path];
      }
      const tool = detectToolFromPath(path);
      if (tool) visitToolsRef.current.add(tool);
    }
  }, [location.pathname, isAdmin]);

  // 2. นับเวลาเฉพาะตอนแท็บเปิดอยู่ และส่งสรุป 1 ครั้งตอนออกจากเว็บ (เฉพาะผู้ที่ยินยอม Analytics)
  useEffect(() => {
    if (isAdmin || !consent.analytics) return;

    visibleStartRef.current = Date.now();
    sentSummaryRef.current = false;

    const flushSummary = () => {
      if (sentSummaryRef.current) return;
      sentSummaryRef.current = true;

      if (document.visibilityState === 'visible') {
        accumulatedMsRef.current += Math.max(0, Date.now() - visibleStartRef.current);
      }
      const durationSeconds = Math.min(7200, Math.round(accumulatedMsRef.current / 1000));
      accumulatedMsRef.current = 0;
      if (durationSeconds < 2 && visitPathsRef.current.length === 0) return;

      let isNewToday = false;
      try {
        const today = getTodayKey();
        if (localStorage.getItem(DAILY_VISITOR_KEY) !== today) {
          localStorage.setItem(DAILY_VISITOR_KEY, today);
          isNewToday = true;
        }
      } catch {
        // Ignore storage error
      }

      const payload = JSON.stringify({
        type: 'VISIT_SUMMARY',
        consentGranted: true,
        paths: visitPathsRef.current,
        toolsUsed: Array.from(visitToolsRef.current),
        durationSeconds,
        isNewToday,
      });

      const url = analyticsApi.collectUrl();
      const token = localStorage.getItem('lw365_token');
      // กรณีสมาชิกที่ล็อกอิน ใช้ fetch keepalive เพื่อส่งทั้ง HttpOnly Cookie และ Bearer Fallback
      if (token) {
        fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: payload,
          credentials: 'include',
          keepalive: true,
        }).catch(() => {});
        return;
      }
      if (navigator.sendBeacon) {
        try {
          const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
          navigator.sendBeacon(url, blob);
          return;
        } catch {
          // Fallback to fetch keepalive
        }
      }
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        credentials: 'include',
        keepalive: true,
      }).catch(() => {});
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        accumulatedMsRef.current += Math.max(0, Date.now() - visibleStartRef.current);
        flushSummary();
      } else {
        visibleStartRef.current = Date.now();
        sentSummaryRef.current = false;
      }
    };

    window.addEventListener('pagehide', flushSummary);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pagehide', flushSummary);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [consent.analytics, isAdmin]);
}

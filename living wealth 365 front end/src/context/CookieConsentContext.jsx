import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authApi, analyticsApi } from '../api';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'lw365_cookie_consent_v1';
const CONSENT_VERSION = 'PDPA-2562-v1';

const CookieConsentContext = createContext(null);

function readStoredConsent() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version === CONSENT_VERSION) {
      return {
        essential: true,
        analytics: Boolean(parsed.analytics),
        decided: Boolean(parsed.decided),
        version: CONSENT_VERSION,
        updatedAt: parsed.updatedAt || null,
      };
    }
  } catch {
    // Ignore storage read error
  }
  return null;
}

export function CookieConsentProvider({ children }) {
  const { currentUser } = useAuth();
  const [storedConsent, setConsent] = useState(() => {
    const stored = readStoredConsent();
    return (
      stored || {
        essential: true,
        analytics: false,
        decided: false,
        version: CONSENT_VERSION,
        updatedAt: null,
      }
    );
  });
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const shouldSyncAccountConsent = Boolean(
    currentUser && typeof currentUser.analyticsConsent === 'boolean' && !storedConsent.decided
  );
  const consent = shouldSyncAccountConsent
    ? {
        essential: true,
        analytics: currentUser.analyticsConsent,
        decided: true,
        version: CONSENT_VERSION,
        updatedAt: null,
      }
    : storedConsent;

  // ซิงก์สถานะจากบัญชีสมาชิกลง localStorage (กรณีเคยตั้งค่าไว้จากเครื่องอื่น)
  useEffect(() => {
    if (!shouldSyncAccountConsent) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          essential: true,
          analytics: currentUser.analyticsConsent,
          decided: true,
          version: CONSENT_VERSION,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage write error
    }
  }, [shouldSyncAccountConsent, currentUser]);

  const saveConsent = useCallback(
    async (analyticsAllowed) => {
      const next = {
        essential: true,
        analytics: Boolean(analyticsAllowed),
        decided: true,
        version: CONSENT_VERSION,
        updatedAt: new Date().toISOString(),
      };
      setConsent(next);
      setPreferencesOpen(false);

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write error
      }

      // นับอัตราการตัดสินใจแบบ Anonymous (ไม่มี PII)
      analyticsApi.collect({
        type: 'CONSENT_DECISION',
        consentGranted: next.analytics,
      });

      // ถ้าล็อกอินอยู่ อัปเดตสิทธิ์ความยินยอมลงตาราง users ด้วย
      if (currentUser?.id) {
        try {
          await authApi.updateConsent(next.analytics);
        } catch {
          // Silent fallback
        }
      }
    },
    [currentUser?.id]
  );

  const acceptAll = useCallback(() => saveConsent(true), [saveConsent]);
  const essentialOnly = useCallback(() => saveConsent(false), [saveConsent]);
  const openPreferences = useCallback(() => setPreferencesOpen(true), []);
  const closePreferences = useCallback(() => setPreferencesOpen(false), []);

  return (
    <CookieConsentContext.Provider
      value={{
        consent,
        preferencesOpen,
        acceptAll,
        essentialOnly,
        saveConsent,
        openPreferences,
        closePreferences,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error('useCookieConsent must be used within CookieConsentProvider');
  }
  return ctx;
}

import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  DEFAULT_SITE_CONTENT,
  deepMerge,
  getByPath,
  setByPath,
  deleteByPath,
  extractOverrides,
} from '../constants/siteCustomizerDefaults.js';
import { siteConfigApi } from '../api';
import { extractApiError } from '../utils/draftStorage';

const STORAGE_KEY = 'lw365_site_customizer_v7';
const SAVE_DEBOUNCE_MS = 650;

const SiteCustomizerContext = createContext(null);

function readCachedContent() {
  try {
    localStorage.removeItem('lw365_site_customizer_v2');
    localStorage.removeItem('lw365_site_customizer_v3');
    localStorage.removeItem('lw365_site_customizer_v4');
    localStorage.removeItem('lw365_site_customizer_v5');
    localStorage.removeItem('lw365_site_customizer_v6');
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return deepMerge(DEFAULT_SITE_CONTENT, parsed);
    }
  } catch (e) {
    console.warn('Failed to parse saved site customizer data', e);
  }
  return DEFAULT_SITE_CONTENT;
}

function writeCachedContent(nextContent) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextContent));
  } catch (e) {
    console.error('Failed to cache site customizer data to localStorage', e);
  }
}

export function SiteCustomizerProvider({ children }) {
  // Load cached content immediately for flicker-free first paint, then hydrate from Supabase DB
  const [content, setContent] = useState(readCachedContent);
  const contentRef = useRef(content);

  // Visual in-page edit mode state (per-browser UI toggle)
  const [isVisualEditMode, setIsVisualEditMode] = useState(() => {
    return localStorage.getItem('lw365_visual_edit_mode') === 'true';
  });

  // Active modal edit field state
  const [activeEditField, setActiveEditField] = useState(null);

  // Remote DB sync state
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [saveError, setSaveError] = useState(null);
  const [lastSavedAt, setLastSavedAt] = useState(null);

  const debounceTimerRef = useRef(null);
  const saveSeqRef = useRef(0);
  const hasLocalMutationRef = useRef(false);

  const applyLocalContent = useCallback((nextContent) => {
    contentRef.current = nextContent;
    setContent(nextContent);
    writeCachedContent(nextContent);
  }, []);

  // Hydrate latest global config from Backend DB on mount
  useEffect(() => {
    let active = true;

    siteConfigApi
      .get()
      .then((data) => {
        if (!active || hasLocalMutationRef.current) return;
        if (data?.content && typeof data.content === 'object') {
          const merged = deepMerge(DEFAULT_SITE_CONTENT, data.content);
          applyLocalContent(merged);
          if (data.updatedAt) setLastSavedAt(data.updatedAt);
        } else {
          // DB has no custom overrides (e.g. factory default or after global reset)
          applyLocalContent(DEFAULT_SITE_CONTENT);
        }
      })
      .catch((err) => {
        // Keep localStorage cache / default fallback when offline or cold-starting
        console.warn('Could not load global site config from server:', err?.message || err);
      });

    return () => {
      active = false;
    };
  }, [applyLocalContent]);

  // Cleanup pending debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('lw365_visual_edit_mode', isVisualEditMode ? 'true' : 'false');
  }, [isVisualEditMode]);

  // Persist only sparse overrides (keys that differ from defaults) to Supabase via PUT /api/site-config
  const persistContentToServer = useCallback(async (snapshot) => {
    const seq = ++saveSeqRef.current;
    setSaveStatus('saving');
    setSaveError(null);

    try {
      const sparsePayload = extractOverrides(snapshot, DEFAULT_SITE_CONTENT);
      const res = await siteConfigApi.update(sparsePayload);
      if (seq === saveSeqRef.current) {
        setSaveStatus('saved');
        setLastSavedAt(res?.updatedAt || new Date().toISOString());
      }
      return { success: true, updatedAt: res?.updatedAt || null };
    } catch (err) {
      const msg = extractApiError(err, 'ไม่สามารถบันทึกลงฐานข้อมูลได้ กรุณาตรวจสอบสิทธิ์ผู้ดูแลระบบ');
      if (seq === saveSeqRef.current) {
        setSaveStatus('error');
        setSaveError(msg);
      }
      return { success: false, error: msg };
    }
  }, []);

  // Schedule debounced or immediate DB sync
  const scheduleServerSync = useCallback(
    (nextContent, immediate = false) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }

      if (immediate) {
        return persistContentToServer(nextContent);
      }

      setSaveStatus('saving');
      setSaveError(null);
      debounceTimerRef.current = setTimeout(() => {
        debounceTimerRef.current = null;
        persistContentToServer(contentRef.current);
      }, SAVE_DEBOUNCE_MS);
      return Promise.resolve({ success: true, queued: true });
    },
    [persistContentToServer]
  );

  // Update a field by dot-path (optimistic local update + DB sync)
  const updateField = useCallback(
    (path, value, options = {}) => {
      hasLocalMutationRef.current = true;
      const nextContent = setByPath(contentRef.current, path, value);
      applyLocalContent(nextContent);
      return scheduleServerSync(nextContent, Boolean(options.immediate));
    },
    [applyLocalContent, scheduleServerSync]
  );

  // Bulk update multiple fields
  const updateContent = useCallback(
    (updater, options = {}) => {
      hasLocalMutationRef.current = true;
      const prev = contentRef.current;
      let nextContent = prev;
      if (typeof updater === 'function') {
        nextContent = updater(prev);
      } else if (typeof updater === 'object' && updater !== null) {
        nextContent = deepMerge(prev, updater);
      }
      applyLocalContent(nextContent);
      return scheduleServerSync(nextContent, Boolean(options.immediate));
    },
    [applyLocalContent, scheduleServerSync]
  );

  // Explicitly commit a full content snapshot to Supabase DB first, then update live site state
  const saveContent = useCallback(
    async (nextContent) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      const result = await persistContentToServer(nextContent);
      if (result.success) {
        hasLocalMutationRef.current = true;
        applyLocalContent(nextContent);
      }
      return result;
    },
    [applyLocalContent, persistContentToServer]
  );

  // Retry saving current content snapshot to DB
  const retrySave = useCallback(() => {
    return scheduleServerSync(contentRef.current, true);
  }, [scheduleServerSync]);

  // Reset all to factory defaults (both locally and in Supabase DB)
  const resetDefaults = useCallback(async () => {
    hasLocalMutationRef.current = true;
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const seq = ++saveSeqRef.current;
    setSaveStatus('saving');
    setSaveError(null);

    try {
      await siteConfigApi.reset();
      applyLocalContent(DEFAULT_SITE_CONTENT);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        console.error(e);
      }
      if (seq === saveSeqRef.current) {
        setSaveStatus('saved');
        setLastSavedAt(new Date().toISOString());
      }
      return { success: true };
    } catch (err) {
      const msg = extractApiError(err, 'ไม่สามารถคืนค่าเริ่มต้นในฐานข้อมูลได้');
      if (seq === saveSeqRef.current) {
        setSaveStatus('error');
        setSaveError(msg);
      }
      return { success: false, error: msg };
    }
  }, [applyLocalContent]);

  // Toggle visual edit mode
  const toggleVisualEditMode = useCallback(() => {
    setIsVisualEditMode((prev) => !prev);
  }, []);

  // Modal open/close helpers
  const openEditModal = useCallback((fieldConfig) => {
    setActiveEditField(fieldConfig);
  }, []);

  const closeEditModal = useCallback(() => {
    setActiveEditField(null);
  }, []);

  // Save from quick visual edit modal (commits to DB first before updating live state)
  const saveActiveField = useCallback(
    async (key, newValue, fallback) => {
      const defaultVal = getByPath(DEFAULT_SITE_CONTENT, key, undefined);
      const isBackToFallback = defaultVal === undefined && fallback !== undefined && newValue === fallback;
      const nextContent = isBackToFallback
        ? deleteByPath(contentRef.current, key)
        : setByPath(contentRef.current, key, newValue);
      const result = await saveContent(nextContent);
      if (result.success) {
        setActiveEditField(null);
      }
      return result;
    },
    [saveContent]
  );

  // Export JSON string
  const exportConfig = useCallback(() => {
    return JSON.stringify(content, null, 2);
  }, [content]);

  // Import JSON string & persist to DB
  const importConfig = useCallback(
    async (jsonString) => {
      try {
        const parsed = JSON.parse(jsonString);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          throw new Error('รูปแบบไฟล์ JSON ไม่ถูกต้อง');
        }
        hasLocalMutationRef.current = true;
        const merged = deepMerge(DEFAULT_SITE_CONTENT, parsed);
        applyLocalContent(merged);
        return await scheduleServerSync(merged, true);
      } catch (error) {
        return { success: false, error: error.message };
      }
    },
    [applyLocalContent, scheduleServerSync]
  );

  const value = useMemo(
    () => ({
      content,
      updateField,
      updateContent,
      saveContent,
      resetDefaults,
      retrySave,
      saveStatus,
      saveError,
      lastSavedAt,
      isVisualEditMode,
      setIsVisualEditMode,
      toggleVisualEditMode,
      activeEditField,
      openEditModal,
      closeEditModal,
      saveActiveField,
      exportConfig,
      importConfig,
      getByPath: (path, fallback) => getByPath(content, path, fallback),
    }),
    [
      content,
      updateField,
      updateContent,
      saveContent,
      resetDefaults,
      retrySave,
      saveStatus,
      saveError,
      lastSavedAt,
      isVisualEditMode,
      toggleVisualEditMode,
      activeEditField,
      openEditModal,
      closeEditModal,
      saveActiveField,
      exportConfig,
      importConfig,
    ]
  );

  return (
    <SiteCustomizerContext.Provider value={value}>
      {children}
    </SiteCustomizerContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useSiteCustomizer() {
  const context = useContext(SiteCustomizerContext);
  if (!context) {
    throw new Error('useSiteCustomizer must be used within a SiteCustomizerProvider');
  }
  return context;
}

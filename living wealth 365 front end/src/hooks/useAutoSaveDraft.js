import { useState, useEffect, useRef, useCallback } from 'react';
import {
  saveDraftToStorage,
  loadDraftFromStorage,
  clearDraftFromStorage,
  pruneExpiredDrafts,
} from '../utils/draftStorage';

/**
 * Reusable Auto-Save Draft hook for all Admin CMS forms.
 * - Debounces formData into localStorage (1 lightweight key per form)
 * - Auto-clears on successful save/publish
 * - Prunes expired drafts (> 7 days)
 */
export function useAutoSaveDraft({ draftKey, formData, isOpen, delayMs = 1200 }) {
  const sessionId = isOpen && draftKey ? draftKey : null;
  const [draftState, setDraftState] = useState({
    sessionId: null,
    pendingDraft: null,
    lastSavedAt: null,
  });
  const skipNextSaveRef = useRef(true);

  // Prune old drafts once and inspect any existing draft whenever modal opens
  useEffect(() => {
    if (!sessionId) return undefined;
    pruneExpiredDrafts();
    skipNextSaveRef.current = true;
    const timer = setTimeout(() => {
      const existing = loadDraftFromStorage(sessionId);
      setDraftState({
        sessionId,
        pendingDraft: existing?.data ? existing : null,
        lastSavedAt: existing?.data ? existing.savedAt : null,
      });
    }, 0);
    return () => clearTimeout(timer);
  }, [sessionId]);

  // Debounced auto-save when user edits fields while modal is open
  useEffect(() => {
    if (!sessionId) return undefined;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return undefined;
    }

    const timer = setTimeout(() => {
      const savedAt = saveDraftToStorage(sessionId, formData);
      if (savedAt) {
        setDraftState((prev) => ({
          sessionId,
          pendingDraft: prev.sessionId === sessionId ? prev.pendingDraft : null,
          lastSavedAt: savedAt,
        }));
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [sessionId, formData, delayMs]);

  const clearDraft = useCallback(() => {
    if (!draftKey) return;
    clearDraftFromStorage(draftKey);
    setDraftState({ sessionId: draftKey, pendingDraft: null, lastSavedAt: null });
  }, [draftKey]);

  const dismissPendingDraft = useCallback(() => {
    setDraftState((prev) => ({ ...prev, pendingDraft: null }));
  }, []);

  const pendingDraft = sessionId && draftState.sessionId === sessionId ? draftState.pendingDraft : null;
  const lastSavedAt = sessionId && draftState.sessionId === sessionId ? draftState.lastSavedAt : null;

  const formatSavedTime = (ts = lastSavedAt) => {
    if (!ts) return '';
    try {
      return new Date(ts).toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return {
    lastSavedAt,
    pendingDraft,
    clearDraft,
    dismissPendingDraft,
    formatSavedTime,
  };
}

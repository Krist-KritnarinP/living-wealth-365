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
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [pendingDraft, setPendingDraft] = useState(null);
  const skipNextSaveRef = useRef(true);

  // Prune old drafts once and check for existing draft whenever modal opens
  useEffect(() => {
    if (!isOpen || !draftKey) {
      setPendingDraft(null);
      setLastSavedAt(null);
      return;
    }
    pruneExpiredDrafts();
    const existing = loadDraftFromStorage(draftKey);
    if (existing?.data) {
      setPendingDraft(existing);
      setLastSavedAt(existing.savedAt);
    } else {
      setPendingDraft(null);
      setLastSavedAt(null);
    }
    skipNextSaveRef.current = true;
  }, [isOpen, draftKey]);

  // Debounced auto-save when user edits fields while modal is open
  useEffect(() => {
    if (!isOpen || !draftKey) return undefined;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return undefined;
    }

    const timer = setTimeout(() => {
      const savedAt = saveDraftToStorage(draftKey, formData);
      if (savedAt) {
        setLastSavedAt(savedAt);
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [isOpen, draftKey, formData, delayMs]);

  const clearDraft = useCallback(() => {
    if (!draftKey) return;
    clearDraftFromStorage(draftKey);
    setPendingDraft(null);
    setLastSavedAt(null);
  }, [draftKey]);

  const dismissPendingDraft = useCallback(() => {
    setPendingDraft(null);
  }, []);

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

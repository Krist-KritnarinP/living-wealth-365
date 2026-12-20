import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { CHAPTER_MILESTONES } from '../../data/personalityAssessment';
import {
  getQuestionsForMode,
  scorePersonality,
  buildPersonalityReport,
} from '../../utils/personalityScoring';
import { personalityApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PersonalityReport from './PersonalityReport';
import PersonalityIntroView from './PersonalityIntroView';
import { PersonalityQuizCard, PersonalityMilestoneCard } from './PersonalityQuizViews';

const DRAFT_KEY = 'lw365_personality_draft_v1';
const LAST_RESULT_KEY = 'lw365_personality_last_result_v1';

function readJsonStorage(storage, key) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeDraftStorage(mode, answers, currentIndex) {
  const draft = { mode, answers, currentIndex, updatedAt: Date.now() };
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage error
  }
  return draft;
}

export default function PersonalityAssessmentSection() {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  // stage: 'INTRO' | 'QUIZ' | 'MILESTONE' | 'REPORT'
  const [stage, setStage] = useState('INTRO');
  const [mode, setMode] = useState('FAST'); // 'FAST' | 'DEEP'
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeMilestone, setActiveMilestone] = useState(null);
  const [report, setReport] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const advanceTimerRef = useRef(null);
  const isAdvancingRef = useRef(false);

  // Guest pending result (restored automatically once user logs in)
  const [pendingGuestResult, setPendingGuestResult] = useState(() =>
    readJsonStorage(sessionStorage, LAST_RESULT_KEY)
  );

  // Saved cross-device history for logged-in members
  const [historyState, setHistoryState] = useState({ userId: null, items: [] });

  // Unfinished draft in localStorage
  const [savedDraft, setSavedDraft] = useState(() => readJsonStorage(localStorage, DRAFT_KEY));

  const reloadHistory = useCallback(async (userId) => {
    if (!userId) return;
    try {
      const list = await personalityApi.getMyHistory();
      setHistoryState({ userId, items: Array.isArray(list) ? list : [] });
    } catch {
      setHistoryState({ userId, items: [] });
    }
  }, []);

  useEffect(() => {
    const userId = currentUser?.id;
    if (!userId) return;
    let active = true;
    personalityApi
      .getMyHistory()
      .then((list) => {
        if (active) setHistoryState({ userId, items: Array.isArray(list) ? list : [] });
      })
      .catch(() => {
        if (active) setHistoryState({ userId, items: [] });
      });
    return () => {
      active = false;
    };
  }, [currentUser?.id]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const history = currentUser?.id && historyState.userId === currentUser.id ? historyState.items : [];
  const loadingHistory = Boolean(currentUser?.id && historyState.userId !== currentUser.id);

  // Derive restored report seamlessly when a guest completes a quiz, logs in, and returns
  const restoredPendingReport = useMemo(() => {
    if (!currentUser?.id || stage !== 'INTRO' || report || !pendingGuestResult) return null;
    return buildPersonalityReport(pendingGuestResult);
  }, [currentUser?.id, stage, report, pendingGuestResult]);

  const effectiveReport = report || restoredPendingReport;
  const effectiveStage = stage === 'INTRO' && restoredPendingReport ? 'REPORT' : stage;

  const questions = getQuestionsForMode(mode);
  const currentQuestion = questions[currentIndex];
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  const persistDraft = (nextMode, nextAnswers, nextIndex) => {
    setSavedDraft(writeDraftStorage(nextMode, nextAnswers, nextIndex));
  };

  const clearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
      setSavedDraft(null);
    } catch {
      // Ignore
    }
  };

  const clearPendingResult = () => {
    setPendingGuestResult(null);
    try {
      sessionStorage.removeItem(LAST_RESULT_KEY);
    } catch {
      // Ignore
    }
  };

  const startAssessment = (selectedMode) => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    isAdvancingRef.current = false;
    clearPendingResult();
    setMode(selectedMode);
    setAnswers({});
    setCurrentIndex(0);
    setActiveMilestone(null);
    setReport(null);
    setIsSaved(false);
    setStage('QUIZ');
  };

  const resumeDraft = () => {
    if (!savedDraft) return;
    clearPendingResult();
    setMode(savedDraft.mode || 'DEEP');
    setAnswers(savedDraft.answers || {});
    setCurrentIndex(savedDraft.currentIndex || 0);
    setActiveMilestone(null);
    setStage('QUIZ');
  };

  const finishAssessment = (finalMode, finalAnswers) => {
    clearDraft();
    const computed = scorePersonality(finalMode, finalAnswers);
    setReport(computed);
    setIsSaved(false);
    setStage('REPORT');

    const snapshot = {
      mode: computed.mode,
      archetypeKey: computed.archetypeKey,
      scores: computed.scores,
    };
    setPendingGuestResult(snapshot);
    try {
      sessionStorage.setItem(LAST_RESULT_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore
    }

    // ส่งยอดสรุปรวมแบบ Anonymous (+1) สำหรับ Admin Insights (ไม่มี PII)
    personalityApi.recordAnonymousStat(computed.mode, computed.archetypeKey);
  };

  const handleSelectOption = (value) => {
    if (!currentQuestion || isAdvancingRef.current) return;
    isAdvancingRef.current = true;
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);

    const nextAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(nextAnswers);

    const nextIdx = currentIndex + 1;
    if (nextIdx >= questions.length) {
      advanceTimerRef.current = setTimeout(() => {
        isAdvancingRef.current = false;
        finishAssessment(mode, nextAnswers);
      }, 180);
      return;
    }

    persistDraft(mode, nextAnswers, nextIdx);

    if (mode === 'DEEP') {
      const milestone = CHAPTER_MILESTONES.find((m) => m.afterIndex === nextIdx);
      if (milestone) {
        advanceTimerRef.current = setTimeout(() => {
          isAdvancingRef.current = false;
          setCurrentIndex(nextIdx);
          setActiveMilestone(milestone);
          setStage('MILESTONE');
        }, 200);
        return;
      }
    }

    advanceTimerRef.current = setTimeout(() => {
      isAdvancingRef.current = false;
      setCurrentIndex(nextIdx);
    }, 200);
  };

  const handleQuizBack = () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    isAdvancingRef.current = false;
    if (currentIndex === 0) setStage('INTRO');
    else setCurrentIndex((i) => Math.max(0, i - 1));
  };

  const handleSaveToAccount = async (targetReport) => {
    setSaving(true);
    try {
      const res = await personalityApi.saveAssessment({
        mode: targetReport.mode,
        archetypeKey: targetReport.archetypeKey,
        scores: targetReport.scores,
        consentAccepted: true,
      });
      setReport(targetReport);
      setStage('REPORT');
      setIsSaved(true);
      clearPendingResult();
      showToast(res.message || 'บันทึกผลประเมินเรียบร้อยแล้ว', 'success');
      reloadHistory(currentUser?.id);
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถบันทึกผลประเมินได้', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenSavedItem = (item) => {
    clearPendingResult();
    const rebuilt = buildPersonalityReport(item);
    setReport(rebuilt);
    setMode(item.mode);
    setIsSaved(true);
    setStage('REPORT');
  };

  const handleDeleteSavedItem = async (id) => {
    try {
      await personalityApi.deleteAssessment(id);
      setHistoryState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      }));
      showToast('ลบประวัติผลประเมินเรียบร้อยแล้ว', 'info');
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถลบรายการได้', 'error');
    }
  };

  const previousForComparison =
    history.length > 0 ? history.find((h) => h.id !== effectiveReport?.id) || null : null;

  return (
    <section id="personality" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24">
      <div className="w-full space-y-6">
        {effectiveStage === 'INTRO' && (
          <PersonalityIntroView
            savedDraft={savedDraft}
            onResumeDraft={resumeDraft}
            onClearDraft={clearDraft}
            onStartAssessment={startAssessment}
            currentUser={currentUser}
            history={history}
            loadingHistory={loadingHistory}
            onOpenSavedItem={handleOpenSavedItem}
            onDeleteSavedItem={handleDeleteSavedItem}
          />
        )}

        {effectiveStage === 'QUIZ' && currentQuestion && (
          <PersonalityQuizCard
            mode={mode}
            currentIndex={currentIndex}
            totalQuestions={questions.length}
            progressPct={progressPct}
            currentQuestion={currentQuestion}
            selectedValue={answers[currentQuestion.id]}
            onSelectOption={handleSelectOption}
            onBack={handleQuizBack}
          />
        )}

        {effectiveStage === 'MILESTONE' && activeMilestone && (
          <PersonalityMilestoneCard
            milestone={activeMilestone}
            onContinue={() => {
              setActiveMilestone(null);
              setStage('QUIZ');
            }}
          />
        )}

        {effectiveStage === 'REPORT' && effectiveReport && (
          <PersonalityReport
            report={effectiveReport}
            previousAssessment={previousForComparison}
            currentUser={currentUser}
            isSaved={isSaved}
            saving={saving}
            onSaveToAccount={handleSaveToAccount}
            onStartDeepMode={() => startAssessment('DEEP')}
            onRetake={() => {
              clearPendingResult();
              setReport(null);
              setStage('INTRO');
            }}
          />
        )}
      </div>
    </section>
  );
}

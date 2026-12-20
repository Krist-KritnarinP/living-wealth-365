import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Brain,
  Zap,
  Sparkles,
  BookOpen,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  History,
  Trash2,
  CheckCircle2,
  Play,
} from 'lucide-react';
import {
  NON_CLINICAL_DISCLAIMER,
  LIKERT_OPTIONS,
  CHAPTER_MILESTONES,
  ARCHETYPES,
} from '../../data/personalityAssessment';
import {
  getQuestionsForMode,
  scorePersonality,
  buildPersonalityReport,
} from '../../utils/personalityScoring';
import { personalityApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PersonalityReport from './PersonalityReport';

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
  const restoredPendingRef = useRef(false);
  const advanceTimerRef = useRef(null);
  const isAdvancingRef = useRef(false);

  // Saved cross-device history for logged-in members
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Check for existing unfinished draft in localStorage
  const [savedDraft, setSavedDraft] = useState(() => readJsonStorage(localStorage, DRAFT_KEY));

  const fetchHistory = useCallback(async () => {
    if (!currentUser?.id) {
      setHistory([]);
      return;
    }
    setLoadingHistory(true);
    try {
      const list = await personalityApi.getMyHistory();
      setHistory(Array.isArray(list) ? list : []);
    } catch {
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  // ถ้า Guest ทำผลค้างไว้แล้วเพิ่งไปล็อกอินกลับมา ให้เปิด Report เดิมพร้อมปุ่มบันทึกทันที (ทำเพียงครั้งเดียวตอน mount/login)
  useEffect(() => {
    if (restoredPendingRef.current || !currentUser?.id) return;
    const pending = readJsonStorage(sessionStorage, LAST_RESULT_KEY);
    if (pending && stage === 'INTRO' && !report) {
      restoredPendingRef.current = true;
      const rebuilt = buildPersonalityReport(pending);
      setReport(rebuilt);
      setMode(pending.mode || 'FAST');
      setIsSaved(false);
      setStage('REPORT');
    }
  }, [currentUser?.id, stage, report]);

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

  const startAssessment = (selectedMode) => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    isAdvancingRef.current = false;
    try {
      sessionStorage.removeItem(LAST_RESULT_KEY);
    } catch {
      // Ignore
    }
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

    // บันทึกชั่วคราวใน sessionStorage เผื่อ Guest กดไปล็อกอินเพื่อเซฟ
    try {
      sessionStorage.setItem(
        LAST_RESULT_KEY,
        JSON.stringify({
          mode: computed.mode,
          archetypeKey: computed.archetypeKey,
          scores: computed.scores,
        })
      );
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

    // Anti-fatigue milestone card every 10 items in Deep mode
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

    // Smooth auto-advance after 200ms
    advanceTimerRef.current = setTimeout(() => {
      isAdvancingRef.current = false;
      setCurrentIndex(nextIdx);
    }, 200);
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
      setIsSaved(true);
      try {
        sessionStorage.removeItem(LAST_RESULT_KEY);
      } catch {
        // Ignore
      }
      showToast(res.message || 'บันทึกผลประเมินเรียบร้อยแล้ว', 'success');
      fetchHistory();
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถบันทึกผลประเมินได้', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenSavedItem = (item) => {
    const rebuilt = buildPersonalityReport(item);
    setReport(rebuilt);
    setMode(item.mode);
    setIsSaved(true);
    setStage('REPORT');
  };

  const handleDeleteSavedItem = async (id) => {
    try {
      await personalityApi.deleteAssessment(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      showToast('ลบประวัติผลประเมินเรียบร้อยแล้ว', 'info');
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถลบรายการได้', 'error');
    }
  };

  // Find previous saved assessment for comparison
  const previousForComparison =
    history.length > 0
      ? history.find((h) => h.id !== report?.id) || null
      : null;

  return (
    <section id="personality" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24">
      <div className="w-full space-y-6">
        {/* =========================================
            STAGE 1: INTRO + DISCLAIMER + MODE SELECTOR
           ========================================= */}
        {stage === 'INTRO' && (
          <div className="space-y-6">
            {/* 1. เกริ่นนำ: คืออะไร / อ้างอิงจากไหน / ประเมินเพื่ออะไร */}
            <div className="zen-surface rounded-[2rem] p-6 sm:p-8 lg:p-10 border border-base-300/60 shadow-xs space-y-6">
              <div className="space-y-3 text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-extrabold">
                  <Brain className="w-4 h-4 text-secondary" />
                  <span>แบบประเมินบุคลิกภาพเชิงจิตวิทยา • Big Five (OCEAN)</span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-primary leading-tight">
                  รู้จักธรรมชาติของตัวคุณ เพื่อออกแบบสุขภาพและการเงินที่ลงตัว
                </h2>
                <p className="text-sm sm:text-base text-base-content/80 leading-relaxed">
                  การดูแลสุขภาพให้อายุยืน (Healthspan) และการวางแผนการเงินที่สบายใจ ไม่มีสูตรสำเร็จเดียวที่ใช้ได้กับทุกคน เพราะแต่ละคนมีจังหวะชีวิต การรับมือความเครียด และวิธีตัดสินใจที่ต่างกัน
                </p>
              </div>

              {/* 3 Info Pillars: คืออะไร / อ้างอิงจากไหน / เพื่ออะไร */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300/50 space-y-1.5">
                  <div className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-secondary" />
                    <span>การประเมินนี้คืออะไร?</span>
                  </div>
                  <p className="text-xs text-base-content/75 leading-relaxed">
                    แบบสำรวจบุคลิกภาพ 5 มิติหลัก (OCEAN) — การเปิดรับสิ่งใหม่, วินัย, พลังสังคม, ความเข้าอกเข้าใจ และความไวต่อความรู้สึก โดยแสดงผลเป็นกราฟและบุคลิกภาพที่อ่านง่าย
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300/50 space-y-1.5">
                  <div className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span>อ้างอิงจากงานวิจัยไหน?</span>
                  </div>
                  <p className="text-xs text-base-content/75 leading-relaxed">
                    พัฒนาจากชุดข้อคำถามสาธารณสมบัติ (Public Domain) <strong>TIPI</strong> (Gosling et al., 2003) และ <strong>IPIP-50</strong> (Goldberg, 1999) พร้อมเชื่อมโยงงานวิจัยสุขภาพและจิตวิทยาการเงินที่ตรวจสอบได้จริงทุกหัวข้อ
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300/50 space-y-1.5">
                  <div className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>ประเมินเพื่ออะไร?</span>
                  </div>
                  <p className="text-xs text-base-content/75 leading-relaxed">
                    เพื่อเข้าใจจุดแข็งธรรมชาติ รู้วิธีพักผ่อนดูแลใจให้ตรงจริต และเลือกสไตล์การออม-คุ้มครองความเสี่ยงที่ทำให้คุณหลับสบายในระยะยาว
                  </p>
                </div>
              </div>

              {/* 2. กล่องบ่งชี้ชัดเจน (Non-Clinical Disclaimer) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs sm:text-sm">
                  <div className="font-extrabold text-amber-900 [[data-theme=zen-dark]_&]:text-amber-200">
                    ข้อบ่งชี้สำคัญก่อนเริ่มทำแบบประเมิน (Non-Clinical Disclaimer)
                  </div>
                  <p className="text-amber-900/90 [[data-theme=zen-dark]_&]:text-amber-100/90 leading-relaxed">
                    {NON_CLINICAL_DISCLAIMER} ไม่มีคำตอบที่ถูกหรือผิด และระบบคำนวณผลด้วยสูตรทางจิตวิทยาโดยตรง (ไม่ใช้ AI แต่งเติมข้อมูล)
                  </p>
                </div>
              </div>

              {/* Resume Draft Banner (if user paused earlier) */}
              {savedDraft && Object.keys(savedDraft.answers || {}).length > 0 && (
                <div className="p-4 rounded-2xl bg-primary/8 border border-primary/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm">
                    <strong className="text-primary">พบแบบประเมินที่ทำค้างไว้: </strong>
                    <span className="text-base-content/80">
                      โหมด {savedDraft.mode === 'DEEP' ? 'ละเอียด 50 ข้อ' : 'Fast Screen 10 ข้อ'} (ตอบไปแล้ว{' '}
                      {Object.keys(savedDraft.answers).length} ข้อ)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={resumeDraft}
                      className="btn btn-primary btn-xs sm:btn-sm rounded-xl font-bold text-primary-content gap-1"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>ทำต่อจากข้อเดิม</span>
                    </button>
                    <button
                      type="button"
                      onClick={clearDraft}
                      className="btn btn-ghost btn-xs sm:btn-sm rounded-xl text-base-content/60"
                    >
                      เริ่มใหม่
                    </button>
                  </div>
                </div>
              )}

              {/* 3. เลือกโหมดการประเมิน (2 แบบ) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                {/* Mode 1: Fast Screen */}
                <div className="p-6 rounded-3xl bg-base-100 border border-base-300/80 hover:border-primary/50 transition-all flex flex-col justify-between gap-5 shadow-xs">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/15 text-secondary text-xs font-extrabold">
                        <Zap className="w-3.5 h-3.5" />
                        <span>Fast Screen</span>
                      </span>
                      <span className="text-xs font-bold text-base-content/60 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>1–2 นาที</span>
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-primary">สแกนบุคลิกภาพแบบเร็ว (10 ข้อ)</h3>
                    <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                      เหมาะสำหรับผู้ที่ต้องการเห็นภาพรวมบุคลิกภาพ 5 มิติ และบุคลิกภาพหลัก (Archetype) อย่างรวดเร็ว อ้างอิงแบบวัด TIPI (Gosling et al., 2003)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => startAssessment('FAST')}
                    className="btn btn-outline btn-primary btn-md w-full rounded-2xl font-bold gap-2"
                  >
                    <span>เริ่มแบบสแกนเร็ว (10 ข้อ)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Mode 2: Deep Assessment */}
                <div className="p-6 rounded-3xl bg-primary/5 border-2 border-primary/35 hover:border-primary transition-all flex flex-col justify-between gap-5 shadow-sm relative">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-primary-content text-xs font-extrabold">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>แนะนำ • เจาะลึกแม่นยำ</span>
                      </span>
                      <span className="text-xs font-bold text-base-content/65 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>5–6 นาที</span>
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-primary">ประเมินเชิงลึกฉบับเต็ม (50 ข้อ)</h3>
                    <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                      แบ่งเป็น 5 บทสั้นๆ (บทละ 10 ข้อพร้อมการ์ดพักสายตา) ให้ความแม่นยำสูงตามมาตรฐาน IPIP-50 พร้อมรายงานเจาะลึกสุขภาพ ใจสงบ สไตล์การเงิน และบันทึกเป็น PDF ได้
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => startAssessment('DEEP')}
                    className="btn btn-primary btn-md w-full rounded-2xl font-bold gap-2 text-primary-content shadow-xs"
                  >
                    <span>เริ่มแบบประเมินละเอียด (50 ข้อ)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* 4. ประวัติผลประเมินเดิม (เฉพาะสมาชิกที่ล็อกอิน — ซิงก์ข้ามเครื่อง) */}
            {currentUser && (history.length > 0 || loadingHistory) && (
              <div className="zen-surface rounded-3xl p-6 border border-base-300/60 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-primary flex items-center gap-2">
                    <History className="w-4 h-4 text-secondary" />
                    <span>ประวัติผลประเมินที่บันทึกไว้ในบัญชีของคุณ ({history.length})</span>
                  </h3>
                </div>

                {loadingHistory ? (
                  <p className="text-xs text-base-content/60">กำลังโหลดประวัติ...</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {history.slice(0, 6).map((item) => {
                      const arch = ARCHETYPES[item.archetypeKey];
                      return (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl bg-base-100 border border-base-300/70 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] text-base-content/60">
                              <span className="font-bold text-primary">
                                {item.mode === 'DEEP' ? 'แบบละเอียด 50 ข้อ' : 'Fast Screen 10 ข้อ'}
                              </span>
                              <span>
                                {new Date(item.createdAt).toLocaleDateString('th-TH', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: '2-digit',
                                })}
                              </span>
                            </div>
                            <div className="text-sm font-extrabold text-primary">
                              {arch?.thaiTitle || item.archetypeKey}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-base-300/40">
                            <button
                              type="button"
                              onClick={() => handleOpenSavedItem(item)}
                              className="btn btn-xs btn-primary rounded-lg font-bold text-primary-content"
                            >
                              เปิดดูรายงาน
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSavedItem(item.id)}
                              className="btn btn-xs btn-ghost text-error rounded-lg"
                              title="ลบผลประเมินนี้"
                              aria-label="ลบผลประเมินนี้"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* =========================================
            STAGE 2: ANTI-FATIGUE 1-QUESTION-AT-A-TIME QUIZ
           ========================================= */}
        {stage === 'QUIZ' && currentQuestion && (
          <div className="zen-surface rounded-[2rem] p-6 sm:p-8 lg:p-12 border border-primary/20 shadow-sm space-y-7 w-full animate-fade-in">
            {/* Progress Header */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-base-content/70">
                <span className="text-primary">
                  {mode === 'DEEP'
                    ? `บทที่ ${Math.floor(currentIndex / 10) + 1}/5 • ข้อที่ ${currentIndex + 1} จาก ${questions.length}`
                    : `Fast Screen • ข้อที่ ${currentIndex + 1} จาก ${questions.length}`}
                </span>
                <span className="tabular-nums text-primary">{progressPct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-base-200 overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="py-4 sm:py-6 text-center space-y-2">
              <p className="text-xs font-semibold text-base-content/55">
                ข้อความนี้ตรงกับตัวตนโดยธรรมชาติของคุณมากแค่ไหน?
              </p>
              <h3 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-primary leading-snug text-balance">
                &ldquo;{currentQuestion.text}&rdquo;
              </h3>
            </div>

            {/* 5 Humanized Big Touch Buttons (Auto-Advance) */}
            <div className="space-y-2.5">
              {LIKERT_OPTIONS.map((opt) => {
                const selected = answers[currentQuestion.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectOption(opt.value)}
                    className={`w-full text-left px-5 py-3.5 sm:py-4 rounded-2xl border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] ${
                      selected
                        ? 'bg-primary text-primary-content border-primary shadow-sm font-bold'
                        : 'bg-base-100 hover:bg-primary/6 hover:border-primary/40 border-base-300/80 text-base-content/90 font-medium'
                    }`}
                  >
                    <span className="text-sm sm:text-base">{opt.label}</span>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                        selected
                          ? 'bg-white/20 text-primary-content'
                          : 'bg-base-200 text-base-content/60'
                      }`}
                    >
                      {opt.value}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quiz Navigation Footer */}
            <div className="pt-4 border-t border-base-300/50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
                  isAdvancingRef.current = false;
                  if (currentIndex === 0) setStage('INTRO');
                  else setCurrentIndex((i) => Math.max(0, i - 1));
                }}
                className="btn btn-ghost btn-sm rounded-xl font-bold gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{currentIndex === 0 ? 'กลับหน้าเลือกโหมด' : 'ย้อนกลับ'}</span>
              </button>

              <span className="text-[11px] text-base-content/55">
                เลือกคำตอบแล้วระบบจะเลื่อนข้อถัดไปอัตโนมัติ (บันทึกค้างไว้ได้)
              </span>
            </div>
          </div>
        )}

        {/* =========================================
            STAGE 2.5: ANTI-FATIGUE CHAPTER MILESTONE CARD (DEEP MODE)
           ========================================= */}
        {stage === 'MILESTONE' && activeMilestone && (
          <div className="zen-surface rounded-[2rem] p-8 sm:p-12 border border-secondary/35 shadow-sm w-full text-center space-y-6 animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center mx-auto">
              <Sparkles className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-secondary">
                พักสายตาสักครู่
              </span>
              <h3 className="text-2xl font-black text-primary">{activeMilestone.chapterTitle}</h3>
            </div>

            <div className="p-5 rounded-2xl bg-base-200/60 border border-base-300/60 text-left space-y-1.5">
              <div className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-secondary" />
                <span>{activeMilestone.factTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                {activeMilestone.factBody}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveMilestone(null);
                setStage('QUIZ');
              }}
              className="btn btn-primary btn-md rounded-2xl font-bold px-8 gap-2 text-primary-content"
            >
              <span>ไปต่อบทถัดไป</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* =========================================
            STAGE 3: VISUAL REPORT + PDF + SAVE
           ========================================= */}
        {stage === 'REPORT' && report && (
          <PersonalityReport
            report={report}
            previousAssessment={previousForComparison}
            currentUser={currentUser}
            isSaved={isSaved}
            saving={saving}
            onSaveToAccount={handleSaveToAccount}
            onStartDeepMode={() => startAssessment('DEEP')}
            onRetake={() => {
              try {
                sessionStorage.removeItem(LAST_RESULT_KEY);
              } catch {
                // Ignore
              }
              setReport(null);
              setStage('INTRO');
            }}
          />
        )}
      </div>
    </section>
  );
}

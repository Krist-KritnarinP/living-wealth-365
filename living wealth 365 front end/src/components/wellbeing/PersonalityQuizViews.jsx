import { Sparkles, BookOpen, ArrowLeft, ArrowRight } from 'lucide-react';
import { LIKERT_OPTIONS } from '../../data/personalityAssessment';

export function PersonalityQuizCard({
  mode,
  currentIndex,
  totalQuestions,
  progressPct,
  currentQuestion,
  selectedValue,
  onSelectOption,
  onBack,
}) {
  return (
    <div className="zen-surface rounded-[2rem] p-6 sm:p-8 lg:p-12 border border-primary/20 shadow-sm space-y-7 w-full animate-fade-in">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-base-content/70">
          <span className="text-primary">
            {mode === 'DEEP'
              ? `บทที่ ${Math.floor(currentIndex / 10) + 1}/5 • ข้อที่ ${currentIndex + 1} จาก ${totalQuestions}`
              : `Fast Screen • ข้อที่ ${currentIndex + 1} จาก ${totalQuestions}`}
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

      <div className="py-4 sm:py-6 text-center space-y-2">
        <p className="text-xs font-semibold text-base-content/55">
          ข้อความนี้ตรงกับตัวตนโดยธรรมชาติของคุณมากแค่ไหน?
        </p>
        <h3 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-primary leading-snug text-balance">
          &ldquo;{currentQuestion.text}&rdquo;
        </h3>
      </div>

      <div className="space-y-2.5">
        {LIKERT_OPTIONS.map((opt) => {
          const selected = selectedValue === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelectOption(opt.value)}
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

      <div className="pt-4 border-t border-base-300/50 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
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
  );
}

export function PersonalityMilestoneCard({ milestone, onContinue }) {
  return (
    <div className="zen-surface rounded-[2rem] p-8 sm:p-12 border border-secondary/35 shadow-sm w-full text-center space-y-6 animate-fade-in">
      <div className="w-14 h-14 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center mx-auto">
        <Sparkles className="w-7 h-7" />
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-extrabold uppercase tracking-wider text-secondary">
          พักสายตาสักครู่
        </span>
        <h3 className="text-2xl font-black text-primary">{milestone.chapterTitle}</h3>
      </div>

      <div className="p-5 rounded-2xl bg-base-200/60 border border-base-300/60 text-left space-y-1.5">
        <div className="text-xs font-extrabold text-primary flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-secondary" />
          <span>{milestone.factTitle}</span>
        </div>
        <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">
          {milestone.factBody}
        </p>
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="btn btn-primary btn-md rounded-2xl font-bold px-8 gap-2 text-primary-content"
      >
        <span>ไปต่อบทถัดไป</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

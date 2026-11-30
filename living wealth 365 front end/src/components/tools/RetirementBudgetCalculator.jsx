import { useState, useMemo } from 'react';
import { Calculator, LineChart } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { retirementPlansApi } from '../../api';
import { PDPA_CONSENT_VERSION } from '../../constants/financialTools';
import {
  DEFAULT_BASIC_INPUTS,
  DEFAULT_ADVANCED_INPUTS,
  calculateBasicRetirementBudget,
  calculateAdvancedRetirementPlan,
  buildRetirementBudgetSummary,
} from '../../utils/retirementBudgetCalculator';
import PdpaConsentGate, { PdpaStatusBar } from './PdpaConsentGate';
import RetirementBasicForm from './RetirementBasicForm';
import RetirementAdvancedForm from './RetirementAdvancedForm';
import RetirementSummaryCard from './RetirementSummaryCard';
import RetirementProjectionChart from './RetirementProjectionChart';

const PDPA_STORAGE_KEY = 'lw365_retirement_pdpa_mode_v1';

const SAMPLE_BASIC = {
  essential: 18000,
  lifestyle: 10000,
  health: 6000,
  housing: 4500,
  debt: 0,
  annualIrregular: 36000,
  monthlyIncome: 15000,
};

export default function RetirementBudgetCalculator({
  initialMode = 'BASIC',
  autoPromptPdpa = false,
}) {
  const { showToast } = useToast();

  const [mode, setMode] = useState(initialMode === 'ADVANCED' ? 'ADVANCED' : 'BASIC');
  const [basicInputs, setBasicInputs] = useState(DEFAULT_BASIC_INPUTS);
  const [advancedInputs, setAdvancedInputs] = useState(DEFAULT_ADVANCED_INPUTS);

  const [pdpaMode, setPdpaMode] = useState(() => {
    try {
      const saved = sessionStorage.getItem(PDPA_STORAGE_KEY);
      if (saved === 'SAVE_FOR_CONSULTATION' || saved === 'PRIVACY_ONLY') return saved;
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const [pdpaDialogOpen, setPdpaDialogOpen] = useState(() => {
    if (!autoPromptPdpa) return false;
    try {
      const saved = sessionStorage.getItem(PDPA_STORAGE_KEY);
      return !(saved === 'SAVE_FOR_CONSULTATION' || saved === 'PRIVACY_ONLY');
    } catch {
      return true;
    }
  });
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');

  const handleSelectPdpaMode = (selected) => {
    setPdpaMode(selected);
    setPdpaDialogOpen(false);
    try {
      sessionStorage.setItem(PDPA_STORAGE_KEY, selected);
    } catch {
      // ignore
    }
    showToast(
      selected === 'SAVE_FOR_CONSULTATION'
        ? 'บันทึกการยินยอม PDPA แล้ว สามารถส่งผลคำนวณให้ที่ปรึกษาได้ด้านล่าง'
        : 'เปิดโหมดคำนวณส่วนตัวแล้ว ระบบจะไม่เก็บข้อมูลของคุณบนเซิร์ฟเวอร์',
      'info'
    );
  };

  const basicResult = useMemo(
    () => calculateBasicRetirementBudget(basicInputs),
    [basicInputs]
  );

  const advancedResult = useMemo(
    () => calculateAdvancedRetirementPlan(basicInputs, advancedInputs),
    [basicInputs, advancedInputs]
  );

  const handleBasicChange = (key, value) => {
    setBasicInputs((prev) => ({ ...prev, [key]: value }));
    if (submittedRef) setSubmittedRef('');
  };

  const handleAdvancedChange = (key, value) => {
    setAdvancedInputs((prev) => ({ ...prev, [key]: value }));
    if (submittedRef) setSubmittedRef('');
  };

  const handleApplyPreset = (preset) => {
    setAdvancedInputs((prev) => ({
      ...prev,
      preRetirementReturn: preset.preRetirementReturn,
      postRetirementReturn: preset.postRetirementReturn,
      inflationRate: preset.inflationRate,
    }));
  };

  const handleFillSample = () => {
    setBasicInputs(SAMPLE_BASIC);
    setSubmittedRef('');
    showToast('กรอกตัวเลขตัวอย่างเรียบร้อยแล้ว สามารถปรับแก้ตามจริงได้ทันที', 'info');
  };

  const handleReset = () => {
    setBasicInputs(DEFAULT_BASIC_INPUTS);
    setAdvancedInputs(DEFAULT_ADVANCED_INPUTS);
    setSubmittedRef('');
    showToast('รีเซ็ตข้อมูลเริ่มต้นเรียบร้อยแล้ว', 'info');
  };

  const handleCopySummary = async () => {
    const text = buildRetirementBudgetSummary({
      mode,
      basicResult,
      advancedResult: mode === 'ADVANCED' ? advancedResult : null,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast('คัดลอกสรุปผลการวางแผนเรียบร้อยแล้ว', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาลองอีกครั้ง', 'error');
    }
  };

  const handleSubmitPlan = async (contact) => {
    if (pdpaMode !== 'SAVE_FOR_CONSULTATION') return;

    setSubmitting(true);
    try {
      const payload = {
        consentAccepted: true,
        consentVersion: PDPA_CONSENT_VERSION,
        name: contact.name.trim(),
        phone: contact.phone.trim(),
        lineId: contact.lineId.trim(),
        preferredTime: contact.preferredTime,
        notes: contact.notes.trim(),
        website: contact.website,
        mode,
        inputs: mode === 'ADVANCED' ? { basic: basicInputs, advanced: advancedInputs } : { basic: basicInputs },
        summary:
          mode === 'ADVANCED'
            ? {
                totalMonthlyExpense: basicResult.totalMonthlyExpense,
                totalYearlyExpense: basicResult.totalYearlyExpense,
                monthlyIncome: basicResult.monthlyIncome,
                monthlyGap: basicResult.monthlyGap,
                inflatedMonthlyExpenseAtRetirement: advancedResult.inflatedMonthlyExpenseAtRetirement,
                requiredFund: advancedResult.requiredFund,
                projectedFund: advancedResult.projectedFund,
                fundGap: advancedResult.fundGap,
                readinessPercent: advancedResult.readinessPercent,
                depletionAge: advancedResult.depletionAge,
                additionalMonthlySavingsNeeded: advancedResult.additionalMonthlySavingsNeeded,
              }
            : {
                totalMonthlyExpense: basicResult.totalMonthlyExpense,
                totalYearlyExpense: basicResult.totalYearlyExpense,
                monthlyIncome: basicResult.monthlyIncome,
                monthlyGap: basicResult.monthlyGap,
                yearlyGap: basicResult.yearlyGap,
                status: basicResult.status,
              },
        monthlyExpense: basicResult.totalMonthlyExpense,
        monthlyIncome: basicResult.monthlyIncome,
        monthlyGap: basicResult.monthlyGap,
        requiredFund: mode === 'ADVANCED' ? advancedResult.requiredFund : null,
        projectedFund: mode === 'ADVANCED' ? advancedResult.projectedFund : null,
      };

      const res = await retirementPlansApi.submit(payload);
      const refId = res?.submission?.id ? res.submission.id.slice(0, 8).toUpperCase() : 'LW365-OK';
      setSubmittedRef(refId);
      showToast('บันทึกแผนและส่งต่อให้ที่ปรึกษาเรียบร้อยแล้ว', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Native <dialog> PDPA Consent Modal */}
      <PdpaConsentGate
        open={pdpaDialogOpen}
        currentMode={pdpaMode}
        onSelectMode={handleSelectPdpaMode}
        onClose={() => setPdpaDialogOpen(false)}
      />

      {/* PDPA Privacy Status Bar */}
      <PdpaStatusBar
        mode={pdpaMode}
        onSelectMode={handleSelectPdpaMode}
        onOpenDialog={() => setPdpaDialogOpen(true)}
      />

      {/* Mode Switcher: Phase 1 Basic vs Phase 2 Advanced */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div
          role="tablist"
          aria-label="เลือกระดับเครื่องคำนวณงบประมาณหลังเกษียณ"
          className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-base-200/80 border border-base-300/60"
        >
          <button
            type="button"
            role="tab"
            id="retire-mode-basic"
            aria-selected={mode === 'BASIC'}
            onClick={() => setMode('BASIC')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              mode === 'BASIC'
                ? 'bg-primary text-primary-content shadow-xs'
                : 'text-base-content/80 hover:text-primary hover:bg-base-100/70'
            }`}
          >
            <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>โหมดพื้นฐาน (งบรายเดือน)</span>
          </button>

          <button
            type="button"
            role="tab"
            id="retire-mode-advanced"
            aria-selected={mode === 'ADVANCED'}
            onClick={() => setMode('ADVANCED')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              mode === 'ADVANCED'
                ? 'bg-primary text-primary-content shadow-xs'
                : 'text-base-content/80 hover:text-primary hover:bg-base-100/70'
            }`}
          >
            <LineChart className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>โหมดวางแผนเชิงลึก (เงินเฟ้อ + กราฟ)</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-base-content/75">
          {mode === 'BASIC'
            ? 'ประเมินรายรับ รายจ่าย และส่วนต่างต่อเดือน-ต่อปีได้ทันที'
            : 'คำนวณอายุ เงินเฟ้อ เงินสะสม ผลตอบแทน และกราฟจำลองจนถึงอายุขัย'}
        </p>
      </div>

      {/* Main 2-Column Responsive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <RetirementBasicForm
            inputs={basicInputs}
            onChangeField={handleBasicChange}
            onFillSample={handleFillSample}
            onReset={handleReset}
          />

          {mode === 'ADVANCED' && (
            <RetirementAdvancedForm
              advancedInputs={advancedInputs}
              onChangeAdvanced={handleAdvancedChange}
              onApplyPreset={handleApplyPreset}
            />
          )}
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <RetirementSummaryCard
            mode={mode}
            basicResult={basicResult}
            advancedResult={mode === 'ADVANCED' ? advancedResult : null}
            pdpaMode={pdpaMode}
            onCopySummary={handleCopySummary}
            copied={copied}
            onReset={handleReset}
            onRequestPdpaChange={() => setPdpaDialogOpen(true)}
            onSubmitPlan={handleSubmitPlan}
            submitting={submitting}
            submittedRef={submittedRef}
          />
        </div>
      </div>

      {/* Phase 2 Full-Width Interactive Projection Chart */}
      {mode === 'ADVANCED' && (
        <RetirementProjectionChart advancedResult={advancedResult} />
      )}
    </div>
  );
}

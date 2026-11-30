import { CalendarRange, PiggyBank, TrendingUp, Percent } from 'lucide-react';
import { ADVANCED_SCENARIO_PRESETS } from '../../constants/financialTools';
import { parseMoneyInput } from '../../utils/retirementBudgetCalculator';

function formatInputDisplay(val) {
  const num = parseMoneyInput(val);
  return num > 0 ? Math.round(num).toLocaleString('th-TH') : '';
}

export default function RetirementAdvancedForm({
  advancedInputs,
  onChangeAdvanced,
  onApplyPreset,
}) {
  const yearsToRetirement = Math.max(
    1,
    (Number(advancedInputs.retirementAge) || 60) - (Number(advancedInputs.currentAge) || 35)
  );
  const yearsInRetirement = Math.max(
    1,
    (Number(advancedInputs.lifeExpectancy) || 85) - (Number(advancedInputs.retirementAge) || 60)
  );

  return (
    <div className="zen-surface rounded-3xl border border-base-300/70 p-5 sm:p-7 lg:p-8 space-y-6">
      <div className="border-b border-base-300/50 pb-4 space-y-1">
        <p className="text-xs font-bold uppercase tracking-wider text-secondary">
          โหมดวางแผนเชิงลึก (Phase 2)
        </p>
        <h2 className="text-lg sm:text-xl font-black text-primary">
          สมมติฐานอายุ เงินเฟ้อ เงินสะสม และผลตอบแทน
        </h2>
        <p className="text-xs sm:text-sm text-base-content/75">
          จำลองมูลค่าค่าใช้จ่ายหลังปรับเงินเฟ้อและแนวโน้มเงินสะสมตั้งแต่วันนี้จนถึงอายุขัยคาดการณ์
        </p>
      </div>

      {/* Quick Risk/Return Presets */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs sm:text-sm font-bold text-primary">
          เลือกชุดสมมติฐานผลตอบแทนมาตรฐาน
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {ADVANCED_SCENARIO_PRESETS.map((preset) => {
            const isSelected =
              Number(advancedInputs.preRetirementReturn) === preset.preRetirementReturn &&
              Number(advancedInputs.postRetirementReturn) === preset.postRetirementReturn;

            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onApplyPreset(preset)}
                className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-primary text-primary-content border-primary shadow-xs'
                    : 'bg-base-100/80 border-base-300/80 hover:border-primary/50 text-base-content'
                }`}
              >
                <div className="font-bold text-sm">{preset.label}</div>
                <div
                  className={`text-xs mt-0.5 leading-snug ${
                    isSelected ? 'text-primary-content/85' : 'text-base-content/70'
                  }`}
                >
                  {preset.desc}
                </div>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Age & Timeline */}
      <fieldset className="space-y-3">
        <legend className="inline-flex items-center gap-2 text-sm font-bold text-primary">
          <CalendarRange className="w-4 h-4 text-secondary" aria-hidden="true" />
          <span>กรอบเวลาชีวิต</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="space-y-1">
            <label htmlFor="adv-currentAge" className="text-xs sm:text-sm font-semibold text-base-content/85 block">
              อายุปัจจุบัน (ปี)
            </label>
            <input
              id="adv-currentAge"
              name="currentAge"
              type="number"
              min={18}
              max={80}
              value={advancedInputs.currentAge}
              onChange={(e) => onChangeAdvanced('currentAge', Number(e.target.value))}
              className="input input-bordered w-full rounded-2xl min-h-12 font-bold tabular-nums bg-base-100 focus:input-primary"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="adv-retirementAge" className="text-xs sm:text-sm font-semibold text-base-content/85 block">
              อายุเกษียณเป้าหมาย (ปี)
            </label>
            <input
              id="adv-retirementAge"
              name="retirementAge"
              type="number"
              min={Math.max(19, (Number(advancedInputs.currentAge) || 35) + 1)}
              max={85}
              value={advancedInputs.retirementAge}
              onChange={(e) => onChangeAdvanced('retirementAge', Number(e.target.value))}
              className="input input-bordered w-full rounded-2xl min-h-12 font-bold tabular-nums bg-base-100 focus:input-primary"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="adv-lifeExpectancy" className="text-xs sm:text-sm font-semibold text-base-content/85 block">
              อายุขัยคาดการณ์ (ปี)
            </label>
            <input
              id="adv-lifeExpectancy"
              name="lifeExpectancy"
              type="number"
              min={Math.max(61, (Number(advancedInputs.retirementAge) || 60) + 1)}
              max={105}
              value={advancedInputs.lifeExpectancy}
              onChange={(e) => onChangeAdvanced('lifeExpectancy', Number(e.target.value))}
              className="input input-bordered w-full rounded-2xl min-h-12 font-bold tabular-nums bg-base-100 focus:input-primary"
            />
          </div>
        </div>
        <p className="text-xs font-semibold text-primary bg-primary/5 border border-primary/15 rounded-xl px-3.5 py-2 tabular-nums">
          ระยะเวลาสะสมก่อนเกษียณ {yearsToRetirement} ปี • ระยะเวลาใช้เงินหลังเกษียณ {yearsInRetirement} ปี
        </p>
      </fieldset>

      {/* Savings Inputs */}
      <fieldset className="space-y-3">
        <legend className="inline-flex items-center gap-2 text-sm font-bold text-primary">
          <PiggyBank className="w-4 h-4 text-secondary" aria-hidden="true" />
          <span>เงินสะสมเพื่อการเกษียณ</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="adv-currentSavings" className="text-xs sm:text-sm font-semibold text-base-content/85 block">
              เงินสะสมตั้งต้นที่มีอยู่แล้ว (บาท)
            </label>
            <input
              id="adv-currentSavings"
              name="currentSavings"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="เช่น 500,000"
              value={formatInputDisplay(advancedInputs.currentSavings)}
              onChange={(e) => onChangeAdvanced('currentSavings', parseMoneyInput(e.target.value))}
              className="input input-bordered w-full rounded-2xl min-h-12 font-bold tabular-nums bg-base-100 focus:input-primary"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="adv-monthlySavings" className="text-xs sm:text-sm font-semibold text-base-content/85 block">
              เงินออม/ลงทุนเพิ่มต่อเดือน (บาท/เดือน)
            </label>
            <input
              id="adv-monthlySavings"
              name="monthlySavings"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="เช่น 15,000"
              value={formatInputDisplay(advancedInputs.monthlySavings)}
              onChange={(e) => onChangeAdvanced('monthlySavings', parseMoneyInput(e.target.value))}
              className="input input-bordered w-full rounded-2xl min-h-12 font-bold tabular-nums bg-base-100 focus:input-primary"
            />
          </div>
        </div>
      </fieldset>

      {/* Inflation & Return Rates */}
      <fieldset className="space-y-3">
        <legend className="inline-flex items-center gap-2 text-sm font-bold text-primary">
          <TrendingUp className="w-4 h-4 text-secondary" aria-hidden="true" />
          <span>อัตราเงินเฟ้อและผลตอบแทนคาดหวัง (% ต่อปี)</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="space-y-1">
            <label htmlFor="adv-inflationRate" className="text-xs sm:text-sm font-semibold text-base-content/85 flex items-center gap-1">
              <Percent className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
              <span>เงินเฟ้อเฉลี่ย/ปี</span>
            </label>
            <input
              id="adv-inflationRate"
              name="inflationRate"
              type="number"
              step="0.5"
              min={0}
              max={15}
              value={advancedInputs.inflationRate}
              onChange={(e) => onChangeAdvanced('inflationRate', Number(e.target.value))}
              className="input input-bordered w-full rounded-2xl min-h-12 font-bold tabular-nums bg-base-100 focus:input-primary"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="adv-preReturn" className="text-xs sm:text-sm font-semibold text-base-content/85 block">
              ผลตอบแทนก่อนเกษียณ (%)
            </label>
            <input
              id="adv-preReturn"
              name="preRetirementReturn"
              type="number"
              step="0.5"
              min={0}
              max={20}
              value={advancedInputs.preRetirementReturn}
              onChange={(e) => onChangeAdvanced('preRetirementReturn', Number(e.target.value))}
              className="input input-bordered w-full rounded-2xl min-h-12 font-bold tabular-nums bg-base-100 focus:input-primary"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="adv-postReturn" className="text-xs sm:text-sm font-semibold text-base-content/85 block">
              ผลตอบแทนหลังเกษียณ (%)
            </label>
            <input
              id="adv-postReturn"
              name="postRetirementReturn"
              type="number"
              step="0.5"
              min={0}
              max={15}
              value={advancedInputs.postRetirementReturn}
              onChange={(e) => onChangeAdvanced('postRetirementReturn', Number(e.target.value))}
              className="input input-bordered w-full rounded-2xl min-h-12 font-bold tabular-nums bg-base-100 focus:input-primary"
            />
          </div>
        </div>
        <p className="text-xs text-base-content/70 leading-relaxed">
          รายจ่ายปรับเพิ่มตามเงินเฟ้อทุกปี ส่วนรายได้หลังเกษียณคำนวณแบบคงที่เพื่อความปลอดภัยของแผน
        </p>
      </fieldset>
    </div>
  );
}

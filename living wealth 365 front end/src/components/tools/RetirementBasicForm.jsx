import {
  ShoppingBasket,
  Heart,
  HeartPulse,
  Home,
  CreditCard,
  CalendarDays,
  Wallet,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { RETIREMENT_EXPENSE_FIELDS } from '../../constants/financialTools';
import { formatBaht, parseMoneyInput } from '../../utils/retirementBudgetCalculator';

const ICON_MAP = {
  ShoppingBasket,
  Heart,
  HeartPulse,
  Home,
  CreditCard,
  CalendarDays,
};

function formatInputDisplay(val) {
  const num = parseMoneyInput(val);
  return num > 0 ? Math.round(num).toLocaleString('th-TH') : '';
}

export default function RetirementBasicForm({
  inputs,
  onChangeField,
  onFillSample,
  onReset,
}) {
  const monthlyIrregularPreview = Math.round(parseMoneyInput(inputs.annualIrregular) / 12);

  return (
    <div className="zen-surface rounded-3xl border border-base-300/70 p-5 sm:p-7 lg:p-8 space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-base-300/50 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            ขั้นตอนที่ 01
          </p>
          <h2 className="text-lg sm:text-xl font-black text-primary">
            01 — สำรวจงบประมาณหลังเกษียณของคุณ
          </h2>
          <p className="text-xs sm:text-sm text-base-content/75">
            กรอกประมาณการค่าใช้จ่ายและรายได้ตามรูปแบบชีวิตที่ต้องการ (หน่วยเป็นบาท)
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={onFillSample}
            className="btn btn-xs sm:btn-sm btn-outline border-primary/30 text-primary hover:bg-primary hover:text-primary-content rounded-xl font-bold gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ใส่ตัวเลขตัวอย่าง</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="btn btn-xs sm:btn-sm btn-ghost text-base-content/75 hover:text-primary rounded-xl font-semibold gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ล้างค่า</span>
          </button>
        </div>
      </div>

      {/* Expense Inputs (6 categories) */}
      <div className="space-y-4">
        {RETIREMENT_EXPENSE_FIELDS.map((field) => {
          const Icon = ICON_MAP[field.iconName] || Wallet;
          const inputId = `retire-basic-${field.key}`;
          const helpId = `${inputId}-help`;

          return (
            <div key={field.key} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={inputId}
                  className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-primary cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                  <span>{field.label}</span>
                </label>
                {field.key === 'annualIrregular' && monthlyIrregularPreview > 0 && (
                  <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full tabular-nums">
                    เฉลี่ย {formatBaht(monthlyIrregularPreview)} / เดือน
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <input
                  id={inputId}
                  name={field.key}
                  type="text"
                  inputMode="numeric"
                  enterKeyHint="next"
                  autoComplete="off"
                  placeholder="ระบุจำนวนเงิน"
                  aria-describedby={helpId}
                  value={formatInputDisplay(inputs[field.key])}
                  onChange={(e) => onChangeField(field.key, parseMoneyInput(e.target.value))}
                  className="input input-bordered flex-1 rounded-2xl min-h-12 text-base font-semibold tabular-nums bg-base-100 focus:input-primary"
                />
                <span className="text-xs sm:text-sm font-semibold text-base-content/75 w-22 sm:w-24 shrink-0 text-right">
                  {field.unit}
                </span>
              </div>
              <p id={helpId} className="text-xs text-base-content/70 leading-relaxed">
                {field.helper}
              </p>
            </div>
          );
        })}
      </div>

      {/* Divider + Retirement Monthly Income */}
      <div className="border-t border-base-300/60 pt-5 space-y-1.5">
        <label
          htmlFor="retire-basic-monthlyIncome"
          className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-primary cursor-pointer"
        >
          <Wallet className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
          <span>รายได้หลังเกษียณต่อเดือน</span>
        </label>
        <div className="flex items-center gap-3">
          <input
            id="retire-basic-monthlyIncome"
            name="monthlyIncome"
            type="text"
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
            placeholder="ระบุจำนวนเงิน"
            aria-describedby="retire-basic-monthlyIncome-help"
            value={formatInputDisplay(inputs.monthlyIncome)}
            onChange={(e) => onChangeField('monthlyIncome', parseMoneyInput(e.target.value))}
            className="input input-bordered flex-1 rounded-2xl min-h-12 text-base font-semibold tabular-nums bg-base-100 focus:input-primary border-success/50"
          />
          <span className="text-xs sm:text-sm font-semibold text-base-content/75 w-22 sm:w-24 shrink-0 text-right">
            บาท/เดือน
          </span>
        </div>
        <p id="retire-basic-monthlyIncome-help" className="text-xs text-base-content/70 leading-relaxed">
          เช่น เงินบำนาญประกันสังคม บำนาญข้าราชการ ประกันบำนาญ เงินปันผล หรือรายได้ค่าเช่าต่อเดือน
        </p>
      </div>
    </div>
  );
}

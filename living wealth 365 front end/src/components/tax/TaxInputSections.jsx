import { CheckCircle2 } from 'lucide-react';
import { TAX_LIMITS } from '../../utils/taxCalculator';

const SALARY_PRESETS = [30000, 50000, 70000, 100000, 150000];

export default function TaxInputSections({
  values,
  setters,
  handleNumberInput,
  isRetirementCapReached,
  formatNumber,
}) {
  return (
    <div className="lg:col-span-7 space-y-6">
      {/* หมวดที่ 1: รายได้ทั้งปี */}
      <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-base-300 pb-3">
          <h3 className="text-base sm:text-lg font-black text-primary flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">
              1
            </span>
            <span>ข้อมูลรายได้ทั้งปี</span>
          </h3>
          <span className="text-xs font-semibold text-base-content/60">
            หักค่าใช้จ่าย 50% สูงสุด 100,000 บ.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-base-content/85">
              เงินเดือนต่อเดือน (บาท)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-base-content/50">
                ฿
              </span>
              <input
                type="number"
                min="0"
                step="1000"
                placeholder="0"
                value={values.monthlySalary}
                onFocus={(e) => e.target.select()}
                onChange={handleNumberInput(setters.setMonthlySalary)}
                className="input input-bordered w-full pl-8 rounded-xl bg-base-100 font-bold text-sm"
              />
            </div>
            <span className="text-[11px] text-base-content/60">
              รวม 12 เดือน: ฿{formatNumber((Number(values.monthlySalary) || 0) * 12)}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-base-content/85">
              โบนัสตลอดปี (บาท)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-base-content/50">
                ฿
              </span>
              <input
                type="number"
                min="0"
                step="5000"
                placeholder="0"
                value={values.bonus}
                onFocus={(e) => e.target.select()}
                onChange={handleNumberInput(setters.setBonus)}
                className="input input-bordered w-full pl-8 rounded-xl bg-base-100 font-bold text-sm"
              />
            </div>
            <span className="text-[11px] text-base-content/60">โบนัสหรือเงินรางวัลประจำปี</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-base-content/85">
            เงินได้อื่นๆ ประเภท 40(2) ทั้งปี เช่น ค่าคอมมิชชัน, ค่านายหน้า (บาท)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-base-content/50">
              ฿
            </span>
            <input
              type="number"
              min="0"
              step="5000"
              placeholder="0"
              value={values.otherIncome}
              onFocus={(e) => e.target.select()}
              onChange={handleNumberInput(setters.setOtherIncome)}
              className="input input-bordered w-full pl-8 rounded-xl bg-base-100 font-bold text-sm"
            />
          </div>
          <span className="text-[11px] text-base-content/60">
            คำนวณตามเกณฑ์หักค่าใช้จ่าย 40(1)–(2) (50% สูงสุด 100,000 บ.)
          </span>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-base-content/60">ตัวเลือกรวดเร็ว:</span>
          {SALARY_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setters.setMonthlySalary(preset)}
              className={`btn btn-xs rounded-lg font-bold ${
                Number(values.monthlySalary) === preset
                  ? 'btn-primary text-white'
                  : 'btn-ghost border border-base-300'
              }`}
            >
              {preset / 1000}k/ด.
            </button>
          ))}
        </div>
      </div>

      {/* หมวดที่ 2: ค่าลดหย่อนครอบครัว */}
      <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-base-300 pb-3">
          <h3 className="text-base sm:text-lg font-black text-primary flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">
              2
            </span>
            <span>ค่าลดหย่อนส่วนตัวและครอบครัว</span>
          </h3>
          <span className="text-xs font-semibold text-success flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            ลดหย่อนส่วนตัว 60,000 บ. (อัตโนมัติ)
          </span>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-base-100 border border-base-300/60">
            <div>
              <div className="text-xs font-bold text-primary">คู่สมรส (ไม่มีเงินได้)</div>
              <div className="text-[11px] text-base-content/60">
                จดทะเบียนสมรสและไม่มีรายได้ ลดหย่อนได้ 60,000 บ.
              </div>
            </div>
            <input
              type="checkbox"
              checked={values.hasSpouse}
              onChange={(e) => setters.setHasSpouse(e.target.checked)}
              className="toggle toggle-primary"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-base-100 border border-base-300/60">
            <div>
              <div className="text-xs font-bold text-primary">บุตรคนแรก / เกิดก่อนปี 2561 (คนละ 30,000 บ.)</div>
              <div className="text-[11px] text-base-content/60">
                บุตรชอบด้วยกฎหมาย อายุไม่เกิน 25 ปีและกำลังศึกษา
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = Math.max(0, values.childrenCount - 1);
                  setters.setChildrenCount(next);
                  if (next === 0) setters.setChildrenBorn2018Count(0);
                }}
                className="btn btn-xs btn-circle btn-ghost border border-base-300 font-bold"
              >
                -
              </button>
              <span className="w-6 text-center text-sm font-black text-primary">
                {values.childrenCount}
              </span>
              <button
                type="button"
                onClick={() => setters.setChildrenCount(values.childrenCount + 1)}
                className="btn btn-xs btn-circle btn-primary font-bold text-white"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-base-100 border border-base-300/60">
            <div>
              <div className="text-xs font-bold text-primary">บุตรคนที่ 2+ เกิดตั้งแต่ พ.ศ. 2561 (คนละ 60,000 บ.)</div>
              <div className="text-[11px] text-base-content/60">
                บุตรชอบด้วยกฎหมายคนที่ 2 เป็นต้นไปที่เกิดตั้งแต่ปี 2561
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setters.setChildrenBorn2018Count(Math.max(0, values.childrenBorn2018Count - 1))}
                className="btn btn-xs btn-circle btn-ghost border border-base-300 font-bold"
              >
                -
              </button>
              <span className="w-6 text-center text-sm font-black text-primary">
                {values.childrenBorn2018Count}
              </span>
              <button
                type="button"
                disabled={values.childrenCount === 0}
                onClick={() => setters.setChildrenBorn2018Count(values.childrenBorn2018Count + 1)}
                className="btn btn-xs btn-circle btn-primary font-bold text-white disabled:opacity-40"
                title={values.childrenCount === 0 ? 'กรุณาระบุบุตรคนแรกก่อน' : undefined}
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-base-100 border border-base-300/60">
            <div>
              <div className="text-xs font-bold text-primary">
                บิดา-มารดา อายุ 60 ปีขึ้นไป (คนละ 30,000 บ.)
              </div>
              <div className="text-[11px] text-base-content/60">
                มีรายได้ไม่เกิน 30,000 บ./ปี (สูงสุด 4 คน รวมฝ่ายคู่สมรส)
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setters.setParentsCount(Math.max(0, values.parentsCount - 1))}
                className="btn btn-xs btn-circle btn-ghost border border-base-300 font-bold"
              >
                -
              </button>
              <span className="w-6 text-center text-sm font-black text-primary">
                {values.parentsCount}
              </span>
              <button
                type="button"
                onClick={() => setters.setParentsCount(Math.min(4, values.parentsCount + 1))}
                className="btn btn-xs btn-circle btn-primary font-bold text-white"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* หมวดที่ 3: ประกันและการออม */}
      <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-base-300 pb-3">
          <h3 className="text-base sm:text-lg font-black text-primary flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-secondary text-primary font-black text-xs flex items-center justify-center">
              3
            </span>
            <span>ค่าลดหย่อนประกันและการวางแผนการเงิน</span>
          </h3>
          <span className="text-xs font-semibold text-secondary">AIA Tax Advantage</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-base-content/85">
              ประกันสังคม ม.33 (สูงสุด 10,500 บ.)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-base-content/50">
                ฿
              </span>
              <input
                type="number"
                min="0"
                max={TAX_LIMITS.SOCIAL_SECURITY_CAP}
                step="500"
                placeholder="0"
                value={values.socialSecurity}
                onFocus={(e) => e.target.select()}
                onChange={handleNumberInput(setters.setSocialSecurity, TAX_LIMITS.SOCIAL_SECURITY_CAP)}
                className="input input-bordered w-full pl-8 rounded-xl bg-base-100 font-bold text-sm"
              />
            </div>
            <span className="text-[11px] text-base-content/60">
              เพดานใหม่ปี 2569–2571: สูงสุด 875 บ./เดือน (10,500 บ./ปี)
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-primary">
                เบี้ยประกันชีวิต & สุขภาพ (สูงสุด 100,000 บ.)
              </label>
              <span className="text-[10px] text-secondary font-bold">ยอดนิยม ⭐</span>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-base-content/50">
                ฿
              </span>
              <input
                type="number"
                min="0"
                max="100000"
                step="5000"
                placeholder="0"
                value={values.lifeInsurance}
                onFocus={(e) => e.target.select()}
                onChange={handleNumberInput(setters.setLifeInsurance, 100000)}
                className="input input-bordered w-full pl-8 rounded-xl bg-base-100 font-bold text-sm"
              />
            </div>
            <span className="text-[11px] text-base-content/60">
              รวมประกันสุขภาพตัวเอง (สูงสุด 25,000 บ.) ไม่เกิน 100,000 บ.
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-primary">
              เบี้ยประกันชีวิตบำนาญ (สูงสุด 200,000 บ.)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-base-content/50">
                ฿
              </span>
              <input
                type="number"
                min="0"
                max="300000"
                step="5000"
                placeholder="0"
                value={values.annuityInsurance}
                onFocus={(e) => e.target.select()}
                onChange={handleNumberInput(setters.setAnnuityInsurance, 300000)}
                className="input input-bordered w-full pl-8 rounded-xl bg-base-100 font-bold text-sm"
              />
            </div>
            <span className="text-[11px] text-base-content/60">
              ไม่เกิน 15% ของเงินได้ (โอนเติมก้อนประกันชีวิต 100,000 บ.แรกได้อัตโนมัติ)
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-base-content/85">
              กองทุนเกษียณ PVD / กบข. / RMF (บาท)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-base-content/50">
                ฿
              </span>
              <input
                type="number"
                min="0"
                max="500000"
                step="5000"
                placeholder="0"
                value={values.providentFundAndRmf}
                onFocus={(e) => e.target.select()}
                onChange={handleNumberInput(setters.setProvidentFundAndRmf, 500000)}
                className="input input-bordered w-full pl-8 rounded-xl bg-base-100 font-bold text-sm"
              />
            </div>
            <span className="text-[11px] text-base-content/60">
              รวมกับประกันบำนาญไม่เกิน 500,000 บ.
              {isRetirementCapReached && (
                <span className="text-warning font-bold"> • ถึงเพดาน 500,000 บ. แล้ว</span>
              )}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-base-content/85">
              กองทุน Thai ESG (สูงสุด 300,000 บ.)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-base-content/50">
                ฿
              </span>
              <input
                type="number"
                min="0"
                max={TAX_LIMITS.THAI_ESG_CAP}
                step="5000"
                placeholder="0"
                value={values.thaiEsg}
                onFocus={(e) => e.target.select()}
                onChange={handleNumberInput(setters.setThaiEsg, TAX_LIMITS.THAI_ESG_CAP)}
                className="input input-bordered w-full pl-8 rounded-xl bg-base-100 font-bold text-sm"
              />
            </div>
            <span className="text-[11px] text-base-content/60">
              ไม่เกิน 30% ของเงินได้ แยกเพดานอิสระจากกลุ่มเกษียณ 500,000 บ.
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-base-content/85">
              ดอกเบี้ยเงินกู้ยืมเพื่อที่อยู่อาศัย (สูงสุด 100,000 บ.)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-base-content/50">
                ฿
              </span>
              <input
                type="number"
                min="0"
                max="100000"
                step="5000"
                placeholder="0"
                value={values.homeLoanInterest}
                onFocus={(e) => e.target.select()}
                onChange={handleNumberInput(setters.setHomeLoanInterest, 100000)}
                className="input input-bordered w-full pl-8 rounded-xl bg-base-100 font-bold text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useMemo } from 'react';
import { Calculator, ShieldCheck, X } from 'lucide-react';
import { calculatePersonalTax, TAX_LIMITS } from '../../utils/taxCalculator';
import LeadCaptureForm from '../forms/LeadCaptureForm';
import TaxInputSections from './TaxInputSections';
import TaxSummaryPanel from './TaxSummaryPanel';

export default function TaxCalculator({ hideHeader = false }) {
  // Input State (Default: Realistic Thai salary earner 45,000 THB/mo)
  const [monthlySalary, setMonthlySalary] = useState(45000);
  const [bonus, setBonus] = useState(90000);
  const [otherIncome, setOtherIncome] = useState('');

  // Family Deductions
  const [hasSpouse, setHasSpouse] = useState(false);
  const [childrenCount, setChildrenCount] = useState(0);
  const [childrenBorn2018Count, setChildrenBorn2018Count] = useState(0);
  const [parentsCount, setParentsCount] = useState(0);

  // Savings & Insurance Deductions
  const [socialSecurity, setSocialSecurity] = useState(TAX_LIMITS.SOCIAL_SECURITY_CAP);
  const [lifeInsurance, setLifeInsurance] = useState(30000);
  const [annuityInsurance, setAnnuityInsurance] = useState('');
  const [providentFundAndRmf, setProvidentFundAndRmf] = useState('');
  const [thaiEsg, setThaiEsg] = useState('');
  const [homeLoanInterest, setHomeLoanInterest] = useState('');

  // Modal State for Consultation Request
  const [showConsultModal, setShowConsultModal] = useState(false);

  const handleNumberInput = (setter, max) => (e) => {
    const raw = e.target.value;
    if (raw === '') {
      setter('');
      return;
    }
    const cleaned = raw.replace(/^0+(?=\d)/, '');
    const num = Number(cleaned);
    if (isNaN(num)) return;
    if (max !== undefined && num > max) {
      setter(max);
    } else {
      setter(cleaned === '' ? '' : num);
    }
  };

  const taxResult = useMemo(() => {
    return calculatePersonalTax({
      monthlySalary: Number(monthlySalary) || 0,
      bonus: Number(bonus) || 0,
      otherIncome: Number(otherIncome) || 0,
      hasSpouse,
      childrenCount,
      childrenBorn2018Count,
      parentsCount,
      socialSecurity: Number(socialSecurity) || 0,
      lifeInsurance: Number(lifeInsurance) || 0,
      annuityInsurance: Number(annuityInsurance) || 0,
      providentFundAndRmf: Number(providentFundAndRmf) || 0,
      thaiEsg: Number(thaiEsg) || 0,
      homeLoanInterest: Number(homeLoanInterest) || 0,
    });
  }, [
    monthlySalary,
    bonus,
    otherIncome,
    hasSpouse,
    childrenCount,
    childrenBorn2018Count,
    parentsCount,
    socialSecurity,
    lifeInsurance,
    annuityInsurance,
    providentFundAndRmf,
    thaiEsg,
    homeLoanInterest,
  ]);

  const formatNumber = (num) => Math.round(Number(num) || 0).toLocaleString('th-TH');

  return (
    <div className="w-full space-y-8">
      {!hideHeader && (
        <div className="zen-surface rounded-3xl p-6 sm:p-10 border border-base-300 relative overflow-hidden shadow-xs">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-4xl space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
              <Calculator className="w-3.5 h-3.5" />
              <span>TAX PLANNING & WEALTH ADVISORY</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-primary leading-tight">
              โปรแกรมคำนวณภาษีบุคคลธรรมดา 2569–2570 (ภ.ง.ด. 90/91)
            </h2>

            <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
              คำนวณภาษีเงินได้เบื้องต้น วางแผนสิทธิลดหย่อนตามกฎหมายอย่างถูกต้อง
              และค้นหาโอกาสประหยัดภาษีได้สูงสุดถึงหลักหมื่นต่อปีด้วยแผนประกันชีวิตและสุขภาพ AIA
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <TaxInputSections
          values={{
            monthlySalary,
            bonus,
            otherIncome,
            hasSpouse,
            childrenCount,
            childrenBorn2018Count,
            parentsCount,
            socialSecurity,
            lifeInsurance,
            annuityInsurance,
            providentFundAndRmf,
            thaiEsg,
            homeLoanInterest,
          }}
          setters={{
            setMonthlySalary,
            setBonus,
            setOtherIncome,
            setHasSpouse,
            setChildrenCount,
            setChildrenBorn2018Count,
            setParentsCount,
            setSocialSecurity,
            setLifeInsurance,
            setAnnuityInsurance,
            setProvidentFundAndRmf,
            setThaiEsg,
            setHomeLoanInterest,
          }}
          handleNumberInput={handleNumberInput}
          isRetirementCapReached={taxResult.isRetirementCapReached}
          formatNumber={formatNumber}
        />

        <TaxSummaryPanel
          taxResult={taxResult}
          formatNumber={formatNumber}
          onOpenConsult={() => setShowConsultModal(true)}
        />
      </div>

      {showConsultModal && (
        <div role="dialog" aria-modal="true" className="modal modal-open z-50 animate-fade-in">
          <div className="modal-box rounded-3xl zen-surface border border-base-300 shadow-2xl max-w-xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between border-b border-base-300 pb-3">
              <div className="flex items-center gap-2 text-primary font-black text-lg">
                <ShieldCheck className="w-5 h-5 text-secondary" />
                <span>ขอรับคำปรึกษาแผนลดหย่อนภาษีส่วนบุคคล</span>
              </div>
              <button
                type="button"
                onClick={() => setShowConsultModal(false)}
                className="btn btn-ghost btn-circle btn-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 text-xs text-primary space-y-1">
              <p className="font-bold">สรุปผลการคำนวณเบื้องต้นของคุณ:</p>
              <p>
                เงินได้รวม ฿{formatNumber(taxResult.annualIncome)} | เงินได้สุทธิ ฿{formatNumber(taxResult.netTaxableIncome)} | ฐานภาษี {taxResult.marginalTaxRate}%
              </p>
              {taxResult.taxSavingsOpportunity.potentialSavings > 0 && (
                <p className="text-secondary font-black">
                  สามารถประหยัดภาษีเพิ่มได้อีกถึง ฿{formatNumber(taxResult.taxSavingsOpportunity.potentialSavings)} บาท
                </p>
              )}
            </div>

            <LeadCaptureForm
              defaultInterest="วางแผนภาษีและลดหย่อนภาษีบุคคลธรรมดา"
              defaultNotes={`[ผลคำนวณภาษี 2569–2570] เงินได้รวม ฿${formatNumber(taxResult.annualIncome)} | เงินได้สุทธิ ฿${formatNumber(taxResult.netTaxableIncome)} | ภาษีที่ต้องชำระ ฿${formatNumber(taxResult.taxPayable)} (ฐานภาษี ${taxResult.marginalTaxRate}%)${taxResult.taxSavingsOpportunity.potentialSavings > 0 ? ` | โอกาสประหยัดภาษีเพิ่ม ฿${formatNumber(taxResult.taxSavingsOpportunity.potentialSavings)}` : ''}`}
              title=""
              subtitle="กรอกชื่อและเบอร์โทรศัพท์ เพื่อให้ที่ปรึกษาจัดทำตารางเปรียบเทียบแผนภาษีส่งให้ทาง LINE หรือติดต่อกลับ"
              onSuccess={() => setShowConsultModal(false)}
            />
          </div>
          <div
            className="modal-backdrop bg-black/50 backdrop-blur-xs"
            onClick={() => setShowConsultModal(false)}
          />
        </div>
      )}
    </div>
  );
}

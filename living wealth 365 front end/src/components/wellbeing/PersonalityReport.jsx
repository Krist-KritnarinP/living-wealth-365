import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  Printer,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertCircle,
  Heart,
  Wallet,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  LogIn,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { NON_CLINICAL_DISCLAIMER } from '../../data/personalityAssessment';
import { compareAssessments } from '../../utils/personalityScoring';
import { ROUTES } from '../../constants/routes';

export default function PersonalityReport({
  report,
  previousAssessment,
  currentUser,
  isSaved,
  saving,
  onSaveToAccount,
  onStartDeepMode,
  onRetake,
}) {
  const [openCitationTrait, setOpenCitationTrait] = useState(null);
  const [showAllCitations, setShowAllCitations] = useState(false);
  const [pdpaChecked, setPdpaChecked] = useState(false);

  const comparison = previousAssessment
    ? compareAssessments(report.scores, previousAssessment.scores)
    : null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. Archetype Hero Card + Radar Chart */}
      <div className="zen-surface rounded-[2rem] p-6 sm:p-8 lg:p-10 border border-primary/20 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5 text-secondary" />
                <span>
                  {report.mode === 'DEEP'
                    ? 'รายงานฉบับละเอียด (IPIP-50)'
                    : 'ผลสแกนเบื้องต้น (Fast Screen TIPI-10)'}
                </span>
              </span>
              {report.createdAt && (
                <span className="text-xs text-base-content/60">
                  บันทึกเมื่อ{' '}
                  {new Date(report.createdAt).toLocaleDateString('th-TH', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                {report.archetype.enSubtitle}
              </p>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-primary leading-tight">
                {report.archetype.thaiTitle}
              </h3>
            </div>

            <p className="text-sm sm:text-base text-base-content/80 leading-relaxed">
              {report.archetype.tagline}
            </p>

            {/* Strengths */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-extrabold text-primary">จุดแข็งตามธรรมชาติของคุณ:</div>
              <ul className="space-y-1.5">
                {report.archetype.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-base-content/80">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Watch out */}
            <div className="p-4 rounded-2xl bg-amber-500/8 border border-amber-500/25 text-xs sm:text-sm text-base-content/85 leading-relaxed">
              <strong className="text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300">
                มุมที่ควรดูแลใจเป็นพิเศษ:{' '}
              </strong>
              {report.archetype.watchOut}
            </div>
          </div>

          {/* Radar Chart */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full h-72 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="72%" data={report.radarData}>
                  <PolarGrid strokeOpacity={0.35} />
                  <PolarAngleAxis dataKey="trait" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar
                    name="คะแนนของคุณ"
                    dataKey="score"
                    stroke="#023E8D"
                    fill="#023E8D"
                    fillOpacity={0.28}
                    strokeWidth={2.5}
                  />
                  <Tooltip formatter={(v) => [`${v} / 100`, 'คะแนน']} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-base-content/60 text-center">
              กราฟ Big Five (OCEAN) — คะแนน 0–100 แสดงแนวโน้มธรรมชาติ ไม่มีคะแนนดีหรือแย่
            </p>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="mt-6 pt-5 border-t border-base-300/60 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="btn btn-outline btn-sm rounded-xl font-bold gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์ / บันทึก PDF</span>
            </button>

            {report.mode === 'FAST' && (
              <button
                type="button"
                onClick={onStartDeepMode}
                className="btn btn-secondary btn-sm rounded-xl font-bold gap-1.5 text-secondary-content"
              >
                <Sparkles className="w-4 h-4" />
                <span>เจาะลึกต่อด้วยแบบละเอียด 50 ข้อ</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRetake}
              className="btn btn-ghost btn-sm rounded-xl font-bold gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>เลือกโหมด / ทำใหม่</span>
            </button>
          </div>

          <Link
            to={report.archetype.recommendedPillar.path}
            className="btn btn-primary btn-sm rounded-xl font-bold gap-1.5 text-primary-content"
          >
            <span>{report.archetype.recommendedPillar.label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 2. Save to Account (PDPA Consent) OR Guest Login Prompt */}
      <div className="zen-surface rounded-3xl p-5 sm:p-6 border border-base-300/60 print:hidden">
        {currentUser ? (
          isSaved ? (
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-emerald-700 [[data-theme=zen-dark]_&]:text-emerald-300 font-bold">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>บันทึกผลประเมินนี้ลงบัญชีของคุณแล้ว (สามารถเปิดดูข้ามเครื่องหรือเทียบพัฒนาการในอนาคตได้)</span>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs sm:text-sm text-base-content/80">
                <input
                  type="checkbox"
                  checked={pdpaChecked}
                  onChange={(e) => setPdpaChecked(e.target.checked)}
                  className="checkbox checkbox-primary checkbox-sm mt-0.5"
                />
                <span>
                  ยินยอมให้บันทึก<strong>เฉพาะคะแนนสรุป 5 มิติและบุคลิกภาพหลัก</strong>ลงในบัญชีสมาชิกของฉันตาม PDPA เพื่อดูย้อนหลังข้ามเครื่อง (ไม่เก็บคำตอบรายข้อ และลบออกได้ทุกเมื่อ)
                </span>
              </label>

              <button
                type="button"
                disabled={!pdpaChecked || saving}
                onClick={() => onSaveToAccount(report)}
                className="btn btn-primary btn-sm rounded-xl font-bold gap-1.5 text-primary-content shrink-0"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'กำลังบันทึก...' : 'บันทึกลงบัญชีของฉัน'}</span>
              </button>
            </div>
          )
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs sm:text-sm">
              <div className="font-bold text-primary">อยากเก็บผลนี้ไว้ดูข้ามเครื่องและเทียบพัฒนาการในอนาคต?</div>
              <p className="text-base-content/70">
                เข้าสู่ระบบหรือสมัครสมาชิกฟรี — ผลประเมินรอบนี้จะพร้อมให้คุณกดบันทึกลงบัญชีได้ทันที
              </p>
            </div>
            <Link
              to={`${ROUTES.LOGIN}?redirect=/wellbeing`}
              className="btn btn-outline btn-primary btn-sm rounded-xl font-bold gap-1.5 shrink-0 self-start sm:self-auto"
            >
              <LogIn className="w-4 h-4" />
              <span>เข้าสู่ระบบเพื่อบันทึกผล</span>
            </Link>
          </div>
        )}
      </div>

      {/* 3. Cross-Device Comparison with Previous Saved Assessment */}
      {comparison && (
        <div className="zen-surface rounded-3xl p-5 sm:p-6 border border-primary/20 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-primary">
            <TrendingUp className="w-4 h-4 text-secondary" />
            <span>เปรียบเทียบกับผลประเมินรอบก่อนหน้าของคุณ</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {comparison.map((c) => (
              <div key={c.key} className="p-3 rounded-2xl bg-base-200/60 text-center space-y-0.5">
                <div className="text-[11px] font-bold text-base-content/70">{c.shortLabel}</div>
                <div className="text-lg font-black text-primary tabular-nums">{c.current}</div>
                <div
                  className={`text-[11px] font-bold tabular-nums ${
                    c.delta > 0
                      ? 'text-emerald-600'
                      : c.delta < 0
                      ? 'text-amber-600'
                      : 'text-base-content/50'
                  }`}
                >
                  {c.delta > 0 ? `+${c.delta}` : c.delta === 0 ? 'คงที่ (0)' : c.delta}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Detailed 5-Trait Breakdown (Healthspan + Finance + Research Citations) */}
      <div className="space-y-4">
        <h4 className="text-lg sm:text-xl font-black text-primary">
          วิเคราะห์เจาะลึกทั้ง 5 มิติ (Big Five • OCEAN)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {report.traitDetails.map((t) => {
            const isOpen = openCitationTrait === t.key;
            return (
              <div
                key={t.key}
                className="zen-surface rounded-3xl p-5 sm:p-6 border border-base-300/60 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold text-base-content/55">{t.enName}</div>
                    <h5 className="text-base font-extrabold text-primary">{t.thaiName}</h5>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xl font-black text-primary tabular-nums">{t.score}%</div>
                    <span className="badge badge-xs badge-outline font-bold">{t.levelLabel}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 rounded-full bg-base-200 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${t.score}%`, backgroundColor: t.color }}
                  />
                </div>

                <p className="text-xs sm:text-sm text-base-content/85 leading-relaxed">{t.summary}</p>

                <div className="space-y-2 pt-1 text-xs leading-relaxed">
                  <div className="p-3 rounded-2xl bg-emerald-500/8 border border-emerald-500/20 flex items-start gap-2">
                    <Heart className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-emerald-800 [[data-theme=zen-dark]_&]:text-emerald-300">
                        แนวทางดูแล Healthspan:{' '}
                      </strong>
                      <span className="text-base-content/80">{t.healthspanTip}</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-primary/5 border border-primary/15 flex items-start gap-2">
                    <Wallet className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-primary">สไตล์การเงินและการตัดสินใจ: </strong>
                      <span className="text-base-content/80">{t.financeStyle}</span>
                    </div>
                  </div>
                </div>

                {/* Expandable Peer-Reviewed Citation */}
                {t.citations.length > 0 && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setOpenCitationTrait(isOpen ? null : t.key)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary/80 hover:text-primary cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>อ้างอิงงานวิจัย ({t.citations.length})</span>
                      {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    {isOpen && (
                      <div className="mt-2 p-3 rounded-xl bg-base-200/70 space-y-2 text-[11px] text-base-content/75">
                        {t.citations.map((c) => (
                          <div key={c.id} className="space-y-0.5">
                            <div className="font-bold text-primary">{c.authors}</div>
                            <div className="italic">{c.title}</div>
                            <div className="text-base-content/60">{c.journal}</div>
                            <div>{c.note}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Full Research References Box */}
      <div className="zen-surface rounded-3xl p-5 sm:p-6 border border-base-300/60 space-y-3">
        <button
          type="button"
          onClick={() => setShowAllCitations((v) => !v)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <span className="text-sm font-extrabold text-primary flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-secondary" />
            <span>เอกสารงานวิจัยเชิงจิตวิทยาที่ใช้อ้างอิงในรายงานฉบับนี้ ({report.citations.length} ฉบับ)</span>
          </span>
          {showAllCitations ? <ChevronUp className="w-4 h-4 text-primary" /> : <ChevronDown className="w-4 h-4 text-primary" />}
        </button>

        {showAllCitations && (
          <ul className="space-y-2.5 pt-2 border-t border-base-300/50 text-xs text-base-content/80">
            {report.citations.map((c) => (
              <li key={c.id} className="space-y-0.5">
                <div className="font-bold text-primary">
                  {c.authors} — <span className="font-normal italic">{c.title}</span>
                </div>
                <div className="text-[11px] text-base-content/65">{c.journal}</div>
                <div className="text-[11px] text-base-content/75">{c.note}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 6. Mandatory Non-Clinical Disclaimer at Bottom of Report */}
      <div className="p-4 sm:p-5 rounded-2xl bg-base-200/70 border border-base-300/70 flex items-start gap-3 text-xs text-base-content/75 leading-relaxed">
        <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <div>
          <strong className="text-primary">หมายเหตุสำคัญ (Non-Clinical Disclaimer): </strong>
          {NON_CLINICAL_DISCLAIMER} หากคุณกำลังเผชิญความเครียดสะสม ภาวะซึมเศร้า หรือปัญหาสุขภาพจิตที่กระทบการใช้ชีวิตประจำวัน แนะนำให้ปรึกษาแพทย์หรือนักจิตวิทยาคลินิกโดยตรง
        </div>
      </div>
    </div>
  );
}

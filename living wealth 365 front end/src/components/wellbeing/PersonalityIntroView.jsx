import {
  Brain,
  Zap,
  Sparkles,
  BookOpen,
  AlertTriangle,
  ArrowRight,
  Clock,
  History,
  Trash2,
  CheckCircle2,
  Play,
} from 'lucide-react';
import { NON_CLINICAL_DISCLAIMER, ARCHETYPES } from '../../data/personalityAssessment';

export default function PersonalityIntroView({
  savedDraft,
  onResumeDraft,
  onClearDraft,
  onStartAssessment,
  currentUser,
  history,
  loadingHistory,
  onOpenSavedItem,
  onDeleteSavedItem,
}) {
  return (
    <div className="space-y-6">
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
                onClick={onResumeDraft}
                className="btn btn-primary btn-xs sm:btn-sm rounded-xl font-bold text-primary-content gap-1"
              >
                <Play className="w-3.5 h-3.5" />
                <span>ทำต่อจากข้อเดิม</span>
              </button>
              <button
                type="button"
                onClick={onClearDraft}
                className="btn btn-ghost btn-xs sm:btn-sm rounded-xl text-base-content/60"
              >
                เริ่มใหม่
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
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
              onClick={() => onStartAssessment('FAST')}
              className="btn btn-outline btn-primary btn-md w-full rounded-2xl font-bold gap-2"
            >
              <span>เริ่มแบบสแกนเร็ว (10 ข้อ)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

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
              onClick={() => onStartAssessment('DEEP')}
              className="btn btn-primary btn-md w-full rounded-2xl font-bold gap-2 text-primary-content shadow-xs"
            >
              <span>เริ่มแบบประเมินละเอียด (50 ข้อ)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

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
                        onClick={() => onOpenSavedItem(item)}
                        className="btn btn-xs btn-primary rounded-lg font-bold text-primary-content"
                      >
                        เปิดดูรายงาน
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedItem(item.id)}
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
  );
}

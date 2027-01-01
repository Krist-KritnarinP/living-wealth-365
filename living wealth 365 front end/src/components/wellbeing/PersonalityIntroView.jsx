import {
  Brain,
  Zap,
  Sparkles,
  ArrowRight,
  Clock,
  History,
  Trash2,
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
            <span>แบบสำรวจบุคลิกภาพ Big Five</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-primary leading-tight">
            รู้จักธรรมชาติของตัวคุณ เพื่อวางแผนสุขภาพและการเงินให้เหมาะกับตัวเอง
          </h2>
          <p className="text-sm sm:text-base text-base-content/80 leading-relaxed">
            สำรวจบุคลิกภาพ 5 มิติหลักเพื่อเข้าใจวิธีรับมือความเครียดและการตัดสินใจเรื่องเงินของคุณ
          </p>
          <details className="text-left max-w-2xl mx-auto rounded-2xl bg-base-200/50 border border-base-300/60 px-4 py-2.5 text-xs text-base-content/75">
            <summary className="cursor-pointer font-bold text-primary select-none">
              หมายเหตุและที่มาของแบบสำรวจ (ไม่ใช่การวินิจฉัยทางการแพทย์)
            </summary>
            <p className="pt-2 leading-relaxed">
              {NON_CLINICAL_DISCLAIMER} พัฒนาจากชุดคำถามมาตรฐานสากล TIPI (Gosling et al., 2003) และ IPIP-50 (Goldberg, 1999)
            </p>
          </details>
        </div>

        {savedDraft && Object.keys(savedDraft.answers || {}).length > 0 && (
          <div className="p-4 rounded-2xl bg-primary/8 border border-primary/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm">
              <strong className="text-primary">พบแบบประเมินที่ทำค้างไว้: </strong>
              <span className="text-base-content/80">
                โหมด {savedDraft.mode === 'DEEP' ? 'ละเอียด 50 ข้อ' : 'แบบเร็ว 10 ข้อ'} (ตอบไปแล้ว{' '}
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
                  <span>แบบเร็ว</span>
                </span>
                <span className="text-xs font-bold text-base-content/60 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>1–2 นาที</span>
                </span>
              </div>
              <h3 className="text-xl font-black text-primary">สแกนบุคลิกภาพแบบเร็ว (10 ข้อ)</h3>
              <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                เห็นภาพรวมบุคลิกภาพ 5 มิติและจุดแข็งหลักของคุณภายใน 2 นาที
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartAssessment('FAST')}
              className="btn btn-outline btn-primary btn-md w-full rounded-2xl font-bold gap-2"
            >
              <span>เริ่มแบบเร็ว (10 ข้อ)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 rounded-3xl bg-primary/5 border-2 border-primary/35 hover:border-primary transition-all flex flex-col justify-between gap-5 shadow-sm relative">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-primary-content text-xs font-extrabold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>แนะนำ • ละเอียด</span>
                </span>
                <span className="text-xs font-bold text-base-content/65 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>5–6 นาที</span>
                </span>
              </div>
              <h3 className="text-xl font-black text-primary">ประเมินเชิงลึกฉบับเต็ม (50 ข้อ)</h3>
              <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                แบ่งทำ 5 ช่วงสั้น ๆ ได้ผลแม่นยำกว่า พร้อมคำแนะนำด้านสุขภาพ ใจสงบ สไตล์การเงิน และพิมพ์เก็บไว้ได้
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartAssessment('DEEP')}
              className="btn btn-primary btn-md w-full rounded-2xl font-bold gap-2 text-primary-content shadow-xs"
            >
              <span>เริ่มแบบละเอียด (50 ข้อ)</span>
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
                          {item.mode === 'DEEP' ? 'แบบละเอียด 50 ข้อ' : 'แบบเร็ว 10 ข้อ'}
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

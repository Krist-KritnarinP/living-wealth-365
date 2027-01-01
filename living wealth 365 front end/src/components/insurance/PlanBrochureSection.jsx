import { FileText, Download, Eye, EyeOff } from 'lucide-react';

export default function PlanBrochureSection({
  planName,
  resolvedPdfUrl,
  isSafeInlinePdf,
  showInlinePdf,
  onToggleInlinePdf,
}) {
  return (
    <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-secondary/35 shadow-xs space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold tracking-wide text-secondary block">
            โบรชัวร์แผนประกัน
          </span>
          <h3 className="text-lg sm:text-xl font-black text-primary">
            เอกสารรายละเอียดแผนประกันอย่างเป็นทางการ
          </h3>
          <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            {resolvedPdfUrl
              ? 'ดาวน์โหลดหรือเปิดอ่านตารางผลประโยชน์และเงื่อนไขความคุ้มครองฉบับเต็มได้โดยตรง'
              : 'สอบถามทีมที่ปรึกษาเพื่อรับตารางเบี้ยและโบรชัวร์ฉบับอัปเดตล่าสุด'}
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
          <FileText className="w-6 h-6" />
        </div>
      </div>

      {resolvedPdfUrl && (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={resolvedPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary rounded-full font-bold gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>เปิดอ่านและดาวน์โหลดโบรชัวร์</span>
          </a>
          {isSafeInlinePdf && (
            <button
              type="button"
              onClick={onToggleInlinePdf}
              className="btn btn-outline btn-primary rounded-full font-bold gap-2"
            >
              {showInlinePdf ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showInlinePdf ? 'ซ่อนตัวอย่างเอกสาร' : 'เปิดอ่านตัวอย่างในหน้านี้'}</span>
            </button>
          )}
        </div>
      )}

      {isSafeInlinePdf && showInlinePdf && (
        <div className="pt-3">
          <div className="w-full h-130 rounded-2xl overflow-hidden border border-base-300 bg-base-100">
            <iframe
              title={`Brochure - ${planName}`}
              src={resolvedPdfUrl}
              referrerPolicy="no-referrer"
              className="w-full h-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}

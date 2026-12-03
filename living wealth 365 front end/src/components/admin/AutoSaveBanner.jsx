import { Clock, RotateCcw, Trash2, AlertCircle } from 'lucide-react';

/**
 * Compact auto-save status indicator + pending draft restore bar for Admin CMS modals.
 */
export function AutoSaveBanner({
  lastSavedAt,
  pendingDraft,
  formatSavedTime,
  onRestore,
  onClear,
}) {
  return (
    <div className="space-y-2">
      {pendingDraft && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-warning/15 border border-warning/35 text-xs">
          <div className="flex items-center gap-2 text-base-content">
            <Clock className="w-4 h-4 text-warning shrink-0" />
            <span>
              พบฉบับร่างที่บันทึกไว้อัตโนมัติเมื่อ{' '}
              <strong className="font-bold">{formatSavedTime(pendingDraft.savedAt)} น.</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRestore}
              className="btn btn-xs btn-warning text-warning-content rounded-lg font-bold gap-1"
            >
              <RotateCcw className="w-3 h-3" /> กู้คืนร่าง
            </button>
            <button
              type="button"
              onClick={onClear}
              className="btn btn-xs btn-ghost rounded-lg text-base-content/70 gap-1"
              title="ลบฉบับร่างที่ค้างไว้"
            >
              <Trash2 className="w-3 h-3" /> ลบทิ้ง
            </button>
          </div>
        </div>
      )}

      {!pendingDraft && lastSavedAt && (
        <div className="flex items-center justify-end gap-1.5 text-[11px] text-base-content/60">
          <Clock className="w-3 h-3 text-success" />
          <span>บันทึกร่างอัตโนมัติแล้ว {formatSavedTime(lastSavedAt)} น.</span>
        </div>
      )}
    </div>
  );
}

/**
 * Inline field-level validation error message rendered right under an input.
 */
export function FieldError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 flex items-center gap-1 text-xs font-medium text-error">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

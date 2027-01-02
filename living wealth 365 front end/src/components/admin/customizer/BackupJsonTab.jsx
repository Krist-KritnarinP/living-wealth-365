import { Download, Check, Upload } from "lucide-react";
import { copyText } from "../../../utils/copyText";

export default function BackupJsonTab({ handleExport, exportConfig, showToast, importJsonText, setImportJsonText, importError, handleImportSubmit }) {
  return (
          <div className="space-y-6">
            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-6">
              <div className="border-b border-base-300/60 pb-4">
                <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                  <Download className="w-5 h-5 text-secondary" />
                  <span>ส่งออกข้อมูลการตั้งค่า (Export JSON)</span>
                </h3>
                <p className="text-xs zen-muted mt-0.5">
                  บันทึกข้อมูลและข้อความที่ปรับแต่งทั้งหมดเป็นไฟล์ JSON เพื่อสำรองหรือย้ายไปเครื่องอื่น
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleExport}
                  className="btn btn-primary btn-sm rounded-xl font-bold gap-2 shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>ดาวน์โหลดไฟล์ JSON ตอนนี้</span>
                </button>
                <button
                  onClick={async () => {
                    const ok = await copyText(exportConfig());
                    if (ok) {
                      showToast('คัดลอกข้อความ JSON ลงคลิปบอร์ดแล้ว', 'info');
                    } else {
                      showToast('ไม่สามารถคัดลอก JSON ได้ในเบราว์เซอร์นี้', 'error');
                    }
                  }}
                  className="btn btn-outline btn-sm rounded-xl gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>คัดลอก JSON ลงคลิปบอร์ด</span>
                </button>
              </div>
            </div>

            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-4">
              <div className="border-b border-base-300/60 pb-4">
                <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                  <Upload className="w-5 h-5 text-secondary" />
                  <span>นำเข้าข้อมูลการตั้งค่า (Import JSON)</span>
                </h3>
                <p className="text-xs zen-muted mt-0.5">
                  วางเนื้อหา JSON ที่เคยสำรองไว้เพื่อเรียกคืนการตั้งค่าทั้งหมด
                </p>
              </div>

              <form onSubmit={handleImportSubmit} className="space-y-4">
                <textarea
                  rows={6}
                  value={importJsonText}
                  onChange={(e) => setImportJsonText(e.target.value)}
                  placeholder="วางโค้ด JSON การตั้งค่าที่นี่..."
                  className="textarea textarea-bordered w-full rounded-2xl font-mono text-xs"
                />

                {importError && (
                  <div className="p-3 rounded-xl bg-error/15 border border-error/30 text-error text-xs">
                    {importError}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-secondary btn-sm rounded-xl font-bold text-white gap-2 shadow-xs"
                >
                  <Upload className="w-4 h-4" />
                  <span>นำเข้าและปรับใช้ทันที</span>
                </button>
              </form>
            </div>
          </div>
  );
}

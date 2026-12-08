import { Compass } from "lucide-react";

export default function GatewaysTab({ content, handleFieldChange }) {
  return (
          <div className="space-y-6">
            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-4">
              <div className="border-b border-base-300/60 pb-4">
                <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                  <Compass className="w-5 h-5 text-secondary" />
                  <span>หัวข้อหมวด 3 ประตูใหญ่ (Gateways Header)</span>
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">Badge:</label>
                  <input
                    type="text"
                    value={content?.gateways?.sectionBadge || ''}
                    onChange={(e) => handleFieldChange('gateways.sectionBadge', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-base-content/80">หัวข้อหลัก:</label>
                  <input
                    type="text"
                    value={content?.gateways?.sectionTitle || ''}
                    onChange={(e) => handleFieldChange('gateways.sectionTitle', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-3">
                  <label className="text-xs font-bold text-base-content/80">คำบรรยายย่อย:</label>
                  <input
                    type="text"
                    value={content?.gateways?.sectionSubtitle || ''}
                    onChange={(e) => handleFieldChange('gateways.sectionSubtitle', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Gateway 1: Living */}
            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-4">
              <span className="badge badge-success text-white font-bold">Gateway 01: Living</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold">ชื่อหมวด:</label>
                  <input
                    type="text"
                    value={content?.gateways?.living?.title || ''}
                    onChange={(e) => handleFieldChange('gateways.living.title', e.target.value)}
                    className="input input-bordered input-sm w-full rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold">ข้อความปุ่ม:</label>
                  <input
                    type="text"
                    value={content?.gateways?.living?.btnText || ''}
                    onChange={(e) => handleFieldChange('gateways.living.btnText', e.target.value)}
                    className="input input-bordered input-sm w-full rounded-xl"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold">คำอธิบายหมวด:</label>
                <textarea
                  rows={2}
                  value={content?.gateways?.living?.desc || ''}
                  onChange={(e) => handleFieldChange('gateways.living.desc', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-xl text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={content?.gateways?.living?.point1 || ''}
                  onChange={(e) => handleFieldChange('gateways.living.point1', e.target.value)}
                  className="input input-bordered input-xs rounded-lg"
                  placeholder="หัวข้อย่อย 1"
                />
                <input
                  type="text"
                  value={content?.gateways?.living?.point2 || ''}
                  onChange={(e) => handleFieldChange('gateways.living.point2', e.target.value)}
                  className="input input-bordered input-xs rounded-lg"
                  placeholder="หัวข้อย่อย 2"
                />
                <input
                  type="text"
                  value={content?.gateways?.living?.point3 || ''}
                  onChange={(e) => handleFieldChange('gateways.living.point3', e.target.value)}
                  className="input input-bordered input-xs rounded-lg"
                  placeholder="หัวข้อย่อย 3"
                />
              </div>
            </div>

            {/* Gateway 2: Learning */}
            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-4">
              <span className="badge badge-warning text-white font-bold">Gateway 02: Learning</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold">ชื่อหมวด:</label>
                  <input
                    type="text"
                    value={content?.gateways?.learning?.title || ''}
                    onChange={(e) => handleFieldChange('gateways.learning.title', e.target.value)}
                    className="input input-bordered input-sm w-full rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold">ข้อความปุ่ม:</label>
                  <input
                    type="text"
                    value={content?.gateways?.learning?.btnText || ''}
                    onChange={(e) => handleFieldChange('gateways.learning.btnText', e.target.value)}
                    className="input input-bordered input-sm w-full rounded-xl"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold">คำอธิบายหมวด:</label>
                <textarea
                  rows={2}
                  value={content?.gateways?.learning?.desc || ''}
                  onChange={(e) => handleFieldChange('gateways.learning.desc', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-xl text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={content?.gateways?.learning?.point1 || ''}
                  onChange={(e) => handleFieldChange('gateways.learning.point1', e.target.value)}
                  className="input input-bordered input-xs rounded-lg"
                  placeholder="หัวข้อย่อย 1"
                />
                <input
                  type="text"
                  value={content?.gateways?.learning?.point2 || ''}
                  onChange={(e) => handleFieldChange('gateways.learning.point2', e.target.value)}
                  className="input input-bordered input-xs rounded-lg"
                  placeholder="หัวข้อย่อย 2"
                />
                <input
                  type="text"
                  value={content?.gateways?.learning?.point3 || ''}
                  onChange={(e) => handleFieldChange('gateways.learning.point3', e.target.value)}
                  className="input input-bordered input-xs rounded-lg"
                  placeholder="หัวข้อย่อย 3"
                />
              </div>
            </div>

            {/* Gateway 3: Connecting */}
            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-4">
              <span className="badge badge-secondary text-white font-bold">Gateway 03: Connecting</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold">ชื่อหมวด:</label>
                  <input
                    type="text"
                    value={content?.gateways?.connecting?.title || ''}
                    onChange={(e) => handleFieldChange('gateways.connecting.title', e.target.value)}
                    className="input input-bordered input-sm w-full rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold">ข้อความปุ่ม:</label>
                  <input
                    type="text"
                    value={content?.gateways?.connecting?.btnText || ''}
                    onChange={(e) => handleFieldChange('gateways.connecting.btnText', e.target.value)}
                    className="input input-bordered input-sm w-full rounded-xl"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold">คำอธิบายหมวด:</label>
                <textarea
                  rows={2}
                  value={content?.gateways?.connecting?.desc || ''}
                  onChange={(e) => handleFieldChange('gateways.connecting.desc', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-xl text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={content?.gateways?.connecting?.point1 || ''}
                  onChange={(e) => handleFieldChange('gateways.connecting.point1', e.target.value)}
                  className="input input-bordered input-xs rounded-lg"
                  placeholder="หัวข้อย่อย 1"
                />
                <input
                  type="text"
                  value={content?.gateways?.connecting?.point2 || ''}
                  onChange={(e) => handleFieldChange('gateways.connecting.point2', e.target.value)}
                  className="input input-bordered input-xs rounded-lg"
                  placeholder="หัวข้อย่อย 2"
                />
                <input
                  type="text"
                  value={content?.gateways?.connecting?.point3 || ''}
                  onChange={(e) => handleFieldChange('gateways.connecting.point3', e.target.value)}
                  className="input input-bordered input-xs rounded-lg"
                  placeholder="หัวข้อย่อย 3"
                />
              </div>
            </div>
          </div>
  );
}

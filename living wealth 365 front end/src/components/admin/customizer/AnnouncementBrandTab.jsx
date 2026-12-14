import { Sparkles, Check, Megaphone, Shield, Compass, BookOpen, Calculator, Presentation } from "lucide-react";
import { FEATURE_VISIBILITY_GROUPS } from "../../../constants/siteCustomizerDefaults";

const GROUP_ICON_MAP = {
  BookOpen,
  Calculator,
  Sparkles,
  Presentation,
};

export default function AnnouncementBrandTab({ content, handleFieldChange }) {
  return (
          <div className="space-y-6">
            {/* 0. Seasonal Festive Theme Switcher */}
            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-5">
              <div className="border-b border-base-300/60 pb-4">
                <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-secondary shrink-0" />
                  <span>ธีมเทศกาลประจำฤดูกาล (Seasonal Theme)</span>
                </h3>
                <p className="text-xs sm:text-sm zen-muted mt-0.5">
                  สลับการตกแต่งหน้าเว็บสาธารณะได้ทันทีใน 1 คลิก (ซ่อนอัตโนมัติในหน้า Admin และรองรับโหมดลดการเคลื่อนไหว)
                </p>
              </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    {[
                      {
                        id: 'NONE',
                        title: 'ปกติ (ปิดเทศกาล)',
                        desc: 'หน้าเว็บ Apple Liquid Glass ปกติ ไม่มีของตกแต่งเทศกาล',
                      },
                      {
                        id: 'CHRISTMAS',
                        title: 'คริสต์มาส (Christmas)',
                        desc: 'หิมะตก + ซานต้าเลื่อนกวางบินทิ้งของขวัญ + ซานต้าจิ๋วเกาะปุ่ม',
                      },
                      {
                        id: 'CHINESE_NEW_YEAR',
                        title: 'ตรุษจีน (Chinese New Year)',
                        desc: 'กลีบเหมย & ทองลอย + มังกรจักรพรรดิบิน + มังกรน้อยเกาะปุ่ม',
                      },
                      {
                        id: 'HALLOWEEN',
                        title: 'ฮาโลวีน (Halloween)',
                        desc: 'ฝูงค้างคาว & หัวฟักทองร่วง + แม่มดน้อยขี่ไม้กวาด + ฟักทองยิ้มเกาะปุ่ม',
                      },
                      {
                        id: 'SONGKRAN',
                        title: 'สงกรานต์ (Songkran)',
                        desc: 'หยดน้ำ & ดอกมะลิ + ช้างน้อยพ่นน้ำ + ช้างจิ๋วพวงมาลัยเกาะปุ่ม',
                      },
                    ].map((opt) => {
                  const active = (content?.seasonal?.theme || 'NONE') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        handleFieldChange('seasonal.theme', opt.id);
                      }}
                      className={`text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-1 ${
                        active
                          ? 'bg-primary/10 border-primary ring-1 ring-primary/30'
                          : 'bg-base-100/60 border-base-300/70 hover:border-primary/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-primary">{opt.title}</span>
                        {active && <Check className="w-4 h-4 text-primary shrink-0" />}
                      </div>
                      <p className="text-xs text-base-content/75 leading-relaxed">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {(content?.seasonal?.theme || 'NONE') !== 'NONE' && (
                <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-base-300/40">
                  <label className="cursor-pointer inline-flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={content?.seasonal?.showParticles !== false}
                      onChange={(e) => {
                        handleFieldChange('seasonal.showParticles', e.target.checked);
                      }}
                      className="toggle toggle-primary toggle-sm"
                    />
                    <span className="text-xs sm:text-sm font-semibold">
                      เปิดเอฟเฟกต์เคลื่อนไหว (หิมะ / ประกายทอง)
                    </span>
                  </label>

                  <label className="cursor-pointer inline-flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={content?.seasonal?.showAccents !== false}
                      onChange={(e) => {
                        handleFieldChange('seasonal.showAccents', e.target.checked);
                      }}
                      className="toggle toggle-primary toggle-sm"
                    />
                    <span className="text-xs sm:text-sm font-semibold">
                      เปิดของตกแต่งเกาะโลโก้ / ปุ่ม / ท้ายเว็บ
                    </span>
                  </label>
                </div>
              )}
            </div>

            {/* 0.5 Feature Visibility Controls (SOON / Hide for Users, Admin-Only Preview) */}
            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-4">
              <div className="border-b border-base-300/60 pb-4">
                <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                  <Compass className="w-5 h-5 text-secondary shrink-0" />
                  <span>ควบคุมการเปิด-ปิดฟีเจอร์หน้าเว็บ</span>
                </h3>
                <p className="text-xs zen-muted mt-0.5">
                  เลือกเปิดหรือซ่อนแต่ละฟีเจอร์จากผู้ใช้ทั่วไปได้อิสระ — Admin ยังเห็นและเข้าดู/จัดการทุกหน้าได้ตามปกติ (อย่าลืมกด &ldquo;บันทึกการเปลี่ยนแปลง&rdquo;)
                </p>
              </div>

              <div className="space-y-5">
                {FEATURE_VISIBILITY_GROUPS.map((group) => {
                  const GroupIcon = GROUP_ICON_MAP[group.iconName] || Compass;
                  const enabledCount = group.items.filter((item) =>
                    item.mode === 'soon'
                      ? Boolean(content?.features?.[item.key])
                      : content?.features?.[item.key] !== false
                  ).length;
                  const allEnabled = enabledCount === group.items.length;

                  const toggleGroup = (nextState) => {
                    group.items.forEach((item) => {
                      handleFieldChange(`features.${item.key}`, nextState);
                    });
                  };

                  return (
                    <div
                      key={group.id}
                      className="rounded-2xl border border-base-300/70 bg-base-100/60 overflow-hidden"
                    >
                      {/* Group Header */}
                      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-base-200/70 border-b border-base-300/60">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <GroupIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-primary">{group.title}</h4>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-base-100 text-base-content/75 border border-base-300/70">
                                เปิดอยู่ {enabledCount}/{group.items.length}
                              </span>
                            </div>
                            <p className="text-[11px] text-base-content/65">{group.subtitle}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleGroup(true)}
                            disabled={allEnabled}
                            className="btn btn-xs rounded-full btn-ghost border border-base-300/70 disabled:opacity-40"
                          >
                            เปิดทั้งหมวด
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleGroup(false)}
                            disabled={enabledCount === 0}
                            className="btn btn-xs rounded-full btn-ghost border border-base-300/70 disabled:opacity-40"
                          >
                            ซ่อนทั้งหมวด
                          </button>
                        </div>
                      </div>

                      {/* Sub-features list */}
                      <div className="divide-y divide-base-300/50">
                        {group.items.map((item) => {
                          const isSoonMode = item.mode === 'soon';
                          const isEnabled = isSoonMode
                            ? Boolean(content?.features?.[item.key])
                            : content?.features?.[item.key] !== false;
                          return (
                            <div
                              key={item.key}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-base-200/30 transition-colors"
                            >
                              <div className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-bold text-base-content">
                                    {item.label}
                                  </span>
                                  <span className="text-[11px] font-mono text-base-content/50">
                                    {item.pathHint}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                      isEnabled
                                        ? 'bg-success/15 text-success border border-success/30'
                                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
                                    }`}
                                  >
                                    {isEnabled
                                      ? 'เปิดใช้งาน (LIVE)'
                                      : isSoonMode
                                        ? 'SOON (Admin เท่านั้น)'
                                        : 'ซ่อนจาก User (Admin เท่านั้น)'}
                                  </span>
                                </div>
                                <p className="text-xs text-base-content/70">{item.description}</p>
                              </div>
                              <label className="cursor-pointer inline-flex items-center gap-2.5 shrink-0">
                                <span className="text-xs font-bold">
                                  {isEnabled ? 'เปิดให้ User เข้าได้' : isSoonMode ? 'ซ่อนเป็น SOON' : 'ซ่อนจาก User'}
                                </span>
                                <input
                                  type="checkbox"
                                  checked={isEnabled}
                                  onChange={(e) => handleFieldChange(`features.${item.key}`, e.target.checked)}
                                  className="toggle toggle-primary toggle-sm"
                                />
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-base-300/60 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-secondary" />
                    <span>แถบประกาศด้านบนสุด (Top Announcement Bar)</span>
                  </h3>
                  <p className="text-xs zen-muted mt-0.5">
                    แถบสีทองด้านบนสุดของหน้าเว็บ สำหรับแจ้งข่าวสาร โปรโมชั่น หรือแคมเปญสำคัญ
                  </p>
                </div>
                <label className="cursor-pointer inline-flex items-center gap-2.5">
                  <span className="text-xs font-bold">เปิดแสดงผล:</span>
                  <input
                    type="checkbox"
                    checked={content?.announcement?.enabled ?? true}
                    onChange={(e) => {
                      handleFieldChange('announcement.enabled', e.target.checked);
                    }}
                    className="toggle toggle-secondary"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-3 space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    ป้ายกำกับ (Badge):
                  </label>
                  <input
                    type="text"
                    value={content?.announcement?.badge || ''}
                    onChange={(e) => handleFieldChange('announcement.badge', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                    placeholder="เช่น NEW 2026, พิเศษ"
                  />
                </div>

                <div className="md:col-span-9 space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    ข้อความประกาศหลัก:
                  </label>
                  <input
                    type="text"
                    value={content?.announcement?.text || ''}
                    onChange={(e) => handleFieldChange('announcement.text', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                    placeholder="ระบุข้อความประกาศที่นี่..."
                  />
                </div>

                <div className="md:col-span-6 space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    ข้อความปุ่ม/ลิงก์:
                  </label>
                  <input
                    type="text"
                    value={content?.announcement?.linkText || ''}
                    onChange={(e) => handleFieldChange('announcement.linkText', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                    placeholder="เช่น สำรวจเลย →"
                  />
                </div>

                <div className="md:col-span-6 space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    ปลายทางลิงก์ (URL หรือ Anchor):
                  </label>
                  <input
                    type="text"
                    value={content?.announcement?.link || ''}
                    onChange={(e) => handleFieldChange('announcement.link', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                    placeholder="เช่น #lifemap หรือ /about#talk"
                  />
                </div>
              </div>
            </div>

            {/* Brand & Founders Section */}
            {/* 0.5 Feature Visibility Controls (SOON / Admin-Only Preview) */}
            <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-6">
              <div className="border-b border-base-300/60 pb-4">
                <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                  <Shield className="w-5 h-5 text-secondary" />
                  <span>ข้อมูลแบรนด์และทีมงาน</span>
                </h3>
                <p className="text-xs zen-muted mt-0.5">
                  ชื่อแบรนด์ สโลแกน และการแสดงชื่อ ทีมงาน Living Wealth 365 ทั่วทั้งระบบ
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">ชื่อแบรนด์:</label>
                  <input
                    type="text"
                    value={content?.brand?.name || ''}
                    onChange={(e) => handleFieldChange('brand.name', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">สโลแกนหลัก:</label>
                  <input
                    type="text"
                    value={content?.brand?.slogan || ''}
                    onChange={(e) => handleFieldChange('brand.slogan', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>

                <div className="md:col-span-2 p-4 rounded-2xl bg-base-200/50 space-y-3">
                  <span className="text-xs font-bold text-secondary uppercase">
                    ชื่อทีมงานและผู้ดูแลหลัก (Team Identity)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold">ชื่อทีมงานที่แสดง:</label>
                      <input
                        type="text"
                        value={content?.brand?.teamName || 'ทีมงาน Living Wealth 365'}
                        onChange={(e) => handleFieldChange('brand.teamName', e.target.value)}
                        className="input input-bordered input-sm w-full rounded-xl"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold">บทบาท/ความเชี่ยวชาญ:</label>
                      <input
                        type="text"
                        value={content?.brand?.teamRole || 'Life, Wealth & Wellbeing Advisory Team'}
                        onChange={(e) => handleFieldChange('brand.teamRole', e.target.value)}
                        className="input input-bordered input-sm w-full rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
  );
}

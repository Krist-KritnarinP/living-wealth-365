import { useEffect, useRef, useState } from "react";
import { Sparkles, Check, Image as ImageIcon, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import FileUploadZone from "../../common/FileUploadZone";
import CoverFramePicker from "../../common/CoverFramePicker";
import { SUBPAGE_HERO_SLOTS } from "../../../constants/heroSlots";
import { setByPath } from "../../../constants/siteCustomizerDefaults";

const FRAME_SIZES = [
  { id: '16:9', label: 'แนวนอนกว้าง (16:9)' },
  { id: '4:3', label: 'มาตรฐานเต็มกรอบ (4:3)' },
  { id: '4:5', label: 'ทรงสูง (4:5)' },
];

export default function HeroTab({
  content,
  liveContent,
  handleFieldChange,
  setDraftOverride,
  initialPageKey = '',
}) {
  const defaultSubpage = SUBPAGE_HERO_SLOTS.some((s) => s.key === initialPageKey)
    ? initialPageKey
    : SUBPAGE_HERO_SLOTS[0].key;
  const [selectedSubpage, setSelectedSubpage] = useState(defaultSubpage);
  const subpageSectionRef = useRef(null);

  useEffect(() => {
    if (initialPageKey && SUBPAGE_HERO_SLOTS.some((s) => s.key === initialPageKey)) {
      subpageSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [initialPageKey]);

  const activeSlot =
    SUBPAGE_HERO_SLOTS.find((s) => s.key === selectedSubpage) || SUBPAGE_HERO_SLOTS[0];
  const subpageImageUrl = content?.pages?.[activeSlot.key]?.heroImageUrl || '';
  const subpageImageSize = content?.pages?.[activeSlot.key]?.heroImageSize || '4:3';
  return (
          <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-6">
            <div className="border-b border-base-300/60 pb-4">
              <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-secondary" />
                <span>ส่วนหัวเว็บไซต์หน้าแรก (Hero Section)</span>
              </h3>
              <p className="text-xs zen-muted mt-0.5">
                ความประทับใจแรกของหน้าแรก (Headline, Hook, คำบรรยาย และปุ่ม Call-to-Action)
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">
                  ป้ายหัวข้อเล็ก (Hero Badge):
                </label>
                <input
                  type="text"
                  value={content?.hero?.badge || ''}
                  onChange={(e) => handleFieldChange('hero.badge', e.target.value)}
                  className="input input-bordered w-full rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    หัวข้อหลักบรรทัดที่ 1 (Title Line 1):
                  </label>
                  <input
                    type="text"
                    value={content?.hero?.titleLine1 || ''}
                    onChange={(e) => handleFieldChange('hero.titleLine1', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    หัวข้อหลักบรรทัดที่ 2 (Title Line 2 - สีทองเน้น):
                  </label>
                  <input
                    type="text"
                    value={content?.hero?.titleLine2 || ''}
                    onChange={(e) => handleFieldChange('hero.titleLine2', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm text-secondary font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">
                  คำบรรยายหลัก (Lead Description):
                </label>
                <textarea
                  rows={4}
                  value={content?.hero?.description || ''}
                  onChange={(e) => handleFieldChange('hero.description', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-2xl text-sm leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-base-200/50 space-y-3">
                  <span className="text-xs font-bold text-primary">ปุ่มหลัก (Primary CTA)</span>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold">ข้อความปุ่ม:</label>
                    <input
                      type="text"
                      value={content?.hero?.primaryBtnText || ''}
                      onChange={(e) => handleFieldChange('hero.primaryBtnText', e.target.value)}
                      className="input input-bordered input-sm w-full rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold">ลิงก์ปลายทาง:</label>
                    <input
                      type="text"
                      value={content?.hero?.primaryBtnLink || ''}
                      onChange={(e) => handleFieldChange('hero.primaryBtnLink', e.target.value)}
                      className="input input-bordered input-sm w-full rounded-xl"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-base-200/50 space-y-3">
                  <span className="text-xs font-bold text-primary">ปุ่มรอง (Secondary CTA)</span>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold">ข้อความปุ่ม:</label>
                    <input
                      type="text"
                      value={content?.hero?.secondaryBtnText || ''}
                      onChange={(e) => handleFieldChange('hero.secondaryBtnText', e.target.value)}
                      className="input input-bordered input-sm w-full rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold">ลิงก์ปลายทาง:</label>
                    <input
                      type="text"
                      value={content?.hero?.secondaryBtnLink || ''}
                      onChange={(e) => handleFieldChange('hero.secondaryBtnLink', e.target.value)}
                      className="input input-bordered input-sm w-full rounded-xl"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    ข้อความยืนยันความเชื่อมั่น 1 (Trust Badge 1):
                  </label>
                  <input
                    type="text"
                    value={content?.hero?.trust1 || ''}
                    onChange={(e) => handleFieldChange('hero.trust1', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    ข้อความยืนยันความเชื่อมั่น 2 (Trust Badge 2):
                  </label>
                  <input
                    type="text"
                    value={content?.hero?.trust2 || ''}
                    onChange={(e) => handleFieldChange('hero.trust2', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
              </div>

              {/* Hero Right Card: 3-Step Box or Uploaded R2 Image */}
              <div className="border-t border-base-300/60 pt-5 space-y-4">
                <div className="space-y-1">
                  <span className="text-sm font-bold text-primary">
                    การ์ดฝั่งขวาของ Hero (เส้นทางวางแผนชีวิต 3 ขั้นตอน / รูปภาพ R2)
                  </span>
                  <p className="text-xs zen-muted">
                    เลือกรูปแบบการแสดงผลกล่องฝั่งขวาของส่วนหัวหน้าแรก หรืออัปโหลดรูปภาพเก็บไว้บน Cloudflare R2
                  </p>
                </div>

                {/* Mode Switcher */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'STEPS',
                      title: 'กล่องเส้นทางวางแผนชีวิต 3 ขั้นตอน',
                      desc: 'แสดงการ์ด 3 ขั้นตอนแบบโต้ตอบ (ค่าเริ่มต้น)',
                    },
                    {
                      id: 'IMAGE',
                      title: 'รูปภาพที่อัปโหลด (Cloudflare R2)',
                      desc: 'แสดงรูปภาพแบนเนอร์/ภาพแนะนำที่อัปโหลดแทนกล่อง 3 ขั้นตอน',
                    },
                  ].map((opt) => {
                    const active = (content?.hero?.rightCardMode || 'STEPS') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleFieldChange('hero.rightCardMode', opt.id)}
                        className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1 ${
                          active
                            ? 'bg-primary/10 border-primary ring-1 ring-primary/30'
                            : 'bg-base-100/60 border-base-300/70 hover:border-primary/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-primary">
                            {opt.title}
                          </span>
                          {active && <Check className="w-4 h-4 text-primary shrink-0" />}
                        </div>
                        <p className="text-[11px] text-base-content/75 leading-relaxed">
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Cloudflare R2 Image Upload */}
                <FileUploadZone
                  label="อัปโหลดรูปภาพการ์ด Hero ฝั่งขวา (Cloudflare R2)"
                  accept="image"
                  value={content?.hero?.imageUrl || ''}
                  onChange={(url) => {
                    setDraftOverride((prev) => {
                      const base = prev ?? liveContent;
                      const withUrl = setByPath(base, 'hero.imageUrl', url);
                      return url
                        ? setByPath(withUrl, 'hero.rightCardMode', 'IMAGE')
                        : withUrl;
                    });
                  }}
                  helpText="รองรับ JPG, PNG, WebP (บีบอัดอัตโนมัติและจัดเก็บบน Cloudflare R2) — กดปุ่มบันทึกการเปลี่ยนแปลงเพื่อให้หน้าเว็บจริงอัปเดต"
                />

                {/* Frame Size & Interactive Position/Zoom Framing */}
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-base-content/80">
                      สัดส่วนกรอบรูป (Frame Size):
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: '16:9', label: 'แนวนอนกว้าง (16:9)' },
                        { id: '4:3', label: 'มาตรฐานเต็มกรอบ (4:3)' },
                        { id: '4:5', label: 'ทรงสูง (4:5)' },
                      ].map((sz) => {
                        const active = (content?.hero?.imageSize || '4:3') === sz.id;
                        return (
                          <button
                            key={sz.id}
                            type="button"
                            onClick={() => handleFieldChange('hero.imageSize', sz.id)}
                            className={`btn btn-xs sm:btn-sm rounded-xl font-bold ${
                              active
                                ? 'btn-primary text-white'
                                : 'btn-outline border-base-300 text-base-content/80'
                            }`}
                          >
                            {sz.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <CoverFramePicker
                    value={content?.hero?.imageUrl || ''}
                    onChange={(framedUrl) => handleFieldChange('hero.imageUrl', framedUrl)}
                    label="ปรับตำแหน่ง (Position) และขนาดซูม (Zoom) ของรูปภาพ"
                  />
                </div>
              </div>

              {/* Subpages Right-Side Hero Image Cards (10 Pages — Cloudflare R2) */}
              <div
                ref={subpageSectionRef}
                id="subpage-hero-slots"
                className="border-t border-base-300/60 pt-6 space-y-4 scroll-mt-24"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="text-sm font-bold text-primary flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-secondary" />
                      <span>รูปภาพ Hero ฝั่งขวาของหน้าย่อย (10 หน้า — Cloudflare R2)</span>
                    </span>
                    <p className="text-xs zen-muted">
                      เลือกหน้าเพื่ออัปโหลดรูปภาพ ปรับสัดส่วน และลากจัดตำแหน่งเหมือนหน้าแรก (หากยังไม่ใส่รูป ผู้ใช้ทั่วไปจะไม่เห็นกรอบว่าง)
                    </p>
                  </div>
                  <Link
                    to={activeSlot.route}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-xs btn-outline border-base-300 rounded-xl gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>ดูหน้า {activeSlot.label}</span>
                  </Link>
                </div>

                {/* Page Selector Pills */}
                <div className="flex flex-wrap gap-2">
                  {SUBPAGE_HERO_SLOTS.map((slot) => {
                    const isSelected = slot.key === activeSlot.key;
                    const hasImg = Boolean((content?.pages?.[slot.key]?.heroImageUrl || '').trim());
                    return (
                      <button
                        key={slot.key}
                        type="button"
                        onClick={() => setSelectedSubpage(slot.key)}
                        className={`btn btn-xs sm:btn-sm rounded-xl font-bold gap-1.5 ${
                          isSelected
                            ? 'btn-primary text-white'
                            : 'btn-outline border-base-300 text-base-content/80 hover:border-primary/40'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            hasImg ? 'bg-success' : isSelected ? 'bg-white/50' : 'bg-base-300'
                          }`}
                        />
                        <span>{slot.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Subpage Uploader & Framing */}
                <div className="p-4 sm:p-5 rounded-2xl bg-base-200/40 border border-base-300/60 space-y-4">
                  <FileUploadZone
                    label={`รูปภาพ Hero ฝั่งขวา — ${activeSlot.label} (Cloudflare R2)`}
                    accept="image"
                    value={subpageImageUrl}
                    onChange={(url) =>
                      handleFieldChange(`pages.${activeSlot.key}.heroImageUrl`, url)
                    }
                    helpText="รองรับ JPG, PNG, WebP (จัดเก็บบน Cloudflare R2) — กดปุ่มบันทึกการเปลี่ยนแปลงด้านบนเพื่อให้หน้าเว็บจริงอัปเดต"
                  />

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-base-content/80">
                      สัดส่วนกรอบรูป (Frame Size):
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {FRAME_SIZES.map((sz) => {
                        const active = subpageImageSize === sz.id;
                        return (
                          <button
                            key={sz.id}
                            type="button"
                            onClick={() =>
                              handleFieldChange(`pages.${activeSlot.key}.heroImageSize`, sz.id)
                            }
                            className={`btn btn-xs sm:btn-sm rounded-xl font-bold ${
                              active
                                ? 'btn-primary text-white'
                                : 'btn-outline border-base-300 text-base-content/80'
                            }`}
                          >
                            {sz.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <CoverFramePicker
                    value={subpageImageUrl}
                    onChange={(framedUrl) =>
                      handleFieldChange(`pages.${activeSlot.key}.heroImageUrl`, framedUrl)
                    }
                    label={`ปรับตำแหน่ง (Position) และขนาดซูม (Zoom) — ${activeSlot.label}`}
                  />
                </div>
              </div>
            </div>
          </div>
  );
}

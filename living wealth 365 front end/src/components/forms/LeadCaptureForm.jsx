import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, CheckCircle, Clock, User, Phone, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROUTES } from '../../constants/routes';
import { normalizePhone, validPhone } from '../../utils/validation';

export default function LeadCaptureForm({
  defaultInterest = 'ประกันสุขภาพเหมาจ่าย',
  defaultNotes = '',
  selection = null,
  title = 'นัดหมายปรึกษาเบื้องต้น',
  subtitle = 'ฝากชื่อและเบอร์ติดต่อ เพื่อให้ทีมงานโทรกลับในเวลาที่คุณสะดวก',
  onSuccess = null,
}) {
  const { currentUser, addLead } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [clearedSelection, setClearedSelection] = useState(null);
  const selectedItem = selection && clearedSelection !== selection ? selection : null;

  const [userOverrides, setUserOverrides] = useState({
    name: null,
    phone: null,
    interest: null,
    interestPropKey: null,
    notes: null,
    notesPropKey: null,
    preferredTime: 'ช่วงบ่าย (13:00 - 17:00)',
  });

  const interestPropKey = selectedItem?.name || defaultInterest;
  const formData = {
    name: userOverrides.name ?? currentUser?.name ?? '',
    phone: userOverrides.phone ?? currentUser?.phone ?? '',
    interest:
      userOverrides.interest !== null && userOverrides.interestPropKey === interestPropKey
        ? userOverrides.interest
        : interestPropKey,
    preferredTime: userOverrides.preferredTime,
    notes:
      userOverrides.notes !== null && userOverrides.notesPropKey === defaultNotes
        ? userOverrides.notes
        : defaultNotes || '',
  };

  const setFormData = (updater) => {
    setUserOverrides((prev) => {
      const current = {
        name: prev.name ?? currentUser?.name ?? '',
        phone: prev.phone ?? currentUser?.phone ?? '',
        interest:
          prev.interest !== null && prev.interestPropKey === interestPropKey
            ? prev.interest
            : interestPropKey,
        preferredTime: prev.preferredTime,
        notes:
          prev.notes !== null && prev.notesPropKey === defaultNotes
            ? prev.notes
            : defaultNotes || '',
      };
      const next = typeof updater === 'function' ? updater(current) : updater;
      return {
        ...prev,
        name: next.name !== current.name ? next.name : prev.name,
        phone: next.phone !== current.phone ? next.phone : prev.phone,
        preferredTime: next.preferredTime,
        interest: next.interest !== current.interest ? next.interest : prev.interest,
        interestPropKey:
          next.interest !== current.interest ? interestPropKey : prev.interestPropKey,
        notes: next.notes !== current.notes ? next.notes : prev.notes,
        notesPropKey: next.notes !== current.notes ? defaultNotes : prev.notesPropKey,
      };
    });
  };

  const [phoneError, setPhoneError] = useState('');
  const [nameError, setNameError] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePhoneChange = (val) => {
    setFormData((prev) => ({ ...prev, phone: val }));
    if (phoneError) setPhoneError('');
  };

  const handleClearSelection = () => {
    setClearedSelection(selection);
    setUserOverrides((prev) => ({
      ...prev,
      interest: null,
      interestPropKey: null,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();
    if (trimmedName.length < 2) {
      setNameError('กรุณากรอกชื่อของคุณ');
      showToast('กรุณากรอกชื่อของคุณ', 'warning');
      return;
    }
    setNameError('');

    // 1. ตรวจสอบเบอร์โทรศัพท์ (9-10 หลัก)
    if (!validPhone(formData.phone)) {
      setPhoneError('ระบุเบอร์โทรศัพท์ไทย 9–10 หลัก เช่น 0812345678');
      showToast('ระบุเบอร์โทรศัพท์ไทย 9–10 หลัก เช่น 0812345678', 'warning');
      return;
    }

    if (!consentAccepted) {
      showToast('กรุณากดยินยอมก่อนส่งข้อมูล', 'warning');
      return;
    }

    setLoading(true);
    try {
      const cleanPhone = normalizePhone(formData.phone);
      const newLead = await addLead({
        name: trimmedName,
        phone: cleanPhone,
        interest: formData.interest,
        preferredTime: formData.preferredTime,
        notes: formData.notes.trim(),
        website,
        selection: selectedItem,
      });

      showToast('ส่งคำขอรับคำปรึกษาเรียบร้อยแล้ว', 'success');
      if (typeof onSuccess === 'function') {
        onSuccess(newLead);
      }
      navigate(ROUTES.THANK_YOU, {
        state: {
          leadId: newLead?.id && newLead.id !== 'ignored' ? newLead.id : '',
          interest: formData.interest,
          name: trimmedName,
          phone: cleanPhone,
        },
      });
    } catch (err) {
      showToast(
        err?.response?.data?.error || 'ไม่สามารถส่งคำขอได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full zen-surface rounded-3xl p-6 sm:p-8 lg:p-10 border border-primary/20 shadow-xl relative overflow-hidden">
      {/* Decorative gradient corner */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-2xl pointer-events-none"></div>

      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          {currentUser && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-1">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>เข้าสู่ระบบในชื่อ: {currentUser.name}</span>
            </div>
          )}
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-primary">
            {title}
          </h3>
          <p className="text-sm sm:text-base text-base-content/70">
            {subtitle}
          </p>
        </div>

        {/* Selected Product Summary Box (เมื่อเลือกหินมงคลหรือแผนเฉพาะ) */}
        {selectedItem && (
          <div className="p-4 rounded-2xl bg-secondary/15 border border-secondary/30 flex items-center justify-between gap-3 text-sm animate-fade-in">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-secondary/20 text-secondary flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs text-base-content/60 font-medium block">
                  รายการที่เลือกไว้:
                </span>
                <span className="font-bold text-primary text-base block truncate">
                  {selectedItem.name}
                </span>
                {selectedItem.price && (
                  <span className="text-xs font-bold text-secondary">
                    ราคา {Number(selectedItem.price).toLocaleString()} บาท
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleClearSelection}
              className="btn btn-ghost btn-xs text-base-content/60 hover:text-error gap-1 shrink-0"
              title="เปลี่ยนเป็นบริการทั่วไป"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">เปลี่ยน</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Spam honeypot (must stay blank for humans) */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="lead-website-trap">Website</label>
            <input
              id="lead-website-trap"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="new-password"
              data-1p-ignore="true"
              data-lpignore="true"
              className="text-base"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-sm font-bold flex items-center gap-1.5 text-base-content">
                  <User className="w-4 h-4 text-primary" />
                  ชื่อ-นามสกุล <span className="text-error">*</span>
                </span>
              </label>
              <input
                type="text"
                required
                placeholder="เช่น สมชาย ใจดี"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (nameError) setNameError('');
                }}
                className={`input input-bordered w-full rounded-xl bg-base-100 focus:input-primary text-base ${
                  nameError ? 'input-error' : ''
                }`}
              />
              {nameError && (
                <span className="text-[11px] text-error font-medium mt-1">
                  {nameError}
                </span>
              )}
            </div>

            {/* Phone */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-sm font-bold flex items-center gap-1.5 text-base-content">
                  <Phone className="w-4 h-4 text-primary" />
                  เบอร์โทรศัพท์ติดต่อ <span className="text-error">*</span>
                </span>
                <span className="label-text-alt text-[11px] text-base-content/60">
                  9-10 หลัก
                </span>
              </label>
              <input
                type="tel"
                required
                placeholder="เช่น 081-234-5678"
                value={formData.phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                className={`input input-bordered w-full rounded-xl bg-base-100 focus:input-primary text-base ${
                  phoneError ? 'input-error' : ''
                }`}
              />
              {phoneError && (
                <span className="text-[11px] text-error font-medium mt-1">
                  {phoneError}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Interest */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-sm font-bold text-base-content">
                  บริการที่สนใจปรึกษา
                </span>
              </label>
              <select
                value={formData.interest}
                onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                className="select select-bordered w-full rounded-xl bg-base-100 focus:select-primary text-base font-medium"
              >
                <option value="ประกันสุขภาพเหมาจ่าย">ประกันสุขภาพเหมาจ่าย</option>
                <option value="ประกันชีวิตคุ้มครองโรคร้ายแรง">ประกันชีวิตคุ้มครองโรคร้ายแรง</option>
                <option value="ประกันอุบัติเหตุส่วนบุคคล">ประกันอุบัติเหตุส่วนบุคคล</option>
                <option value="วางแผนเกษียณ & บำนาญตลอดชีพ">วางแผนเกษียณ & บำนาญตลอดชีพ</option>
                <option value="วางแผนภาษีบุคคลธรรมดา">วางแผนภาษีบุคคลธรรมดา</option>
                <option value="ประกันวินาศภัย (รถยนต์/อัคคีภัย)">ประกันวินาศภัย (รถยนต์/อัคคีภัย)</option>
                <option value="แร่ธาตุธรรมชาติ & คริสตัลคัดสรร">แร่ธาตุธรรมชาติ &amp; คริสตัลคัดสรร</option>
                {selectedItem && (
                  <option value={selectedItem.name}>{selectedItem.name}</option>
                )}
                {defaultInterest &&
                  defaultInterest !== selectedItem?.name &&
                  ![
                    'ประกันสุขภาพเหมาจ่าย',
                    'ประกันชีวิตคุ้มครองโรคร้ายแรง',
                    'ประกันอุบัติเหตุส่วนบุคคล',
                    'วางแผนเกษียณ & บำนาญตลอดชีพ',
                    'วางแผนภาษีบุคคลธรรมดา',
                    'ประกันวินาศภัย (รถยนต์/อัคคีภัย)',
                    'แร่ธาตุธรรมชาติ & คริสตัลคัดสรร',
                  ].includes(defaultInterest) && (
                    <option value={defaultInterest}>{defaultInterest}</option>
                  )}
              </select>
            </div>

            {/* Preferred Time */}
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-sm font-bold flex items-center gap-1.5 text-base-content">
                  <Clock className="w-4 h-4 text-primary" />
                  ช่วงเวลาที่สะดวกรับสาย
                </span>
              </label>
              <select
                value={formData.preferredTime}
                onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                className="select select-bordered w-full rounded-xl bg-base-100 focus:select-primary text-base font-medium"
              >
                <option value="ช่วงเช้า (09:00 - 12:00)">ช่วงเช้า (09:00 - 12:00)</option>
                <option value="ช่วงบ่าย (13:00 - 17:00)">ช่วงบ่าย (13:00 - 17:00)</option>
                <option value="ช่วงเย็น (17:00 - 20:00)">ช่วงเย็น (17:00 - 20:00)</option>
                <option value="สะดวกทุกเวลา">สะดวกทุกเวลา</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div className="form-control">
            <label className="label py-1 whitespace-normal">
              <span className="label-text text-sm font-bold text-base-content whitespace-normal leading-snug">
                คำถามเพิ่มเติม (ถ้ามี)
              </span>
            </label>
            <textarea
              rows="2"
              placeholder="เช่น งบประมาณเบี้ยประกันต่อปี หรือรายการที่สนใจ"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="textarea textarea-bordered w-full rounded-xl bg-base-100 focus:textarea-primary text-base"
            ></textarea>
          </div>

          {/* PDPA Consent */}
          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-base-200/50 border border-base-300/60 cursor-pointer text-xs text-base-content/80 leading-relaxed">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="checkbox checkbox-primary checkbox-sm mt-0.5 shrink-0"
              required
            />
            <span>
              ยินยอมให้ <strong>Living Wealth 365</strong> ใช้ข้อมูลนี้เพื่อติดต่อกลับและให้คำปรึกษาตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)
            </span>
          </label>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full text-base sm:text-lg font-bold rounded-xl shadow-md py-3 h-auto gap-2 min-h-12"
            >
              {loading ? (
                <span className="loading loading-spinner"></span>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>ส่งคำขอรับคำปรึกษา</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

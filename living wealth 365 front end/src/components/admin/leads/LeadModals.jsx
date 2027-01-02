import { useState } from 'react';
import {
  PhoneCall,
  MessageSquare,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  X,
  Smartphone,
} from 'lucide-react';
import StatusBadge from '../../common/StatusBadge';
import { copyText } from '../../../utils/copyText';

export function LeadContactModal({
  lead,
  onClose,
  onStatusChange,
  onOpenNote,
  onLeadUpdated,
  showToast,
}) {
  const [copiedPhone, setCopiedPhone] = useState(false);

  if (!lead) return null;

  const handleClose = () => {
    setCopiedPhone(false);
    onClose();
  };

  return (
    <div className="modal modal-open z-50">
      <div className="modal-box rounded-3xl liquid-glass-solid shadow-2xl max-w-lg p-6 space-y-5 animate-pop-in">
        <div className="flex items-start justify-between border-b border-base-300/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 inset-shadow-sm">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-lg text-primary">ติดต่อลูกค้า: {lead.name}</h3>
              <p className="text-xs text-base-content/60 font-mono">รหัสคำขอ #{lead.id}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="btn btn-ghost btn-circle btn-sm text-base-content/60 hover:text-base-content"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-base-200/60 rounded-2xl p-4 border border-base-300/50 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-base-content/60 font-medium">สถานะปัจจุบัน:</span>
            <StatusBadge status={lead.status} />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-base-content/60 font-medium">เรื่องที่สนใจ / แผน:</span>
            <span className="font-bold text-primary text-right max-w-[65%] truncate">
              {lead.interest}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-base-content/60 font-medium">ช่วงเวลาที่สะดวก:</span>
            <span className="font-semibold text-secondary flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {lead.preferredTime}
            </span>
          </div>
        </div>

        <div className="bg-primary/5 rounded-2xl p-5 border border-primary/20 space-y-3 text-center">
          <div className="text-xs font-bold text-primary/70 uppercase tracking-wider">
            เบอร์โทรศัพท์ลูกค้า
          </div>
          <div className="text-2xl sm:text-3xl font-black text-primary font-mono tracking-wider">
            {lead.phone}
          </div>

          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(lead.phone);
                if (ok) {
                  setCopiedPhone(true);
                  showToast('คัดลอกเบอร์โทรเรียบร้อยแล้ว', 'success');
                  setTimeout(() => setCopiedPhone(false), 2500);
                } else {
                  showToast('ไม่สามารถคัดลอกเบอร์โทรได้ในเบราว์เซอร์นี้', 'error');
                }
              }}
              className={`btn btn-sm rounded-xl font-bold gap-1.5 transition-all ${
                copiedPhone ? 'btn-success text-white' : 'btn-neutral'
              }`}
            >
              {copiedPhone ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>คัดลอกแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>คัดลอกเบอร์โทร</span>
                </>
              )}
            </button>

            <a
              href={`tel:${lead.phone}`}
              onClick={() => {
                if (lead.status === 'NEW') {
                  onStatusChange(lead.id, 'CONTACTED');
                }
              }}
              className="btn btn-sm btn-primary rounded-xl font-bold gap-1.5 text-white shadow-xs"
              title="เปิดแอปโทรศัพท์บนเครื่อง"
            >
              <Smartphone className="w-4 h-4" />
              <span>โทรออก (tel:)</span>
            </a>
          </div>
        </div>

        <div className="pt-1 flex flex-col sm:flex-row gap-2">
          {lead.status === 'NEW' && (
            <button
              type="button"
              onClick={() => {
                onStatusChange(lead.id, 'CONTACTED');
                onLeadUpdated({ ...lead, status: 'CONTACTED' });
                showToast('อัปเดตสถานะเป็น "กำลังคุยแผน" แล้ว', 'info');
              }}
              className="btn btn-sm btn-outline btn-info rounded-xl font-bold flex-1 gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>ปรับเป็น "กำลังคุยแผน"</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const currentLead = lead;
              handleClose();
              onOpenNote(currentLead);
            }}
            className="btn btn-sm btn-ghost border border-base-300 rounded-xl font-bold flex-1 gap-1.5"
          >
            <MessageSquare className="w-4 h-4 text-secondary" />
            <span>จดบันทึกการคุย</span>
          </button>
        </div>

        <div className="modal-action pt-0 mt-2">
          <button
            type="button"
            onClick={handleClose}
            className="btn btn-sm btn-ghost w-full rounded-xl text-base-content/60"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
      <div className="modal-backdrop bg-black/40 backdrop-blur-xs" onClick={handleClose} />
    </div>
  );
}

export function LeadNoteModal({ lead, noteText, setNoteText, onClose, onSave, t }) {
  if (!lead) return null;

  return (
    <div className="modal modal-open z-50">
      <div className="modal-box rounded-3xl liquid-glass-solid shadow-2xl max-w-lg p-6 space-y-4">
        <div className="flex items-start justify-between border-b border-base-300/50 pb-3">
          <div>
            <h3 className="font-black text-lg text-primary">บันทึกการติดต่อ: {lead.name}</h3>
            <p className="text-xs text-base-content/60 mt-0.5">
              {lead.interest} • เบอร์โทร: {lead.phone}
            </p>
          </div>
        </div>

        <div className="form-control">
          <label className="label py-1">
            <span className="label-text text-xs font-bold text-base-content/70">
              ข้อความบันทึกของที่ปรึกษา:
            </span>
          </label>
          <textarea
            rows="4"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="เช่น โทรนัดหมายแล้ว ลูกค้าสะดวกคุยรายละเอียดประกันสุขภาพเสาร์นี้ 10:00 น. หรือ สนใจปรับวงเงินเป็น 5 ล้าน..."
            className="textarea textarea-bordered w-full rounded-2xl text-sm bg-base-100 shadow-xs focus:textarea-primary"
          />
        </div>

        <div className="modal-action pt-2">
          <button onClick={onClose} className="btn btn-sm btn-ghost rounded-xl font-semibold">
            {t('cancel')}
          </button>
          <button onClick={onSave} className="btn btn-sm btn-primary rounded-xl font-bold px-5 shadow-xs">
            {t('save')}
          </button>
        </div>
      </div>
      <div className="modal-backdrop bg-black/40 backdrop-blur-xs" onClick={onClose} />
    </div>
  );
}

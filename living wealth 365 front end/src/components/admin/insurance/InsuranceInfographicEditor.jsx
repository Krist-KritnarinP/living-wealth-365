import { useState } from 'react';
import { Layers, Plus, Trash2, RotateCcw, ChevronDown, Sparkles } from 'lucide-react';
import { getDefaultPlanInfographic, getPlanInfographic } from '../../../utils/insuranceInfographic';

const padStep = (idx) => String(idx + 1).padStart(2, '0');

/**
 * InsuranceInfographicEditor — Clean Admin CMS editor for a plan's
 * 4 KPI Overview Cards ("ตัวเลขสำคัญ") & 4 Benefit Flow Steps ("ลำดับสิทธิประโยชน์").
 * Stores structured data into `plan.infographicJson` (Supabase JSON column).
 */
export default function InsuranceInfographicEditor({ formData, onChange }) {
  const custom =
    formData?.infographicJson && typeof formData.infographicJson === 'object' && !Array.isArray(formData.infographicJson)
      ? formData.infographicJson
      : null;
  const hasCustom = Boolean(custom);

  const fallback = getDefaultPlanInfographic(formData) || {
    planBadge: '',
    entryAge: '',
    coverageDuration: '',
    taxDeductionMax: '',
    keyMechanism: '',
    kpis: [],
    flowSteps: [],
    scores: { medicalShield: 70, criticalIllness: 70, legacyProtection: 70, wealthTaxReturn: 70 },
    personaTags: [],
  };

  // When admin has customized infographicJson, bind editable values directly to `custom`
  // so clearing a field does not snap back to fallback text mid-edit.
  const editable = hasCustom
    ? {
        planBadge: custom.planBadge ?? fallback.planBadge ?? '',
        entryAge: custom.entryAge ?? fallback.entryAge ?? '',
        coverageDuration: custom.coverageDuration ?? fallback.coverageDuration ?? '',
        taxDeductionMax: custom.taxDeductionMax ?? fallback.taxDeductionMax ?? '',
        keyMechanism: custom.keyMechanism ?? fallback.keyMechanism ?? '',
        kpis: Array.isArray(custom.kpis) ? custom.kpis : fallback.kpis || [],
        flowSteps: Array.isArray(custom.flowSteps) ? custom.flowSteps : fallback.flowSteps || [],
        scores: custom.scores || fallback.scores,
        personaTags: Array.isArray(custom.personaTags) ? custom.personaTags : fallback.personaTags || [],
      }
    : getPlanInfographic(formData) || fallback;

  const [expanded, setExpanded] = useState(hasCustom);
  // Keep raw text draft for comma-separated personaTags so typing ',' or spaces never snaps/strips
  const [tagsDraft, setTagsDraft] = useState(null);
  const tagsInputValue =
    tagsDraft !== null
      ? tagsDraft
      : Array.isArray(editable.personaTags)
      ? editable.personaTags.join(', ')
      : '';

  const commitPatch = (patch) => {
    const base = {
      planBadge: editable.planBadge || '',
      entryAge: editable.entryAge || '',
      coverageDuration: editable.coverageDuration || '',
      taxDeductionMax: editable.taxDeductionMax || '',
      keyMechanism: editable.keyMechanism || '',
      kpis: Array.isArray(editable.kpis) ? editable.kpis.map((k) => ({ ...k })) : [],
      flowSteps: Array.isArray(editable.flowSteps)
        ? editable.flowSteps.map((s, i) => ({ ...s, step: s.step || padStep(i) }))
        : [],
      scores: editable.scores ? { ...editable.scores } : undefined,
      personaTags: Array.isArray(editable.personaTags) ? [...editable.personaTags] : [],
    };
    onChange({ ...base, ...patch });
  };

  const handleResetDefault = () => {
    setTagsDraft(null);
    onChange(null);
  };

  const updateKpi = (idx, field, val) => {
    const next = (editable.kpis || []).map((item, i) =>
      i === idx ? { ...item, [field]: val } : { ...item }
    );
    commitPatch({ kpis: next });
  };

  const addKpi = () => {
    const curr = editable.kpis || [];
    if (curr.length >= 6) return;
    commitPatch({
      kpis: [...curr, { label: `หัวข้อย่อย ${curr.length + 1}`, value: 'ระบุตัวเลขเด่น', hint: 'คำอธิบายสั้น' }],
    });
  };

  const removeKpi = (idx) => {
    const next = (editable.kpis || []).filter((_, i) => i !== idx);
    commitPatch({ kpis: next });
  };

  const updateStep = (idx, field, val) => {
    const next = (editable.flowSteps || []).map((item, i) =>
      i === idx ? { ...item, step: padStep(i), [field]: val } : { ...item, step: padStep(i) }
    );
    commitPatch({ flowSteps: next });
  };

  const addStep = () => {
    const curr = editable.flowSteps || [];
    if (curr.length >= 6) return;
    commitPatch({
      flowSteps: [
        ...curr,
        { step: padStep(curr.length), title: `ขั้นตอนที่ ${curr.length + 1}`, desc: 'รายละเอียดความคุ้มครองในขั้นตอนนี้' },
      ],
    });
  };

  const removeStep = (idx) => {
    const next = (editable.flowSteps || [])
      .filter((_, i) => i !== idx)
      .map((item, i) => ({ ...item, step: padStep(i) }));
    commitPatch({ flowSteps: next });
  };

  const handlePersonaTagsChange = (raw) => {
    setTagsDraft(raw);
    const parsed = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    commitPatch({ personaTags: parsed });
  };

  return (
    <div className="rounded-2xl border border-primary/20 bg-primary/4 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex items-center gap-2 text-left cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-xl bg-primary/12 text-primary flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-black text-primary group-hover:text-secondary transition-colors">
                สรุปอินโฟกราฟิกหน้ารายละเอียด (ตัวเลขสำคัญ 4 การ์ด &amp; ขั้นตอน 4 ขั้น)
              </span>
              <span
                className={`badge badge-xs font-bold ${
                  hasCustom ? 'badge-primary text-primary-content' : 'badge-ghost'
                }`}
              >
                {hasCustom ? 'กำหนดเองใน DB' : 'ใช้ค่าเริ่มต้นอัตโนมัติ'}
              </span>
            </div>
            <p className="text-[11px] text-base-content/65">
              กดเปิดเพื่อแก้ไขการ์ดตัวเลขสำคัญ ลำดับสิทธิประโยชน์ ป้ายบนภาพ และแท็กกลุ่มเป้าหมายของแผนนี้
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          {hasCustom && (
            <button
              type="button"
              onClick={handleResetDefault}
              className="btn btn-ghost btn-xs rounded-lg text-base-content/70 hover:text-error gap-1 font-bold"
              title="ล้างค่าที่กำหนดเอง กลับไปใช้ค่าเริ่มต้นของระบบ"
            >
              <RotateCcw className="w-3 h-3" />
              <span>รีเซ็ตค่าเริ่มต้น</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="btn btn-outline btn-xs rounded-lg border-primary/30 text-primary font-bold gap-1"
          >
            <span>{expanded ? 'ซ่อน' : 'แก้ไขอินโฟกราฟิก'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="space-y-5 pt-3 border-t border-primary/15">
          {/* 1. Banner & Key Mechanism */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold text-base-content/75">
                ป้ายบนภาพ Hero (planBadge)
              </label>
              <input
                type="text"
                value={editable.planBadge}
                onChange={(e) => commitPatch({ planBadge: e.target.value })}
                placeholder="เช่น AIA HEALTH • เหมาเบิ้ลคุ้ม"
                className="input input-sm input-bordered rounded-xl bg-base-100"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold text-base-content/75">
                ช่วงอายุที่รับประกัน (แสดงมุมขวาล่างภาพ)
              </label>
              <input
                type="text"
                value={editable.entryAge}
                onChange={(e) => commitPatch({ entryAge: e.target.value })}
                placeholder="เช่น 15 วัน – 75 ปี"
                className="input input-sm input-bordered rounded-xl bg-base-100"
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-[11px] font-bold text-base-content/75">
                ข้อความสรุปกลไกเด่นมุมขวาบน (keyMechanism)
              </label>
              <input
                type="text"
                value={editable.keyMechanism}
                onChange={(e) => commitPatch({ keyMechanism: e.target.value })}
                placeholder="เช่น เบิ้ลวงเงิน 2 เท่า นาน 4 ปี เมื่อพบ 6 โรคร้ายแรง"
                className="input input-sm input-bordered rounded-xl bg-base-100"
              />
            </div>
          </div>

          {/* 2. KPI Overview Cards */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-primary">
                <Sparkles className="w-3.5 h-3.5 text-secondary" />
                <span>ตัวเลขสำคัญ (Plan Overview KPI Cards • {(editable.kpis || []).length}/6)</span>
              </div>
              {(editable.kpis || []).length < 6 && (
                <button
                  type="button"
                  onClick={addKpi}
                  className="btn btn-ghost btn-xs text-primary font-bold gap-1 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มการ์ด</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(editable.kpis || []).map((kpi, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-base-100 border border-base-300/70 space-y-2 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-secondary">
                      การ์ด {padStep(idx)}
                    </span>
                    {(editable.kpis || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeKpi(idx)}
                        className="btn btn-ghost btn-xs btn-circle text-error/70 hover:text-error"
                        title="ลบการ์ดนี้"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={kpi.label || ''}
                    onChange={(e) => updateKpi(idx, 'label', e.target.value)}
                    placeholder="หัวข้อ (เช่น เหมาจ่ายต่อรอบปี)"
                    className="input input-xs input-bordered w-full rounded-lg bg-base-100"
                  />
                  <input
                    type="text"
                    value={kpi.value || ''}
                    onChange={(e) => updateKpi(idx, 'value', e.target.value)}
                    placeholder="ตัวเลขเด่น (เช่น 1 – 25 ล้านบาท)"
                    className="input input-sm input-bordered w-full rounded-lg bg-base-100 font-bold text-primary"
                  />
                  <input
                    type="text"
                    value={kpi.hint || ''}
                    onChange={(e) => updateKpi(idx, 'hint', e.target.value)}
                    placeholder="คำอธิบายสั้นใต้ตัวเลข"
                    className="input input-xs input-bordered w-full rounded-lg bg-base-100"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 3. Flow Steps */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-black text-primary">
                ลำดับสิทธิประโยชน์และการดูแลทีละขั้นตอน ({(editable.flowSteps || []).length}/6)
              </div>
              {(editable.flowSteps || []).length < 6 && (
                <button
                  type="button"
                  onClick={addStep}
                  className="btn btn-ghost btn-xs text-primary font-bold gap-1 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มขั้นตอน</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(editable.flowSteps || []).map((st, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-base-100 border border-base-300/70 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-primary text-primary-content text-[11px] font-black">
                      ขั้นตอน {padStep(idx)}
                    </span>
                    {(editable.flowSteps || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        className="btn btn-ghost btn-xs btn-circle text-error/70 hover:text-error"
                        title="ลบขั้นตอนนี้"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={st.title || ''}
                    onChange={(e) => updateStep(idx, 'title', e.target.value)}
                    placeholder="ชื่อขั้นตอน (เช่น เข้ารักษา รพ. เอกชน)"
                    className="input input-sm input-bordered w-full rounded-lg bg-base-100 font-bold text-primary"
                  />
                  <textarea
                    rows={2}
                    value={st.desc || ''}
                    onChange={(e) => updateStep(idx, 'desc', e.target.value)}
                    placeholder="คำอธิบายความคุ้มครองในขั้นตอนนี้"
                    className="textarea textarea-xs textarea-bordered w-full rounded-lg bg-base-100 leading-relaxed"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4. Persona Tags */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-base-content/75">
              ป้ายกลุ่มคนที่เหมาะกับแผนนี้ (คั่นด้วยลูกน้ำ ,)
            </label>
            <input
              type="text"
              value={tagsInputValue}
              onChange={(e) => handlePersonaTagsChange(e.target.value)}
              onBlur={() => setTagsDraft(null)}
              placeholder="เช่น คนวัยทำงาน, เสาหลักครอบครัว, เจ้าของกิจการ"
              className="input input-sm input-bordered w-full rounded-xl bg-base-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}

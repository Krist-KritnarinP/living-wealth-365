import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, MessageCircle, ArrowRight, ChevronDown } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import EditableText from '../common/EditableText';
import FramedImage from '../common/FramedImage';
import LeadCaptureForm from '../forms/LeadCaptureForm';

const QUICK_LINE_TOPICS = [
  {
    id: 'WORKSHOP',
    label: 'จัดเวิร์กชอป',
    advisor: 'ทีมงาน Living Wealth 365',
    message: `สวัสดีครับ/ค่ะ ทีมงาน Living Wealth 365\nสนใจสอบถามการจัดเวิร์กชอป (องค์กร / กลุ่มเล็ก) จากเว็บไซต์ Living Wealth 365\nรบกวนขอรายละเอียดหัวข้อและช่วงเวลาที่สะดวกพูดคุยครับ/ค่ะ`,
  },
  {
    id: 'INSURANCE',
    label: 'ประกันสุขภาพ / AIA',
    advisor: 'ทีมงาน Living Wealth 365',
    message: `สวัสดีครับ/ค่ะ ทีมงาน Living Wealth 365\nสนใจปรึกษาและเปรียบเทียบแผนประกันสุขภาพ / โรคร้ายแรง / อุบัติเหตุ AIA จาก Living Wealth 365\nอยากขอคำแนะนำให้เหมาะกับช่วงอายุและงบประมาณครับ/ค่ะ`,
  },
  {
    id: 'TAX',
    label: 'ภาษี & เกษียณ',
    advisor: 'ทีมงาน Living Wealth 365',
    message: `สวัสดีครับ/ค่ะ ทีมงาน Living Wealth 365\nสนใจปรึกษาเรื่องการวางแผนภาษีและการเตรียมงบเกษียณผ่าน Living Wealth 365 ครับ/ค่ะ`,
  },
  {
    id: 'ENERGY',
    label: 'แร่ธาตุ & หินคัดสรร',
    advisor: 'ทีมงาน Living Wealth 365',
    message: `สวัสดีค่ะ ทีมงาน Living Wealth 365\nสนใจปรึกษาการเลือกแร่ธาตุและหินธรรมชาติแท้ให้เหมาะกับวันเกิดและเป้าหมายชีวิตค่ะ`,
  },
];

export default function HomeSoftConnect({
  content,
  selection,
  defaultInterest,
  defaultNotes,
  forceOpenForm = false,
}) {
  const [selectedTopic, setSelectedTopic] = useState('WORKSHOP');
  const [copied, setCopied] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);

  const isFormVisible = showLeadForm || forceOpenForm || Boolean(selection);
  const currentTopic =
    QUICK_LINE_TOPICS.find((t) => t.id === selectedTopic) || QUICK_LINE_TOPICS[0];

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(currentTopic.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <section
      id="talk-form"
      aria-labelledby="home-connect-heading"
      className="home-scroll-stage w-full px-4 sm:px-8 lg:px-12 xl:px-16 pb-8 scroll-mt-24"
    >
      <div className="w-full zen-surface rounded-3xl p-6 sm:p-8 lg:p-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Warm Human Intro (ทีมงาน Living Wealth 365) */}
          <div className="lg:col-span-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="flex -space-x-3 shrink-0">
              <div className="w-[72px] h-[72px] sm:w-[88px] sm:h-[88px] rounded-full overflow-hidden bg-base-100 border-2 border-base-100 shadow-sm shrink-0">
                <FramedImage
                  src={
                    content?.narrative?.adminAImage ||
                    'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/team/living-wealth-team-1.webp#lwframe=cover,50,42,1.15'
                  }
                  alt="ทีมงาน Living Wealth 365 - Life & Wealth Planner"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-[72px] h-[72px] sm:w-[88px] sm:h-[88px] rounded-full overflow-hidden bg-base-100 border-2 border-base-100 shadow-sm shrink-0">
                <FramedImage
                  src={
                    content?.narrative?.adminBImage ||
                    'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/team/living-wealth-team-2.webp#lwframe=cover,44,14,1.65'
                  }
                  alt="ทีมงาน Living Wealth 365 - Natural Energy & Wellbeing Curator"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-secondary block">
                <EditableText
                  fieldKey="home.connect.badge"
                  label="ชื่อทีมงานส่วนชวนคุย"
                  fallback="ทีมงาน Living Wealth 365"
                />
              </span>
              <h2 id="home-connect-heading" className="editorial-display text-xl sm:text-2xl font-bold text-primary leading-snug">
                <EditableText
                  fieldKey="narrative.titleLine1"
                  label="Narrative คำคมบรรทัด 1"
                  fallback="เริ่มจากการรับฟังชีวิตที่คุณต้องการ"
                />{' '}
                <EditableText
                  fieldKey="narrative.titleLine2"
                  label="Narrative คำคมบรรทัด 2"
                  fallback="แล้วค่อยวางแผนการเงินไปพร้อมกัน"
                  className="text-secondary"
                />
              </h2>
              <p className="text-sm text-base-content/75 leading-relaxed">
                <EditableText
                  fieldKey="narrative.body"
                  label="Narrative เนื้อหา"
                  multiline
                  fallback="ทีมงาน Living Wealth 365 เชื่อว่าความมั่นคงทางการเงินกับสุขภาพกายใจต้องเดินไปด้วยกัน"
                />
              </p>
              <Link
                to={ROUTES.ABOUT}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary transition-colors"
              >
                <EditableText
                  fieldKey="home.connect.aboutLink"
                  label="ลิงก์ทำความรู้จักทีมงาน"
                  fallback="ทำความรู้จัก ทีมงาน Living Wealth 365"
                  maxLengthHint={36}
                />
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right: Soft Conversation Invitation (LINE Quick-Copy + Optional Form Toggle) */}
          <div className="lg:col-span-6 space-y-4 lg:border-l border-base-300/60 lg:pl-10">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-success">
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <EditableText
                  fieldKey="home.connect.lineHeading"
                  label="หัวข้อชวนคุยทาง LINE"
                  fallback="ชวนคุยสบายๆ ทาง LINE หรือฝากข้อมูลไว้"
                />
              </div>
              <p className="text-sm text-base-content/80">
                เลือกหัวข้อที่สนใจเพื่อคัดลอกข้อความเริ่มต้นคุยกับ <strong>{currentTopic.advisor}</strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_LINE_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopic(topic.id)}
                  className={`px-4 py-2 min-h-[42px] rounded-full text-sm font-semibold transition-[background-color,color,transform] duration-150 cursor-pointer active:scale-[0.97] ${
                    selectedTopic === topic.id
                      ? 'bg-primary text-primary-content shadow-xs'
                      : 'lw-glass-pill text-base-content/85 hover:text-primary'
                  }`}
                >
                  {topic.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleCopy}
                className={`btn btn-md rounded-full font-bold gap-2 px-5 cursor-pointer ${
                  copied ? 'btn-success text-success-content' : 'btn-primary'
                }`}
              >
                {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                <span>{copied ? 'คัดลอกข้อความแล้ว วางใน LINE ได้เลย' : 'คัดลอกข้อความทัก LINE'}</span>
              </button>

              <button
                type="button"
                aria-expanded={isFormVisible}
                onClick={() => setShowLeadForm((prev) => !prev)}
                className="btn btn-md btn-ghost text-primary hover:bg-base-200/70 rounded-full font-semibold gap-1.5 cursor-pointer"
              >
                <span>{isFormVisible ? 'ซ่อนแบบฟอร์มติดต่อกลับ' : 'หรือฝากข้อมูลให้ติดต่อกลับ'}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isFormVisible ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Lead Form — keeps homepage calm at rest, expands smoothly when requested */}
        {isFormVisible && (
          <div className="pt-4 animate-fade-in">
            <LeadCaptureForm
              selection={selection}
              defaultInterest={defaultInterest}
              defaultNotes={defaultNotes}
              title={
                content?.leadForm?.title ||
                'ฝากข้อมูลเพื่อให้ทีมงาน Living Wealth 365 ติดต่อกลับ'
              }
              subtitle={
                content?.leadForm?.subtitle ||
                'ทีมงานจะติดต่อกลับตามช่วงเวลาที่คุณสะดวกโดยเฉพาะ'
              }
            />
          </div>
        )}
      </div>
    </section>
  );
}

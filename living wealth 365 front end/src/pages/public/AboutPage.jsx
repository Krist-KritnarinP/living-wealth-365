import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Info,
  Heart,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import LeadCaptureForm from '../../components/forms/LeadCaptureForm';
import EditableText from '../../components/common/EditableText';
import PageHeroSection from '../../components/common/PageHeroSection';
import FramedImage from '../../components/common/FramedImage';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';

export default function AboutPage() {
  const location = useLocation();
  const { content } = useSiteCustomizer();

  useEffect(() => {
    if (location.hash === '#talk') {
      const el = document.getElementById('talk');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  return (
    <div className="w-full space-y-16 lg:space-y-24 py-8">
      {/* 1. HERO SECTION */}
      <PageHeroSection pageKey="about" alt="About Living Wealth 365">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs sm:text-sm font-black tracking-wide shadow-xs">
              <Info className="w-4 h-4 text-secondary shrink-0" />
              <EditableText
                fieldKey="pages.about.badge"
                label="ป้ายหัวข้อหน้า About"
                fallback="เกี่ยวกับเรา • ปรัชญาและเพื่อนร่วมทาง"
              />
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-primary leading-[1.15] tracking-tight">
              <EditableText
                fieldKey="pages.about.titleLine1"
                label="หัวข้อหน้า About บรรทัด 1"
                fallback="เพื่อนร่วมทางที่พร้อมรับฟัง"
              />{' '}
              <br />
              <EditableText
                fieldKey="pages.about.titleLine2"
                label="หัวข้อหน้า About บรรทัด 2"
                fallback="และวางแผนชีวิตไปพร้อมคุณ"
                className="text-secondary"
              />
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-base-content/80 leading-relaxed">
              <EditableText
                fieldKey="pages.about.desc"
                label="คำอธิบายหน้า About"
                multiline
                fallback="Living Wealth 365 เริ่มจากความตั้งใจของ ทีมงาน Living Wealth 365 ที่อยากให้การวางแผนการเงิน และการดูแลสุขภาพกายใจเดินไปด้วยกันได้จริง เราจึงรวมความรู้ประกัน ภาษี สุขภาพ และแร่ธาตุธรรมชาติไว้ในที่เดียว"
              />
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#talk"
                className="btn btn-secondary btn-md rounded-2xl text-white font-bold px-6 shadow-xs gap-2"
              >
                <EditableText
                  fieldKey="pages.about.cta1"
                  label="ปุ่มนัดหมายหน้า About"
                  fallback="นัดหมายพูดคุยกับเรา (Let's Talk)"
                  maxLengthHint={34}
                />
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#founders"
                className="btn btn-outline btn-md rounded-2xl font-bold px-6 gap-2"
              >
                <EditableText
                  fieldKey="pages.about.cta2"
                  label="ปุ่มรู้จักทีมงานหน้า About"
                  fallback="รู้จัก ทีมงาน Living Wealth 365"
                  maxLengthHint={32}
                />
              </a>
            </div>
      </PageHeroSection>

      {/* 2. UNIFIED TEAM SECTION */}
      <section id="founders" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <h2 className="text-2xl sm:text-3xl font-black text-primary">
            รู้จักทีมงาน Living Wealth 365
          </h2>
          <p className="text-sm sm:text-base zen-muted">
            การผสานระหว่างความรอบคอบทางสถาปัตยกรรมการเงิน กับสุนทรียศาสตร์สุขภาพองค์รวมและพลังงานธรรมชาติ
          </p>
        </div>

        <div className="p-6 sm:p-10 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="flex -space-x-4 shrink-0">
              <div className="aspect-square w-[106px] h-[106px] sm:w-[124px] sm:h-[124px] rounded-full overflow-hidden bg-base-100 border-2 border-secondary/40 shadow-md">
                <FramedImage
                  src={
                    content?.narrative?.adminAImage ||
                    'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/team/living-wealth-team-1.webp#lwframe=cover,50,42,1.15'
                  }
                  alt="ทีมงาน Living Wealth 365 - Life & Wealth Advisory"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-square w-[106px] h-[106px] sm:w-[124px] sm:h-[124px] rounded-full overflow-hidden bg-base-100 border-2 border-secondary/40 shadow-md">
                <FramedImage
                  src={
                    content?.narrative?.adminBImage ||
                    'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/team/living-wealth-team-2.webp#lwframe=cover,44,14,1.65'
                  }
                  alt="ทีมงาน Living Wealth 365 - Wellbeing & Natural Energy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                Life, Wealth &amp; Wellbeing Advisory Team
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-primary">
                <EditableText
                  fieldKey="pages.about.teamTitle"
                  label="ชื่อทีมงานหน้า About"
                  fallback="ทีมงาน Living Wealth 365"
                />
              </h3>
              <p className="text-sm sm:text-base text-base-content/80 leading-relaxed max-w-2xl">
                <EditableText
                  fieldKey="pages.about.teamDesc"
                  label="รายละเอียดทีมงานหน้า About"
                  multiline
                  fallback="เราเชื่อว่าการวางแผนการเงินที่มั่นคงและการดูแลสุขภาพกายใจต้องเดินไปด้วยกันได้จริง ทีมงานจึงร่วมกันออกแบบองค์ความรู้ เครื่องมือวางแผนการเงิน ประกันภัย เวิร์กชอป และแร่ธาตุธรรมชาติ เพื่อให้คุณใช้ชีวิตได้อย่างสบายใจในทุกช่วงวัย"
                />
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-base-300/50">
            <div className="p-5 rounded-2xl bg-base-200/40 border border-base-300/40 space-y-3">
              <h4 className="text-base font-extrabold text-primary">
                ด้านการวางแผนการเงิน &amp; ความคุ้มครอง
              </h4>
              <div className="space-y-2 text-xs sm:text-sm text-base-content/80">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  <span>ที่ปรึกษาการเงินและตัวแทนประกันชีวิต AIA ที่ได้รับอนุญาต</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  <span>การวางแผนภาษีบุคคลธรรมดา งบเกษียณ และแผนมรดก</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-base-200/40 border border-base-300/40 space-y-3">
              <h4 className="text-base font-extrabold text-primary">
                ด้านสุขภาพองค์รวม เวิร์กชอป &amp; แร่ธาตุธรรมชาติ
              </h4>
              <div className="space-y-2 text-xs sm:text-sm text-base-content/80">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  <span>คัดสรรแร่ธาตุธรรมชาติแท้ตามหลักธรณีวิทยาและพลังงานสมดุล</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  <span>ออกแบบเวิร์กชอปองค์กร &amp; กลุ่มเล็ก ด้าน Longevity และ Health Sanctuary</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300/40 text-xs sm:text-sm italic zen-muted text-center">
            "ความมั่งคั่งที่แท้จริง คือการมีสุขภาพดี ความสบายใจทางการเงิน และเวลาอยู่กับคนที่รักในทุกวัน"
          </div>
        </div>
      </section>

      {/* 3. CORE VALUES */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="p-8 sm:p-12 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-primary">
              3 คุณค่าหลักที่เรายึดถือ (Core Values)
            </h2>
            <p className="text-sm zen-muted">
              หลักยึดเหนี่ยวในทุกบทสนทนาและคำแนะนำที่เราส่งมอบให้คุณ
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2 text-center md:text-left">
              <span className="text-secondary font-black text-2xl">01.</span>
              <h4 className="text-lg font-bold text-primary">Deep Listening (การรับฟังอย่างลึกซึ้ง)</h4>
              <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                เราเริ่มต้นด้วยการรับฟังเรื่องราวชีวิต ความฝัน และความกังวลของคุณโดยไม่ด่วนตัดสิน
              </p>
            </div>

            <div className="space-y-2 text-center md:text-left">
              <span className="text-secondary font-black text-2xl">02.</span>
              <h4 className="text-lg font-bold text-primary">Scientific Rigor (ความชัดเจนทางวิชาการ)</h4>
              <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                ทุกคำแนะนำด้านการเงินถูกต้องตามกฎหมาย และทุกข้อมูลแร่ธาตุอ้างอิงหลักวิทยาศาสตร์และธรณีวิทยาจริง
              </p>
            </div>

            <div className="space-y-2 text-center md:text-left">
              <span className="text-secondary font-black text-2xl">03.</span>
              <h4 className="text-lg font-bold text-primary">Holistic Balance (ความสมดุลองค์รวม)</h4>
              <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                ความมั่งคั่งเดินเคียงข้างสุขภาพที่ดีและจิตใจที่สงบ เพื่อให้คุณใช้ชีวิตในแต่ละวันได้อย่างมั่นคงและสบายใจ
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. LET'S TALK CONSULTATION FORM */}
      <section id="talk" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24">
        <div className="w-full p-6 sm:p-10 lg:p-14 rounded-3xl zen-surface space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-black tracking-wide shadow-xs">
              <Heart className="w-3.5 h-3.5 text-secondary shrink-0" />
              <span>นัดหมายสนทนาส่วนตัว (ฟรี)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-primary">
              มีเรื่องชีวิตหรือการเงินที่อยากพูดคุยกับเราไหม?
            </h2>
            <p className="text-sm text-base-content/75 max-w-lg mx-auto leading-relaxed">
              ไม่ว่าจะเรื่องภาษี การปกป้องสุขภาพ พอร์ตเกษียณ หรือแร่ธาตุธรรมชาติ
              กรอกข้อมูลด้านล่าง แล้วทีมงาน Living Wealth 365 จะติดต่อกลับตามเวลาที่คุณสะดวก
            </p>
          </div>

          <LeadCaptureForm
            defaultInterest="Let's Talk กับ ทีมงาน Living Wealth 365 (การวางแผนชีวิตและสมดุล 6 มิติ)"
            onSuccess={() => {}}
          />
        </div>
      </section>
    </div>
  );
}

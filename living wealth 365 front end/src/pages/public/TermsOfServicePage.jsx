import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Scale, ArrowLeft, ShieldAlert, CheckCircle2, Mail } from 'lucide-react';
import { ROUTES } from '../../constants/routes';

export default function TermsOfServicePage() {
  useEffect(() => {
    document.title = 'ข้อกำหนดการใช้งาน | Living Wealth 365';
  }, []);

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-10 sm:py-14">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>กลับหน้าหลัก</span>
          </Link>
        </div>

        <header className="zen-surface rounded-3xl p-6 sm:p-10 border border-base-300/60 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
            <Scale className="w-4 h-4" />
            <span>ข้อกำหนดและเงื่อนไขการใช้งานเว็บไซต์</span>
          </div>
          <h1 className="editorial-display text-2xl sm:text-4xl font-extrabold text-primary">
            ข้อกำหนดการใช้งาน
          </h1>
          <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
            การใช้งานเว็บไซต์ เครื่องมือวางแผน บัญชีสมาชิก และบริการของ Living Wealth 365 อยู่ภายใต้ข้อกำหนดต่อไปนี้
          </p>
          <p className="text-xs text-base-content/60">ปรับปรุงล่าสุด มกราคม 2570</p>
        </header>

        <div className="zen-surface rounded-3xl p-6 sm:p-10 border border-base-300/60 space-y-8 text-sm sm:text-base leading-relaxed text-base-content/85">
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-primary flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-secondary shrink-0" />
              <span>1. ขอบเขตข้อมูลและเครื่องมือวางแผน</span>
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                บทความ เครื่องคำนวณภาษี เครื่องมือวางแผนเกษียณ ตัวคัดกรองแผนประกัน และแบบประเมินบุคลิกภาพบนเว็บไซต์
                จัดทำขึ้นเพื่อการศึกษาและประกอบการวางแผนเบื้องต้นเท่านั้น ไม่ถือเป็นคำแนะนำทางกฎหมาย บัญชี หรือการแพทย์
              </li>
              <li>
                ข้อมูลเบี้ยประกันและความคุ้มครองที่แสดงเป็นการประมาณการเบื้องต้น เงื่อนไขการรับประกันภัย
                อัตราเบี้ยจริง และความคุ้มครองให้ยึดตามกรมธรรม์และเงื่อนไขที่บริษัทประกันภัยอนุมัติเป็นสำคัญ
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-primary flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
              <span>2. บัญชีสมาชิกและความปลอดภัย</span>
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>ผู้ใช้งานต้องให้ข้อมูลที่เป็นจริงในการสมัครสมาชิก และเก็บรักษารหัสผ่านเป็นความลับ</li>
              <li>แนะนำให้ยืนยันอีเมลหลังสมัครสมาชิก เพื่อให้สามารถกู้คืนรหัสผ่านและรับการแจ้งเตือนความปลอดภัยได้ครบถ้วน</li>
              <li>ทีมงานขอสงวนสิทธิ์ระงับบัญชีชั่วคราวหากพบการใช้งานที่ละเมิดกฎหมาย สแปม หรือพยายามเจาะระบบ</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-primary">
              3. การจองแร่ธาตุและเวิร์กชอป
            </h2>
            <p>
              การส่งคำสั่งจองสินค้าแร่ธาตุผ่านตะกร้าเป็นการล็อกสต็อกเบื้องต้นเพื่อให้ทีมงานติดต่อยืนยันรายละเอียดและช่องทางชำระเงิน
              คำสั่งจองที่ไม่มีการยืนยันภายในระยะเวลาที่ทีมงานแจ้งอาจถูกยกเลิกและคืนสต็อกเข้าระบบโดยอัตโนมัติ
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-primary">
              4. ทรัพย์สินทางปัญญา
            </h2>
            <p>
              ข้อความ บทความ ภาพประกอบ และโค้ดการออกแบบบนเว็บไซต์เป็นทรัพย์สินของ Living Wealth 365
              ห้ามทำซ้ำหรือนำไปใช้เพื่อการค้าโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร ส่วนโบรชัวร์และเครื่องหมายการค้าของพันธมิตรเป็นสิทธิ์ของเจ้าของลิขสิทธิ์นั้นๆ
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-base-300/60">
            <h2 className="text-lg font-extrabold text-primary flex items-center gap-2">
              <Mail className="w-5 h-5 text-secondary shrink-0" />
              <span>5. ติดต่อสอบถาม</span>
            </h2>
            <p>
              หากมีข้อสงสัยเกี่ยวกับข้อกำหนดนี้ ติดต่อได้ที่{' '}
              <a href="mailto:Merp@livingwealth365.com" className="font-bold text-primary hover:underline">
                Merp@livingwealth365.com
              </a>{' '}
              และอ่าน{' '}
              <Link to={ROUTES.PRIVACY} className="font-bold text-primary hover:underline">
                นโยบายความเป็นส่วนตัว (PDPA)
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

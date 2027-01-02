import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Database, FileText, Mail, ArrowLeft } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { useCookieConsent } from '../../context/CookieConsentContext';

export default function PrivacyPolicyPage() {
  const { openPreferences } = useCookieConsent();

  useEffect(() => {
    document.title = 'นโยบายความเป็นส่วนตัว (PDPA) | Living Wealth 365';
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
            <ShieldCheck className="w-4 h-4" />
            <span>พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)</span>
          </div>
          <h1 className="editorial-display text-2xl sm:text-4xl font-extrabold text-primary">
            นโยบายความเป็นส่วนตัว
          </h1>
          <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
            Living Wealth 365 ให้ความสำคัญกับการคุ้มครองข้อมูลส่วนบุคคลของคุณ เอกสารนี้อธิบายว่าเราเก็บข้อมูลใดบ้าง
            นำไปใช้อย่างไร จัดเก็บไว้นานแค่ไหน และคุณสามารถจัดการสิทธิ์ของตนเองได้อย่างไร
          </p>
          <p className="text-xs text-base-content/60">ฉบับที่ PDPA-2562-v1 • ปรับปรุงล่าสุด มกราคม 2570</p>
        </header>

        <div className="zen-surface rounded-3xl p-6 sm:p-10 border border-base-300/60 space-y-8 text-sm sm:text-base leading-relaxed text-base-content/85">
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-primary flex items-center gap-2">
              <Database className="w-5 h-5 text-secondary shrink-0" />
              <span>1. ข้อมูลส่วนบุคคลที่เราเก็บรวบรวม</span>
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                <strong>ข้อมูลบัญชีสมาชิก:</strong> ชื่อผู้ใช้ อีเมล ชื่อ–นามสกุล เบอร์โทรศัพท์ และวันเกิด (ไม่บังคับ)
              </li>
              <li>
                <strong>ข้อมูลคำขอปรึกษาและคำสั่งจอง:</strong> ชื่อ เบอร์โทรศัพท์ ช่วงเวลาที่สะดวก รายการสินค้าหรือแผนประกันที่สนใจ
                และหมายเหตุที่คุณกรอกเพื่อให้ทีมงานติดต่อกลับ
              </li>
              <li>
                <strong>ข้อมูลเครื่องมือวางแผน (เฉพาะเมื่อคุณยินยอมบันทึก):</strong> สรุปแผนงบประมาณหลังเกษียณ
                และคะแนนสรุปแบบประเมินบุคลิกภาพ 5 มิติ (ระบบไม่เก็บคำตอบดิบรายข้อ)
              </li>
              <li>
                <strong>ข้อมูลทางเทคนิคและความปลอดภัย:</strong> บันทึกการเข้า–ออกระบบ ประเภทอุปกรณ์และเบราว์เซอร์
                รวมถึงรหัสแฮชของ IP Address แบบหมุนเวียนรายวัน (ไม่เก็บ IP จริงแบบข้อความธรรมดา)
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-primary flex items-center gap-2">
              <FileText className="w-5 h-5 text-secondary shrink-0" />
              <span>2. วัตถุประสงค์การใช้ข้อมูล</span>
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>ให้บริการบัญชีสมาชิก ยืนยันตัวตนผ่านอีเมล ตั้งรหัสผ่านใหม่ และดูแลความปลอดภัยของบัญชี</li>
              <li>ติดต่อกลับเพื่อให้คำปรึกษาด้านการวางแผนการเงิน ประกันชีวิต/สุขภาพ เวิร์กชอป หรือจัดการคำสั่งจองสินค้า</li>
              <li>ปรับปรุงประสบการณ์ใช้งานเว็บไซต์ผ่านสถิติภาพรวมแบบไม่ระบุตัวตน และคุกกี้วิเคราะห์เฉพาะเมื่อคุณกดยินยอมเท่านั้น</li>
              <li>เราไม่มีนโยบายขาย แลกเปลี่ยน หรือเปิดเผยข้อมูลส่วนบุคคลของคุณให้บุคคลภายนอกเพื่อการตลาด</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-primary flex items-center gap-2">
              <Lock className="w-5 h-5 text-secondary shrink-0" />
              <span>3. มาตรฐานความปลอดภัยและระยะเวลาการจัดเก็บ</span>
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>รหัสผ่านทั้งหมดถูกเข้ารหัสทางเดียวด้วย bcrypt และข้อมูลติดต่อสำคัญ (เบอร์โทร, LINE ID, โน้ต) เข้ารหัสระดับฟิลด์ด้วย AES-256-GCM</li>
              <li>การรับ–ส่งข้อมูลทั้งหมดทำงานผ่าน HTTPS พร้อม HttpOnly Cookie และระบบป้องกันการโจมตี CSRF/Brute-Force</li>
              <li>
                <strong>ระยะเวลาจัดเก็บ:</strong> บันทึกการเข้า–ออกระบบเก็บไว้ไม่เกิน 90 วันตาม พ.ร.บ. คอมพิวเตอร์ฯ,
                บันทึกการเข้าชมของสมาชิกที่ยินยอมเก็บไว้ไม่เกิน 60 วัน และข้อมูลสมาชิกเก็บไว้ตราบเท่าที่คุณยังคงบัญชีอยู่
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-primary">
              4. สิทธิ์ของเจ้าของข้อมูลส่วนบุคคล (จัดการได้เองบนเว็บ)
            </h2>
            <p>
              คุณมีสิทธิ์ขอเข้าถึง ขอรับสำเนา (ม.31) แก้ไข ถอนความยินยอมคุกกี้ (ม.19) และขอลบหรือทำลายข้อมูลระบุตัวตน (ม.33)
              ได้ด้วยตนเองตลอดเวลาที่หน้า{' '}
              <Link to={ROUTES.ACCOUNT} className="font-bold text-primary underline">
                บัญชีของฉัน
              </Link>{' '}
              หรือปรับการตั้งค่าคุกกี้ได้ทันทีด้านล่าง
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={openPreferences}
                className="btn btn-outline btn-sm rounded-xl font-bold"
              >
                จัดการการตั้งค่าคุกกี้ (PDPA)
              </button>
            </div>
          </section>

          <section className="space-y-2 pt-4 border-t border-base-300/60">
            <h2 className="text-lg font-extrabold text-primary flex items-center gap-2">
              <Mail className="w-5 h-5 text-secondary shrink-0" />
              <span>5. ช่องทางติดต่อผู้ควบคุมข้อมูลส่วนบุคคล</span>
            </h2>
            <p>
              ทีมงาน Living Wealth 365 • อีเมล:{' '}
              <a href="mailto:Merp@livingwealth365.com" className="font-bold text-primary hover:underline">
                Merp@livingwealth365.com
              </a>
            </p>
            <p className="text-xs text-base-content/60">
              อ่าน{' '}
              <Link to={ROUTES.TERMS} className="text-primary font-semibold hover:underline">
                ข้อกำหนดการใช้งาน
              </Link>{' '}
              เพิ่มเติม
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

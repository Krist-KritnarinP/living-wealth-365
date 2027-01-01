import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { resolveAssetUrl } from '../../api';

export function ProductDimensionsSection() {
  return (
    <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-primary">
            4 มิติแห่งการคัดสรร โดย Living Wealth 365
          </h2>
          <p className="text-xs sm:text-sm text-base-content/70 mt-1">
            เลือกจากโครงสร้างแร่แท้และแหล่งกำเนิด พร้อมแนวทางใช้ประกอบการพักใจ
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl zen-surface border border-base-300/60 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-info/10 text-info flex items-center justify-center font-black">
              🔬
            </div>
            <h3 className="font-black text-base text-primary">
              1. วิทยาศาสตร์แร่ธาตุ
            </h3>
            <p className="text-xs text-base-content/75 leading-relaxed">
              ตรวจสอบโครงสร้างผลึกธรรมชาติและแหล่งกำเนิดของแร่แท้แต่ละชิ้น
            </p>
          </div>

          <div className="p-5 rounded-3xl zen-surface border border-base-300/60 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300 flex items-center justify-center font-black">
              ✨
            </div>
            <h3 className="font-black text-base text-primary">
              2. จักระและการเจริญสติ
            </h3>
            <p className="text-xs text-base-content/75 leading-relaxed">
              ใช้เป็นเครื่องเตือนสติขณะทำงานหรือนั่งสมาธิ ช่วยให้ใจกลับมาอยู่กับปัจจุบัน
            </p>
          </div>

          <div className="p-5 rounded-3xl zen-surface border border-base-300/60 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-neutral/10 text-neutral flex items-center justify-center font-black">
              🏛️
            </div>
            <h3 className="font-black text-base text-primary">
              3. ประวัติศาสตร์อารยธรรม
            </h3>
            <p className="text-xs text-base-content/75 leading-relaxed">
              หินธรรมชาติแต่ละชนิดมีตำนานเล่าขานกว่าพันปีจากอียิปต์ กรีซ และราชสำนักตะวันออก สะท้อนอำนาจบารมีและความรุ่งเรือง
            </p>
          </div>

          <div className="p-5 rounded-3xl zen-surface border border-base-300/60 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center font-black">
              🌿
            </div>
            <h3 className="font-black text-base text-primary">
              4. การดูแลรักษา
            </h3>
            <p className="text-xs text-base-content/75 leading-relaxed">
              ดูแลทำความสะอาดง่ายด้วยน้ำไหล หรือใช้ประกอบช่วงเวลาพักผ่อนเงียบ ๆ
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function RelatedProductsSection({ relatedProducts }) {
  if (!relatedProducts?.length) return null;

  return (
    <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-primary">
              ชิ้นงานแร่ธาตุที่คุณอาจสนใจ
            </h2>
            <p className="text-xs sm:text-sm text-base-content/70 mt-0.5">
              คัดสรรตามมิติพลังงานและหมวดหมู่ที่สอดคล้องกัน
            </p>
          </div>
          <Link
            to={ROUTES.EARTH_ENERGY}
            className="btn btn-ghost btn-sm font-bold text-primary gap-1"
          >
            <span>ดูทั้งหมด</span>
            <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((item) => (
            <Link
              key={item.id}
              to={`/earth-energy/product/${item.id}`}
              className="card zen-surface border border-base-300/60 rounded-3xl overflow-hidden hover-card-elevate group flex flex-col justify-between"
            >
              <div className="relative aspect-4/3 w-full overflow-hidden bg-base-200">
                <img
                  src={resolveAssetUrl(item.imageUrl)}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3">
                  <span className="badge badge-secondary text-[11px] font-bold shadow-xs">
                    {item.category}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-2">
                <h4 className="font-black text-primary text-sm line-clamp-1 group-hover:text-secondary transition-colors">
                  {item.name}
                </h4>
                <p className="text-xs text-base-content/70 line-clamp-2">
                  {item.description}
                </p>
                <div className="pt-2 flex items-center justify-between">
                  <span className="font-extrabold text-secondary text-sm">
                    ฿{typeof item.price === 'number' ? item.price.toLocaleString() : item.price}
                  </span>
                  <span className="text-[11px] font-bold text-primary hover:underline">
                    ดูรายละเอียด →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

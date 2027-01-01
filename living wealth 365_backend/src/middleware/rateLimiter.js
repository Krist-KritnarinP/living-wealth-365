import rateLimit from 'express-rate-limit';

// 🛑 จำกัดการส่งฟอร์มขอคำปรึกษา (Leads): 60 ครั้ง ต่อ 15 นาที ต่อ IP (รองรับห้อง Corporate Workshop Wi-Fi NAT + มี Honeypot กันบอท)
export const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'คุณส่งคำขอคำปรึกษาบ่อยเกินไป กรุณารอ 15 นาทีแล้วลองใหม่อีกครั้งเพื่อความปลอดภัย',
  },
});

// 🛑 จำกัดการพยายามเข้าสู่ระบบหรือสมัครสมาชิก (Auth): 100 ครั้ง ต่อ 15 นาที ต่อ IP (รองรับห้อง Workshop + มีล็อกบัญชี 15 นาทีเมื่อใส่รหัสผิดครบ 5 ครั้ง)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'มีการพยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอ 15 นาทีแล้วลองใหม่อีกครั้ง',
  },
});

// 🛑 จำกัดการส่งข้อมูล Analytics สาธารณะ: 180 ครั้ง ต่อ 1 นาที ต่อ IP (รองรับผู้เข้าอบรมกดส่งแบบประเมินพร้อมกัน 100+ คน)
export const analyticsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'ส่งข้อมูลสถิติถี่เกินไป',
  },
});

// 🛑 จำกัดการเปิดดูข้อมูลส่วนตัวเต็ม (Reveal PII) / Export: สูงสุด 15 ครั้ง ต่อ 15 นาที ต่อ IP
export const sensitiveActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'มีการร้องขอเปิดดูข้อมูลส่วนตัวบ่อยเกินไป กรุณารอ 15 นาทีเพื่อความปลอดภัย',
  },
});

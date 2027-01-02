import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { signToken } from '../../lib/jwt.js';
import {
  decryptField,
  hashIp,
  hashToken,
  generateOpaqueToken,
  parseDeviceInfo,
  getClientIp,
  setAuthCookies,
} from '../../lib/security.js';

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MINUTES = 15;
export const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const ISO_DATE_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))?$/;

export function isValidBirthDate(value) {
  if (value === null || value === undefined || value === '') return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;

  const match = ISO_DATE_REGEX.exec(trimmed);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    return false;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return false;

  const minDate = Date.UTC(1900, 0, 1);
  // Allow +1 day UTC buffer for Bangkok (+07:00) local-date boundary
  const maxDate = Date.now() + 24 * 60 * 60 * 1000;
  return parsed.getTime() >= minDate && parsed.getTime() <= maxDate;
}

export const birthDateSchema = z
  .string()
  .trim()
  .max(40, 'รูปแบบวันเกิดไม่ถูกต้อง')
  .refine(isValidBirthDate, 'กรุณาระบุวันเกิดที่ถูกต้อง (ตั้งแต่ปี 1900 และไม่เกินวันปัจจุบัน)')
  .transform((v) => (v === '' ? null : v))
  .nullable()
  .optional();

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username ต้องมีความยาวอย่างน้อย 3 ตัวอักษร')
    .max(30, 'Username ต้องมีความยาวไม่เกิน 30 ตัวอักษร')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username ต้องเป็นภาษาอังกฤษ ตัวเลข หรือ _ เท่านั้น'),
  name: z.string().trim().min(2, 'กรุณากรอกชื่อ-นามสกุลอย่างน้อย 2 ตัวอักษร').max(100),
  email: z.string().trim().email('รูปแบบอีเมลไม่ถูกต้อง').max(100),
  password: z.string().min(8, 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษรตามมาตรฐานความปลอดภัย').max(128),
  phone: z.string().trim().max(20).nullable().optional(),
  birthDate: birthDateSchema,
  analyticsConsent: z.boolean().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'ชื่อ-นามสกุลต้องมีอย่างน้อย 2 ตัวอักษร').max(100).optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  birthDate: birthDateSchema,
});

export const consentSchema = z.object({
  analyticsConsent: z.boolean(),
  consentVersion: z.string().trim().max(40).optional().default('PDPA-2562-v1'),
});

export async function recordAuthEvent(req, { userId = null, identifier = '', eventType }) {
  try {
    const { deviceType, browser } = parseDeviceInfo(req.headers['user-agent']);
    const ipHash = hashIp(getClientIp(req));
    await prisma.authEventLog.create({
      data: {
        userId,
        identifier: String(identifier || '').slice(0, 120),
        eventType,
        ipHash,
        deviceType,
        browser,
      },
    });
  } catch (err) {
    console.warn('[AuthEventLog Notice]:', err.message);
  }
}

export async function issueSessionTokens(res, user) {
  const pwAt = user.passwordChangedAt ? new Date(user.passwordChangedAt).getTime() : 0;
  const accessToken = signToken({
    id: user.id,
    username: user.username,
    role: user.role,
    pwAt,
  });

  const rawRefresh = generateOpaqueToken();
  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(rawRefresh),
      userId: user.id,
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });

  setAuthCookies(res, accessToken, rawRefresh);
  return { accessToken };
}

export function serializeSelfUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    phone: decryptField(user.phone),
    birthDate: user.birthDate,
    role: user.role,
    emailVerifiedAt: user.emailVerifiedAt || null,
    analyticsConsent: Boolean(user.analyticsConsent),
    consentVersion: user.consentVersion || 'PDPA-2562-v1',
    lastLoginAt: user.lastLoginAt || null,
    loginCount: user.loginCount || 0,
    createdAt: user.createdAt,
  };
}

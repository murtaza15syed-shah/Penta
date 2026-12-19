import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import { getSupabaseAdmin, isAdminDbConfigured } from './supabase-admin';

// ─────────────────── Password Hashing (scrypt, memory-hard) ───────────────────

const SCRYPT_KEYLEN = 64;
const SCRYPT_COST = 16384;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto
    .scryptSync(password, salt, SCRYPT_KEYLEN, { N: SCRYPT_COST })
    .toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, { N: SCRYPT_COST });
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

// ─────────────────── Opaque Session Tokens ───────────────────

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  const secret = process.env.SESSION_SECRET || 'penta-default-hmac-pepper';
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}

// ─────────────────── IP Extraction ───────────────────

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return '127.0.0.1';
}

// ─────────────────── Rate Limiting (DB-backed + memory fallback) ───────────────────

interface RateRecord {
  attempts: number;
  windowStart: number;
  blockedUntil: number | null;
}

const memoryLimiter = new Map<string, RateRecord>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export async function checkRateLimit(
  key: string,
  options: { maxAttempts: number; windowSeconds: number; blockSeconds: number }
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowMs = options.windowSeconds * 1000;
  const blockMs = options.blockSeconds * 1000;

  if (isAdminDbConfigured()) {
    try {
      const db = getSupabaseAdmin();
      const { data } = await db
        .from('rate_limit_entries')
        .select('*')
        .eq('key', key)
        .maybeSingle();

      if (data) {
        const blockedUntil = data.blocked_until ? new Date(data.blocked_until).getTime() : 0;
        if (blockedUntil > now) {
          return {
            allowed: false,
            retryAfterSeconds: Math.ceil((blockedUntil - now) / 1000),
            remaining: 0,
          };
        }
        const windowStart = new Date(data.window_start).getTime();
        if (now - windowStart > windowMs) {
          await db
            .from('rate_limit_entries')
            .upsert({ key, attempts: 1, window_start: new Date(now).toISOString(), blocked_until: null });
          return { allowed: true, retryAfterSeconds: 0, remaining: options.maxAttempts - 1 };
        }
        const nextAttempts = (data.attempts ?? 0) + 1;
        if (nextAttempts > options.maxAttempts) {
          const blockTarget = new Date(now + blockMs).toISOString();
          await db
            .from('rate_limit_entries')
            .update({ attempts: nextAttempts, blocked_until: blockTarget })
            .eq('key', key);
          return {
            allowed: false,
            retryAfterSeconds: options.blockSeconds,
            remaining: 0,
          };
        }
        await db.from('rate_limit_entries').update({ attempts: nextAttempts }).eq('key', key);
        return {
          allowed: true,
          retryAfterSeconds: 0,
          remaining: Math.max(0, options.maxAttempts - nextAttempts),
        };
      }

      await db
        .from('rate_limit_entries')
        .insert({ key, attempts: 1, window_start: new Date(now).toISOString(), blocked_until: null });
      return { allowed: true, retryAfterSeconds: 0, remaining: options.maxAttempts - 1 };
    } catch {
      // Fall through to memory limiter if table hasn't been migrated yet
    }
  }

  const entry = memoryLimiter.get(key);
  if (entry) {
    if (entry.blockedUntil && entry.blockedUntil > now) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((entry.blockedUntil - now) / 1000),
        remaining: 0,
      };
    }
    if (now - entry.windowStart > windowMs) {
      memoryLimiter.set(key, { attempts: 1, windowStart: now, blockedUntil: null });
      return { allowed: true, retryAfterSeconds: 0, remaining: options.maxAttempts - 1 };
    }
    entry.attempts += 1;
    if (entry.attempts > options.maxAttempts) {
      entry.blockedUntil = now + blockMs;
      return { allowed: false, retryAfterSeconds: options.blockSeconds, remaining: 0 };
    }
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, options.maxAttempts - entry.attempts),
    };
  }

  memoryLimiter.set(key, { attempts: 1, windowStart: now, blockedUntil: null });
  return { allowed: true, retryAfterSeconds: 0, remaining: options.maxAttempts - 1 };
}

export async function resetRateLimit(key: string): Promise<void> {
  memoryLimiter.delete(key);
  if (isAdminDbConfigured()) {
    try {
      await getSupabaseAdmin().from('rate_limit_entries').delete().eq('key', key);
    } catch {
      // ignore
    }
  }
}

// ─────────────────── Input Helpers ───────────────────

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function isSafeUrl(url: string): boolean {
  if (!url || !url.trim()) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/') || trimmed === 'whatsapp') return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeHexColor(color: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(color.trim()) ? color.trim() : fallback;
}

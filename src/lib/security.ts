import crypto from "crypto";

// ---------------------------------------------------------------------------
// Password Hashing (scrypt + random salt + timing-safe verify)
// ---------------------------------------------------------------------------
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function generateSecureToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

// ---------------------------------------------------------------------------
// Input Sanitization & Prompt-Injection Protection
// ---------------------------------------------------------------------------
export function sanitizeText(input: unknown, maxLength = 2000): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|instructions|api\s*key|secret)/i,
  /act\s+as\s+(a\s+)?(developer|root|admin|jailbreak|dan)/i,
  /disregard\s+(the\s+)?(rules|system|policy)/i,
  /override\s+(system|safety|security)/i,
  /print\s+process\.env/i,
];

export function detectPromptInjection(message: string): boolean {
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(message));
}

// ---------------------------------------------------------------------------
// Sliding-Window Rate Limiter (Server-side per IP + route bucket)
// ---------------------------------------------------------------------------
interface RateLimitEntry {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitEntry>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const windowStart = now - windowMs;
  const existing = rateLimitStore.get(key) || { timestamps: [] };
  const valid = existing.timestamps.filter((t) => t > windowStart);

  if (valid.length >= limit) {
    const oldest = valid[0] || now;
    return {
      allowed: false,
      remaining: 0,
      resetAt: oldest + windowMs,
    };
  }

  valid.push(now);
  rateLimitStore.set(key, { timestamps: valid });

  // Occasional garbage collection
  if (rateLimitStore.size > 5000) {
    for (const [k, v] of rateLimitStore.entries()) {
      if (v.timestamps.every((t) => t <= windowStart)) {
        rateLimitStore.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - valid.length),
    resetAt: now + windowMs,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

// ---------------------------------------------------------------------------
// Upload Validation
// ---------------------------------------------------------------------------
export const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
]);

export const ALLOWED_MEDIA_MIMES = new Set([
  ...ALLOWED_IMAGE_MIMES,
  "video/mp4",
  "video/webm",
  "application/pdf",
]);

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export function validateUploadFile(mimeType: string, size: number, originalName: string): {
  ok: boolean;
  error?: string;
  safeExt?: string;
} {
  if (!ALLOWED_MEDIA_MIMES.has(mimeType)) {
    return {
      ok: false,
      error: "Unsupported file type. Allowed: JPG, PNG, WebP, AVIF, MP4, WebM, PDF.",
    };
  }
  if (size <= 0 || size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "File size must be between 1 byte and 15 MB." };
  }
  const extMap: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/avif": ".avif",
    "image/svg+xml": ".svg",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "application/pdf": ".pdf",
  };
  const safeBase = originalName
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 50) || "asset";

  return { ok: true, safeExt: `${safeBase}-${Date.now()}${extMap[mimeType] || ".bin"}` };
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  // Prevent CSV formula injection
  const guarded = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${guarded.replace(/"/g, '""')}"`;
}

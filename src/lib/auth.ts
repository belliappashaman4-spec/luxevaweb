import crypto from "crypto";
import { cookies } from "next/headers";
import { getSqliteDb } from "./db/sqlite";
import { getUserByEmail, getUserById, recordAuditLog } from "./db";
import { getSupabaseServerAuthClient, isSupabaseConfigured } from "./supabase/server";
import { generateSecureToken, hashPassword, sha256, verifyPassword } from "./security";
import type { UserProfile, UserRole } from "./types";

const SESSION_COOKIE_NAME = "luxevacare_session";
const SESSION_TTL_DAYS = 7;

export const ADMIN_ROLES: UserRole[] = ["super_admin", "content_manager", "sales_manager"];

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin: [
    "overview",
    "enquiries",
    "chatbot",
    "projects",
    "content",
    "services",
    "blog",
    "media",
    "seo",
    "settings",
    "users",
    "clients",
    "audit",
  ],
  content_manager: ["overview", "projects", "content", "services", "blog", "media", "seo"],
  sales_manager: ["overview", "enquiries", "chatbot", "clients"],
  client: ["client_portal"],
};

export function hasModuleAccess(role: UserRole, moduleKey: string): boolean {
  return ROLE_PERMISSIONS[role]?.includes(moduleKey) ?? false;
}

export async function loginWithEmailPassword(
  email: string,
  password: string,
  meta?: { ip?: string; userAgent?: string }
): Promise<{ ok: true; user: UserProfile } | { ok: false; error: string }> {
  const normalized = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const sb = await getSupabaseServerAuthClient();
    if (!sb) return { ok: false, error: "Authentication service unavailable." };
    const { data, error } = await sb.auth.signInWithPassword({
      email: normalized,
      password,
    });
    if (error || !data.user) {
      return { ok: false, error: "Invalid email or password." };
    }
    const { data: profileRow } = await sb
      .from("user_profiles")
      .select("*")
      .eq("email", normalized)
      .maybeSingle();
    const profile: UserProfile | null = profileRow
      ? {
          id: String(profileRow.id),
          email: String(profileRow.email),
          full_name: String(profileRow.full_name || ""),
          role: profileRow.role as UserRole,
          phone: String(profileRow.phone || ""),
          title: String(profileRow.title || ""),
          bio: String(profileRow.bio || ""),
          avatar_url: String(profileRow.avatar_url || ""),
          is_active: Boolean(profileRow.is_active),
          created_at: String(profileRow.created_at || ""),
          updated_at: String(profileRow.updated_at || ""),
        }
      : await getUserByEmail(normalized);
    if (!profile || !profile.is_active) {
      await sb.auth.signOut();
      return { ok: false, error: "Account is inactive or not authorized." };
    }
    await recordAuditLog({
      actor_id: profile.id,
      actor_email: profile.email,
      action: "LOGIN",
      resource_type: "auth",
      ip_address: meta?.ip,
    });
    return { ok: true, user: profile };
  }

  const user = await getUserByEmail(normalized);
  if (!user || !user.is_active || !user.password_hash) {
    return { ok: false, error: "Invalid email or password." };
  }
  if (!verifyPassword(password, user.password_hash)) {
    return { ok: false, error: "Invalid email or password." };
  }

  const rawToken = generateSecureToken(32);
  const tokenHash = sha256(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 86400 * 1000);

  getSqliteDb()
    .prepare(
      "INSERT INTO auth_sessions (id, user_id, token_hash, expires_at, ip_address, user_agent, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      crypto.randomUUID(),
      user.id,
      tokenHash,
      expiresAt.toISOString(),
      meta?.ip || "",
      (meta?.userAgent || "").slice(0, 240),
      now.toISOString()
    );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  await recordAuditLog({
    actor_id: user.id,
    actor_email: user.email,
    action: "LOGIN",
    resource_type: "auth",
    ip_address: meta?.ip,
  });

  // Strip password_hash before returning
  const { password_hash: _ph, ...safeUser } = user;
  void _ph;
  return { ok: true, user: safeUser };
}

export async function getSessionUser(): Promise<UserProfile | null> {
  if (isSupabaseConfigured()) {
    const sb = await getSupabaseServerAuthClient();
    if (!sb) return null;
    const { data } = await sb.auth.getUser();
    if (!data.user?.email) return null;
    const profile = await getUserByEmail(data.user.email);
    if (!profile || !profile.is_active) return null;
    return profile;
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = sha256(rawToken);
  const row = getSqliteDb()
    .prepare("SELECT user_id, expires_at FROM auth_sessions WHERE token_hash = ?")
    .get(tokenHash) as { user_id: string; expires_at: string } | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    getSqliteDb().prepare("DELETE FROM auth_sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }

  const user = await getUserById(row.user_id);
  if (!user || !user.is_active) return null;
  return user;
}

export async function logoutCurrentSession(): Promise<void> {
  const user = await getSessionUser();
  if (isSupabaseConfigured()) {
    const sb = await getSupabaseServerAuthClient();
    if (sb) await sb.auth.signOut();
  } else {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (rawToken) {
      getSqliteDb().prepare("DELETE FROM auth_sessions WHERE token_hash = ?").run(sha256(rawToken));
    }
    cookieStore.delete(SESSION_COOKIE_NAME);
  }
  if (user) {
    await recordAuditLog({
      actor_id: user.id,
      actor_email: user.email,
      action: "LOGOUT",
      resource_type: "auth",
    });
  }
}

export async function requireAdminUser(moduleKey?: string): Promise<UserProfile | null> {
  const user = await getSessionUser();
  if (!user || !ADMIN_ROLES.includes(user.role)) return null;
  if (moduleKey && !hasModuleAccess(user.role, moduleKey)) return null;
  return user;
}

export async function requireClientUser(): Promise<UserProfile | null> {
  const user = await getSessionUser();
  if (!user || user.role !== "client") return null;
  return user;
}

export async function requestPasswordReset(email: string): Promise<{
  ok: boolean;
  devToken?: string;
}> {
  const user = await getUserByEmail(email);
  if (!user) return { ok: true }; // Do not leak whether email exists

  if (isSupabaseConfigured()) {
    const sb = await getSupabaseServerAuthClient();
    if (sb) {
      await sb.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "https://luxevacare.com"}/admin/reset-password`,
      });
    }
    return { ok: true };
  }

  const rawToken = generateSecureToken(24);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour
  getSqliteDb()
    .prepare(
      "INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, used_at, created_at) VALUES (?, ?, ?, ?, NULL, ?)"
    )
    .run(crypto.randomUUID(), user.id, sha256(rawToken), expiresAt.toISOString(), now.toISOString());

  await recordAuditLog({
    actor_id: user.id,
    actor_email: user.email,
    action: "PASSWORD_RESET_REQUESTED",
    resource_type: "auth",
  });

  // In non-production mode without email configured, return dev token for testing
  return {
    ok: true,
    devToken: process.env.NODE_ENV !== "production" ? rawToken : undefined,
  };
}

export async function completePasswordReset(
  token: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (newPassword.length < 10) {
    return { ok: false, error: "Password must be at least 10 characters long." };
  }
  const db = getSqliteDb();
  const row = db
    .prepare("SELECT * FROM password_reset_tokens WHERE token_hash = ? AND used_at IS NULL")
    .get(sha256(token)) as { id: string; user_id: string; expires_at: string } | undefined;

  if (!row || new Date(row.expires_at).getTime() < Date.now()) {
    return { ok: false, error: "Reset link is invalid or has expired." };
  }

  const now = new Date().toISOString();
  db.prepare("UPDATE user_profiles SET password_hash = ?, updated_at = ? WHERE id = ?").run(
    hashPassword(newPassword),
    now,
    row.user_id
  );
  db.prepare("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?").run(now, row.id);
  // Invalidate existing sessions for security
  db.prepare("DELETE FROM auth_sessions WHERE user_id = ?").run(row.user_id);

  return { ok: true };
}

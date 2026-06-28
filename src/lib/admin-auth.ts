export const ADMIN_SESSION_COOKIE = "ea_admin_session";

export function getAdminEmail() {
  return process.env.ADMIN_EMAIL?.trim() || null;
}

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD?.trim() || null;
}

export function hasAdminCredentials() {
  return Boolean(getAdminEmail() && getAdminPassword());
}

export function isValidAdminCredentials(email?: string | null, password?: string | null) {
  const adminEmail = getAdminEmail();
  const adminPassword = getAdminPassword();

  return Boolean(adminEmail && adminPassword && email === adminEmail && password === adminPassword);
}

export function isValidAdminSession(sessionValue?: string | null) {
  const adminEmail = getAdminEmail();

  return Boolean(adminEmail && sessionValue === adminEmail);
}

export function buildAdminCookieOptions(maxAgeSeconds = 60 * 60 * 8) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
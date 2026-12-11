import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { connectMongo, isMongoConfigured } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";

export const SESSION_COOKIE_NAME = "portfolio_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const DATA_DIR = path.join(process.cwd(), "data");
const SECRET_FILE = path.join(DATA_DIR, ".session-secret");

function getSigningSecret() {
  if (process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16) {
    return process.env.ADMIN_SESSION_SECRET;
  }
  if (process.env.VERCEL !== "1") {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      if (fs.existsSync(SECRET_FILE)) {
        const existing = fs.readFileSync(SECRET_FILE, "utf8").trim();
        if (existing.length >= 32) return existing;
      }
      const generated = crypto.randomBytes(32).toString("hex");
      fs.writeFileSync(SECRET_FILE, generated, { encoding: "utf8", mode: 0o600 });
      return generated;
    } catch {
      // Fallback below if read-only filesystem
    }
  }
  const seed = `${process.env.ADMIN_PASSWORD || ""}:${process.env.MONGODB_URI || process.cwd()}`;
  return crypto.createHash("sha256").update(seed).digest("hex");
}

function timingSafeEqualString(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Ensures the single Admin record exists in MongoDB (seeded from environment vars).
 * Never exposes public registration.
 */
export async function ensureMongoAdmin() {
  if (!isMongoConfigured()) return null;
  await connectMongo();
  const count = await Admin.countDocuments();
  if (count === 0) {
    const expectedUser = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
    const expectedPass = process.env.ADMIN_PASSWORD || "TusharAdmin@2026";
    const passwordHash = await bcrypt.hash(expectedPass, 12);
    await Admin.create({
      username: expectedUser,
      passwordHash,
      role: "admin",
    });
  }
  return Admin.findOne().sort({ createdAt: 1 });
}

/**
 * Verifies submitted admin username and password against MongoDB Admin (with bcrypt)
 * when configured, or falls back to constant-time environment credential matching.
 */
export async function verifyAdminCredentials(username, password) {
  const cleanUser = String(username || "").trim().toLowerCase();
  const rawPass = String(password || "");
  if (!cleanUser || !rawPass) return false;

  if (isMongoConfigured()) {
    try {
      await connectMongo();
      await ensureMongoAdmin();
      const adminDoc = await Admin.findOne({ username: cleanUser });
      if (!adminDoc) return false;
      const valid = await bcrypt.compare(rawPass, adminDoc.passwordHash);
      if (valid) {
        adminDoc.lastLoginAt = new Date();
        await adminDoc.save();
      }
      return valid;
    } catch (err) {
      console.error("Mongo admin verification error:", err);
      return false;
    }
  }

  const expectedUser = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
  const expectedPass = process.env.ADMIN_PASSWORD || "TusharAdmin@2026";
  const userOk = timingSafeEqualString(cleanUser, expectedUser);
  const passOk = timingSafeEqualString(rawPass, expectedPass);
  return userOk && passOk;
}

/**
 * Creates a signed HMAC-SHA256 stateless session token.
 */
export function createSessionToken(username) {
  const payload = {
    sub: String(username),
    role: "admin",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    nonce: crypto.randomBytes(8).toString("hex"),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

/**
 * Verifies a signed session token and returns the payload or null.
 */
export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  if (!timingSafeEqualString(providedSig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!payload?.sub || !payload?.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Reads and verifies the admin session from Next.js request cookies.
 */
export async function getAdminSession() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

/**
 * Verifies Origin / Referer header matches request host for CSRF protection on mutations.
 */
export function verifySameOrigin(request) {
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  if (!host) return true;

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refHost = new URL(referer).host;
      return refHost === host;
    } catch {
      return false;
    }
  }

  return true;
}

/**
 * Helper used by all admin mutation endpoints: validates both session cookie & CSRF origin.
 */
export async function requireAdminRequest(request) {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  if (request && request.method !== "GET" && !verifySameOrigin(request)) {
    return { ok: false, status: 403, error: "Cross-origin request rejected." };
  }
  return { ok: true, session };
}

/**
 * Builds cookie options appropriate for HTTP localhost or HTTPS deployment.
 */
export function getSessionCookieOptions(requestUrl) {
  const isHttps =
    Boolean(requestUrl && requestUrl.startsWith("https://")) ||
    process.env.VERCEL === "1";
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps,
    maxAge: SESSION_TTL_SECONDS,
  };
}

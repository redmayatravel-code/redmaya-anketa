import { createHmac, timingSafeEqual } from "node:crypto"
import type { IncomingMessage } from "node:http"

const COOKIE = "rm_admin"
const MAX_AGE = 12 * 60 * 60

function password() {
  return process.env.ADMIN_PASSWORD ?? ""
}

export function passwordConfigured() {
  return password().length > 0
}

function digest(value: string) {
  return createHmac("sha256", "redmaya-anketa").update(value).digest()
}

export function checkPassword(input: string) {
  const expected = password()
  if (!expected) return false
  return timingSafeEqual(digest(input), digest(expected))
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

export function signSession() {
  const exp = String(Date.now() + MAX_AGE * 1000)
  const sig = createHmac("sha256", password()).update(exp).digest("base64url")
  return `${exp}.${sig}`
}

export function verifySession(token: string | undefined) {
  const secret = password()
  if (!secret || !token) return false
  const dot = token.indexOf(".")
  if (dot <= 0) return false
  const exp = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = createHmac("sha256", secret).update(exp).digest("base64url")
  if (!safeEqual(sig, expected)) return false
  const time = Number(exp)
  return Number.isFinite(time) && time > Date.now()
}

export function readSession(req: IncomingMessage) {
  const raw = req.headers.cookie
  if (!raw) return ""
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=")
    if (key === COOKIE) return decodeURIComponent(rest.join("="))
  }
  return ""
}

export function sessionCookie(token: string) {
  const secure = process.env.VERCEL ? "; Secure" : ""
  return `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${MAX_AGE}${secure}`
}

export function clearSessionCookie() {
  const secure = process.env.VERCEL ? "; Secure" : ""
  return `${COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`
}

import type { IncomingMessage, ServerResponse } from "node:http"
import {
  checkPassword,
  clearSessionCookie,
  passwordConfigured,
  readSession,
  sessionCookie,
  signSession,
  verifySession,
} from "./auth.ts"
import { loadLocalEnv } from "./env.ts"
import { appendSubmission, listSubmissions } from "./store.ts"

loadLocalEnv()

const MAX_BODY = 200_000

function send(res: ServerResponse, status: number, body: unknown, extra?: Record<string, string>) {
  res.statusCode = status
  res.setHeader("content-type", "application/json; charset=utf-8")
  res.setHeader("cache-control", "no-store")
  if (extra) {
    for (const [name, value] of Object.entries(extra)) res.setHeader(name, value)
  }
  res.end(JSON.stringify(body))
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const withBody = req as IncomingMessage & { body?: unknown }
  try {
    if (Buffer.isBuffer(withBody.body)) {
      if (withBody.body.length > MAX_BODY) throw new Error("too-large")
      return JSON.parse(withBody.body.toString("utf8") || "{}")
    }
    if (typeof withBody.body === "string") {
      if (withBody.body.length > MAX_BODY) throw new Error("too-large")
      return JSON.parse(withBody.body || "{}")
    }
  } catch (error) {
    if (error instanceof Error && (error.message === "too-large" || error.message === "invalid-json")) throw error
    throw new Error("invalid-json")
  }
  if (withBody.body && typeof withBody.body === "object") return withBody.body

  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buf.length
    if (size > MAX_BODY) throw new Error("too-large")
    chunks.push(buf)
  }
  if (!chunks.length) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"))
  } catch {
    throw new Error("invalid-json")
  }
}

function fail(res: ServerResponse, error: unknown) {
  const code = error instanceof Error ? error.message : ""
  if (code === "too-large") return send(res, 413, { error: "too-large" })
  if (code === "invalid-json") return send(res, 400, { error: "invalid" })
  if (code === "github-required") return send(res, 503, { error: "storage" })
  console.error(error)
  return send(res, 500, { error: "server" })
}

function asRecord(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

export async function submitHandler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "POST") return send(res, 405, { error: "method" })
  try {
    const body = asRecord(await readJson(req))
    const answers = body ? asRecord(body.answers) : null
    const first = typeof answers?.first === "string" ? answers.first.trim() : ""
    const last = typeof answers?.last === "string" ? answers.last.trim() : ""
    if (!first || !last) return send(res, 400, { error: "invalid" })
    const lang = body?.lang === "kk" || body?.lang === "en" ? body.lang : "ru"
    const stored = await appendSubmission({
      lang,
      answers,
      text: typeof body?.text === "string" ? body.text.slice(0, 20_000) : "",
    })
    return send(res, 200, { ok: true, id: stored.id })
  } catch (error) {
    return fail(res, error)
  }
}

export async function loginHandler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === "DELETE") {
    return send(res, 200, { ok: true }, { "set-cookie": clearSessionCookie() })
  }
  if (req.method !== "POST") return send(res, 405, { error: "method" })
  try {
    if (!passwordConfigured()) return send(res, 503, { error: "unconfigured" })
    const body = asRecord(await readJson(req))
    const attempt = typeof body?.password === "string" ? body.password : ""
    if (!checkPassword(attempt)) return send(res, 401, { error: "unauthorized" })
    return send(res, 200, { ok: true }, { "set-cookie": sessionCookie(signSession()) })
  } catch (error) {
    return fail(res, error)
  }
}

export async function submissionsHandler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") return send(res, 405, { error: "method" })
  try {
    if (!verifySession(readSession(req))) return send(res, 401, { error: "unauthorized" })
    const submissions = await listSubmissions()
    return send(res, 200, { submissions })
  } catch (error) {
    return fail(res, error)
  }
}

import { randomUUID } from "node:crypto"
import { mkdir, open, readFile, rename, rm, stat, writeFile } from "node:fs/promises"
import path from "node:path"

export type StoredSubmission = {
  id: string
  submittedAt: string
  lang: "ru" | "kk" | "en"
  answers: unknown
  text: string
}

const dataDir = path.join(process.cwd(), "data")
const dataFile = path.join(dataDir, "submissions.json")
const lockFile = path.join(dataDir, "submissions.lock")

let chain: Promise<void> = Promise.resolve()

function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = chain.then(job, job)
  chain = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

async function withLock<T>(job: () => Promise<T>): Promise<T> {
  // Vercel FS is read-only (except /tmp). GitHub mode relies on SHA retries + in-process queue.
  if (process.env.VERCEL || githubOn()) return job()

  await mkdir(dataDir, { recursive: true })
  const started = Date.now()
  for (;;) {
    try {
      const handle = await open(lockFile, "wx")
      await handle.close()
      break
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code
      if (code !== "EEXIST") throw error
      try {
        const info = await stat(lockFile)
        if (Date.now() - info.mtimeMs > 20_000) await rm(lockFile, { force: true })
      } catch {
        /* another writer removed it */
      }
      if (Date.now() - started > 15_000) throw new Error("lock-timeout")
      await new Promise((resolve) => setTimeout(resolve, 40))
    }
  }
  try {
    return await job()
  } finally {
    await rm(lockFile, { force: true })
  }
}

function githubOn() {
  return Boolean(process.env.GITHUB_TOKEN && process.env.GITHUB_REPO)
}

function githubTarget() {
  const [owner, repo] = (process.env.GITHUB_REPO ?? "").split("/")
  return {
    owner,
    repo,
    branch: process.env.GITHUB_BRANCH || "main",
    path: process.env.GITHUB_PATH || "data/submissions.json",
    token: process.env.GITHUB_TOKEN ?? "",
  }
}

function githubHeaders(token: string) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "User-Agent": "redmaya-anketa",
    "X-GitHub-Api-Version": "2022-11-28",
  }
}

function contentsUrl() {
  const cfg = githubTarget()
  const encoded = cfg.path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")
  return `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${encoded}`
}

async function readGithub(): Promise<{ items: StoredSubmission[]; sha: string | null }> {
  const cfg = githubTarget()
  const response = await fetch(`${contentsUrl()}?ref=${encodeURIComponent(cfg.branch)}`, {
    headers: githubHeaders(cfg.token),
  })
  if (response.status === 404) return { items: [], sha: null }
  if (!response.ok) throw new Error(`github-get-${response.status}`)
  const body = (await response.json()) as { content?: string; sha?: string }
  const text = Buffer.from(body.content ?? "", "base64").toString("utf8")
  const parsed = text.trim() ? (JSON.parse(text) as unknown) : []
  return { items: Array.isArray(parsed) ? (parsed as StoredSubmission[]) : [], sha: body.sha ?? null }
}

async function writeGithub(items: StoredSubmission[], sha: string | null) {
  const cfg = githubTarget()
  const response = await fetch(contentsUrl(), {
    method: "PUT",
    headers: { ...githubHeaders(cfg.token), "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Add anketa submission",
      content: Buffer.from(`${JSON.stringify(items, null, 2)}\n`).toString("base64"),
      branch: cfg.branch,
      ...(sha ? { sha } : {}),
    }),
  })
  if (response.status === 409 || response.status === 422) return false
  if (!response.ok) throw new Error(`github-put-${response.status}`)
  return true
}

async function readLocal(): Promise<StoredSubmission[]> {
  try {
    const parsed = JSON.parse(await readFile(dataFile, "utf8")) as unknown
    return Array.isArray(parsed) ? (parsed as StoredSubmission[]) : []
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return []
    throw error
  }
}

async function writeLocal(items: StoredSubmission[]) {
  const tmp = path.join(dataDir, `submissions.${process.pid}.tmp`)
  await writeFile(tmp, `${JSON.stringify(items, null, 2)}\n`, "utf8")
  await rename(tmp, dataFile)
}

async function readAll() {
  if (!githubOn()) return readLocal()
  const current = await readGithub()
  return current.items
}

async function appendOne(entry: StoredSubmission) {
  if (!githubOn()) {
    if (process.env.VERCEL) throw new Error("github-required")
    const items = await readLocal()
    items.push(entry)
    await writeLocal(items)
    return
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await readGithub()
    const saved = await writeGithub([...current.items, entry], current.sha)
    if (saved) return
    await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)))
  }
  throw new Error("github-conflict")
}

export function listSubmissions() {
  return enqueue(() => withLock(readAll))
}

export function appendSubmission(entry: Omit<StoredSubmission, "id" | "submittedAt"> & { id?: string }) {
  const stored: StoredSubmission = {
    id: entry.id || randomUUID(),
    submittedAt: new Date().toISOString(),
    lang: entry.lang,
    answers: entry.answers,
    text: entry.text,
  }
  return enqueue(() => withLock(() => appendOne(stored))).then(() => stored)
}

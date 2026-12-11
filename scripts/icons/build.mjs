import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { stripTypeScriptTypes } from "node:module";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const ROOT = process.cwd();
const SCRIPTS_DIR = path.join(ROOT, "scripts", "icons");
const OUT_DIR = path.join(ROOT, "public", "icons");
const SIDE = 1152;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error("Could not find Chrome executable. Set CHROME_PATH if installed elsewhere.");
}

// Which widths each icon+tone needs, based on actual sizes used on the site:
// - Small (<= 39px CSS: nav 34px, button 39px, sign demo 34px): [96]
// - Meta (60px CSS: contact details 46px * 1.3): [96, 192]
// - Card (109px..182px CSS: work cards): [192, 384]
// - Large (shown up to 138px..208px CSS, and some also in nav/mobile): [96, 192, 384]
const JOBS = [
  // Large (96, 192, 384)
  { name: "briefcase", tone: "paper", widths: [96, 192, 384] },
  { name: "glasses", tone: "paper", widths: [96, 192, 384] },
  { name: "bubbles", tone: "paper", widths: [96, 192, 384] },
  { name: "laptop", tone: "paper", widths: [96, 192, 384] },
  { name: "server", tone: "paper", widths: [96, 192, 384] },
  { name: "browser", tone: "paper", widths: [96, 192, 384] },
  { name: "database", tone: "paper", widths: [96, 192, 384] },
  { name: "cloud", tone: "paper", widths: [96, 192, 384] },
  { name: "plug", tone: "paper", widths: [96, 192, 384] },
  { name: "padlock", tone: "paper", widths: [96, 192, 384] },
  { name: "cap", tone: "paper", widths: [96, 192, 384] },
  // Work cards (192, 384)
  { name: "pen", tone: "paper", widths: [192, 384] },
  { name: "key", tone: "paper", widths: [192, 384] },
  { name: "globe", tone: "paper", widths: [192, 384] },
  { name: "pages", tone: "paper", widths: [192, 384] },
  { name: "house", tone: "paper", widths: [192, 384] },
  { name: "gear", tone: "paper", widths: [192, 384] },
  { name: "bag", tone: "paper", widths: [192, 384] },
  { name: "pie", tone: "paper", widths: [192, 384] },
  // Contact details (96, 192)
  { name: "clock", tone: "paper", widths: [96, 192] },
  { name: "pin", tone: "paper", widths: [96, 192] },
  { name: "phone", tone: "paper", widths: [96, 192] },
  // Small paper (96)
  { name: "check", tone: "paper", widths: [96] },
  { name: "copy", tone: "paper", widths: [96] },
  { name: "document", tone: "paper", widths: [96] },
  { name: "download", tone: "paper", widths: [96] },
  { name: "envelope", tone: "paper", widths: [96] },
  { name: "eraser", tone: "paper", widths: [96] },
  { name: "github", tone: "paper", widths: [96] },
  { name: "linkedin", tone: "paper", widths: [96] },
  { name: "pencil", tone: "paper", widths: [96] },
  { name: "plane", tone: "paper", widths: [96] },
  { name: "whatsapp", tone: "paper", widths: [96] },
  // Small ink (96)
  { name: "briefcase", tone: "ink", widths: [96] },
  { name: "copy", tone: "ink", widths: [96] },
  { name: "check", tone: "ink", widths: [96] },
  { name: "plane", tone: "ink", widths: [96] },
];

const TARGETS = { 96: 3 * 1024, 192: 7 * 1024, 384: 16 * 1024 };
const jobLookup = new Map(JOBS.map((j) => [`${j.name}:${j.tone}`, j]));
const written = [];

fs.mkdirSync(OUT_DIR, { recursive: true });

async function handleUpload(req, res, url) {
  const name = url.searchParams.get("name");
  const tone = url.searchParams.get("tone");
  const job = jobLookup.get(`${name}:${tone}`);
  if (!job) {
    res.writeHead(400).end("Unknown job");
    return;
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks);
  if (raw.length !== SIDE * SIDE * 4) {
    res.writeHead(400).end(`Unexpected byte length ${raw.length}`);
    return;
  }

  // Flip vertically because WebGL readPixels is bottom-to-top.
  const base = sharp(raw, { raw: { width: SIDE, height: SIDE, channels: 4 } }).flip();

  for (const w of job.widths) {
    const outPath = path.join(OUT_DIR, `${name}-${tone}-${w}.webp`);
    const quality = w === 96 ? 88 : 90;
    const buf = await base
      .clone()
      .resize(w, w, { kernel: "lanczos3" })
      .webp({ quality, alphaQuality: 100, effort: 6 })
      .toBuffer();
    fs.writeFileSync(outPath, buf);
    written.push({ file: path.basename(outPath), width: w, bytes: buf.length });
  }
  res.writeHead(200).end("ok");
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    if (req.method === "POST" && url.pathname === "/upload") {
      await handleUpload(req, res, url);
      return;
    }
    if (url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end('<!doctype html><html><body><script type="module" src="/render.ts"></script></body></html>');
      return;
    }
    const rel = url.pathname.replace(/^\//, "");
    const tsFile = rel.endsWith(".ts") ? rel : `${rel}.ts`;
    const full = path.resolve(SCRIPTS_DIR, tsFile);
    if (!full.startsWith(SCRIPTS_DIR) || !fs.existsSync(full)) {
      res.writeHead(404).end("Not found");
      return;
    }
    const source = fs.readFileSync(full, "utf8");
    const stripped = stripTypeScriptTypes(source, { mode: "strip", sourceUrl: tsFile });
    res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
    res.end(stripped);
  } catch (err) {
    console.error(err);
    res.writeHead(500).end(String(err));
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "icon-render-"));
const chrome = spawn(
  findChrome(),
  [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${userDataDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--enable-webgl",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "about:blank",
  ],
  { stdio: ["ignore", "pipe", "pipe"] },
);

const wsUrl = await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("Chrome debug port timeout")), 15000);
  const onData = (d) => {
    const m = d.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (m) {
      clearTimeout(timer);
      resolve(m[1]);
    }
  };
  chrome.stdout.on("data", onData);
  chrome.stderr.on("data", onData);
});

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.events = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener("open", res);
      this.ws.addEventListener("error", rej);
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) {
          this.pending.delete(msg.id);
          if (msg.error) p.rej(new Error(JSON.stringify(msg.error)));
          else p.res(msg.result);
        }
      } else if (msg.method) {
        for (const fn of this.events.get(msg.method) ?? []) fn(msg.params, msg.sessionId);
      }
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    this.ws.send(JSON.stringify(payload));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  on(method, fn) {
    if (!this.events.has(method)) this.events.set(method, []);
    this.events.get(method).push(fn);
  }
  close() {
    this.ws.close();
  }
}

const cdp = new CDP(wsUrl);
await cdp.ready;

try {
  const CONCURRENCY = 4;
  const queue = [...JOBS];

  async function runWorker() {
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);

    const loaded = new Promise((res) => {
      cdp.on("Page.loadEventFired", (_p, sid) => {
        if (sid === sessionId) res();
      });
    });
    await cdp.send("Page.navigate", { url: `${baseUrl}/` }, sessionId);
    await loaded;

    // Wait until module script defines window.renderIcon
    await cdp.send("Runtime.evaluate", {
      awaitPromise: true,
      expression: `new Promise((resolve, reject) => {
        const start = Date.now();
        const check = () => {
          if (typeof window.renderIcon === "function") return resolve();
          if (Date.now() - start > 10000) return reject(new Error("renderIcon not ready"));
          setTimeout(check, 20);
        };
        check();
      })`,
    }, sessionId);

    while (queue.length > 0) {
      const job = queue.shift();
      if (!job) break;
      const res = await cdp.send("Runtime.evaluate", {
        awaitPromise: true,
        returnByValue: true,
        expression: `window.renderIcon(${JSON.stringify(job.name)}, ${JSON.stringify(job.tone)})`,
      }, sessionId);
      if (res.exceptionDetails) {
        throw new Error(`Render error on ${job.name}-${job.tone}: ${JSON.stringify(res.exceptionDetails)}`);
      }
    }

    await cdp.send("Target.closeTarget", { targetId });
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, runWorker));
  await cdp.send("Browser.close").catch(() => {});
} finally {
  cdp.close();
  await new Promise((resolve) => {
    const t = setTimeout(() => {
      chrome.kill();
      resolve();
    }, 1500);
    chrome.once("exit", () => {
      clearTimeout(t);
      resolve();
    });
  });
  server.close();
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    // Windows may briefly retain a lock on the temp Chrome profile directory.
  }
}

written.sort((a, b) => a.file.localeCompare(b.file));
let misses = 0;
for (const item of written) {
  const limit = TARGETS[item.width];
  const flag = item.bytes > limit ? " [OVER]" : "";
  if (item.bytes > limit) misses++;
  console.log(`${item.file.padEnd(28)} ${(item.bytes / 1024).toFixed(2).padStart(6)} KB${flag}`);
}
console.log(`\nGenerated ${written.length} files (${misses} over target).`);

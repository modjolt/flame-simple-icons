// Starts the built Flame server (Express + SQLite) on 127.0.0.1 with a throwaway data folder,
// adds apps and bookmarks through Flame's own API (logged in with a password made up for this
// run), and reads the home page in headless Chrome.
//
//   node icons.mjs simple-icons   apps and a bookmark with the icons si:github, si:docker and
//                                 si-gitlab (Dashy's spelling) show an SVG whose path is the
//                                 Simple Icons path for that slug, drawn exactly like the
//                                 neighbouring mdi icon (same element, attributes, colour and
//                                 size); an unknown slug shows the same fallback as an unknown
//                                 mdi name                                              (proof)
//   node icons.mjs unchanged      apps and bookmarks with mdi names, an unknown mdi name and
//                                 uploaded PNG and SVG icons render the same DOM and boxes as
//                                 stock v2.4.0 (checks/stock-baseline.json)              (guard)
//   node icons.mjs record         writes checks/stock-baseline.json from the current build
//
// Needs the app built into $MODJOLT_BUILD/app (server files, public/ = the client build,
// node_modules link) and Google Chrome or Chromium (CHROME= to override).
import http from "node:http";
import net from "node:net";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";

const mode = process.argv[2];
if (!["simple-icons", "unchanged", "record"].includes(mode)) {
  console.error("usage: node icons.mjs simple-icons|unchanged|record");
  process.exit(2);
}
const BUILD = path.join(process.env.MODJOLT_BUILD || process.env.APEX_BUILD || "", "app");
if (!fs.existsSync(path.join(BUILD, "server.js")) || !fs.existsSync(path.join(BUILD, "public", "index.html"))) {
  console.error(`no built app at ${BUILD} (run the build first)`);
  process.exit(2);
}
const CHECKS = process.env.MODJOLT_CHECKS || process.env.APEX_CHECKS || path.dirname(new URL(import.meta.url).pathname);
const BASELINE = path.join(CHECKS, "stock-baseline.json");
const SI = JSON.parse(fs.readFileSync(path.join(CHECKS, "simple-icons-paths.json"), "utf8")).paths;

const findChrome = () => {
  const found = [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean).find((c) => fs.existsSync(c));
  if (!found) {
    console.error("no Chrome/Chromium found; set CHROME");
    process.exit(2);
  }
  return found;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let done = false;
let chrome, server, profile, work;
let serverLog = "";
function cleanup() {
  done = true;
  try { chrome?.kill("SIGKILL"); } catch {}
  try { server?.kill("SIGKILL"); } catch {}
  try { if (profile) fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  try { if (work) fs.rmSync(work, { recursive: true, force: true }); } catch {}
}
const fail = (msg) => {
  console.error(`FAIL: ${msg}`);
  cleanup();
  process.exit(1);
};
process.on("exit", cleanup);
process.on("unhandledRejection", (e) => fail(String(e?.stack || e)));
process.on("uncaughtException", (e) => fail(String(e?.stack || e)));
setTimeout(() => fail("timed out"), 500_000);

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

// ---- Flame on a throwaway data folder ------------------------------------------------------
// The server keeps data/ relative to its working directory and serves public/ next to
// server.js, so the build is copied into a temporary folder and started there.
work = fs.mkdtempSync(path.join(os.tmpdir(), "flame-check-"));
fs.cpSync(BUILD, work, { recursive: true, verbatimSymlinks: true });
const PASSWORD = crypto.randomBytes(12).toString("hex");
const PORT = await freePort();
server = spawn(process.execPath, ["server.js"], {
  cwd: work,
  // VERSION comes from the app's .env file in a normal start; the database backup needs it
  env: { ...process.env, PORT: String(PORT), PASSWORD, NODE_ENV: "production", VERSION: "2.4.0", SECRET: "" },
  stdio: ["ignore", "pipe", "pipe"],
});
server.stdout.on("data", (d) => (serverLog += d));
server.stderr.on("data", (d) => (serverLog += d));
server.on("exit", (code, sig) => {
  if (!done) fail(`Flame stopped (${code ?? sig}): ${serverLog.slice(-1500)}`);
});
const origin = `http://127.0.0.1:${PORT}`;
{
  const end = Date.now() + 90_000;
  let ok = false;
  while (Date.now() < end && !ok) {
    try {
      const r = await fetch(`${origin}/api/config`);
      ok = r.ok && (await r.json()).success === true;
    } catch {}
    if (!ok) await sleep(250);
  }
  if (!ok) fail(`Flame did not answer /api/config: ${serverLog.slice(-1500)}`);
}

const api = async (method, url, body, token) => {
  const headers = {};
  if (token) headers["Authorization-Flame"] = `Bearer ${token}`;
  let payload = body;
  if (body && !(body instanceof FormData)) {
    headers["content-type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const r = await fetch(origin + url, { method, headers, body: payload });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success !== true) fail(`${method} ${url} answered ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return j.data;
};
const token = (await api("POST", "/api/auth", { password: PASSWORD, duration: "1h" })).token;

// tiny icons for the upload case (a 2x2 PNG and an SVG square)
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mP8z8DwnwEJMDIwMDAwMAAAKfUD/U0hGWYAAAAASUVORK5CYII=",
  "base64",
);
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/></svg>';
const addApp = async (name, icon) => api("POST", "/api/apps", { name, url: `${name.toLowerCase().replace(/\W/g, "")}.example`, icon, isPublic: 1 }, token);
const addUpload = async (what, fields, file) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, String(v));
  fd.append("icon", new Blob([file.data], { type: file.type }), file.name);
  return api("POST", what, fd, token);
};

let apps, bookmarks;
if (mode === "simple-icons") {
  apps = [
    ["Books", "book-open-blank-variant"],
    ["GitHub", "si:github"],
    ["Docker brand", "si:docker"],
    ["GitLab", "si-gitlab"],
    ["Docker mdi", "docker"],
    ["Unknown brand", "si:notarealbrand0000"],
    ["Unknown mdi", "not-a-real-icon-0000"],
  ];
  for (const [n, i] of apps) await addApp(n, i);
  const cat = await api("POST", "/api/categories", { name: "Dev" }, token);
  bookmarks = [
    ["Wiki", "book-open-blank-variant"],
    ["GitHub repo", "si:github"],
    ["Docker hub", "si:docker"],
  ];
  for (const [n, i] of bookmarks) await api("POST", "/api/bookmarks", { name: n, url: `${n.toLowerCase().replace(/\W/g, "")}.example`, categoryId: cat.id, icon: i, isPublic: 1 }, token);
} else {
  apps = [["Books"], ["Docker"], ["Unknown mdi"], ["Uploaded PNG"], ["Uploaded SVG"], ["Plain"]];
  await addApp("Books", "book-open-blank-variant");
  await addApp("Docker", "docker");
  await addApp("Unknown mdi", "not-a-real-icon-0000");
  await addUpload("/api/apps", { name: "Uploaded PNG", url: "png.example", isPublic: 1 }, { data: PNG, type: "image/png", name: "logo.png" });
  await addUpload("/api/apps", { name: "Uploaded SVG", url: "svg.example", isPublic: 1 }, { data: SVG, type: "image/svg+xml", name: "logo.svg" });
  await addApp("Plain", undefined);
  const cat = await api("POST", "/api/categories", { name: "Dev" }, token);
  bookmarks = [["Wiki"], ["Container"], ["No icon"], ["Bookmark PNG"], ["Bookmark SVG"]];
  const bm = (name, icon) => api("POST", "/api/bookmarks", { name, url: `${name.toLowerCase().replace(/\W/g, "")}.example`, categoryId: cat.id, ...(icon ? { icon } : {}), isPublic: 1 }, token);
  await bm("Wiki", "book-open-blank-variant");
  await bm("Container", "docker");
  await bm("No icon");
  await addUpload("/api/bookmarks", { name: "Bookmark PNG", url: "bpng.example", categoryId: cat.id, isPublic: 1 }, { data: PNG, type: "image/png", name: "b.png" });
  await addUpload("/api/bookmarks", { name: "Bookmark SVG", url: "bsvg.example", categoryId: cat.id, isPublic: 1 }, { data: SVG, type: "image/svg+xml", name: "b.svg" });
}

// ---- headless Chrome over the DevTools protocol --------------------------------------------
profile = fs.mkdtempSync(path.join(os.tmpdir(), "flame-chrome-"));
chrome = spawn(
  findChrome(),
  [
    // --no-sandbox: the check already runs inside the operating-system sandbox, and Chrome
    // cannot start its own sandbox nested inside that one
    "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter",
    "--disable-breakpad", "--no-first-run", "--no-default-browser-check",
    "--disable-extensions", "--disable-background-networking", "--disable-sync",
    "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1280,900",
    `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);
let chromeErr = "";
chrome.stderr.on("data", (d) => (chromeErr += d));
chrome.on("exit", (code, sig) => {
  if (!done) fail(`Chrome stopped (${code ?? sig}): ${chromeErr.slice(-800)}`);
});
let port;
for (let i = 0; i < 300 && !port; i++) {
  const f = path.join(profile, "DevToolsActivePort");
  if (fs.existsSync(f)) port = fs.readFileSync(f, "utf8").split("\n")[0].trim() || undefined;
  if (!port) await sleep(100);
}
if (!port) fail(`Chrome did not start: ${chromeErr.slice(-500)}`);
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 1;
const pending = new Map();
const consoleLines = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  } else if (msg.method === "Runtime.consoleAPICalled") {
    consoleLines.push(msg.params.args.map((a) => a.value ?? a.description).join(" "));
  }
};
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`no answer from Chrome to ${method}`)); }, 20_000);
    pending.set(id, {
      resolve: (v) => { clearTimeout(timer); resolve(v); },
      reject: (e) => { clearTimeout(timer); reject(e); },
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const waitFor = async (expr, what, ms = 30_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (await evaluate(expr)) return; } catch {}
    await sleep(150);
  }
  fail(`waited ${ms / 1000}s for ${what}`);
};

await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

// cards found by their visible name: an app card is the link holding an h5 with the name, a
// bookmark is the link whose own text is the name
const HELPERS = `
  window.__t = (s) => (s || "").replace(/\\s+/g, " ").trim();
  window.__app = (name) => [...document.querySelectorAll("a h5")].find((h) => __t(h.textContent) === name)?.closest("a");
  window.__bookmark = (name) => [...document.querySelectorAll("a")].find((a) => !a.querySelector("h5") && __t(a.textContent) === name);
  window.__r = (el) => { const b = el.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 100) / 100); };
  // upload names start with a timestamp; external-svg-loader numbers SVGs in the order they load
  window.__norm = (html) => html.replace(/\\/uploads\\/\\d+--/g, "/uploads/<time>--").replace(/data-id="svg-loader_\\d+"/g, 'data-id="svg-loader_N"');
  window.__icon = (card) => {
    const svg = card.querySelector("svg");
    const p = svg && svg.querySelector("path");
    if (!svg) return null;
    const cs = getComputedStyle(svg), pcs = p ? getComputedStyle(p) : null;
    return {
      d: p ? p.getAttribute("d") : null,
      shape: svg.outerHTML.replace(/ d="[^"]*"/g, ' d="…"'),
      box: __r(svg).slice(2),
      fill: pcs ? pcs.fill : cs.fill,
      color: cs.color,
    };
  };
`;
await send("Page.addScriptToEvaluateOnNewDocument", { source: HELPERS });
await send("Page.navigate", { url: `${origin}/` });
const lastApp = apps[apps.length - 1][0];
const lastBookmark = bookmarks[bookmarks.length - 1][0];
await waitFor(`!!window.__app && !!__app(${JSON.stringify(lastApp)}) && !!__bookmark(${JSON.stringify(lastBookmark)}) && document.readyState === "complete"`, "the home page to show the apps and bookmarks");
await evaluate(`document.fonts.ready.then(() => true)`);
await evaluate(`Promise.all([...document.images].map((i) => i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; })))`);

if (mode === "simple-icons") {
  const expectIcon = async (kind, name, slug, like) => {
    const getter = kind === "app" ? "__app" : "__bookmark";
    const want = SI[slug];
    // the icon may load after the card: wait for the brand path before comparing
    const end = Date.now() + 20_000;
    let got;
    while (Date.now() < end) {
      got = await evaluate(`(() => { const c = ${getter}(${JSON.stringify(name)}); return c && __icon(c); })()`);
      if (got && got.d === want) break;
      await sleep(200);
    }
    if (!got) fail(`${kind} "${name}": no SVG icon at all`);
    if (got.d !== want) fail(`${kind} "${name}": icon path is ${JSON.stringify((got.d || "").slice(0, 60))}…, expected the Simple Icons path for "${slug}" (${want.slice(0, 40)}…)`);
    const ref = await evaluate(`__icon(${getter}(${JSON.stringify(like)}))`);
    if (!ref) fail(`${kind} "${like}" (mdi) has no SVG icon`);
    for (const k of ["shape", "box", "fill", "color"]) {
      if (JSON.stringify(got[k]) !== JSON.stringify(ref[k]))
        fail(`${kind} "${name}": ${k} differs from the mdi icon of "${like}": ${JSON.stringify(got[k])} vs ${JSON.stringify(ref[k])}`);
    }
    console.log(`ok: ${kind} "${name}" shows the Simple Icons "${slug}" path, drawn like the mdi icon of "${like}" (${got.box.join("x")}, fill ${got.fill})`);
  };
  await expectIcon("app", "GitHub", "github", "Books");
  await expectIcon("app", "Docker brand", "docker", "Docker mdi");
  await expectIcon("app", "GitLab", "gitlab", "Books");
  await expectIcon("bookmark", "GitHub repo", "github", "Wiki");
  await expectIcon("bookmark", "Docker hub", "docker", "Wiki");
  // the Docker brand icon is not the mdi "docker" icon
  const dm = await evaluate(`__icon(__app("Docker mdi")).d`);
  if (dm === SI.docker) fail(`the mdi "docker" app shows the Simple Icons path`);
  // an unknown slug falls back exactly like an unknown mdi name
  await sleep(1500);
  const ub = await evaluate(`__app("Unknown brand").querySelector("svg")?.outerHTML`);
  const um = await evaluate(`__app("Unknown mdi").querySelector("svg")?.outerHTML`);
  if (!um) fail(`the unknown mdi name shows no icon`);
  if (ub !== um) fail(`unknown slug renders ${JSON.stringify(ub).slice(0, 200)}, unknown mdi renders ${JSON.stringify(um).slice(0, 200)}`);
  console.log(`ok: an unknown slug shows the same fallback icon as an unknown mdi name`);
  console.log("PASS");
  cleanup();
  process.exit(0);
}

// unchanged / record: the DOM and boxes of every app card and bookmark
await sleep(1500); // uploaded SVGs are fetched and inlined by external-svg-loader
await waitFor(`(() => { const a = __app("Uploaded SVG"), b = __bookmark("Bookmark SVG"); return a && b && a.querySelector("svg path") && b.querySelector("svg path"); })()`, "the uploaded SVG icons to be inlined");
const snapshot = await evaluate(`(() => {
  const out = { apps: {}, bookmarks: {} };
  for (const n of ${JSON.stringify(apps.map((a) => a[0]))}) { const c = __app(n); out.apps[n] = c ? { html: __norm(c.outerHTML), box: __r(c), icon: c.querySelector("svg,img") ? __r(c.querySelector("svg,img")) : null } : null; }
  for (const n of ${JSON.stringify(bookmarks.map((b) => b[0]))}) { const c = __bookmark(n); out.bookmarks[n] = c ? { html: __norm(c.outerHTML), box: __r(c), icon: c.querySelector("svg,img") ? __r(c.querySelector("svg,img")) : null } : null; }
  const grid = __app("Books").parentElement;
  out.appGrid = { cards: grid.children.length, box: __r(grid) };
  return out;
})()`);
if (mode === "record") {
  fs.writeFileSync(BASELINE, JSON.stringify(snapshot, null, 1) + "\n");
  console.log(`recorded ${BASELINE}`);
  cleanup();
  process.exit(0);
}
const base = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
let diffs = [];
for (const group of ["apps", "bookmarks"]) {
  for (const [n, v] of Object.entries(base[group])) {
    const g = snapshot[group][n];
    if (JSON.stringify(g) !== JSON.stringify(v)) diffs.push(`${group} "${n}": now ${JSON.stringify(g)?.slice(0, 400)}\n    stock ${JSON.stringify(v).slice(0, 400)}`);
  }
}
if (JSON.stringify(snapshot.appGrid) !== JSON.stringify(base.appGrid)) diffs.push(`app grid: now ${JSON.stringify(snapshot.appGrid)}, stock ${JSON.stringify(base.appGrid)}`);
if (diffs.length) fail(`differs from stock v2.4.0:\n  ${diffs.join("\n  ")}`);
console.log(`ok: ${Object.keys(base.apps).length} app cards and ${Object.keys(base.bookmarks).length} bookmarks (mdi names, an unknown mdi name, uploaded PNG and SVG icons, no icon) equal stock v2.4.0`);
console.log("PASS");
cleanup();
process.exit(0);

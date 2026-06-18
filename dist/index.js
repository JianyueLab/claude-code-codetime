#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/config.ts
var fs2 = __toESM(require("fs"));
var os2 = __toESM(require("os"));
var path2 = __toESM(require("path"));

// src/logger.ts
var fs = __toESM(require("fs"));
var os = __toESM(require("os"));
var path = __toESM(require("path"));
function homeDir() {
  return process.env.CODETIME_HOME?.trim() || os.homedir() || process.cwd();
}
function logFile() {
  return path.join(homeDir(), ".codetime", "codetime.log");
}
var Logger = class {
  constructor() {
    this.level = 1 /* INFO */;
  }
  setLevel(level) {
    this.level = level;
  }
  write(level, msg) {
    const line = `${(/* @__PURE__ */ new Date()).toISOString()} [${level}] ${msg}
`;
    try {
      const file = logFile();
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.appendFileSync(file, line);
    } catch {
      process.stderr.write(line);
    }
  }
  debug(msg) {
    if (this.level <= 0 /* DEBUG */) this.write("DEBUG", msg);
  }
  info(msg) {
    if (this.level <= 1 /* INFO */) this.write("INFO", msg);
  }
  error(msg) {
    if (this.level <= 2 /* ERROR */) this.write("ERROR", msg);
  }
  errorException(err) {
    this.error(err instanceof Error ? `${err.message}
${err.stack ?? ""}` : String(err));
  }
};
var logger = new Logger();

// src/config.ts
var DEFAULT_API_URL = "https://api.codetime.dev";
function homeDir2() {
  return process.env.CODETIME_HOME?.trim() || os2.homedir() || process.cwd();
}
function configFile() {
  return path2.join(homeDir2(), ".codetime", "config.json");
}
function getToken() {
  const fromEnv = process.env.CODETIME_TOKEN?.trim();
  if (fromEnv) return fromEnv;
  try {
    const raw = fs2.readFileSync(configFile(), "utf-8");
    const token = JSON.parse(raw).token?.trim();
    if (token) return token;
  } catch {
  }
  return null;
}
function getApiUrl() {
  return process.env.CODETIME_API_URL?.trim() || DEFAULT_API_URL;
}
function hasToken() {
  return getToken() !== null;
}
function logMissingTokenHint() {
  logger.info(
    `No CodeTime token found. Set CODETIME_TOKEN or write ${configFile()} as {"token":"<your token from codetime.dev>"}.`
  );
}

// src/event.ts
var os4 = __toESM(require("os"));
var path5 = __toESM(require("path"));

// src/language.ts
var path3 = __toESM(require("path"));
var EXT_TO_LANGUAGE = {
  ts: "TypeScript",
  tsx: "TypeScript",
  mts: "TypeScript",
  cts: "TypeScript",
  js: "JavaScript",
  jsx: "JavaScript",
  mjs: "JavaScript",
  cjs: "JavaScript",
  py: "Python",
  rb: "Ruby",
  go: "Go",
  rs: "Rust",
  java: "Java",
  kt: "Kotlin",
  kts: "Kotlin",
  swift: "Swift",
  c: "C",
  h: "C",
  cpp: "C++",
  cc: "C++",
  cxx: "C++",
  hpp: "C++",
  cs: "C#",
  php: "PHP",
  scala: "Scala",
  clj: "Clojure",
  ex: "Elixir",
  exs: "Elixir",
  erl: "Erlang",
  hs: "Haskell",
  lua: "Lua",
  dart: "Dart",
  r: "R",
  jl: "Julia",
  sh: "Shell",
  bash: "Shell",
  zsh: "Shell",
  fish: "Shell",
  ps1: "PowerShell",
  sql: "SQL",
  html: "HTML",
  htm: "HTML",
  css: "CSS",
  scss: "SCSS",
  sass: "Sass",
  less: "Less",
  vue: "Vue",
  svelte: "Svelte",
  astro: "Astro",
  json: "JSON",
  jsonc: "JSON",
  yaml: "YAML",
  yml: "YAML",
  toml: "TOML",
  ini: "INI",
  xml: "XML",
  md: "Markdown",
  mdx: "Markdown",
  rst: "reStructuredText",
  tex: "TeX",
  dockerfile: "Docker",
  makefile: "Makefile",
  ipynb: "Jupyter",
  proto: "Protocol Buffer",
  graphql: "GraphQL",
  gql: "GraphQL",
  tf: "Terraform",
  zig: "Zig",
  nim: "Nim"
};
var NAME_TO_LANGUAGE = {
  dockerfile: "Docker",
  makefile: "Makefile",
  ".gitignore": "Git Config",
  ".gitattributes": "Git Config"
};
function detectLanguage(filePath) {
  const base = path3.basename(filePath).toLowerCase();
  if (NAME_TO_LANGUAGE[base]) return NAME_TO_LANGUAGE[base];
  const ext = path3.extname(base).slice(1);
  if (!ext) return "Other";
  return EXT_TO_LANGUAGE[ext] ?? ext.toUpperCase();
}

// src/git.ts
var import_child_process = require("child_process");
var import_util = require("util");
var execFileAsync = (0, import_util.promisify)(import_child_process.execFile);
async function git(cwd, args) {
  try {
    const { stdout } = await execFileAsync("git", args, {
      cwd,
      windowsHide: true,
      timeout: 3e3
    });
    const out = stdout.toString().trim();
    return out || null;
  } catch {
    return null;
  }
}
async function getGitInfo(cwd) {
  if (!cwd) return { gitBranch: null, gitOrigin: null };
  const [branch, origin] = await Promise.all([
    git(cwd, ["rev-parse", "--abbrev-ref", "HEAD"]),
    git(cwd, ["config", "--get", "remote.origin.url"])
  ]);
  return {
    gitBranch: branch === "HEAD" ? null : branch,
    gitOrigin: origin
  };
}

// src/utils.ts
var fs3 = __toESM(require("fs"));
var os3 = __toESM(require("os"));
var path4 = __toESM(require("path"));
var THROTTLE_SECONDS = 60;
function homeDir3() {
  return process.env.CODETIME_HOME?.trim() || os3.homedir() || process.cwd();
}
function nowSeconds() {
  return Date.now() / 1e3;
}
function parseInput() {
  try {
    const stdinData = fs3.readFileSync(0, "utf-8");
    if (stdinData.trim()) {
      return JSON.parse(stdinData);
    }
  } catch (err) {
    logger.errorException(err);
  }
  return void 0;
}
function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_");
}
function getStateFile(inp) {
  const transcriptPath = inp.transcript_path?.trim();
  if (transcriptPath && fs3.existsSync(path4.dirname(transcriptPath))) {
    return `${transcriptPath}.codetime`;
  }
  const id = inp.session_id || inp.cwd || "default";
  return path4.join(homeDir3(), ".codetime", "claude-code", `${sanitizeFileName(id)}.codetime`);
}
function shouldSendHeartbeat(inp) {
  if (!inp) return false;
  try {
    const state = JSON.parse(fs3.readFileSync(getStateFile(inp), "utf-8"));
    const last = state.lastHeartbeatAt ?? nowSeconds();
    return nowSeconds() - last >= THROTTLE_SECONDS;
  } catch {
    return true;
  }
}
async function updateState(inp) {
  if (!inp) return;
  const file = getStateFile(inp);
  await fs3.promises.mkdir(path4.dirname(file), { recursive: true });
  await fs3.promises.writeFile(file, JSON.stringify({ lastHeartbeatAt: nowSeconds() }));
}
function projectName(cwd) {
  if (!cwd) return "unknown";
  return path4.basename(cwd) || "unknown";
}
function platformName() {
  switch (os3.platform()) {
    case "darwin":
      return "macOS";
    case "win32":
      return "Windows";
    case "linux":
      return "Linux";
    default:
      return os3.platform();
  }
}
function lastFileFromTranscript(transcriptPath) {
  if (!transcriptPath) return void 0;
  let content;
  try {
    content = fs3.readFileSync(transcriptPath, "utf-8");
  } catch {
    return void 0;
  }
  const lines = content.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
      const log = JSON.parse(line);
      const fp = log.toolUseResult?.filePath;
      if (fp) return fp;
    } catch {
    }
  }
  return void 0;
}

// src/event.ts
var EDITOR = "Claude Code";
var WRITE_TOOLS = /* @__PURE__ */ new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);
var READ_TOOLS = /* @__PURE__ */ new Set(["Read", "NotebookRead"]);
function fileFromInput(inp) {
  const ti = inp.tool_input;
  if (!ti) return void 0;
  return (ti.file_path || ti.notebook_path)?.trim() || void 0;
}
function operationFor(inp) {
  if (inp.tool_name && WRITE_TOOLS.has(inp.tool_name)) return "write";
  return "read";
}
async function buildEvent(inp) {
  const cwd = inp.cwd;
  const project = projectName(cwd);
  let absoluteFile = fileFromInput(inp);
  const isFileTool = !!inp.tool_name && (WRITE_TOOLS.has(inp.tool_name) || READ_TOOLS.has(inp.tool_name));
  if (!absoluteFile && isFileTool) {
    absoluteFile = lastFileFromTranscript(inp.transcript_path);
  }
  const git2 = await getGitInfo(cwd);
  const operationType = operationFor(inp);
  let language;
  let relativeFile;
  if (absoluteFile) {
    language = detectLanguage(absoluteFile);
    relativeFile = cwd ? path5.relative(cwd, absoluteFile) || path5.basename(absoluteFile) : absoluteFile;
  } else {
    language = "Other";
    relativeFile = project;
    absoluteFile = cwd ?? project;
  }
  return {
    project,
    language,
    relativeFile,
    absoluteFile,
    editor: EDITOR,
    platform: platformName(),
    platformArch: os4.arch(),
    eventTime: Date.now(),
    eventType: inp.hook_event_name,
    gitOrigin: git2.gitOrigin,
    gitBranch: git2.gitBranch,
    operationType
  };
}

// src/api.ts
var http = __toESM(require("http"));
var https = __toESM(require("https"));
var import_url = require("url");

// src/version.ts
var VERSION = "0.1.0";

// src/api.ts
var EVENT_LOG_PATH = "/v3/users/event-log";
function proxyConfigured() {
  return !!(process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy);
}
function sendEvent(event) {
  return new Promise((resolve) => {
    const token = getToken();
    if (!token) {
      resolve(false);
      return;
    }
    if (proxyConfigured()) {
      logger.info("A proxy is configured but not supported yet; attempting a direct connection.");
    }
    let url;
    try {
      url = new import_url.URL(EVENT_LOG_PATH, getApiUrl());
    } catch (err) {
      logger.errorException(err);
      resolve(false);
      return;
    }
    const body = JSON.stringify(event);
    const isHttps = url.protocol === "https:";
    const lib = isHttps ? https : http;
    const req = lib.request(
      {
        hostname: url.hostname,
        port: url.port || (isHttps ? 443 : 80),
        path: url.pathname + url.search,
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
          "User-Agent": `claude-code-codetime/${VERSION}`
        },
        timeout: 1e4
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          if (status >= 200 && status < 300) {
            logger.debug(`Event sent (${status}) ${event.eventType} ${event.relativeFile}`);
            resolve(true);
          } else if (status === 401) {
            logger.error("CodeTime returned 401 Unauthorized \u2014 check your CODETIME_TOKEN.");
            resolve(false);
          } else {
            logger.error(`CodeTime returned HTTP ${status}: ${Buffer.concat(chunks).toString().slice(0, 500)}`);
            resolve(false);
          }
        });
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error("request timed out"));
    });
    req.on("error", (err) => {
      logger.errorException(err);
      resolve(false);
    });
    req.write(body);
    req.end();
  });
}

// src/index.ts
async function main() {
  logger.setLevel(process.env.CODETIME_DEBUG === "true" ? 0 /* DEBUG */ : 1 /* INFO */);
  const inp = parseInput();
  try {
    if (inp) logger.debug(`Hook: ${inp.hook_event_name} tool=${inp.tool_name ?? "-"}`);
    if (!hasToken()) {
      logMissingTokenHint();
      return;
    }
    if (!inp || !shouldSendHeartbeat(inp)) return;
    const event = await buildEvent(inp);
    if (event && await sendEvent(event)) {
      await updateState(inp);
    }
  } catch (err) {
    logger.errorException(err);
  }
}
main().catch((err) => logger.errorException(err)).finally(() => process.exit(0));

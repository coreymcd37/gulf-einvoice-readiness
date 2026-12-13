#!/usr/bin/env node
// Checks the plugin manifest, client configs, server.json, tool schemas and skills.
// No dependencies. Run with: node scripts/validate.mjs
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const SERVER_URL = "https://mcp.readyregs.com/mcp";
const SKILL_SECTIONS = ["When to use", "Inputs", "Sequence", "Validation", "Return", "Approval"];
const errors = [];
const fail = (msg) => errors.push(msg);
const read = (p) => readFileSync(join(root, p), "utf8");
const json = (p) => {
  try {
    return JSON.parse(read(p));
  } catch (e) {
    fail(p + ": " + e.message);
    return undefined;
  }
};

const walk = (dir) =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((d) => {
    if (d.name === ".git" || d.name === "node_modules") return [];
    const p = dir === "." ? d.name : dir + "/" + d.name;
    return d.isDirectory() ? walk(p) : [p];
  });
const files = walk(".");

// Every JSON file parses.
for (const f of files.filter((f) => f.endsWith(".json"))) json(f);

// Plugin manifest.
const plugin = json(".cursor-plugin/plugin.json");
const server = json("server.json");
if (plugin) {
  for (const k of ["name", "description", "version", "license", "skills", "mcpServers"]) if (!plugin[k]) fail("plugin.json: missing " + k);
  if (!/^\d+\.\d+\.\d+$/.test(plugin.version ?? "")) fail("plugin.json: version must be semver");
  if (plugin.logo && !existsSync(join(root, plugin.logo))) fail("plugin.json: logo not found");
}

// server.json for the MCP Registry.
if (server) {
  if (!/^io\.github\.coreymcd37\/[a-zA-Z0-9._-]+$/.test(server.name ?? "")) fail("server.json: name must be io.github.coreymcd37/<name>");
  if (!server.description || server.description.length > 100) fail("server.json: description must be 1 to 100 characters");
  if (plugin && server.version !== plugin.version) fail("server.json: version " + server.version + " differs from plugin.json " + plugin.version);
  const remote = server.remotes?.[0];
  if (remote?.type !== "streamable-http" || remote?.url !== SERVER_URL) fail("server.json: first remote must be streamable-http " + SERVER_URL);
  for (const h of remote?.headers ?? []) if (h.name === "Authorization" && (h.isRequired !== false || h.isSecret !== true)) fail("server.json: Authorization must be optional and secret");
}

// Client configs point at the same HTTPS server and never put a key in a URL.
const configs = ["mcp.json", ...files.filter((f) => f.startsWith("clients/") && f.endsWith(".json"))];
for (const f of configs) {
  const c = json(f);
  // VS Code reads .vscode/mcp.json with a top-level "servers" key and an explicit transport type.
  const vscode = f.startsWith("clients/vscode/");
  const s = vscode ? c?.servers?.readyregs : c?.mcpServers?.readyregs;
  if (!s) {
    fail(f + ": missing " + (vscode ? "servers" : "mcpServers") + ".readyregs");
    continue;
  }
  if (vscode && s.type !== "http") fail(f + ': VS Code servers need "type": "http"');
  const url = s.url ?? s.serverUrl ?? s.args?.find((a) => typeof a === "string" && a.startsWith("http"));
  if (url !== SERVER_URL) fail(f + ": server URL must be " + SERVER_URL);
  if (/[?&](key|token|api_key)=/i.test(JSON.stringify(c))) fail(f + ": credentials must not be in a URL");
}

// Tool catalog.
const catalog = json("schemas/tools.json");
const toolNames = new Set();
for (const t of catalog?.tools ?? []) {
  if (!/^[a-z][a-z0-9_]{2,63}$/.test(t.name)) fail("tools.json: bad tool name " + t.name);
  if (toolNames.has(t.name)) fail("tools.json: duplicate tool " + t.name);
  toolNames.add(t.name);
  if (!t.description || t.inputSchema?.type !== "object") fail("tools.json: " + t.name + " needs a description and an object inputSchema");
  if (!["free", "freemium", "paid", "outcome"].includes(t.tier)) fail("tools.json: " + t.name + " has unknown tier " + t.tier);
}
if (catalog && toolNames.size === 0) fail("tools.json: no tools");
const fieldNames = new Set();
const collect = (v) => {
  if (Array.isArray(v)) v.forEach(collect);
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      if (k === "properties" && x && typeof x === "object") for (const n of Object.keys(x)) fieldNames.add(n);
      collect(x);
    }
};
collect(catalog);

// Skills: front matter, six sections, and only real tool names.
const readme = read("README.md");
const skillText = [];
for (const dir of readdirSync(join(root, "skills"))) {
  const p = "skills/" + dir + "/SKILL.md";
  if (!existsSync(join(root, p))) {
    fail(p + ": missing");
    continue;
  }
  const md = read(p);
  skillText.push(md);
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(md);
  if (!fm) fail(p + ": missing front matter");
  else {
    if (!new RegExp("^name: " + dir + "$", "m").test(fm[1])) fail(p + ": name must be " + dir);
    if (!/^description: .{20,1024}$/m.test(fm[1])) fail(p + ": description must be 20 to 1024 characters");
  }
  for (const s of SKILL_SECTIONS) if (!md.includes("\n## " + s + "\n")) fail(p + ": missing section " + s);
  for (const m of md.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)) {
    const name = m[1];
    if (/^(gulf_einvoice|check_|explain_|decode_|validate_|map_|generate_|convert_|batch_|run_|readiness_)/.test(name) && !toolNames.has(name) && !fieldNames.has(name)) fail(p + ": unknown tool or field " + name);
  }
}
for (const name of toolNames) {
  if (!skillText.some((s) => s.includes(name))) fail("no skill mentions " + name);
  if (!readme.includes(name)) fail("README.md does not list " + name);
}

// No live keys committed.
for (const f of files) if (/rr_live_[A-Za-z0-9]{12}_[A-Za-z0-9_-]{20,}/.test(read(f))) fail(f + ": looks like a real API key");

if (errors.length) {
  for (const e of errors) console.error("x " + e);
  process.exit(1);
}
console.log("ok: " + configs.length + " client configs, " + toolNames.size + " tools, " + skillText.length + " skills");

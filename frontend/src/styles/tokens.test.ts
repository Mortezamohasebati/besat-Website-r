// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(process.cwd(), "src");

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(css|ts|tsx)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = walk(SRC);
const read = (f: string) => readFileSync(f, "utf8");

/** Every `--name:` declared in any stylesheet (tokens, legacy aliases, scoped panel/editor vars). */
const declared = new Set<string>();
for (const f of files.filter((p) => p.endsWith(".css"))) {
  for (const m of read(f).matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)) declared.add(m[1]);
}

describe("design tokens", () => {
  it("every var(--color-*) reference resolves to a declared token", () => {
    const missing: string[] = [];
    for (const f of files) {
      for (const m of read(f).matchAll(/var\((--color-[a-zA-Z0-9-]+)/g)) {
        if (!declared.has(m[1])) missing.push(`${m[1]}  (${f.replace(SRC, "src")})`);
      }
    }
    // An undefined var() inside `color: ... !important` silently turns text invisible.
    expect([...new Set(missing)]).toEqual([]);
  });

  it("every area token utility used in TSX has a declared --color-<area>-<role>", () => {
    const re =
      /(?<![\w-])(?:[\w@[\]:&>*.\-/!]+:)*!?(?:bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|from|via|to|fill|stroke|decoration|divide|accent|caret|placeholder)-((?:site|panel|editor)-[a-z][a-z-]*[a-z])(?:\/\d+)?(?![\w-])/g;
    const missing: string[] = [];
    for (const f of files.filter((p) => p.endsWith(".tsx"))) {
      for (const m of read(f).matchAll(re)) {
        if (!declared.has(`--color-${m[1]}`)) missing.push(`${m[1]}  (${f.replace(SRC, "src")})`);
      }
    }
    expect([...new Set(missing)]).toEqual([]);
  });

  it("area tokens exist for every role in all three areas", () => {
    const roles = ["canvas", "surface", "ink", "ink-strong", "ink-muted", "line", "brand", "action", "on-action", "accent", "focus"];
    for (const area of ["site", "panel", "editor"]) {
      for (const role of roles) expect(declared.has(`--color-${area}-${role}`), `--color-${area}-${role}`).toBe(true);
    }
  });
});

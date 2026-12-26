/**
 * Test support, shared by the gates that scan the validator source
 * (rule-catalog.test.ts, issue-params.test.ts). Excluded from the build
 * (tsconfig.build.json), never shipped.
 *
 * One list of the modules that emit ValidationIssues, so the gates cannot
 * drift apart: a second hand-kept copy of it was the gap the engine#201
 * review found.
 */

import { existsSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = new URL("../", import.meta.url);

/** The text of a source file, by its path relative to `src/` ("./rules.ts"). */
export const readSource = (relativePath: string): string =>
  readFileSync(fileURLToPath(new URL(relativePath, SRC)), "utf8");

/** Every module that emits ValidationIssues; a new emitter belongs on this
 *  list, or its rule ids escape the catalog and params checks (the gap
 *  engine#106 closed: the scan only ever covered validate.ts). Since
 *  engine#191 the semantic rules live in rules.ts; validate.ts keeps the
 *  structural layer. The list is checked against the module graph below. */
export const ISSUE_EMITTING_SOURCES = ["./validate.ts", "./rules.ts", "./set-ordering.ts", "./variables.ts", "./quality.ts", "./language-rules.ts", "./manifest-pair.ts", "./lesson-count-claim.ts", "./type-migrations.ts", "./development-provenance.ts"];

const IMPORT_FORMS = [
  /^\s*(?:import|export)\s[^;]*?from\s+"([^"]+)"/gms,
  /^\s*import\s+"([^"]+)"/gm,
  /\bimport\(\s*"([^"]+)"\s*\)/g,
];

/** Every source module reachable from `entry` through relative imports,
 *  resolved against the importing module. An import that resolves to no
 *  file throws instead of being skipped. */
export function reachableModules(entry: string): string[] {
  const seen = new Set<string>();
  const pending = [entry];
  while (pending.length > 0) {
    const file = pending.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readSource(file);
    for (const form of IMPORT_FORMS) {
      for (const match of source.matchAll(form)) {
        const specifier = match[1]!;
        if (!specifier.startsWith(".")) continue;
        const resolved = `./${posix.normalize(posix.join(posix.dirname(file), specifier))}`.replace(/\.js$/, ".ts");
        if (!existsSync(fileURLToPath(new URL(resolved, SRC)))) {
          throw new Error(`${file} imports ${specifier}, which resolves to no source file (${resolved})`);
        }
        pending.push(resolved);
      }
    }
  }
  return [...seen].sort();
}

/** Modules that name rule ids without emitting any: the table of retired
 *  ids (engine#256) names ids that are no longer emitted, by design.
 *  rule-ids.test.ts proves it emits nothing. */
export const RULE_ID_TABLES = ["./rule-ids.ts"];

/** The modules reachable from `entry` that carry a rule id literal, except
 *  the id tables. */
export const emittersReachedFrom = (entry: string): string[] =>
  reachableModules(entry).filter(
    (file) => !RULE_ID_TABLES.includes(file) && /"[EW]-[A-Z0-9-]+"/.test(readSource(file)),
  );

type Frame = { kind: "code"; depth: number } | { kind: "string"; quote: string } | { kind: "template" };

/**
 * Walk `text` from `from` and split it at top-level commas until the bracket
 * that closes the starting level. Aware of strings, template literals and
 * `${...}` expressions nested inside them, so a `)` or `,` inside a message
 * never ends an argument. Returns the pieces and the index after the closer.
 */
export function splitTopLevel(text: string, from: number): { parts: string[]; end: number } {
  const stack: Frame[] = [{ kind: "code", depth: 0 }];
  const parts: string[] = [];
  let current = "";
  for (let i = from; i < text.length; i++) {
    const char = text[i]!;
    const top = stack[stack.length - 1]!;
    if (top.kind === "string" || top.kind === "template") {
      current += char;
      if (char === "\\") {
        current += text[++i] ?? "";
        continue;
      }
      if (top.kind === "string" && char === top.quote) stack.pop();
      else if (top.kind === "template" && char === "`") stack.pop();
      else if (top.kind === "template" && char === "$" && text[i + 1] === "{") {
        current += "{";
        i++;
        stack.push({ kind: "code", depth: 0 });
      }
      continue;
    }
    if (char === '"' || char === "'") {
      stack.push({ kind: "string", quote: char });
      current += char;
      continue;
    }
    if (char === "`") {
      stack.push({ kind: "template" });
      current += char;
      continue;
    }
    if ("([{".includes(char)) {
      top.depth++;
      current += char;
      continue;
    }
    if (")]}".includes(char)) {
      if (top.depth === 0 && stack.length === 1) {
        if (current.trim()) parts.push(current.trim());
        return { parts, end: i + 1 };
      }
      if (top.depth === 0 && char === "}") {
        stack.pop();
        current += char;
        continue;
      }
      top.depth--;
      current += char;
      continue;
    }
    if (char === "," && top.depth === 0 && stack.length === 1) {
      parts.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  throw new Error("unterminated argument list");
}

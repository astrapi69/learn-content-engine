/**
 * Author lint CLI core - the filesystem-free, unit-tested half. The thin
 * `bin/learn-content-engine.mjs` shim reads argv + files and delegates here, so
 * an author gets the same errors AND warnings the CI gate does, offline, in
 * seconds. Every issue line carries a stable rule id and a doc anchor.
 */

import { exitCodeFor, parseErrorLine, parseFileArgs, type FileReport } from "./file-command.js";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { validateLesson, type ValidationResult } from "./validate.js";

/** Parsed `lint` invocation, or a usage error. */
export type LintArgs = {
  paths: string[];
  json: boolean;
  assetExists?: (src: string) => boolean;
} | { error: string };

/** Parse `lint` invocation. Pure; no filesystem access. */
export function parseLintArgs(argv: string[]): LintArgs {
  // Extract --set-dir <path> (or --set-dir=<path>) before the file-arg split,
  // so it is never mistaken for a lesson path. The directory is turned into an
  // assetExists callback that the validator calls per image src.
  let setDir: string | undefined;
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]!;
    if (arg === "--set-dir") {
      setDir = argv[i + 1];
      i += 1; // consume the value
      continue;
    }
    if (arg.startsWith("--set-dir=")) {
      setDir = arg.slice("--set-dir=".length);
      continue;
    }
    rest.push(arg);
  }
  const assetExists = setDir ? (src: string) => existsSync(join(setDir!, src)) : undefined;
  const parsed = parseFileArgs(
    "lint",
    rest,
    ["--json"],
    "lint <file...> [--json] [--set-dir <dir>] | migrate <file...> [--write] [--json] | suggest-wiring <file...> [--json] [--write --accept <id>...] | qti import|export <file> [--out <file>]",
    "usage: learn-content-engine lint <file...> [--json] [--set-dir <dir>]",
  );
  if ("error" in parsed) return parsed;
  return { paths: parsed.paths, json: parsed.flags.has("--json"), assetExists };
}

/** One file's lint outcome. */
export interface LintReport extends FileReport {
  result?: ValidationResult;
}

/** Parse + validate one file's raw JSON. `ok` is errors-only (warnings allowed). */
export function lintContent(
  rawJson: string,
  path: string,
  options: { assetExists?: (src: string) => boolean } = {},
): LintReport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (error) {
    return { path, ok: false, parseError: String(error) };
  }
  const result = validateLesson(parsed, options);
  return { path, ok: result.valid, result };
}

/** Render lint reports for humans or as JSON; the exit code is 1 iff any file
 *  has errors (or failed to parse), 0 otherwise (warnings do not fail). */
export function formatReports(reports: LintReport[], asJson: boolean): { text: string; exitCode: number } {
  const exitCode = exitCodeFor(reports);
  if (asJson) {
    return { text: JSON.stringify(reports, null, 2), exitCode };
  }
  const lines: string[] = [];
  for (const report of reports) {
    if (report.parseError) {
      lines.push(parseErrorLine(report));
      continue;
    }
    const { errors, warnings } = report.result!;
    if (errors.length === 0 && warnings.length === 0) {
      lines.push(`OK    ${report.path}`);
      continue;
    }
    lines.push(`${errors.length > 0 ? "ERROR" : "WARN "} ${report.path}`);
    for (const issue of [...errors, ...warnings]) {
      lines.push(`  [${issue.id}] ${issue.path} ${issue.message}  (see ${issue.docAnchor})`);
    }
  }
  return { text: lines.join("\n"), exitCode };
}

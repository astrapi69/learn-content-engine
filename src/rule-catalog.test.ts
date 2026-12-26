import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, it, expect } from "vitest";

import { ISSUE_EMITTING_SOURCES, emittersReachedFrom, reachableModules, splitTopLevel } from "./test-support/emitters.js";
import { headingSlugs } from "./test-support/headings.js";

/**
 * Every stable rule id emitted by the validator must be documented in the
 * lesson-format rule catalog. Keeps the catalog from drifting behind the code -
 * a new rule without a doc entry turns CI red.
 */

const read = (relativePath: string): string =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), "utf8");

const ruleIdsInSource = (): string[] => {
  const ids = new Set<string>();
  for (const sourceFile of ISSUE_EMITTING_SOURCES) {
    const source = read(sourceFile);
    for (const match of source.matchAll(/"([EW]-[A-Z0-9-]+)"/g)) ids.add(match[1]!);
  }
  return [...ids].sort();
};

// The list of emitters is hand-kept, and it fell behind once more: variables.ts
// emits the E-VAR-* ids through rules.ts and was not on it. So it is checked
// against the validators' module graph (test-support/emitters.ts).

describe("rule catalog completeness", () => {
  const catalog = read("../docs/lesson-format.md");
  const ids = ruleIdsInSource();

  it("finds every rule id in the validator source", () => {
    expect(ids.length).toBeGreaterThanOrEqual(20);
  });

  it("scans every module the validators reach that emits rule ids", () => {
    expect(reachableModules("./validate.ts").length).toBeGreaterThan(5);
    expect(emittersReachedFrom("./validate.ts").filter((file) => !ISSUE_EMITTING_SOURCES.includes(file))).toEqual([]);
  });

  for (const id of ruleIdsInSource()) {
    it(`documents ${id} in the rule catalog`, () => {
      expect(catalog).toContain(`\`${id}\``);
    });
  }
});

/**
 * The reverse direction (engine#174). The scan above proves the CATALOG covers
 * the validator. It cannot prove that prose outside the catalog still names
 * rules that exist: an id quoted in the architecture text and later renamed
 * would go stale in silence, because nothing reads that document.
 *
 * The known set is taken from every non-test source file, not just
 * `ISSUE_EMITTING_SOURCES`: the `ext:` reference extensions and the parametric
 * rules emit ids of their own, and a prose mention of one of those is the same
 * kind of claim. Only documents listed here are scanned - `lesson-format.md`
 * and the proposals name ids on purpose that no source emits (a retired rule
 * in a history note, a rule a proposal has not built yet), so a blanket scan
 * would gate history instead of claims.
 */
const PROSE_NAMING_RULE_IDS = ["../docs/architecture.md"];

const RULE_ID_IN_PROSE = /`([EW]-[A-Z0-9-]+)`/g;

/** Rule ids written as `` `X-Y` `` in a piece of prose. */
const ruleIdsNamedIn = (prose: string): string[] =>
  [...new Set([...prose.matchAll(RULE_ID_IN_PROSE)].map((match) => match[1]!))].sort();

/** Every rule id any non-test source file emits as a string literal. */
const knownRuleIds = (): Set<string> => {
  const ids = new Set<string>();
  const srcDir = fileURLToPath(new URL(".", import.meta.url));
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const entryPath = join(dir, entry.name);
      if (entry.isDirectory()) walk(entryPath);
      else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".test.ts")) {
        for (const match of readFileSync(entryPath, "utf8").matchAll(/"([EW]-[A-Z0-9-]+)"/g)) {
          ids.add(match[1]!);
        }
      }
    }
  };
  walk(srcDir);
  return ids;
};

describe("rule ids named in prose still exist", () => {
  const known = knownRuleIds();

  it("collects rule ids from every non-test source file", () => {
    expect(known.size).toBeGreaterThan(ruleIdsInSource().length);
  });

  it.each(PROSE_NAMING_RULE_IDS)("%s names only rules that exist", (docFile) => {
    const named = ruleIdsNamedIn(read(docFile));
    expect(named.length, `${docFile} names no rule id at all`).toBeGreaterThan(0);
    expect(named.filter((id) => !known.has(id)), `unknown rule ids in ${docFile}`).toEqual([]);
  });

  it("catches a rule id nothing emits", () => {
    // Negative control: a scan that never fires on a known-bad document is a
    // gate that cannot fail.
    const seeded = "the validator emits `W-RENAMED-AWAY` for this case";
    expect(ruleIdsNamedIn(seeded).filter((id) => !known.has(id))).toEqual(["W-RENAMED-AWAY"]);
  });
});

/**
 * Every issue carries a ``docAnchor`` into docs/lesson-format.md, and a
 * consumer renders it as a link. Nothing compared the anchors with the
 * headings: W-INVISIBLE-CHAR pointed at ``#author-lints``, a heading the file
 * never had. The scan reads the anchor argument of every issue constructor
 * call in the emitting sources, a string literal or a constant of the same
 * file holding one, and fails closed on an anchor it cannot resolve.
 */
const ANCHOR_ARG = { err: 3, warn: 3, makeIssue: 4 } as const;

interface AnchorSite {
  where: string;
  anchor: string | null;
}

/** The anchor every issue constructor call in ``source`` passes, resolved. */
function anchorSites(source: string, file: string): AnchorSite[] {
  const constants = new Map(
    [...source.matchAll(/^const ([A-Z][A-Z0-9_]*) = "([^"]*)";$/gm)].map((match) => [match[1]!, match[2]!] as const),
  );
  const resolve = (argument: string | undefined): string | null => {
    const literal = /^"([^"]*)"$/.exec(argument ?? "");
    if (literal) return literal[1]!;
    return constants.get(argument ?? "") ?? null;
  };
  return [...source.matchAll(/\b(err|warn|makeIssue)\s*\(/g)].map((match) => {
    const kind = match[1] as keyof typeof ANCHOR_ARG;
    const { parts } = splitTopLevel(source, match.index + match[0].length);
    const line = source.slice(0, match.index).split("\n").length;
    return { where: `${file}:${line}`, anchor: resolve(parts[ANCHOR_ARG[kind]]) };
  });
}

/** The sites whose anchor is unresolvable or names no heading. */
const unresolvedAnchors = (sites: readonly AnchorSite[], headings: ReadonlySet<string>): string[] =>
  sites
    .filter((site) => site.anchor === null || !headings.has(site.anchor))
    .map((site) => `${site.where} -> ${site.anchor ?? "(not a literal or a constant)"}`);

describe("every docAnchor names a heading of lesson-format.md", () => {
  const headings = headingSlugs(fileURLToPath(new URL("../docs/lesson-format.md", import.meta.url)));
  const sites = ISSUE_EMITTING_SOURCES.flatMap((file) => anchorSites(read(file), file));

  it("reads the constructor calls and the headings (the scan is not blind)", () => {
    expect(sites.length).toBeGreaterThan(50);
    expect(headings.size).toBeGreaterThan(30);
  });

  it("resolves every anchor to a heading", () => {
    expect(unresolvedAnchors(sites, headings)).toEqual([]);
  });

  it("catches a missing heading and an anchor it cannot read", () => {
    const seeded = [
      'issues.push(warn("W-SEED", path, "message", "no-such-heading"));',
      'issues.push(err("E-SEED", path, "message", anchorFor(path)));',
      'const ANCHOR = "cards";',
      'issues.push(warn("W-OK", path, "message", ANCHOR));',
    ].join("\n");
    expect(unresolvedAnchors(anchorSites(seeded, "seed.ts"), new Set(["cards"]))).toEqual([
      "seed.ts:1 -> no-such-heading",
      "seed.ts:2 -> (not a literal or a constant)",
    ]);
  });
});

/**
 * Set-wide lesson ordering view (#291, which replaced the engine#106 contract).
 *
 * A set manifest's `metadata.lessons` is the set's display order. Lessons it
 * does not name, and every lesson of a set without the list, follow in the
 * lexicographic order of their ids; only there is the `NN-` prefix the
 * ordering mechanism, and only there can an id shape put lessons in a wrong
 * order. `lessonDisplayOrder` computes the order, `lessonIdOrderingIssues`
 * judges the fallback part.
 *
 * The JSON Schema validates one document and cannot see a set; these helpers
 * give repo gates and consumers the cross-lesson view in the collectStableIds
 * style: the caller decides which lesson ids form the set.
 */

import { warn, type ValidationIssue } from "./issues.js";

const NN_PREFIX_RE = /^([0-9]+)-/;

/** Split into digit / non-digit runs for the numeric-aware comparison. */
const chunked = (lessonId: string): string[] => lessonId.match(/[0-9]+|[^0-9]+/g) ?? [];

/** Compare two ids the way a human reads embedded numbers: digit runs compare
 *  numerically, everything else by code unit (the same order `.sort()` uses). */
function compareNumericAware(leftId: string, rightId: string): number {
  const leftChunks = chunked(leftId);
  const rightChunks = chunked(rightId);
  const shared = Math.min(leftChunks.length, rightChunks.length);
  for (let i = 0; i < shared; i++) {
    const leftChunk = leftChunks[i]!;
    const rightChunk = rightChunks[i]!;
    if (leftChunk === rightChunk) continue;
    const bothNumeric = /^[0-9]/.test(leftChunk) && /^[0-9]/.test(rightChunk);
    if (bothNumeric) {
      const difference = Number(leftChunk) - Number(rightChunk);
      if (difference !== 0) return difference;
      continue;
    }
    return leftChunk < rightChunk ? -1 : 1;
  }
  return leftChunks.length - rightChunks.length;
}

function checkMixedPrefix(lessonIds: string[], issues: ValidationIssue[]): void {
  const unprefixed = lessonIds.filter((lessonId) => !NN_PREFIX_RE.test(lessonId));
  if (unprefixed.length === 0 || unprefixed.length === lessonIds.length) return;
  issues.push(
    warn(
      "W-SET-ORDER-MIXED-PREFIX",
      "",
      `of the lessons shown in the lexicographic order of their ids, some carry an NN- ordering prefix and some do not (${unprefixed.join(", ")}); ` +
        "the unprefixed ids land wherever their first character falls, so prefix them all or name them in metadata.lessons",
      "lesson-ordering",
      { unprefixedIds: unprefixed },
    ),
  );
}

function checkPrefixWidth(lessonIds: string[], issues: ValidationIssue[]): void {
  const widths = new Set<number>();
  for (const lessonId of lessonIds) {
    const prefix = NN_PREFIX_RE.exec(lessonId);
    if (prefix) widths.add(prefix[1]!.length);
  }
  if (widths.size < 2) return;
  const sortedWidths = [...widths].sort((a, b) => a - b);
  issues.push(
    warn(
      "W-SET-ORDER-PREFIX-WIDTH",
      "",
      `of the lessons shown in the lexicographic order of their ids, the NN- ordering prefixes have different digit widths (${sortedWidths.join(" and ")}); ` +
        "that order puts '10-' before '2-', so zero-pad every prefix to one fixed width or name the lessons in metadata.lessons",
      "lesson-ordering",
      { widths: sortedWidths },
    ),
  );
}

function checkNumericDivergence(lessonIds: string[], issues: ValidationIssue[]): void {
  const lexicographic = [...lessonIds].sort();
  const numericAware = [...lessonIds].sort(compareNumericAware);
  for (let i = 0; i < lexicographic.length; i++) {
    if (lexicographic[i] === numericAware[i]) continue;
    issues.push(
      warn(
        "W-SET-ORDER-NUMERIC",
        "",
        `the lexicographic order of the ids diverges from the numeric reading: '${lexicographic[i]!}' is shown before '${numericAware[i]!}'; ` +
          "zero-pad the embedded numbers to a fixed width or name the lessons in metadata.lessons",
        "lesson-ordering",
        { displayedFirst: lexicographic[i]!, numericFirst: numericAware[i]! },
      ),
    );
    return;
  }
}

/** The ids that fall back to the lexicographic order: all of them without a
 *  declared order (an empty one counts as none), else those it does not name. */
function fallbackIds(lessonIds: readonly string[], declaredOrder: readonly string[] | undefined): string[] {
  if (declaredOrder === undefined || declaredOrder.length === 0) return [...lessonIds];
  const declared = new Set(declaredOrder);
  return lessonIds.filter((lessonId) => !declared.has(lessonId));
}

/**
 * Check the lesson ids that fall back to the lexicographic order for shapes
 * that guarantee a wrong display order there. Returns warning-tier issues
 * (never errors): mixed `NN-` prefix presence, inconsistent prefix digit
 * widths, and lexicographic-vs-numeric divergence (`kapitel-10` displaying
 * before `kapitel-2`).
 *
 * `declaredOrder` is the set's declared order, the ids of its
 * `metadata.lessons` (file names minus `.json`). The ids it names are shown in
 * that order and are not judged; the others are judged among themselves.
 * Without a declared order every id is judged. Fewer than two fallback ids
 * yield no issues.
 *
 * @example
 * lessonIdOrderingIssues(["01-a", "kapitel-10", "kapitel-2"], ["01-a"]);
 * // -> W-SET-ORDER-NUMERIC: kapitel-10 is shown before kapitel-2
 */
export function lessonIdOrderingIssues(
  lessonIds: string[],
  declaredOrder?: readonly string[],
): ValidationIssue[] {
  const judged = fallbackIds(lessonIds, declaredOrder);
  if (judged.length < 2) return [];
  const issues: ValidationIssue[] = [];
  checkMixedPrefix(judged, issues);
  checkPrefixWidth(judged, issues);
  checkNumericDivergence(judged, issues);
  return issues;
}

/**
 * The display order of a set's lessons (#291): the ids `declaredOrder` names,
 * in its order (each once, and only those the set holds), then every other id
 * in the lexicographic order of the ids (code-unit order, as `.sort()`).
 * Without a declared order, or with an empty one, every id is in lexicographic
 * order.
 *
 * @example
 * lessonDisplayOrder(["zusatz", "01-a", "anhang", "02-b"], ["02-b", "01-a"]);
 * // -> ["02-b", "01-a", "anhang", "zusatz"]
 */
export function lessonDisplayOrder(
  lessonIds: readonly string[],
  declaredOrder?: readonly string[],
): string[] {
  const held = new Set(lessonIds);
  const declared = [...new Set(declaredOrder ?? [])].filter((lessonId) => held.has(lessonId));
  return [...declared, ...fallbackIds(lessonIds, declaredOrder).sort()];
}

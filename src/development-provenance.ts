/**
 * ``W-DEVELOPMENT-PROVENANCE`` (engine#284): a note for the authors in text
 * a learner reads.
 *
 * Development provenance reached learner-visible text: "Cloze: avoir vs être
 * (Phase 52H / v1.35.0)" as a step title in four lessons
 * (adaptive-learner-content#258), and "schema v1.3", "I18N-11, EXP-027" or
 * "Issue #21" in 16 set and lesson descriptions across the content fleet.
 * A learner cannot use such a note, and it goes stale.
 *
 * The patterns are the five that found only provenance in a measurement over
 * 726 files of 10 content repositories (2026-12-26, the comments of #284):
 *
 *  - a phase marker in parentheses, ``(Phase 52H``;
 *  - a version with a ``v``, ``v1.3`` or ``v1.35.0``, not glued to a word;
 *  - a ticket id of the family's trackers, ``EXP-027``, ``I18N-11``;
 *  - an issue or pull request number, ``#21`` (two to five digits);
 *  - a repository's issue, ``engine#254``.
 *
 * Shapes that also found content are left alone: a bare ``1.30.2`` (tool
 * and OS versions, IP addresses), ``Phase 3`` without the parenthesis,
 * commit hashes, repository paths, branch names and ``*.json`` (all of them
 * legitimate in a lesson about Git, a toolchain or a book's companion code).
 *
 * One warning per text field, at that field: a repository that keeps a hit on
 * purpose accepts that one element through its quality state. There is no
 * exemption marker in the text itself (the owner's decision, 2026-12-26).
 */

import { warn, type ValidationIssue } from "./issues.js";

/** The five provenance shapes, each a global regex over one text. */
const PROVENANCE_PATTERNS: readonly RegExp[] = [
  /\(Phase\s+\d+[A-Z]?\b/g,
  /(?<![\w.])v\d+\.\d+(?:\.\d+)?\b/g,
  /\b(?:EXP|AIX|BL|DEP|SEC|PHASE|I18N)-\d+[A-Z]?\b/g,
  /(?<![\w&#/])#\d{2,5}\b/g,
  /\b[a-z][\w.-]*#\d+\b/g,
];

/** Keys whose values a learner never reads as prose: identities, enums,
 *  references and machine fields. Every other string counts as visible. */
const NOT_VISIBLE = new Set([
  "id",
  "stable_id",
  "type",
  "src",
  "tags",
  "card_ids",
  "language",
  "domain",
  "cloze_mode",
  "theory_ref",
  "target_language",
  "source_language",
  "example_url",
  "url",
  "path",
  "version",
  "schema_version",
  "level",
  "direction",
  "purpose",
  "visibility",
  "review_status",
  "media_type",
  "requires_extensions",
  "variation_of",
  "contributed_at",
  "expression",
  "role",
  "scheme",
  "basis",
  "report",
]);

/** A manifest's ``metadata.lessons`` names lesson files: a download list,
 *  not prose. */
const MANIFEST_SKIPPED = new Set(["/metadata/lessons"]);

/** One JSON Pointer reference token (RFC 6901: ``~`` and ``/`` escaped). */
const pointerToken = (key: string): string => key.replace(/~/g, "~0").replace(/\//g, "~1");

/** Every visible string of ``node`` with its JSON Pointer, in document
 *  order. ``ancestors`` keeps a cyclic object from looping forever. */
function* visibleTexts(
  node: unknown,
  pointer: string,
  skipped: ReadonlySet<string>,
  ancestors: Set<object> = new Set(),
): Generator<[pointer: string, text: string]> {
  if (skipped.has(pointer)) return;
  if (typeof node === "string") {
    yield [pointer, node];
    return;
  }
  if (typeof node !== "object" || node === null || ancestors.has(node)) return;
  ancestors.add(node);
  if (Array.isArray(node)) {
    for (let index = 0; index < node.length; index++) {
      yield* visibleTexts(node[index], `${pointer}/${index}`, skipped, ancestors);
    }
  } else {
    for (const [key, value] of Object.entries(node)) {
      if (NOT_VISIBLE.has(key)) continue;
      yield* visibleTexts(value, `${pointer}/${pointerToken(key)}`, skipped, ancestors);
    }
  }
  ancestors.delete(node);
}

/** The distinct provenance matches of one text, in order of appearance. */
function provenanceMatches(text: string): string[] {
  const found = PROVENANCE_PATTERNS.flatMap((pattern) =>
    [...text.matchAll(pattern)].map((match) => ({ at: match.index, text: match[0] })),
  );
  found.sort((left, right) => left.at - right.at);
  return [...new Set(found.map((match) => match.text))];
}

/** ``W-DEVELOPMENT-PROVENANCE`` for every visible string of a document. */
function provenanceIssues(document: unknown, skipped: ReadonlySet<string>): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const [pointer, text] of visibleTexts(document, "", skipped)) {
    const matches = provenanceMatches(text);
    if (matches.length === 0) continue;
    const field = pointer.slice(pointer.lastIndexOf("/") + 1);
    issues.push(
      warn(
        "W-DEVELOPMENT-PROVENANCE",
        pointer,
        `'${field}' carries a note for the authors (${matches.map((match) => `'${match}'`).join(", ")}): ` +
          "a phase, version, ticket or issue reference means nothing to a learner, so take it out of the text",
        "development-provenance",
        { matches },
      ),
    );
  }
  return issues;
}

/** ``W-DEVELOPMENT-PROVENANCE`` over a lesson's visible text. */
export function lessonProvenanceIssues(lesson: unknown): ValidationIssue[] {
  return provenanceIssues(lesson, new Set());
}

/** ``W-DEVELOPMENT-PROVENANCE`` over a manifest's visible text, without its
 *  ``metadata.lessons`` file list. */
export function manifestProvenanceIssues(manifest: unknown): ValidationIssue[] {
  return provenanceIssues(manifest, MANIFEST_SKIPPED);
}

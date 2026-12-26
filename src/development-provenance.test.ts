import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";

import { validateLessonRules, validateManifestRules } from "./rules.js";
import type { Lesson } from "./types/lesson-schema.generated.js";
import { validateLesson, validateManifest, type ValidationIssue } from "./validate.js";

/**
 * W-DEVELOPMENT-PROVENANCE (engine#284). Written RED-first.
 *
 * Notes for the authors reached text a learner reads: "Cloze: avoir vs être
 * (Phase 52H / v1.35.0)" as a step title in four lessons
 * (adaptive-learner-content#258), and 17 hits in set and lesson descriptions
 * across the fleet ("schema v1.3", "I18N-11, EXP-027", "Issue #21"). The
 * patterns are the ones a measurement over 726 files of 10 content
 * repositories found only provenance with (2026-12-26): "(Phase NN",
 * "vX.Y[.Z]", ticket ids, "#NN" and "repo#NN". Shapes that also found
 * content (a bare "1.30.2", "Phase 3" without the parenthesis, commit
 * hashes, repository paths, branch names, "*.json") are not reported.
 *
 * One warning per text field, at that field, so a repository can accept a
 * single hit through its quality state; there is no exemption marker.
 */

const RULE = "W-DEVELOPMENT-PROVENANCE";

const provenance = (issues: readonly ValidationIssue[]): ValidationIssue[] =>
  issues.filter((issue) => issue.id === RULE);

const lessonWith = (overrides: Record<string, unknown> = {}, stepTitle = "Einstieg"): Record<string, unknown> => ({
  id: "04-etre-avoir",
  title: "Être und avoir",
  steps: [{ id: "s1", type: "theory", title: stepTitle, body: "Der Text der Lektion." }],
  cards: [],
  ...overrides,
});

const lessonWarnings = (lesson: Record<string, unknown>): ValidationIssue[] =>
  provenance(validateLesson(lesson).warnings);

const manifestWith = (setOverrides: Record<string, unknown> = {}, rootOverrides: Record<string, unknown> = {}) => ({
  name: "Repo",
  sets: [
    {
      id: "fr-a1-from-de",
      title: "Französisch A1",
      target_language: "fr",
      source_language: "de",
      level: "A1",
      version: "1.0.0",
      lesson_count: 2,
      ...setOverrides,
    },
  ],
  ...rootOverrides,
});

const manifestWarnings = (manifest: Record<string, unknown>): ValidationIssue[] =>
  provenance(validateManifest(manifest).warnings);

describe("W-DEVELOPMENT-PROVENANCE: the case of adaptive-learner-content#258", () => {
  it.each([
    "Cloze: avoir vs être (Phase 52H / v1.35.0)",
    "Cloze: identity → ser (Phase 52H / v1.35.0)",
    "Cloze: indefinite article (Phase 52H / v1.35.0)",
  ])("reports the step title %j with both markers", (title) => {
    const issues = lessonWarnings(lessonWith({}, title));
    expect(issues).toHaveLength(1);
    expect(issues[0]!.path).toBe("/steps/0/title");
    expect(issues[0]!.severity).toBe("warning");
    expect(issues[0]!.params).toEqual({ matches: ["(Phase 52H", "v1.35.0"] });
    expect(issues[0]!.message).toContain("(Phase 52H");
  });
});

describe("W-DEVELOPMENT-PROVENANCE: each kept pattern", () => {
  it.each([
    ["a phase in parentheses", "Übung (Phase 61)", "(Phase 61"],
    ["a phase with a letter", "Übung (Phase 52H / Teil 2)", "(Phase 52H"],
    ["a two-part version", "Erklärungen auf Deutsch (schema v1.3).", "v1.3"],
    ["a three-part version", "Neu in v1.35.0.", "v1.35.0"],
    ["an EXP ticket id", "Ein Set (EXP-027 §1).", "EXP-027"],
    ["an I18N ticket id", "English for Hindi speakers (I18N-11).", "I18N-11"],
    ["an issue number", "Hintergrund und Messung: Issue #21.", "#21"],
    ["a parenthesized PR number", "Ein Set (#3827).", "#3827"],
    ["a repository issue", "Siehe engine#254.", "engine#254"],
    ["a dotted repository issue", "Siehe adaptive-learner-content#258.", "adaptive-learner-content#258"],
  ])("reports %s", (_label, text, match) => {
    const issues = lessonWarnings(lessonWith({ description: text }));
    expect(issues).toHaveLength(1);
    expect(issues[0]!.path).toBe("/description");
    expect(issues[0]!.params).toEqual({ matches: [match] });
  });
});

describe("W-DEVELOPMENT-PROVENANCE: shapes that are content stay silent", () => {
  it.each([
    ["a phase without parentheses", "In Phase 3 drohen Infektionskrankheiten."],
    ["a bare tool version", "Die Zahlen stammen aus einem Lauf mit PIT 1.30.2."],
    ["an operating system version", "Ubuntu 26.04.1 auf vier Kernen."],
    ["an IP address", "Eine Adresse wie 192.168.0.1."],
    ["a commit hash", "Der Ausschnitt zeigt den Stand davor, Commit bae66b9."],
    ["a repository path", "Nur Dateien unter src/test/java."],
    ["a branch name", "Erstelle den Zweig fix/login-timeout."],
    ["a JSON file name", "Die Datei settings.json enthält die Einstellungen."],
    ["a one-digit number sign", "Platz #1 der Liste."],
    ["a programming language", "C# und F# sind .NET-Sprachen."],
    ["a character reference", "Das Zeichen &#123; ist eine Klammer."],
    ["a version glued to a word", "Level Lv1.2 erreicht."],
    ["a CEFR level", "Setzt das A1-Wissen voraus (B1-Niveau)."],
    ["a lower-case ticket shape", "Die Norm iso-8601 legt das Datum fest."],
  ])("does not report %s", (_label, text) => {
    expect(lessonWarnings(lessonWith({ description: text }))).toEqual([]);
  });
});

describe("W-DEVELOPMENT-PROVENANCE: where it looks in a lesson", () => {
  it("reports one warning per field, each at its field, in document order", () => {
    const lesson = {
      id: "06-pronombres-od",
      title: "Pronomen",
      description: "Erklärungen auf Deutsch, schema v1.3.",
      steps: [
        { id: "s1", type: "theory", title: "Einstieg (Phase 52H)", body: "Neu seit v1.35.0 und laut #21." },
      ],
      cards: [],
    };
    const issues = lessonWarnings(lesson);
    expect(issues.map((issue) => [issue.path, issue.params])).toEqual([
      ["/description", { matches: ["v1.3"] }],
      ["/steps/0/title", { matches: ["(Phase 52H"] }],
      ["/steps/0/body", { matches: ["v1.35.0", "#21"] }],
    ]);
  });

  it("names a repeated match once", () => {
    const issues = lessonWarnings(lessonWith({ description: "v1.3 hier, v1.3 dort." }));
    expect(issues[0]!.params).toEqual({ matches: ["v1.3"] });
  });

  it("reads exercise text and card text", () => {
    const lesson = lessonWith({
      steps: [
        {
          id: "s1",
          type: "exercise",
          exercise: {
            id: "e1",
            type: "multiple_choice",
            prompt: "Welche Form passt? (Phase 52H)",
            options: [
              { text: "suis", correct: true },
              { text: "ai (v1.2)" },
            ],
          },
        },
      ],
      cards: [{ id: "c1", front: "être", back: "sein (EXP-027)" }],
    });
    expect(lessonWarnings(lesson).map((issue) => issue.path)).toEqual([
      "/steps/0/exercise/prompt",
      "/steps/0/exercise/options/1/text",
      "/cards/0/back",
    ]);
  });

  it("does not read identities, references and machine fields", () => {
    const lesson = lessonWith({
      steps: [
        {
          id: "s1",
          type: "theory",
          title: "Einstieg",
          body: "Der Text.",
          example_url: "https://example.org/notes#12",
        },
      ],
      cards: [{ id: "c1", front: "être", back: "sein", tags: ["v1.3", "EXP-027"] }],
    });
    expect(lessonWarnings(lesson)).toEqual([]);
  });

  it("is part of validateLessonRules as well", () => {
    const lesson = lessonWith({ description: "schema v1.3" }) as unknown as Lesson;
    expect(provenance(validateLessonRules(lesson).warnings).map((issue) => issue.path)).toEqual(["/description"]);
  });

  it("is a warning: the lesson stays valid", () => {
    const result = validateLesson(lessonWith({}, "Cloze (Phase 52H / v1.35.0)"));
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });
});

describe("W-DEVELOPMENT-PROVENANCE: where it looks in a manifest", () => {
  it("reports a set description (the measured fleet case)", () => {
    const issues = manifestWarnings(manifestWith({ description: "Erklärungen auf Deutsch (schema v1.3)." }));
    expect(issues.map((issue) => [issue.path, issue.params])).toEqual([["/sets/0/description", { matches: ["v1.3"] }]]);
  });

  it("reports the ticket ids of one description in one warning", () => {
    const issues = manifestWarnings(
      manifestWith({ description: "English set for Hindi speakers (I18N-11, EXP-027 §1; 10 lessons)." }),
    );
    expect(issues.map((issue) => issue.params)).toEqual([{ matches: ["I18N-11", "EXP-027"] }]);
  });

  it("reports the repository's own name and description", () => {
    const issues = manifestWarnings(manifestWith({}, { name: "Inhalte (Phase 61)", description: "Siehe #21." }));
    expect(issues.map((issue) => issue.path)).toEqual(["/name", "/description"]);
  });

  it("reports a set title", () => {
    expect(manifestWarnings(manifestWith({ title: "Französisch A1 (v1.2)" })).map((issue) => issue.path)).toEqual([
      "/sets/0/title",
    ]);
  });

  it("does not read the lesson file list or the set's machine fields", () => {
    const manifest = manifestWith(
      { version: "1.3.0", path: "sets/de/fr-a1", tags: ["v1.3"] },
      { metadata: { lessons: ["01-v1.2-intro.json", "02-i18n-11.json"] } },
    );
    expect(manifestWarnings(manifest)).toEqual([]);
  });

  it("is part of validateManifestRules as well", () => {
    const issues = provenance(validateManifestRules(manifestWith({ description: "Siehe engine#254." })).warnings);
    expect(issues.map((issue) => issue.path)).toEqual(["/sets/0/description"]);
  });

  it("is a warning: the manifest stays valid", () => {
    const result = validateManifest(manifestWith({ description: "schema v1.3" }));
    expect(result.valid).toBe(true);
  });
});

describe("W-DEVELOPMENT-PROVENANCE: the engine's own fixtures", () => {
  const fixtureDir = new URL("./__fixtures__/", import.meta.url);
  const readJson = (url: URL): Record<string, unknown> => JSON.parse(readFileSync(fileURLToPath(url), "utf8"));
  const lessonFiles = (dir: string): URL[] =>
    readdirSync(fileURLToPath(new URL(dir, fixtureDir)))
      .filter((name) => name.endsWith(".json"))
      .map((name) => new URL(`${dir}${name}`, fixtureDir));
  /** A developer fixture whose title and description name the schema
   *  versions it exercises: the rule's shape, found in the engine's own
   *  tree by the rule's first run. A fixture for schema features may keep
   *  that; a lesson for learners may not. */
  const SCHEMA_FIXTURE = "lessons/with-examples.json";
  const nameOf = (url: URL): string => url.pathname.split("/").slice(-2).join("/");
  const cleanFiles = [...lessonFiles("lessons/"), ...lessonFiles("conformance/")].filter(
    (url) => nameOf(url) !== SCHEMA_FIXTURE,
  );

  it("finds lessons to read (the scan is not blind)", () => {
    expect(cleanFiles.length).toBeGreaterThan(10);
  });

  it.each(cleanFiles.map((url) => [nameOf(url), url]))("reports nothing in %s", (_name, url) => {
    expect(lessonWarnings(readJson(url as URL))).toEqual([]);
  });

  it(`reports the schema versions named in ${SCHEMA_FIXTURE}`, () => {
    const issues = lessonWarnings(readJson(new URL(SCHEMA_FIXTURE, fixtureDir)));
    expect(issues.map((issue) => [issue.path, issue.params])).toEqual([
      ["/title", { matches: ["v1.5"] }],
      ["/description", { matches: ["v1.5", "v1.4"] }],
    ]);
  });

  it("reports nothing in the round-trip manifest", () => {
    const manifest = parseYaml(readFileSync(fileURLToPath(new URL("manifest.yaml", fixtureDir)), "utf8"));
    expect(manifestWarnings(manifest)).toEqual([]);
  });
});

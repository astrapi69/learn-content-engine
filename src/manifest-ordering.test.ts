import { describe, it, expect } from "vitest";

import { validateManifest, type ValidationResult } from "./validate.js";

/**
 * #291: a set manifest's `metadata.lessons` is the set's display order, so
 * `validateManifest` does not judge its order.
 *
 * engine#110 had given the ordering check a carrier here: it ran
 * `lessonIdOrderingIssues` over the `metadata.lessons` list, under the
 * engine#106 contract that the display order is the lexicographic sort of the
 * ids and the list only steers download. The reference consumer never
 * followed that contract (it shows the declared order and sorts only the
 * rest), and the owner decided on 2026-12-26 that the declared order is the
 * contract. The lexicographic order is the fallback for lessons the list does
 * not name and for sets without a list; a manifest has no such lessons to
 * judge, so every shape below, warned before, is silent now.
 */

const ORDER_CODES = ["W-SET-ORDER-MIXED-PREFIX", "W-SET-ORDER-PREFIX-WIDTH", "W-SET-ORDER-NUMERIC"];

const setManifestWith = (lessons: unknown): Record<string, unknown> => ({
  schema_version: "1.3",
  name: "Probe set",
  sets: [
    {
      id: "probe-set",
      title: "Probe",
      target_language: "fr",
      level: "A1",
      version: "1.0.0",
      lesson_count: 3,
    },
  ],
  metadata: lessons === undefined ? { author: "A" } : { author: "A", lessons },
});

const orderWarnings = (validation: ValidationResult): string[] =>
  validation.warnings.filter((issue) => ORDER_CODES.includes(issue.id)).map((issue) => issue.id);

describe("validateManifest - metadata.lessons is the declared order (#291)", () => {
  it.each([
    ["the numeric divergence (the engine#106 damage case)", ["kapitel-1.json", "kapitel-10.json", "kapitel-2.json"]],
    ["mixed NN- prefixes", ["01-a.json", "b.json", "03-c.json"]],
    ["mixed prefix widths", ["1-a.json", "10-b.json"]],
    ["non-string entries beside a divergence", [42, "kapitel-1.json", null, "kapitel-10.json", "kapitel-2.json"]],
    ["entries without the .json suffix", ["kapitel-1", "kapitel-10", "kapitel-2"]],
  ])("does not judge the order of the list: %s", (_label, lessons) => {
    const validation = validateManifest(setManifestWith(lessons));
    expect(validation.valid).toBe(true);
    expect(orderWarnings(validation)).toEqual([]);
  });

  it("a cleanly zero-padded list stays silent", () => {
    const validation = validateManifest(setManifestWith(["01-a.json", "02-b.json", "10-j.json"]));
    expect(validation.valid).toBe(true);
    expect(orderWarnings(validation)).toEqual([]);
  });

  it("edge: absent metadata.lessons, a single lesson, and an empty list stay silent", () => {
    for (const lessons of [undefined, [], ["01-only.json"]]) {
      const validation = validateManifest(setManifestWith(lessons));
      expect(validation.valid).toBe(true);
      expect(orderWarnings(validation)).toEqual([]);
    }
  });
});

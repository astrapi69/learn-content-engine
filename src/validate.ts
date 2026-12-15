/**
 * Schema validation + author lints against the bundled canonical artifacts.
 *
 * ``parse`` stays permissive (JSON.parse + spread); validation is an EXPLICIT,
 * opt-in step the consumer runs when it wants the format contract enforced.
 *
 * Layers (field validation before the cross-field validators, matching the
 * pipeline of adaptive-learner, the reference consumer), plus a non-blocking
 * author-lint layer on top:
 *   1. STRUCTURAL - ajv against the bundled ``schema/lesson.schema.json``
 *      (draft 2020-12, STRICT: ``additionalProperties: false`` everywhere).
 *   2. SEMANTIC (errors) - cross-field rules the JSON-Schema cannot express,
 *      mirroring the reference consumer's validators (per-type required
 *      fields, cloze marker/blank count, multiselect disjointness, picture
 *      "exactly one correct", referential integrity).
 *   3. AUTHOR LINTS (warnings) - never block (``valid`` stays errors-only), but
 *      catch common authoring mistakes early (unused cards, ambiguous matching,
 *      duplicate word tiles, answer-as-distractor, length-revealing hints, a
 *      prompt that repeats the sentence or the step title).
 *
 * Every issue carries a stable ``id``, a ``severity``, and a ``docAnchor`` so
 * the message is actionable and a thin downstream validator can mirror the rule
 * without drifting. The rule catalog lives in ``docs/lesson-format.md``.
 */

import type { ErrorObject } from "ajv";

import type { ExtensionRegistry } from "./extensions.js";
import { err, type ValidationIssue, type ValidationResult } from "./issues.js";
import { normalizeManifestAliases, validateLessonRules, validateManifestRules } from "./rules.js";
import { validateLessonStructure, validateManifestStructure } from "./schema-validators.generated.js";
import type { Lesson } from "./types/lesson-schema.generated.js";

export type { ValidationIssue, ValidationParams, ValidationParamValue, ValidationResult, ValidationSeverity } from "./issues.js";
export { warn } from "./issues.js";
export { validateManifestPair } from "./manifest-pair.js";
export { unusedCardIds } from "./rules.js";

// The structural validators (validateLessonStructure,
// validateManifestStructure) are precompiled at build time with ajv's
// standalone code generation (engine#261): the core bundle ships the
// validation functions, not the ajv compiler, and no call pays a compilation.
// Same options as the run-time compilation they replace (allErrors,
// strict:false), built from the same annotation-free schemas as
// schemas.generated.ts (scripts/generate-schema-validators.mjs).

/** Map ajv's error objects to error issues, naming the offending key for
 *  ``additionalProperties`` rejections so the message is actionable. */
function toStructuralIssues(errors: ErrorObject[]): ValidationIssue[] {
  return errors.map((error) => {
    const params = error.params as { additionalProperty?: unknown };
    const path = error.instancePath || "/";
    if (typeof params.additionalProperty === "string") {
      return err("E-UNKNOWN-FIELD", path, `${error.message} (${params.additionalProperty})`, "rule-catalog", {
        field: params.additionalProperty,
      });
    }
    return err("E-SCHEMA", path, `${error.message}`, "rule-catalog");
  });
}

/**
 * Validate a lesson against the bundled canonical schema, the semantic
 * cross-field rules, and the author lints. Returns ``{ valid, errors, warnings
 * }``; ``valid`` is errors-only (warnings never block). Does not throw.
 *
 * ``options.extensions`` registers ``ext:`` exercise-type extensions. Without
 * it, an ``ext:`` exercise that a lesson declares is refused (E-EXT-UNSUPPORTED);
 * CORE content (no ``ext:`` types) validates identically regardless of the
 * registry. ``options.sourceLanguage`` is the source language of the set the
 * lesson belongs to, for the card-back script lint (``W-CARD-BACK-SCRIPT``);
 * a lesson that declares its own ``source_language`` keeps it.
 */
export function validateLesson(
  input: unknown,
  options: { extensions?: ExtensionRegistry; sourceLanguage?: string; assetExists?: (src: string) => boolean } = {},
): ValidationResult {
  const structural = validateLessonStructure;
  if (!structural(input)) {
    return { valid: false, errors: toStructuralIssues(structural.errors as ErrorObject[]), warnings: [] };
  }
  const lesson = input as Lesson;
  const result = validateLessonRules(lesson, options);
  // Repo-level asset existence check for picture_choice images (#282).
  // Only runs when an assetExists callback is provided; single-lesson
  // validation (no callback) keeps working unchanged.
  if (options.assetExists) {
    for (const issue of checkAssetIssues(lesson, options.assetExists)) {
      if (issue.severity === "error") result.errors.push(issue);
      else result.warnings.push(issue);
    }
    result.valid = result.errors.length === 0;
  }
  return result;
}

/** Repo-level check: picture_choice image ``src`` values must resolve to an
 *  existing file, as proved by the ``assetExists`` callback. Single-lesson
 *  validation (no callback) skips this. #282 */
function checkAssetIssues(lesson: Lesson, assetExists: (src: string) => boolean): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const [stepIndex, step] of lesson.steps.entries()) {
    const exercise = step.exercise;
    if (!exercise || exercise.type !== "picture_choice") continue;
    const images = exercise.images;
    if (!images) continue;
    for (const [imgIndex, image] of images.entries()) {
      const src = image.src;
      if (!src || src.startsWith("data:") || src.startsWith("/") || /^[a-zA-Z]:\\/.test(src)) continue;
      if (!assetExists(src)) {
        issues.push(
          err(
            "E-ASSET-MISSING",
            `/steps/${stepIndex}/exercise/images/${imgIndex}/src`,
            `PICTURE_CHOICE image src '${src}' does not exist in the set directory`,
            "picture_choice",
            { path: src },
          ),
        );
      }
    }
  }
  return issues;
}

/**
 * Validate a raw parsed manifest against the bundled
 * ``content-manifest.schema.json`` (strict), after normalizing the legacy
 * ``language`` alias. Returns ``{ valid, errors, warnings }``; does not throw.
 */
export function validateManifest(input: unknown): ValidationResult {
  const normalized = normalizeManifestAliases(input);
  const structural = validateManifestStructure;
  if (!structural(normalized)) {
    return { valid: false, errors: toStructuralIssues(structural.errors as ErrorObject[]), warnings: [] };
  }
  return validateManifestRules(normalized);
}

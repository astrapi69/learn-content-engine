/**
 * learn-content-engine — framework-agnostic content parse/transform engine.
 *
 * Public API: the source→canonical boundary. A **source adapter**
 * turns raw content (today: a single-JSON lesson) into the canonical internal
 * lesson object ({@link ContentLesson}); the manifest transform projects a raw
 * ``manifest.yaml`` set into a canonical {@link ContentSetEntry}.
 *
 * The library is framework-agnostic: no fetch, no database, no UI. The
 * consumer supplies the raw bytes + set context and keeps network/persistence.
 */

// --- Engine: parse / transform + adapter surface ---------------------------
export {
  asContentSetBook,
  asContentSetEntry,
  inheritFromRootEntry,
  ROOT_OWNED_SET_FIELDS,
  resolveSetEntry,
  parseLesson,
  parseManifest,
  resolveLanguagePair,
  setBasePath,
  singleJsonLessonAdapter,
} from "./content-engine.js";

// --- Conformance: explicit schema validation against the bundled artifact ---
export { validateLesson, validateManifest, validateManifestPair } from "./validate.js";
export { QUALITY_MAXIMUMS, QUALITY_MINIMUMS, validateLessonQuality } from "./quality.js";
export { RENAMED_RULE_IDS, currentRuleId } from "./rule-ids.js";
export { resolveExerciseVariables } from "./resolve-variables.js";
export type { ResolveExerciseVariablesOptions, ResolvedExerciseVariables } from "./resolve-variables.js";
export { evaluateExpression } from "./variables.js";
export { gradeFor } from "./grade-for.js";
export type { EvaluationOutcome } from "./grade-for.js";
export { collectStableIds } from "./stable-ids.js";
export {
  CEFR_LEVELS,
  KNOWN_CONTENT_DOMAINS,
  LEVEL_NONE,
  isKnownContentDomain,
  isKnownLevel,
} from "./content-domains.js";
export {
  buildStableIdInventory,
  compareStableIdInventories,
  formatStabilityResult,
  isBaseCredible,
  stableIdDeclarations,
} from "./stable-id-stability.js";
export type {
  StabilityResult,
  StabilityViolation,
  StableIdElement,
  StableIdInventory,
} from "./stable-id-stability.js";
export { TYPE_MIGRATIONS, isAllowedTypeMigration } from "./type-migrations.js";
export type { TypeMigration } from "./type-migrations.js";
export {
  computeStableIdCoverage,
  formatCoverageResult,
  gateStableIdCoverage,
} from "./stable-id-coverage.js";
export type {
  CoverageFailure,
  CoverageSet,
  CoverageVerdict,
  StableIdCoverage,
} from "./stable-id-coverage.js";
export type { StableIdDuplicate, StableIdReport } from "./stable-ids.js";
export { lessonDisplayOrder, lessonIdOrderingIssues } from "./set-ordering.js";
export type { ValidationIssue, ValidationParams, ValidationParamValue, ValidationResult, ValidationSeverity } from "./validate.js";

// --- Extension exercise types (schema 1.7): the registry contract ------------
export type { ExerciseExtension, ExtensionRegistry } from "./extensions.js";

export type {
  LessonSetContext,
  LessonSourceAdapter,
  ParsedManifest,
  ParsedSet,
  ParsedSetAsset,
  ParsedSetBook,
} from "./content-engine.js";

// --- Canonical types -------------------------------------------------------
export type {
  ContentCardMediaType,
  ContentExerciseDirection,
  ContentLesson,
  ContentLessonCard,
  ContentLessonCardTokenRole,
  ContentLessonCardTokenRoleName,
  ContentLessonClozeBlank,
  ContentLessonExercise,
  ContentLessonInlineExample,
  ContentLessonResource,
  ContentLessonStep,
  ContentSetBook,
  ContentSetEntry,
  ContentSetSource,
  SetAttribution,
  SetReviewStatus,
  SetStatus,
  SetVisibility,
} from "./types/index.js";

// Underlying generated schema element types.
export type {
  Card,
  CardTokenRole,
  ClozeBlank,
  Direction,
  Exercise,
  ExerciseType,
  InlineExample,
  Lesson,
  LessonPurpose,
  LessonResource,
  LessonStep,
  MediaType,
  Pair,
  PictureImage,
  StepType,
  TokenRole,
} from "./types/index.js";

/**
 * GENERATED from schema/lesson.schema.json via
 * scripts/generate-lesson-types.mjs. DO NOT EDIT.
 *
 * This engine is the canonical source of the lesson schema. These types are
 * derived from schema/lesson.schema.json; edit the schema, then run
 * `make sync-types`.
 */

/**
 * Optional relative path inside ``assets/`` for TTS-recorded pronunciation. The voice plugin already supports playback (v1.18.0).
 */
export type Audio = string | null;
/**
 * What the learner is being TAUGHT to recall. Typically the translation / definition / answer (e.g. 'Hello').
 */
export type Back = string;
/**
 * Highlighter language hint for ``code_snippet`` ('python', 'javascript', 'sql', 'excel', ...). Free string; the viewer maps unknown values to plain text.
 */
export type CodeLanguage = string | null;
/**
 * Optional code / formula the card teaches (e.g. a Python snippet or an Excel formula). Rendered as a monospace, syntax-highlighted block in the viewer.
 */
export type CodeSnippet = string | null;
/**
 * Optional 1-5 difficulty scale (1 = easiest).
 */
export type Difficulty = number | null;
/**
 * What ``code_snippet`` produces, shown in an 'Output:' block.
 */
export type ExpectedOutput = string | null;
/**
 * What the learner sees first. Typically the target-language term (e.g. 'Bonjour').
 */
export type Front = string;
/**
 * Progressive hint, revealed on request during an exercise.
 */
export type Hint = string | null;
/**
 * Slug-safe id. Unique within the parent lesson. SRS reviews this id, not the surface term.
 */
export type Id = string;
/**
 * engine#90 - schema 1.9 (additive). Author-owned, version-stable identity for progress/SRS joins: once published it NEVER changes, set-wide unique (cross-lesson uniqueness is checked by the repo gate via collectStableIds; the schema sees one document). Opaque mint-once value (lowercase slug, 8-64 chars), NOT derived from content, so answer-text fixes do not move it. Optional: pre-1.9 content validates unchanged. SCOPE: this closes orphaning by slug rename or position shift on the exercise/card level; it does NOT close the element-level case (an answer correction inside a surviving exercise still moves the content-derived element key, engine#91). COMPAT NOTE (engine#105): this pattern predates $defs/SlugId and is deliberately NOT tightened - stable_ids are immutable once published, so the underscore stays allowed here even though SlugId forbids it. For NEW mints prefer the stricter SlugId shape (hyphens only); the bundled mint-stable-ids minter already emits only [a-z0-9-].
 */
export type StableId = string | null;
/**
 * Optional relative path inside the set's ``assets/`` directory ('assets/img/bonjour.png'). Resolved by the asset loader.
 */
export type Image = string | null;
/**
 * Card content kind: 'text' (default when null), 'code', 'formula', or 'diagram'. Drives code-aware rendering + exercise input (monospace editor for code/formula). EXP-039: a closed ``Literal`` so the generated JSON-Schema / TS types carry the exact union (was a free ``str`` gated by a runtime validator).
 */
export type MediaType = ("text" | "code" | "formula" | "diagram") | null;
/**
 * Optional Markdown footnote shown after the user answers. Pronunciation tips, etymology, false-friend warnings - anything that helps long-term retention.
 */
export type Notes = string | null;
/**
 * Slug id: lowercase Unicode letters and digits in hyphen-separated runs (no leading/trailing/double hyphen, no underscore, no uppercase, no whitespace). The reference consumer (adaptive-learner) applies the same pattern when it imports a lesson file, so the engine rejects a failing id up front instead of leaving it to a later refusal (engine#105).
 */
export type SlugId = string;
/**
 * Tags for SRS filtering ('greeting', 'verb-present', 'irregular'). Each tag must match $defs/SlugId, the rule ids follow (engine#108, enforced by the schema since 1.11, after the published corpus was cleaned).
 */
export type Tags = SlugId[];
/**
 * Phase 52I / v1.35.0 / P-130. Optional list of ``{token, role}`` annotations on the card's ``front``. The cloze generator (52E) uses these to pick a semantically-meaningful blank when available; absent annotations fall through to a position-based heuristic so old content keeps working unchanged.
 */
export type TokenRoles = CardTokenRole[] | null;
/**
 * Grammatical role of this token in the card.
 */
export type TokenRole = "article" | "verb" | "noun" | "adjective" | "preposition" | "gender_marker" | "tense_marker";
/**
 * Verbatim slice of the card's ``front``. The generator matches this against the wrong-answer key recorded by the SRS layer.
 */
export type Token = string;
/**
 * Every card the lesson teaches.
 */
export type Cards = Card[];
/**
 * ISO-8601 timestamp the lesson was contributed.
 */
export type ContributedAt = string | null;
/**
 * Phase 64C-2 / schema 1.3 (additive). Optional author credit set when the learner opts in while sharing. Shown as a subtle viewer credit line + in the GitHub submission.
 */
export type ContributedBy = string | null;
/**
 * Optional 1-2 sentence summary.
 */
export type Description = string | null;
/**
 * Optional content domain (schema v1.3). Mirrors the parent set's ``domain`` ('language' default, or 'psychology' / 'programming' / ...). Absent on language lessons; the parent set is authoritative.
 */
export type Domain = string | null;
/**
 * Rough wall-clock estimate. Surfaced in the Set Browser so the user can pick a lesson that fits the time they have. Above the quality maximum (``maxEstimatedMinutes`` in ``quality-rules.json``) the quality check asks for a ``length_justification``.
 */
export type EstimatedMinutes = number;
/**
 * Slug id: lowercase Unicode letters and digits in hyphen-separated runs (no leading/trailing/double hyphen, no underscore, no uppercase, no whitespace). The reference consumer (adaptive-learner) applies the same pattern when it imports a lesson file, so the engine rejects a failing id up front instead of leaving it to a later refusal (engine#105).
 */
export type SlugId1 = string;
/**
 * Why the lesson is longer than the quality maximum (``maxEstimatedMinutes`` in ``quality-rules.json``) and stays one unit, for example a dialogue that cannot be split without losing its end. Without it, or with only whitespace, the quality check reports ``E-QUALITY-LENGTH`` for a lesson whose ``estimated_minutes`` is above the maximum. Read by the quality check (``validateLessonQuality``), never by ``validateLesson``: it does not change whether a lesson is valid.
 */
export type LengthJustification = string | null;
/**
 * What the lesson is for (schema 1.17, engine#185). ``practice`` (the default when absent): a lesson that teaches and drills; every quality minimum applies. ``bridge``: an opening, a part divider, an interlude or a closing that carries theory and leads over, without an assessment intent; no minimum number of exercises or exercise types (schema 1.18). ``quiz``: a check of what was taught, often in one exercise type; no minimum number of exercise types. Read by the quality check (``validateLessonQuality``), never by ``validateLesson``: it does not change whether a lesson is valid.
 */
export type LessonPurpose = "practice" | "bridge" | "quiz";
/**
 * Extensions this lesson needs, each ``ext:<vendor>-<name>@<major>`` (e.g. ``ext:acme-ordering@1``). A consumer that has not registered a declared extension refuses the lesson loudly (E-EXT-UNSUPPORTED) rather than mis-rendering. Absent / empty on core lessons; additive, so pre-1.7 content validates unchanged.
 */
export type RequiresExtensions = string[];
/**
 * EXP-029 / MED-05 (additive). Optional lesson-specific supplementary media (videos / podcasts / articles), surfaced in the 'Vertiefe das Thema' section after the lesson summary.
 */
export type Resources = LessonResource[] | null;
export type Author = string | null;
export type Description1 = string | null;
export type Duration = string | null;
export type Free = boolean | null;
export type Language = string | null;
export type Level = string | null;
export type Partnership = boolean | null;
export type Tags1 = string[] | null;
/**
 * Human-readable title shown in the media list.
 */
export type Title = string;
/**
 * Resource kind ('video', 'podcast', 'article', ...).
 */
export type Type = string;
/**
 * Link to the resource.
 */
export type Url = string;
/**
 * Optional BCP-47 code of the language the learner already speaks (the language the card ``back`` / notes / theory are written in). Absent on pre-v1.2 lessons.
 */
export type SourceLanguage = string | null;
/**
 * THEORY: Markdown content. Rendered by the same react-markdown pipeline the help system uses.
 */
export type Body = string | null;
/**
 * Optional display text for the example link. The viewer falls back to a localized 'View example' label when empty.
 */
export type ExampleLabel = string | null;
/**
 * Optional URL to an external example that illustrates the theory (article / video / interactive visualisation). Rendered as a link button under a THEORY step's content (schema v1.4, additive). Must be an http(s) URL.
 */
export type ExampleUrl = string | null;
/**
 * THEORY: optional inline worked examples rendered under the step body (schema v1.5, additive). DISTINCT from ``example_url``: that links OUT to an external illustration, ``examples`` carries the example content INLINE (a sample sentence, or a syntax-highlighted code snippet - see ``InlineExample.language``). The two may coexist on one step. Additive + optional; steps without ``examples`` validate unchanged.
 */
export type Examples = InlineExample[] | null;
/**
 * The example's content. Plain text (e.g. a sample sentence) when ``language`` is absent; source code in ``language`` when it is set.
 */
export type Content = string;
/**
 * Optional highlighter language hint ('jsx', 'python', 'sql', ...). When set, ``content`` is rendered as a syntax-highlighted code block; when null, ``content`` is plain text. Free string; the viewer maps unknown values to plain text (same convention as ``Card.code_language``).
 */
export type Language1 = string | null;
/**
 * Optional short heading shown above the example.
 */
export type Title1 = string | null;
/**
 * FREE_TEXT: list of accepted answers. Exact-match first, Levenshtein-tolerant fallback in the renderer; case is not an error unless ``case_sensitive`` is true. The first entry is the canonical answer shown after a wrong attempt. CLOZE ``multiselect`` (#1195) reuses this field with a mode-specific meaning: EVERY entry is a correct option (not just the first), rendered as a checkbox group with ``distractors`` and graded by exact-set match; the two lists must be disjoint.
 */
export type Accept = string[] | null;
/**
 * WORD_TILES: optional list of accepted tile-index orderings (each is a permutation of [0..len-1]). If omitted, only the canonical order in ``tiles`` is accepted.
 */
export type AcceptOrderings = number[][] | null;
/**
 * CLOZE: per-marker metadata in left-to-right order. ``len(blanks) == sentence.count('___')`` enforced at validation time. Phase 52D / v1.35.0. Not used in ``multiselect`` mode (#1195).
 */
export type Blanks = ClozeBlank[] | null;
/**
 * Accepted answers for this blank. First entry is the canonical (shown after a wrong attempt). Same shape as FREE_TEXT.accept.
 */
export type Accept1 = string[];
/**
 * Optional per-blank hint. Surfaced inline next to this specific blank, not lesson-wide.
 */
export type Hint1 = string | null;
/**
 * Optional placeholder text shown inside the input (``type`` mode) before the user starts typing.
 */
export type Placeholder = string | null;
/**
 * engine#91 - schema 1.12 (additive). Element-level counterpart to the exercise/card stable_id (engine#90): identifies THIS blank for progress/SRS joins below the exercise level, so an answer-text correction (moving `accept[0]`) does not orphan its learner row. Once published it NEVER changes. Shares the SAME per-set stable_id namespace as card/exercise ids (checked the same way: collectStableIds set-wide, the schema's E-STABLE-ID-DUP rule per-document). Opaque mint-once value, NOT derived from content. Optional: content without it validates unchanged. Uses the strict $defs/SlugId shape (hyphens only) - unlike the card/exercise field, this is a brand-new field with no legacy underscore-bearing ids to grandfather.
 */
export type StableId1 = SlugId | null;
/**
 * Cards this exercise drills. SRS feedback after a wrong answer schedules these cards for review.
 */
export type CardIds = string[];
/**
 * FREE_TEXT and CLOZE in ``tiles`` mode: when true, an answer must match an ``accept`` entry in case (``I am Anna`` is right, ``i am Anna`` is wrong); when false (the default) case is not an error. Declare it only where the exercise teaches case, such as capitalisation. The rules follow it: ``accept`` and ``distractors`` are compared in case only when it is true (``E-FREETEXT-DISJOINT``, ``E-CLOZE-TILES-DISJOINT``). Schema 1.19, engine#242. Ignored by the other exercise types and cloze modes.
 */
export type CaseSensitive = boolean;
/**
 * CLOZE: ``type`` renders an ``<input>`` per blank, ``select`` renders a single-answer ``<select>`` per blank with options from ``distractors``, ``multiselect`` (#1195) renders a checkbox group of ``accept`` (all correct) + ``distractors`` for a 'select all that apply' question, ``tiles`` fills the blanks from a word bank of the first ``accept`` entry of each blank plus ``distractors``, a blank being correct when its tile is any of its ``accept`` entries. Defaults to ``type`` when omitted on a CLOZE exercise. Phase 52D / v1.35.0.
 */
export type ClozeMode = ("type" | "select" | "multiselect" | "tiles") | null;
/**
 * EXP-018 / Phase 62 / v1.46.0: which way the card is drilled. ``target_to_source`` (default) shows the target language and asks the learner to recognise the source language (RECEPTIVE, easier). ``source_to_target`` shows the source and asks the learner to produce the target (PRODUCTIVE, harder). ``both`` / ``random`` let the renderer or the adaptive generator pick per attempt. Additive + optional; schema_version stays 1.2. Cloze ignores it (in-context).
 */
export type Direction = "source_to_target" | "target_to_source" | "both" | "random";
/**
 * Content-only fallback distractors. The exercise renderer picks from this pool when no AI provider is configured (EXP-005 / P-114 dual mode). When AI is available, the AI generator may use the pool as a seed for harder distractors. FREE_TEXT: no entry may also be an accepted answer (``E-FREETEXT-DISJOINT``, compared after trimming, in case only when ``case_sensitive`` is true).
 */
export type Distractors = string[];
/**
 * Optional inline worked examples shown BEFORE the answer controls, to help the learner understand the task (schema v1.5, additive). Each is plain text or a syntax-highlighted code snippet (see ``InlineExample.language``). Author responsibility not to spoil the answer. Independent of the per-type fields; absent on exercises that need no example.
 */
export type Examples1 = InlineExample[] | null;
/**
 * Optional Markdown explanation of WHY the answer/grammar is what it is (e.g. word order, a grammatical case), shown AFTER the learner answers - regardless of correct or incorrect - unlike ``hint`` (on demand, before/during answering) and ``examples`` (worked examples shown before answering, must not spoil it). 2000 chars, twice ``hint``'s 1000: Markdown structure (a short list, bold terms) eats characters faster than a single-line nudge, and a real "why" often runs longer than a hint. Not restricted to any exercise type. Additive; schema_version 1.13.
 */
export type Explanation = string | null;
/**
 * MATCHING: when true, the exercise derives its ``pairs`` from the referenced cards (left = card ``front``, right = card ``back``) instead of listing them explicitly, so a definition lives in one place. Requires non-empty ``card_ids`` and forbids an explicit ``pairs`` list. The engine resolves it to concrete ``pairs`` at parse time. Additive + optional; schema_version stays 1.5.
 */
export type FromCards = boolean;
/**
 * Optional Markdown hint shown on demand. The viewer renders this behind a 'Need a hint?' button.
 */
export type Hint2 = string | null;
/**
 * Slug id: lowercase Unicode letters and digits in hyphen-separated runs (no leading/trailing/double hyphen, no underscore, no uppercase, no whitespace). The reference consumer (adaptive-learner) applies the same pattern when it imports a lesson file, so the engine rejects a failing id up front instead of leaving it to a later refusal (engine#105).
 */
export type SlugId2 = string;
/**
 * engine#90 - schema 1.9 (additive). Author-owned, version-stable identity for progress/SRS joins: once published it NEVER changes, set-wide unique (cross-lesson uniqueness is checked by the repo gate via collectStableIds; the schema sees one document). Opaque mint-once value (lowercase slug, 8-64 chars), NOT derived from content, so answer-text fixes do not move it. Optional: pre-1.9 content validates unchanged. SCOPE: this closes orphaning by slug rename or position shift on the exercise/card level; it does NOT close the element-level case (an answer correction inside a surviving exercise still moves the content-derived element key, engine#91). COMPAT NOTE (engine#105): this pattern predates $defs/SlugId and is deliberately NOT tightened - stable_ids are immutable once published, so the underscore stays allowed here even though SlugId forbids it. For NEW mints prefer the stricter SlugId shape (hyphens only); the bundled mint-stable-ids minter already emits only [a-z0-9-].
 */
export type StableId2 = string | null;
/**
 * PICTURE_CHOICE: list of {src, label, is_correct?} options. Exactly one entry MUST include 'is_correct': 'true'. ``src`` is a relative path inside the set's ``assets/`` directory.
 */
export type Images = PictureImage[] | null;
/**
 * Set to the string ``'true'`` on exactly one image to mark it the correct choice. Absent on the distractor images.
 */
export type IsCorrect = string | null;
/**
 * Accessible label / alt text for the image option.
 */
export type Label = string;
/**
 * Image reference in one of two explicit formats (schema v1.8): a relative path inside the set's ``assets/`` directory ('assets/img/cat.png', <= 500 chars, resolved by the asset loader) OR an inline base64 data URI ('data:image/...;base64,...', its own 250000-char cap - sized for the reference consumer's 150-KiB upload compression: 153600 bytes -> 204800 base64 chars plus header). Repo content should prefer the assets/ path; the ``W-PIC-DATA-URI`` author lint flags inline data URIs.
 */
export type Src = string;
/**
 * MULTIPLE_CHOICE: when false (default) exactly one option is correct (single choice); when true the learner selects ALL correct options ('select all that apply', graded by exact-set match). Ignored by the other exercise types.
 */
export type Multiple = boolean;
/**
 * MULTIPLE_CHOICE: list of {text, correct?} answer options (schema v1.6). At least two options; ``multiple`` controls whether exactly one or at least one must be marked correct. Correctness is a per-option flag, so no separate accept/distractor lists (and no disjointness rule) are needed. The renderer shuffles before display.
 */
export type Options = MultipleChoiceOption[] | null;
/**
 * Set to true on the correct option(s). Exactly one with ``multiple: false``; at least one with ``multiple: true``.
 */
export type Correct = boolean;
/**
 * engine#91 - schema 1.12 (additive). Element-level counterpart to the exercise/card stable_id (engine#90): identifies THIS option for progress/SRS joins below the exercise level. Once published it NEVER changes. Shares the SAME per-set stable_id namespace as card/exercise ids (checked the same way: collectStableIds set-wide, the schema's E-STABLE-ID-DUP rule per-document). Opaque mint-once value, NOT derived from content. Optional: content without it validates unchanged. Uses the strict $defs/SlugId shape (hyphens only) - unlike the card/exercise field, this is a brand-new field with no legacy underscore-bearing ids to grandfather.
 */
export type StableId3 = SlugId | null;
/**
 * The option text shown to the learner. Unique within the exercise - the text IS the option, so a duplicate would be ambiguous.
 */
export type Text = string;
/**
 * MATCHING: list of {left, right} pairs to match up. The renderer shuffles before display.
 */
export type Pairs = Pair[] | null;
/**
 * The left-column item. The renderer shuffles before display.
 */
export type Left = string;
/**
 * The right-column item this pairs with.
 */
export type Right = string;
/**
 * engine#91 - schema 1.12 (additive). Element-level counterpart to the exercise/card stable_id (engine#90): identifies THIS pair for progress/SRS joins below the exercise level, so an answer-text correction (moving `left`/`right`) does not orphan its learner row. Once published it NEVER changes. Shares the SAME per-set stable_id namespace as card/exercise ids (checked the same way: collectStableIds set-wide, the schema's E-STABLE-ID-DUP rule per-document). Opaque mint-once value, NOT derived from content. Optional: content without it validates unchanged. Uses the strict $defs/SlugId shape (hyphens only) - unlike the card/exercise field, this is a brand-new field with no legacy underscore-bearing ids to grandfather.
 */
export type StableId4 = SlugId | null;
/**
 * The question text shown to the learner.
 */
export type Prompt = string;
/**
 * CLOZE: the cloze sentence with visible ``___`` markers at each blank position. The renderer splits on the markers + interleaves the per-blank input control. Phase 52D / v1.35.0. In ``multiselect`` mode (#1195) this is instead the question stem (no ``___`` markers, no ``blanks``).
 */
export type Sentence = string | null;
/**
 * WORD_TILES: ordered list of tile labels. The renderer shuffles before display. Multiple correct orderings are configured via ``accept_orderings`` below.
 */
export type Tiles = string[] | null;
/**
 * Closed enum of exercise types the loader knows about.
 *
 * EXP-001 + EXP-006: the four base types ship in Phase 43-45.
 * Phase 52D / v1.35.0 added CLOZE (fill-in-the-blank with
 * ``___`` markers) - see the schema_version bump in
 * ``models.py``. Adding a sixth type (ordering, drag-image-
 * pair, etc.) requires a minor schema_version bump and a new
 * enum value plus its renderer.
 */
export type ExerciseType = "matching" | "picture_choice" | "free_text" | "word_tiles" | "cloze" | "multiple_choice";
/**
 * Extension exercise type in the ``ext:<vendor>-<name>`` namespace (e.g. ``ext:acme-ordering``). Structurally opaque here: an exercise carrying it must be declared in the lesson's ``requires_extensions`` and is validated by a registered extension, never by the core schema. Core content never uses this branch, so pre-1.7 content validates unchanged.
 */
export type ExtExerciseType = string;
/**
 * Optional variables of a parametric exercise (schema v1.14, engine#151): sampled ranges and computed expressions the consumer resolves per attempt, referenced as ``{{name}}`` from any string field of this exercise. Only an exercise that declares ``variables`` is scanned for references; without it, double braces are ordinary text (a lesson about Jinja2 templates is not parametric). One authored exercise, many concrete instances (Moodle Calculated, Canvas Formula, QTI template variables). Not restricted to any exercise type. Additive; content without it validates unchanged.
 */
export type Variables = ExerciseVariable[] | null;
/**
 * Lowercase identifier: a letter, then letters, digits, underscores. Unique within the exercise.
 */
export type Name = string;
/**
 * Sampled variable: inclusive lower bound.
 */
export type Min = number;
/**
 * Sampled variable: inclusive upper bound (must exceed ``min``, rule E-VAR-RANGE).
 */
export type Max = number;
/**
 * Sampled variable: the grid the value is drawn from, counted up from ``min``. Absent means integers.
 */
export type Step = number;
/**
 * Computed variable: arithmetic over earlier variables (rules E-VAR-EXPR, E-VAR-UNDEFINED).
 */
export type Expression = string;
/**
 * Absolute tolerance for grading when this variable's value is the accepted answer. Absent means exact.
 */
export type Tolerance = number;
/**
 * Slug id: lowercase Unicode letters and digits in hyphen-separated runs (no leading/trailing/double hyphen, no underscore, no uppercase, no whitespace). The reference consumer (adaptive-learner) applies the same pattern when it imports a lesson file, so the engine rejects a failing id up front instead of leaving it to a later refusal (engine#105).
 */
export type SlugId3 = string;
/**
 * Set ONLY on synthesised SRS review steps (#673). Carries the source lesson_id the reviewed element belongs to, so the review recorder can address the exact stored ElementError row. Absent on real content lessons. Modeled here (EXP-039) so the schema covers the synthesised-review shape the frontend already emits.
 */
export type ReviewLessonId = string | null;
/**
 * EXERCISE: optional explicit reference to the theory step this exercise practices, by the theory step's id (preferred) or title. The viewer's 'Re-read theory' backlink resolves it exactly, falling back to the term-overlap heuristic when absent or unresolvable (additive, #709).
 */
export type TheoryRef = string | null;
/**
 * Optional step title. Shown in the progress bar / step list (Phase 44 viewer).
 */
export type Title2 = string | null;
/**
 * THEORY or EXERCISE.
 */
export type StepType = "theory" | "exercise";
/**
 * Ordered sequence of theory + exercise steps. Must contain at least one step.
 */
export type Steps = LessonStep[];
/**
 * Optional BCP-47 code of the language taught (Phase 60 / v1.44.0). Mirrors the parent set's ``target_language``; lets an exported standalone lesson carry its own pair. Absent on pre-v1.2 lessons - the parent set is authoritative.
 */
export type TargetLanguage = string | null;
/**
 * Human-readable title shown in the lesson list.
 */
export type Title3 = string;
/**
 * Phase 64B. Author's short note on how this variation differs.
 */
export type VariationNote = string | null;
/**
 * Phase 64B / schema 1.3 (additive). When set, this lesson is a community VARIATION of another lesson (same topic, different exercises or perspective); holds the original lesson's id. Absent for ordinary lessons. Modeled here (EXP-039) so a shared variation lesson is no longer rejected by ``extra='forbid'``.
 */
export type VariationOf = string | null;

/**
 * One lesson in a content set (Phase 43 / 2B-lesson).
 *
 * A lesson is the unit a user works through end-to-end -
 * typically 5-15 minutes of content. The viewer (Phase 44)
 * walks the steps in order; SRS (Phase 46) tracks the
 * cards referenced by each exercise.
 *
 * Referential integrity: every ``card_id`` referenced by
 * any exercise step MUST exist in the lesson's ``cards``
 * list. Enforced by the model validator so the viewer can
 * trust the references later.
 */
export interface Lesson {
  cards?: Cards;
  contributed_at?: ContributedAt;
  contributed_by?: ContributedBy;
  description?: Description;
  domain?: Domain;
  estimated_minutes?: EstimatedMinutes;
  id: SlugId1;
  length_justification?: LengthJustification;
  purpose?: LessonPurpose;
  requires_extensions?: RequiresExtensions;
  resources?: Resources;
  source_language?: SourceLanguage;
  steps: Steps;
  target_language?: TargetLanguage;
  title: Title3;
  variation_note?: VariationNote;
  variation_of?: VariationOf;
}
/**
 * The smallest learnable unit (Phase 43 / 2B-lesson).
 *
 * A card carries a single term / concept / fact in a single
 * direction. SRS (Phase 46) tracks one card at a time;
 * individual exercises reference cards by id so a single
 * 'Bonjour = Hello' card can drive a matching exercise, a
 * free-text drill, and a summary review without
 * duplication.
 *
 * Convention: ``card.id`` is unique within the lesson, not
 * globally. Cross-lesson card sharing happens via a
 * separate ``shared/`` directory inside the set (P-111
 * territory - not yet implemented).
 */
export interface Card {
  audio?: Audio;
  back: Back;
  code_language?: CodeLanguage;
  code_snippet?: CodeSnippet;
  difficulty?: Difficulty;
  expected_output?: ExpectedOutput;
  front: Front;
  hint?: Hint;
  id: Id;
  stable_id?: StableId;
  image?: Image;
  media_type?: MediaType;
  notes?: Notes;
  tags?: Tags;
  token_roles?: TokenRoles;
}
/**
 * One ``token → role`` annotation on a card.
 *
 * Phase 52I / v1.35.0 / P-130. The cloze generator looks up
 * its target blank by matching ``token`` against the
 * ``ElementError.element_key`` - when a role is present, the
 * generator can pick a same-role distractor pool instead of
 * a position-based heuristic.
 *
 * The ``token`` is a verbatim slice of the card's ``front``;
 * no whitespace normalisation, so authors can annotate even
 * sub-word morphemes (an accent-bearing letter, an article
 * contraction) if a future generator needs it.
 */
export interface CardTokenRole {
  role: TokenRole;
  token: Token;
}
/**
 * One lesson-level supplementary-media entry (EXP-029 / MED-05).
 *
 * Mirrors a ``media.yaml`` resource minus ``domain`` (inherited
 * from the parent set). Surfaced in the "Vertiefe das Thema"
 * section after the lesson summary. Optional + additive, so
 * pre-EXP-029 lessons load unchanged. Added to the authoritative
 * schema (EXP-039) so the JSON-Schema / generated TS types cover
 * it - previously this shape lived only in the frontend
 * ``ContentLessonResource`` interface, and a lesson carrying
 * ``resources`` was rejected by ``extra="forbid"`` here.
 */
export interface LessonResource {
  author?: Author;
  description?: Description1;
  duration?: Duration;
  free?: Free;
  language?: Language;
  level?: Level;
  partnership?: Partnership;
  tags?: Tags1;
  title: Title;
  type: Type;
  url: Url;
}
/**
 * One step in the lesson sequence.
 *
 * Theory steps carry a Markdown body. Exercise steps carry
 * a fully-validated ``Exercise``. The viewer renders these
 * in order; ``id`` lets deep-linking land on a specific
 * step.
 */
export interface LessonStep {
  body?: Body;
  example_label?: ExampleLabel;
  example_url?: ExampleUrl;
  examples?: Examples;
  /**
   * EXERCISE: the exercise payload.
   */
  exercise?: Exercise | null;
  id: SlugId3;
  review_lesson_id?: ReviewLessonId;
  theory_ref?: TheoryRef;
  title?: Title2;
  type: StepType;
}
/**
 * One inline worked example on a theory step or exercise (schema v1.5).
 *
 * An inline example carries REAL content the learner reads in place -
 * a sample sentence (language lessons) or a code snippet with syntax
 * highlighting (programming lessons). This is DISTINCT from
 * ``LessonStep.example_url`` (#139 / schema v1.4), which links OUT to an
 * external illustration: ``example_url`` is the LINK variant,
 * ``examples`` is the INLINE-CONTENT variant. The two are complementary
 * and may coexist on the same theory step.
 *
 * When ``language`` is set, ``content`` is treated as source code in
 * that language and rendered as a syntax-highlighted block (the same
 * ``CodeBlock`` the theory Markdown + code cards use); when it is
 * absent, ``content`` is plain text. Additive + optional, so content
 * without ``examples`` validates unchanged.
 */
export interface InlineExample {
  content: Content;
  language?: Language1;
  title?: Title1;
}
/**
 * One exercise step. Type-tagged via ``type``.
 *
 * The fields are kept in a single flat shape per
 * ``type`` rather than per-type discriminated unions
 * because the JSON manifests are author-edited; flat
 * shapes are easier to read and to diff in PRs. The
 * validator enforces type-specific requirements via
 * model_validator instead.
 */
export interface Exercise {
  accept?: Accept;
  accept_orderings?: AcceptOrderings;
  blanks?: Blanks;
  card_ids?: CardIds;
  case_sensitive?: CaseSensitive;
  cloze_mode?: ClozeMode;
  direction?: Direction;
  distractors?: Distractors;
  examples?: Examples1;
  explanation?: Explanation;
  /**
   * Opaque per-exercise payload for an ``ext:`` extension type. The core engine does not interpret it; the registered extension validator does. Absent on core exercises.
   */
  ext_payload?: {
    [k: string]: unknown;
  };
  from_cards?: FromCards;
  hint?: Hint2;
  id: SlugId2;
  stable_id?: StableId2;
  images?: Images;
  multiple?: Multiple;
  options?: Options;
  pairs?: Pairs;
  prompt: Prompt;
  sentence?: Sentence;
  tiles?: Tiles;
  /**
   * Which exercise renderer handles this step. A core ExerciseType value, or an ``ext:<vendor>-<name>`` extension type (ExtExerciseType) that the lesson declares in ``requires_extensions``.
   */
  type: ExerciseType | ExtExerciseType;
  variables?: Variables;
}
/**
 * One blank inside a cloze exercise's ``sentence`` (Phase 52D /
 * v1.35.0 / P-127).
 *
 * Marker-based convention: the sentence carries visible ``___``
 * tokens; ``blanks[i]`` provides the metadata for the i-th
 * marker (left-to-right). The validator enforces
 * ``sentence.count("___") == len(blanks)`` so the i↔i mapping
 * is unambiguous at render time.
 *
 * ``accept`` carries the per-blank canonical + acceptable
 * variants - the renderer reuses FreeText's ``isFreeTextCorrect``
 * matcher (NFC-normalised + Levenshtein <= 1) so authors only
 * need to enumerate semantic variants (gendered article,
 * capitalisation, et cetera), not typos.
 */
export interface ClozeBlank {
  accept: Accept1;
  hint?: Hint1;
  placeholder?: Placeholder;
  stable_id?: StableId1;
}
/**
 * One image option in a PICTURE_CHOICE exercise.
 *
 * EXP-039: modeled explicitly (was an inline ``dict[str, str]``)
 * so the generated JSON-Schema / TS types carry the structured
 * ``{src, label, is_correct?}`` shape instead of a loose string
 * map. ``extra="forbid"`` + the two required fields replace the
 * former key-subset / src+label-present checks; the
 * "exactly one correct" rule stays in ``_validate_picture_choice_fields``.
 *
 * ``is_correct`` stays a ``str`` (``"true"`` marks the answer) for
 * backward compatibility with authored content, not a ``bool``.
 */
export interface PictureImage {
  is_correct?: IsCorrect;
  label: Label;
  src: Src;
}
/**
 * One answer option in a MULTIPLE_CHOICE exercise (schema v1.6).
 *
 * Correctness is a per-option flag, so the type needs no separate
 * accept/distractor lists and no disjointness rule - the structure
 * makes that class of authoring error impossible. Grading contract:
 * with ``multiple: false`` exactly one option carries ``correct``
 * and a single pick is graded; with ``multiple: true`` the learner
 * must select the exact set of correct options (no partial credit,
 * mirroring the cloze multiselect grading).
 */
export interface MultipleChoiceOption {
  correct?: Correct;
  stable_id?: StableId3;
  text: Text;
}
/**
 * One left↔right pair in a MATCHING exercise.
 *
 * EXP-039: modeled explicitly (was an inline ``dict[str, str]``)
 * so the generated JSON-Schema / TS types carry the structured
 * ``{left, right}`` shape instead of a loose string map. The
 * ``extra="forbid"`` config + the two required fields replace the
 * former per-pair key check in ``_validate_matching_fields``;
 * validation semantics are unchanged (a pair must have exactly
 * ``left`` and ``right``).
 */
export interface Pair {
  left: Left;
  right: Right;
  stable_id?: StableId4;
}
/**
 * One variable of a parametric exercise (schema v1.14, engine#151). SAMPLED when it carries ``min`` and ``max`` (optional ``step``; integers when ``step`` is absent, else multiples of ``step`` from ``min``): the consumer draws a value per attempt. COMPUTED when it carries ``expression`` (arithmetic over variables declared EARLIER in the same ``variables`` list: decimal numbers, names, ``+ - * /``, parentheses, unary minus): the consumer evaluates it after sampling. Exactly one of the two shapes (semantic rule E-VAR-KIND). ``tolerance`` is the absolute tolerance a consumer applies when this variable's value is an accepted answer. Any string field of the exercise may reference a variable as ``{{name}}``; the consumer substitutes every occurrence before rendering and grading. The engine validates the contract and offers the sampling and evaluation as pure helpers, ``resolveExerciseVariables`` and ``evaluateExpression`` (engine#220), which a consumer may call; the random source is a parameter.
 */
export interface ExerciseVariable {
  name: Name;
  min?: Min;
  max?: Max;
  step?: Step;
  expression?: Expression;
  tolerance?: Tolerance;
}

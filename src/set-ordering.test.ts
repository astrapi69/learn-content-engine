import { describe, it, expect } from "vitest";

import type { ValidationIssue } from "./issues.js";
import * as setOrdering from "./set-ordering.js";
import { lessonIdOrderingIssues } from "./set-ordering.js";

/**
 * Set-level lesson ordering gate (engine#106). Written RED-first.
 *
 * Every consumer surface orders a set's lessons by the LEXICOGRAPHIC sort of
 * their ids (the reference consumer sorts `lessons/<lesson.id>.json` filenames
 * on read AND on zip import; the set manifest's `metadata.lessons` list only
 * steers download discovery). The `NN-` prefix convention is therefore the
 * ordering mechanism, not cosmetics - and three id shapes guarantee a wrong
 * display order without any validation firing:
 *
 *  - some ids carry an `NN-` prefix and some do not,
 *  - the prefixes have different digit widths (`1-` next to `01-`),
 *  - embedded numbers make the lexicographic order diverge from the numeric
 *    reading (`kapitel-10` before `kapitel-2` - the observed damage case).
 *
 * The engine validates one lesson at a time, so this is a set-level helper in
 * the collectStableIds style: the caller (a repo gate) decides which lesson
 * ids form the set.
 */

const issueIds = (lessonIds: string[]): string[] =>
  lessonIdOrderingIssues(lessonIds).map((issue) => issue.id);

describe("lessonIdOrderingIssues - mixed NN- prefix presence", () => {
  it("warns when only a part of the set carries an NN- prefix", () => {
    const issues = lessonIdOrderingIssues(["01-a", "b", "03-c"]);
    expect(issues.map((issue) => issue.id)).toContain("W-SET-ORDER-MIXED-PREFIX");
    const mixed = issues.find((issue) => issue.id === "W-SET-ORDER-MIXED-PREFIX")!;
    expect(mixed.severity).toBe("warning");
    expect(mixed.message).toContain("b");
  });

  it("stays silent when every id is prefixed", () => {
    expect(issueIds(["01-a", "02-b", "03-c"])).not.toContain("W-SET-ORDER-MIXED-PREFIX");
  });

  it("stays silent when no id is prefixed", () => {
    expect(issueIds(["alpha", "beta"])).not.toContain("W-SET-ORDER-MIXED-PREFIX");
  });
});

describe("lessonIdOrderingIssues - inconsistent prefix width", () => {
  it("warns on '1-' next to '10-'", () => {
    const issues = lessonIdOrderingIssues(["1-a", "10-b"]);
    expect(issues.map((issue) => issue.id)).toContain("W-SET-ORDER-PREFIX-WIDTH");
  });

  it("stays silent on a uniform zero-padded width", () => {
    expect(issueIds(["01-a", "02-b", "10-c"])).toEqual([]);
  });
});

describe("lessonIdOrderingIssues - lexicographic vs numeric divergence (the observed damage case)", () => {
  it("warns on the exact shape that displayed kapitel-10 before kapitel-2", () => {
    const damageCase = [
      "einleitung",
      "interludium",
      "kapitel-1",
      "kapitel-10",
      "kapitel-2",
      "teil-1",
    ];
    const issues = lessonIdOrderingIssues(damageCase);
    expect(issues.map((issue) => issue.id)).toContain("W-SET-ORDER-NUMERIC");
    const numeric = issues.find((issue) => issue.id === "W-SET-ORDER-NUMERIC")!;
    expect(numeric.message).toContain("kapitel-10");
    expect(numeric.message).toContain("kapitel-2");
  });

  it("stays silent when the lexicographic order matches the numeric reading", () => {
    expect(issueIds(["kapitel-01", "kapitel-02", "kapitel-10"])).toEqual([]);
  });

  it("stays silent on ids without numbers", () => {
    expect(issueIds(["alpha", "beta", "gamma"])).toEqual([]);
  });
});

describe("lessonIdOrderingIssues - degenerate inputs", () => {
  it("returns nothing for an empty set", () => {
    expect(lessonIdOrderingIssues([])).toEqual([]);
  });

  it("returns nothing for a single lesson", () => {
    expect(lessonIdOrderingIssues(["einleitung"])).toEqual([]);
  });
});

/**
 * #291: the set manifest's `metadata.lessons` is the display order. Only the
 * lessons it does not name fall back to the lexicographic order of their ids,
 * so only they can be shown in a wrong order.
 */
const orderingIssuesWithDeclared = lessonIdOrderingIssues as (
  lessonIds: string[],
  declaredOrder?: readonly string[],
) => ValidationIssue[];

const declaredIssueIds = (lessonIds: string[], declaredOrder: readonly string[]): string[] =>
  orderingIssuesWithDeclared(lessonIds, declaredOrder).map((issue) => issue.id);

describe("lessonIdOrderingIssues - with a declared order (#291)", () => {
  it.each([
    ["the numeric divergence", ["kapitel-1", "kapitel-10", "kapitel-2"]],
    ["mixed prefixes", ["01-a", "b", "03-c"]],
    ["mixed prefix widths", ["1-a", "10-b"]],
  ])("a set whose every lesson is declared is never judged: %s", (_label, lessonIds) => {
    expect(declaredIssueIds(lessonIds, lessonIds)).toEqual([]);
  });

  it("judges the undeclared ids: they fall back to the lexicographic order", () => {
    const issueIdsFound = declaredIssueIds(["01-a", "02-b", "kapitel-10", "kapitel-2"], ["01-a", "02-b"]);
    expect(issueIdsFound).toContain("W-SET-ORDER-NUMERIC");
  });

  it("judges the undeclared ids among themselves, not against the declared ones", () => {
    // The declared ids carry a prefix and the fallback ids do not: the fallback
    // ids are shown after the declared ones in their own order, so the mix of
    // the two groups is no ordering defect.
    expect(declaredIssueIds(["01-a", "02-b", "anhang", "glossar"], ["01-a", "02-b"])).toEqual([]);
  });

  it("a declared id the set does not hold changes nothing", () => {
    expect(declaredIssueIds(["kapitel-1", "kapitel-2"], ["kapitel-1", "kapitel-2", "kapitel-3"])).toEqual([]);
  });

  it("an empty declared order is no declared order: every id falls back", () => {
    expect(declaredIssueIds(["kapitel-1", "kapitel-10", "kapitel-2"], [])).toContain("W-SET-ORDER-NUMERIC");
  });
});

type DisplayOrder = (lessonIds: readonly string[], declaredOrder?: readonly string[]) => string[];
const displayOrder = (setOrdering as unknown as { lessonDisplayOrder?: DisplayOrder }).lessonDisplayOrder;

describe("lessonDisplayOrder (#291)", () => {
  it("is exported", () => {
    expect(displayOrder).toBeTypeOf("function");
  });

  it("shows the declared ids first, in the declared order", () => {
    expect(displayOrder!(["01-a", "02-b", "03-c"], ["03-c", "01-a", "02-b"])).toEqual(["03-c", "01-a", "02-b"]);
  });

  it("appends the undeclared ids in the lexicographic order of their ids", () => {
    expect(displayOrder!(["zusatz", "01-a", "anhang", "02-b"], ["02-b", "01-a"])).toEqual([
      "02-b",
      "01-a",
      "anhang",
      "zusatz",
    ]);
  });

  it.each([
    ["no declared order", undefined],
    ["an empty declared order", []],
  ])("sorts every id lexicographically with %s", (_label, declaredOrder) => {
    expect(displayOrder!(["kapitel-2", "kapitel-10", "kapitel-1"], declaredOrder)).toEqual([
      "kapitel-1",
      "kapitel-10",
      "kapitel-2",
    ]);
  });

  it("skips declared ids the set does not hold and names a repeated declared id once", () => {
    expect(displayOrder!(["01-a", "02-b"], ["02-b", "missing", "02-b", "01-a"])).toEqual(["02-b", "01-a"]);
  });
});

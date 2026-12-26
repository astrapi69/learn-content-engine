/**
 * Test support: the anchors a markdown file offers, as GitHub renders them.
 * Shared by the gates that check links into the docs (links.test.ts) and the
 * ``docAnchor`` of every validation issue (rule-catalog.test.ts). Excluded
 * from the build (tsconfig.build.json), never shipped.
 */

import { readFileSync } from "node:fs";

/** GitHub-style heading slug. */
export const slugify = (heading: string): string =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");

/** The slug of every heading of the markdown file at ``absPath``. */
export const headingSlugs = (absPath: string): Set<string> => {
  const slugs = new Set<string>();
  for (const match of readFileSync(absPath, "utf8").matchAll(/^#{1,6}\s+(.+?)\s*$/gm)) {
    slugs.add(slugify(match[1]!));
  }
  return slugs;
};

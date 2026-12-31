import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: [
        "src/**/*.test.ts",
        "src/**/*.generated.ts",
        "src/**/index.ts",
        "src/types/**",
      ],
      // The floor, not a target (engine#298): the values CI measured on
      // 2026-12-31 (Node 22, vitest 5.1.2), cut to the two decimals the
      // report prints. CI fails below them. Raise them by hand to what CI
      // prints when a change improves the coverage. No automatic update:
      // the figure moves with the tool (the same tests read 97.14 %
      // statements under vitest 2.1.9), so CI is where it is measured.
      thresholds: {
        statements: 95.22,
        branches: 89.93,
        functions: 98.63,
        lines: 96.94,
      },
    },
  },
});

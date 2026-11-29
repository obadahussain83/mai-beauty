import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
describe("Next.js routes", () => {
  for (const route of ["", "skincare", "haircare", "makeup", "perfumes", "consultation", "login", "signup"]) {
    it("has a page for /" + route, () => {
      expect(existsSync(resolve("src/app", route, "page.tsx"))).toBe(true);
    });
  }
});

import { describe, expect, it } from "vitest";

import { maceoStats } from "@/lib/maceo-stats";

describe("Maceo property stats", () => {
  it("keeps the four property figures from the project brief", () => {
    expect(
      maceoStats.map(({ value, unit, title }) => ({ value, unit, title })),
    ).toEqual([
      { value: 15.58, unit: "acres", title: "Land area" },
      { value: 788, unit: "homes", title: "Residences" },
      { value: 80, unit: "%", title: "Open space" },
      { value: 650, unit: "", title: "Families living here" },
    ]);
  });
});
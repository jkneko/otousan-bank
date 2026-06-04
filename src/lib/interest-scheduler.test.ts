import { describe, expect, it } from "vitest";

import { getMonthsBetween, findMissingInterestMonths } from "./interest-scheduler";

describe("getMonthsBetween", () => {
  it("returns single month if same", () => {
    expect(getMonthsBetween("2026-01", "2026-01")).toEqual(["2026-01"]);
  });

  it("returns correct months chronological across year boundary", () => {
    expect(getMonthsBetween("2025-11", "2026-02")).toEqual([
      "2025-11",
      "2025-12",
      "2026-01",
      "2026-02",
    ]);
  });
});

describe("findMissingInterestMonths", () => {
  it("determines months from opened_at to now that lack matching interest runs", () => {
    const openedAt = "2026-01-10";
    const existingInterestMonths = ["2026-01"];
    const nowMonth = "2026-03";

    expect(findMissingInterestMonths(openedAt, existingInterestMonths, nowMonth)).toEqual([
      "2026-02",
      "2026-03",
    ]);
  });

  it("handles opened_at that is later than now_month (zero missing)", () => {
    const openedAt = "2026-05-15";
    const existingInterestMonths: string[] = [];
    const nowMonth = "2026-03";

    expect(findMissingInterestMonths(openedAt, existingInterestMonths, nowMonth)).toEqual([]);
  });
});

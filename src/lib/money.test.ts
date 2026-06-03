import { describe, expect, it } from "vitest";

import { formatBpsAsPercent, formatYen, parseYenInput } from "./money";

describe("formatYen", () => {
  it("formats integer yen without fractional digits", () => {
    expect(formatYen(12340)).toBe("￥12,340");
  });
});

describe("formatBpsAsPercent", () => {
  it("formats basis points as a Japanese percent label", () => {
    expect(formatBpsAsPercent(1000)).toBe("10%");
    expect(formatBpsAsPercent(75)).toBe("0.75%");
  });
});

describe("parseYenInput", () => {
  it("accepts comma separated positive integers", () => {
    expect(parseYenInput("12,345")).toBe(12345);
  });

  it("rejects decimals", () => {
    expect(() => parseYenInput("10.5")).toThrow("円は整数で入力してください");
  });
});

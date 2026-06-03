export function formatYen(amountYen: number): string {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(amountYen);
}

export function formatSignedYen(amountYen: number): string {
  if (amountYen > 0) return `+${formatYen(amountYen)}`;
  return formatYen(amountYen);
}

export function formatBpsAsPercent(bps: number): string {
  const percent = bps / 100;
  return `${Number.isInteger(percent) ? percent.toFixed(0) : percent.toString()}%`;
}

export function parseYenInput(input: string): number {
  const normalized = input.replace(/,/g, "").trim();

  if (!/^\d+$/.test(normalized)) {
    throw new Error("円は整数で入力してください");
  }

  return Number(normalized);
}

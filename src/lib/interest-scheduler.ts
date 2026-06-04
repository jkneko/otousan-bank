export function getMonthsBetween(fromMonth: string, toMonth: string): string[] {
  const months: string[] = [];

  const [fromYear, fromIdx] = fromMonth.split("-").map(Number);
  const [toYear, toIdx] = toMonth.split("-").map(Number);

  let currentYear = fromYear;
  let currentMonth = fromIdx;

  while (
    currentYear < toYear ||
    (currentYear === toYear && currentMonth <= toIdx)
  ) {
    const formatted = `${currentYear}-${String(currentMonth).padStart(2, "0")}`;
    months.push(formatted);

    currentMonth += 1;
    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear += 1;
    }
  }

  return months;
}

export function findMissingInterestMonths(
  openedAt: string,
  existingInterestMonths: string[],
  nowMonth: string,
): string[] {
  const openedMonth = openedAt.slice(0, 7);
  if (openedMonth > nowMonth) {
    return [];
  }

  const allPossibleMonths = getMonthsBetween(openedMonth, nowMonth);
  const setOfExisting = new Set(existingInterestMonths);

  return allPossibleMonths.filter((m) => !setOfExisting.has(m));
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function bucketByDay(dates: Date[], days: number) {
  const now = new Date();
  const todayUtcMidnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  const buckets = Array.from({ length: days }, (_, i) => {
    const date = new Date(todayUtcMidnight - (days - 1 - i) * DAY_MS);
    return {
      date: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" }),
      value: 0,
    };
  });

  const indexByDate = new Map(buckets.map((b, i) => [b.date, i]));

  for (const d of dates) {
    const key = d.toISOString().slice(0, 10);
    const index = indexByDate.get(key);
    if (index !== undefined) buckets[index].value += 1;
  }

  return buckets;
}

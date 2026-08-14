import { SEQUENTIAL_HUE } from "@/lib/chart-colors";

export function TimeSeriesBarChart({
  data,
}: {
  data: { date: string; value: number; label: string }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div>
      <p className="mb-3 text-2xl font-semibold text-slate-900">
        {total}
        <span className="ml-1.5 text-sm font-normal text-muted">
          over the last {data.length} days
        </span>
      </p>
      <div className="flex h-24 items-end gap-1">
        {data.map((d) => (
          <div
            key={d.date}
            className="flex-1 rounded-t-sm"
            style={{
              height: `${Math.max(4, (d.value / max) * 100)}%`,
              backgroundColor: SEQUENTIAL_HUE,
              opacity: d.value === 0 ? 0.12 : 1,
            }}
            title={`${d.label}: ${d.value}`}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}

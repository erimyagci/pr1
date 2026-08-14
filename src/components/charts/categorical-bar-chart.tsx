import { colorForIndex } from "@/lib/chart-colors";

export function CategoricalBarChart({
  data,
}: {
  data: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="space-y-3">
      {data.map((d, i) => (
        <div key={d.label} className="flex items-center gap-3">
          <span className="w-32 flex-none truncate text-xs text-secondary text-slate-600">
            {d.label}
          </span>
          <div className="h-2.5 flex-1 rounded-full bg-surface-muted">
            <div
              className="h-2.5 rounded-full"
              style={{
                width: `${(d.value / max) * 100}%`,
                backgroundColor: colorForIndex(i),
              }}
              title={`${d.label}: ${d.value}`}
            />
          </div>
          <span className="w-8 flex-none text-right text-xs font-medium text-slate-900">
            {d.value}
          </span>
        </div>
      ))}
    </div>
  );
}

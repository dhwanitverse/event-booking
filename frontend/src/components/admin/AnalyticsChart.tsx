interface BarDatum {
  label: string;
  value: number;
  sublabel?: string;
}

interface AnalyticsChartProps {
  title: string;
  subtitle?: string;
  data: BarDatum[];
  formatValue?: (v: number) => string;
  accentColor?: string;
}

export function AnalyticsChart({
  title,
  subtitle,
  data,
  formatValue = (v) => String(v),
  accentColor = '#8B5CF6',
}: AnalyticsChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#FAFAFA]">{title}</h3>
        {subtitle && <p className="text-xs text-[#A1A1AA] mt-0.5">{subtitle}</p>}
      </div>

      {data.length === 0 ? (
        <div className="h-40 flex items-center justify-center text-xs text-[#A1A1AA]">
          No data available for this period.
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((item) => {
            const pct = Math.max(2, Math.round((item.value / max) * 100));
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#FAFAFA] font-medium truncate max-w-[65%]">
                    {item.label}
                  </span>
                  <span className="text-[#A1A1AA] tabular-nums">
                    {formatValue(item.value)}
                    {item.sublabel ? ` · ${item.sublabel}` : ''}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#09090B] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: accentColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { formatILS } from "@/domain/analytics/money";

export default function MonthChart({ months }: { months: { in: number; out: number }[] }) {
  const max = Math.max(1, ...months.flatMap((m) => [m.in, m.out]));
  return (
    <figure className="rounded-2xl border border-border bg-card p-4">
      <figcaption className="mb-3 font-bold">الداخل والخارج حسب الشهر</figcaption>
      <div className="grid h-48 grid-cols-12 gap-1">
        {months.map((m, i) => (
          <div key={i} className="flex flex-col items-center gap-1" role="img"
            aria-label={`شهر ${i + 1}: داخل ${formatILS(m.in)}، خارج ${formatILS(m.out)}`}>
            <div className="flex w-full flex-1 items-end justify-center gap-px">
              <div className="w-1/2 rounded-t bg-primary transition-[height] duration-150" style={{ height: `${(m.in / max) * 100}%` }} />
              <div className="w-1/2 rounded-t bg-text transition-[height] duration-150" style={{ height: `${(m.out / max) * 100}%` }} />
            </div>
            <span className="font-data text-xs tabular-nums">{i + 1}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
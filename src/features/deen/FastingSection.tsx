"use client";
import { setFasted, toggleMadeUp, type Fasting } from "@/data/fasting";
import type { DayKey } from "@/data/types";
import type { FastKind } from "@/domain/hijri/fasting";

type Props = { day: DayKey; today: DayKey; fast: Fasting; excuse: boolean; travel: boolean };

const names: Record<FastKind, string> = {
  ramadan: "رمضان", shawwal: "الست من شوال", dhulHijjah: "أول 9 من ذي الحجة",
  whiteDays: "الأيام البيض", tasua: "تاسوعاء وعاشوراء", mondayThursday: "الاثنين والخميس",
};
const btn = "min-h-11 min-w-11 rounded-xl border border-border px-4 active:scale-[0.98] aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function FastingSection({ day, today, fast, excuse, travel }: Props) {
  const { kinds, remaining, month, madeUpHere, forbidden, fasted } = fast;
  if (!kinds.length && !remaining && !madeUpHere) return null;
  const ramadan = month === 9;

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="font-bold">الصيام</h2>
      {month === 8 && remaining > 0 && (
        <p role="alert" className="rounded-xl border-2 border-secondary p-3">رمضان يقترب، وبقي عليكِ قضاء {remaining} من الأيام.</p>
      )}
      {kinds.length > 0 && <p className="text-muted">{kinds.map((k) => names[k]).join("، ")}</p>}

      {kinds.length > 0 && excuse && <p>لا صيام مع العذر{ramadan ? "، ويُضاف القضاء تلقائيًا" : ""}.</p>}
      {kinds.length > 0 && !excuse && ramadan && travel && (
        <div className="flex items-center gap-2">
          <span>هل صمتِ؟</span>
          <button className={btn} aria-pressed={fasted === true} onClick={() => void setFasted(day, today, true)}>نعم</button>
          <button className={btn} aria-pressed={fasted === false} onClick={() => void setFasted(day, today, false)}>لا</button>
        </div>
      )}
      {kinds.length > 0 && !excuse && !(ramadan && travel) && (
        <button className={btn} aria-pressed={fasted === true} onClick={() => void setFasted(day, today, !fasted)}>صمت</button>
      )}

      {(remaining > 0 || madeUpHere) && (
        <div className="flex flex-wrap items-center gap-3">
          <span>القضاء المتبقي: <span className="font-data tabular-nums">{remaining}</span></span>
          {!ramadan && !forbidden && !excuse && (
            <button className={btn} aria-pressed={madeUpHere} onClick={() => void toggleMadeUp(day, today)}>صمت هذا اليوم قضاءً</button>
          )}
        </div>
      )}
    </section>
  );
}
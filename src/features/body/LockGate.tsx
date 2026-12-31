"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { getLock, removePin, setPin } from "@/data/lock";
import { useLive } from "@/data/useLive";
import { hashPin, isPin } from "@/domain/bodyfat/pin";

const field = "min-h-11 rounded-xl border border-border bg-card px-3 font-data";

export default function LockGate({ children }: { children: ReactNode }) {
  const data = useLive(getLock, null);
  const [open, setOpen] = useState(false);
  const [pin, setValue] = useState("");
  const [message, setMessage] = useState("");
  if (!data) return null;
  const { lock } = data;
  const locked = !!lock && !open;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!isPin(pin)) return setMessage("الرمز 6 أرقام");
    if (!crypto.subtle) return setMessage("القفل يعمل على الرابط الآمن (https) فقط");
    if (!lock) {
      await setPin(pin);
      setOpen(true);
      setMessage("تم تفعيل القفل");
    } else if ((await hashPin(pin, lock.salt)) === lock.pinHash) {
      setOpen(true);
      setMessage("");
    } else setMessage("رمز غير صحيح");
    setValue("");
  }

  const form = (label: string) => (
    <form onSubmit={submit} className="flex flex-wrap gap-2">
      <input className={field} type="password" inputMode="numeric" maxLength={6} autoComplete="off"
        aria-label={label} placeholder={label} value={pin} onChange={(e) => setValue(e.target.value)} />
      <button type="submit" className={field}>{lock ? "فتح" : "تفعيل"}</button>
    </form>
  );

  if (locked) return <div className="space-y-2">{form("رمز القياسات")}<p role="status">{message}</p></div>;

  return (
    <div className="space-y-4">
      {children}
      {lock ? (
        <button className="min-h-11 text-muted" onClick={() => void removePin()}>إلغاء القفل</button>
      ) : (
        <details>
          <summary className="min-h-11 cursor-pointer">قفل اختياري</summary>
          <p className="mb-2 text-sm text-muted">إن نسيتِ الرمز فلا توجد طريقة لاستعادته.</p>
          {form("رمز جديد")}
        </details>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
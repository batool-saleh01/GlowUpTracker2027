"use client";
import { liveQuery } from "dexie";
import { useEffect, useState } from "react";

// query يجب أن تكون دالة ثابتة معرّفة خارج المكوّن
export function useLive<V>(query: () => Promise<V>, initial: V): V {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const sub = liveQuery(query).subscribe({ next: setValue, error: console.error });
    return () => sub.unsubscribe();
  }, [query]);
  return value;
}
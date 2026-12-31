import { hashPin, newSalt } from "@/domain/bodyfat/pin";
import { db } from "./db";

export const getLock = async () => ({ lock: await db.appLocks.get("body") });

export async function setPin(pin: string) {
  const salt = newSalt();
  const now = Date.now();
  await db.appLocks.put({ id: "body", salt, pinHash: await hashPin(pin, salt), createdAt: now, updatedAt: now });
}
export const removePin = () => db.appLocks.delete("body");
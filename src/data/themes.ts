import { db } from "./db";
import { uid } from "./id";
import type { Palette } from "./types";

export const getThemes = async () => (await db.customThemes.toArray()).filter((t) => !t.deletedAt);

export async function addTheme(name: string, light: Palette, dark: Palette) {
  const now = Date.now();
  const id = uid();
  await db.customThemes.add({ id, name, light, dark, createdAt: now, updatedAt: now });
  return id;
}
export const deleteTheme = (id: string) => db.customThemes.update(id, { deletedAt: Date.now(), updatedAt: Date.now() });
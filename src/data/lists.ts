import { db } from "./db";
import { uid } from "./id";

export async function getLists() {
  const [lists, items] = await Promise.all([db.lists.orderBy("order").toArray(), db.listItems.toArray()]);
  return { lists: lists.filter((l) => !l.deletedAt), items: items.filter((i) => !i.deletedAt).sort((a, b) => a.order - b.order) };
}

const stamp = () => ({ id: uid(), order: Date.now(), createdAt: Date.now(), updatedAt: Date.now() });

export const addList = (name: string) => db.lists.add({ ...stamp(), name });
export const addItem = (listId: string, text: string) => db.listItems.add({ ...stamp(), listId, text, done: false });
export const toggleItem = (id: string, done: boolean) => db.listItems.update(id, { done, updatedAt: Date.now() });
export const deleteItem = (id: string) => db.listItems.update(id, { deletedAt: Date.now(), updatedAt: Date.now() });
export const deleteList = (id: string) => db.lists.update(id, { deletedAt: Date.now(), updatedAt: Date.now() });
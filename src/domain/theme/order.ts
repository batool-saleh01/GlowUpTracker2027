/** المعرّفات المجهولة تُتجاهل، والناقصة تبقى في آخر الترتيب */
export function orderTabs<T extends { id: string }>(tabs: T[], order: string[]): T[] {
  const rank = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);
  return [...tabs].sort((a, b) => rank(a.id) - rank(b.id));
}
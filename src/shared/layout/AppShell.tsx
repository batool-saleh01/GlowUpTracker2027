"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { getNav } from "@/data/nav";
import { useLive } from "@/data/useLive";
import { orderTabs } from "@/domain/theme/order";
import "@/i18n";
import { sideItems, tabs } from "./nav";

const link =
  "flex min-h-11 items-center whitespace-nowrap rounded-xl px-3 transition duration-150 active:scale-[0.98] aria-[current=page]:bg-primary aria-[current=page]:text-on-primary";
const initial = { order: [] as string[], deenName: "" };

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const path = usePathname();
  const nav = useLive(getNav, initial);
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();

  const items = (list: typeof tabs) =>
    list.map(({ id, href }) => (
      <Link key={id} href={href} onClick={close} className={link} aria-current={path === href ? "page" : undefined}>
        {id === "deen" && nav.deenName ? nav.deenName : t(`nav.${id}`)}
      </Link>
    ));

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 border-l border-border bg-card p-3 md:block">
        <nav className="flex flex-col gap-1">{items(sideItems)}</nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex items-center gap-1 border-b border-border bg-bg p-2">
          <button className="grid size-11 shrink-0 place-items-center md:hidden"
            aria-label={t("nav.menu")} onClick={() => drawer.current?.showModal()}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <nav aria-label={t("nav.main")} className="flex gap-1 overflow-x-auto">{items(orderTabs(tabs, nav.order))}</nav>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>

      <dialog ref={drawer} onClick={(e) => e.target === e.currentTarget && close()}
        className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-64 bg-card p-0 text-text backdrop:bg-black/40">
        <div className="flex h-full flex-col gap-1 p-3">
          <button className={link} onClick={close}>{t("nav.close")}</button>
          {items(sideItems)}
        </div>
      </dialog>
    </div>
  );
}
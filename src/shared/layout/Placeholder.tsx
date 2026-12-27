"use client";
import { useTranslation } from "react-i18next";
import "@/i18n";

export default function Placeholder({ id }: { id: string }) {
  const { t } = useTranslation();
  return <h1 className="text-2xl font-bold">{t(`nav.${id}`)}</h1>;
}
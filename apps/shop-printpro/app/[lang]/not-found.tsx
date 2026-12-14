"use client";
import Link from "next/link";
import { useI18n } from "@/components/I18n";

export default function NotFound() {
  const { t, href } = useI18n();
  return (
    <section className="py-24 text-center">
      <p className="label text-[36px] md:text-[56px]">404</p>
      <p className="mt-2 opacity-70">{t("page.notFound")}</p>
      <Link href={href("/")} className="label mt-8 inline-block rounded-full bg-pp px-6 py-3 text-[13px]">{t("page.home")}</Link>
    </section>
  );
}

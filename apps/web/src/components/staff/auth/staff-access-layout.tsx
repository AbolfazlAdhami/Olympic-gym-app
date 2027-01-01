import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@ui";
import { cn } from "@/utils";
import styles from "./staff-access-layout.module.css";

type StaffAccessLayoutProps = {
  title: string;
  description: string;
  formTitle: string;
  footer: ReactNode;
  children: ReactNode;
};

export function StaffAccessLayout({ title, description, formTitle, footer, children }: StaffAccessLayoutProps) {
  return (
    <main className={cn(styles.layout, "mx-auto grid min-h-svh w-full max-w-7xl content-center gap-4 px-3 py-4 sm:gap-6 sm:px-7 sm:py-7 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:items-start lg:py-10")}>
      <header className={cn(styles.hero, "grid min-h-74 content-between gap-10 overflow-hidden rounded-[1.65rem] p-6 text-white shadow-xl sm:p-9 lg:sticky lg:top-10 lg:min-h-[min(42rem,calc(100svh-5rem))]")}>
        <Link href="/" aria-label="صفحهٔ اصلی المپیک" className="w-fit rounded-xl border border-white/35 bg-black/35 px-3 py-2 hover:border-white/60 hover:bg-black/50 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-olympic">
          <Image src="/images/olympic-navbar.svg" alt="" width={135} height={38} unoptimized />
        </Link>
        <div className="grid gap-4">
          <span aria-hidden="true" className="h-1 w-12 rounded-full bg-[#ff7a30]" />
          <h1 className="max-w-md text-3xl font-bold leading-tight text-balance sm:text-4xl xl:text-5xl">{title}</h1>
          <p className="max-w-sm text-sm leading-7 text-white/85 sm:text-base">{description}</p>
        </div>
      </header>
      <Card className={cn(styles.panel, "grid min-w-0 gap-6 rounded-[1.65rem] p-5 shadow-xl shadow-black/6 sm:p-8 lg:min-h-[min(42rem,calc(100svh-5rem))] lg:content-center xl:p-10")} aria-labelledby="access-title">
        <h2 id="access-title" className="border-b border-border pb-4 text-2xl leading-tight">{formTitle}</h2>
        {children}
        <nav aria-label="گزینه‌های ورود و ثبت‌نام" className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-3 text-sm font-bold text-primary-text [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:underline [&_a]:decoration-primary/40 [&_a]:underline-offset-4 [&_a:hover]:decoration-current motion-safe:[&_a]:transition-[text-decoration-color] motion-safe:[&_a]:duration-200 motion-safe:[&_a]:ease-olympic">
          {footer}
        </nav>
      </Card>
    </main>
  );
}

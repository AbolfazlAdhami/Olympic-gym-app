import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "../styles/globals.css";

const vazirmatn = localFont({
  src: [
    { path: "../../public/fonts/Vazirmatn_400Regular.ttf", weight: "400" },
    { path: "../../public/fonts/Vazirmatn_700Bold.ttf", weight: "700" },
  ],
  display: "swap",
  variable: "--font-vazirmatn",
});

export const metadata: Metadata = {
  title: { default: "المپیک | راهنمای تمرین بدنسازی", template: "%s | المپیک" },
  description: "حرکات بدنسازی را به فارسی پیدا کنید و اجرای آن‌ها را در اپلیکیشن المپیک ببینید.",
  icons: { icon: { url: "/icon.png", type: "image/png" } },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} bg-background font-sans text-foreground`}>
      <body>{children}</body>
    </html>
  );
}

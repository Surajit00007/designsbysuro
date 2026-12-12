import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "designsbySURO — Art for your walls. Graphics for your fits.",
  description: "Shop A4 wall posters and 240 GSM oversized graphic tees from designsbySURO.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

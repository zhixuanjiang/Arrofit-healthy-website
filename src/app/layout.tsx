import type { Metadata } from "next";
import "./globals.css";
import { AppChrome } from "@/components/app-chrome";
import { fontCaveat } from "@/lib/display-fonts";

export const metadata: Metadata = {
  title: "Fitness Demo",
  description: "B2C fitness insights demo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-Hans"
      className={`${fontCaveat.variable} min-h-dvh antialiased`}
    >
      <body className="flex min-h-dvh flex-col font-sans">
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}

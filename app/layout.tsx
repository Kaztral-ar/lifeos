import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LIFE OS — Personal Dashboard",
  description: "A personal life dashboard powered by Notion."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

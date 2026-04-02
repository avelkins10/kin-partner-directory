import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KIN Partner Directory",
  description: "KIN's subcontractor partner network — find the right partner for every deal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

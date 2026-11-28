import { icons } from "@/lib/shell";
import type { Metadata } from "next";

export const metadata: Metadata = { icons, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}

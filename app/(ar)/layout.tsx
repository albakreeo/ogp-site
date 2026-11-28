import type { Metadata } from "next";
import { Shell, icons, manifest } from "@/lib/shell";

export { viewport } from "@/lib/shell";
export const metadata: Metadata = { icons, manifest };

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return <Shell lang="ar">{children}</Shell>;
}

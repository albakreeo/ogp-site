import { PrivacyPage } from "@/lib/privacy-content";
import { privacyMetadata } from "@/lib/seo";

export const metadata = privacyMetadata("ar");

export default function Page() {
  return <PrivacyPage lang="ar" />;
}

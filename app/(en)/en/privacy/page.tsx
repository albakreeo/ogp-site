import { PrivacyPage } from "@/lib/privacy-content";
import { privacyMetadata } from "@/lib/seo";

export const metadata = privacyMetadata("en");

export default function Page() {
  return <PrivacyPage lang="en" />;
}

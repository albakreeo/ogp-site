import { PrivacyPage, privacyMetadata } from "@/lib/privacy-content";
import "@/app/site.css";

export const revalidate = 86400;
export const generateMetadata = () => privacyMetadata("ar");

export default function Page() {
  return <PrivacyPage lang="ar" />;
}

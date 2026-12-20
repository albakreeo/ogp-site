import { HomePage, homeMetadata } from "@/lib/home";
import "@/app/site.css";

// the teaser lists the newest live posts, so a scheduled post shows up within ten minutes
export const revalidate = 600;
export const generateMetadata = () => homeMetadata("en");

export default function Page() {
  return <HomePage lang="en" />;
}

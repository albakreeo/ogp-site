// The two languages of the site: Arabic lives at /…, English at /en/….

export type Lang = "ar" | "en";

export const homePath = (l: Lang) => (l === "ar" ? "/" : "/en");
export const privacyPath = (l: Lang) => (l === "ar" ? "/privacy" : "/en/privacy");

// The database read behind every public page, once per request (React cache), which also refreshes the
// live URLs that to() links to. Throws when a connected database fails (see loadSiteData).
import { cache } from "react";
import { setLiveRoutes } from "./live";
import { liveRoutes } from "./rules";
import { loadSiteData } from "./store";
import type { SiteData } from "./types";

export const getSiteData = cache(async (): Promise<SiteData> => {
  const data = await loadSiteData();
  setLiveRoutes(liveRoutes(data));
  return data;
});

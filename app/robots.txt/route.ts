import { ROBOTS_KEY } from "@/lib/files";
import { servedFile, textResponse } from "@/lib/files-store";

// Editable in /admin/files (saving refreshes it at once); without an edit it is the default from lib/files.ts.
export const revalidate = 86400;

export async function GET() {
  return textResponse(await servedFile(ROBOTS_KEY));
}

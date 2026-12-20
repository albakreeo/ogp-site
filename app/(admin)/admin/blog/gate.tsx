import { headers } from "next/headers";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { isDbConfigured } from "@/lib/db";

/** What a blog screen shows instead of itself when the visitor is not logged in or there is no database; null = go on. */
export async function gate(): Promise<React.ReactNode | null> {
  if (!isAdminAuthorized((await headers()).get("authorization"))) {
    return <p className="muted">Authentication required.</p>;
  }
  if (!isDbConfigured) {
    return (
      <div className="card narrow">
        <h1>Not connected to a database</h1>
        <p className="muted">Add a Neon Postgres database to the Vercel project, then redeploy.</p>
      </div>
    );
  }
  return null;
}

/** Image upload works only with a Vercel Blob store. */
export const uploadOn = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

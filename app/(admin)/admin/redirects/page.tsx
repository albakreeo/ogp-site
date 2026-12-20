import { headers } from "next/headers";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { isDbConfigured } from "@/lib/db";
import { listRedirects } from "@/lib/pages/store";
import { deleteRedirectAction } from "./actions";
import { AddRedirectForm } from "./add-form";
import { DeleteButton } from "./delete-button";

export const dynamic = "force-dynamic";

export default async function RedirectsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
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

  const q = ((await searchParams).q ?? "").trim().slice(0, 200);
  const all = await listRedirects();
  const needle = q.toLowerCase();
  const rows = needle ? all.filter((r) => `${r.from}\n${r.to}`.toLowerCase().includes(needle)) : all;

  return (
    <div className="stack">
      <div className="head">
        <div>
          <h1>Redirects</h1>
          <p className="muted">Redirects start working within about a minute of saving.</p>
        </div>
        <form className="search" action="/admin/redirects" method="get">
          <input type="search" name="q" defaultValue={q} placeholder="Search old or new URL…" aria-label="Search redirects" />
          <button type="submit">Search</button>
        </form>
      </div>

      <AddRedirectForm />

      {rows.length === 0 ? (
        <div className="card empty">
          <h2>{q ? "No redirects match this search" : "No redirects yet"}</h2>
          <p className="muted">Changing a page&rsquo;s URL in Pages adds one automatically.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="tbl">
            <thead>
              <tr>
                <th>From</th>
                <th>To</th>
                <th>Type</th>
                <th>Source</th>
                <th>Created</th>
                <th aria-label="Delete" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td data-label="From" className="anywhere">{r.from}</td>
                  <td data-label="To" className="anywhere">{r.to}</td>
                  <td data-label="Type">{r.status}</td>
                  <td data-label="Source">{r.auto ? "auto" : "manual"}</td>
                  <td data-label="Created">{r.createdAt.slice(0, 10)}</td>
                  <td data-label="">
                    <form action={deleteRedirectAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <DeleteButton from={r.from} />
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Starts the production build on a free port and reads the parts of a page that must survive a redesign.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createServer } from "node:net";
import path from "node:path";

const freePort = () =>
  new Promise((resolve) => {
    const s = createServer().listen(0, () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === "EPERM";
  }
};

/**
 * One test file at a time uses the build: `node --test` runs the files in parallel, and two servers rendering the
 * same blog page on its first visit write the same file in .next, so one of them could read it half written.
 * A folder in .next is the lock (mkdir is atomic); a lock left by a process that is gone is taken over.
 */
async function lockBuild() {
  const lock = path.join(process.cwd(), ".next", "test-site.lock");
  for (let i = 0; i < 6000; i++) {
    try {
      fs.mkdirSync(lock);
      fs.writeFileSync(path.join(lock, "pid"), String(process.pid));
      const release = () => fs.rmSync(lock, { recursive: true, force: true });
      process.once("exit", release);
      return release;
    } catch (err) {
      if (err.code !== "EEXIST") throw err;
      const pid = Number(fs.readFileSync(path.join(lock, "pid"), { encoding: "utf8", flag: "a+" }));
      if (pid && !alive(pid)) fs.rmSync(lock, { recursive: true, force: true });
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  throw new Error("another test kept the built site for 10 minutes");
}

/** Runs `next start` (needs `npm run build` first) without a database or mail key, so nothing is stored or sent. */
export async function startSite() {
  const release = await lockBuild();
  const port = await freePort();
  const env = { ...process.env, DATABASE_URL: "", POSTGRES_URL: "", RESEND_API_KEY: "" };
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { env, stdio: "ignore" });
  const base = `http://localhost:${port}`;
  const stop = () => {
    child.kill();
    release();
  };
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(base, { method: "HEAD" });
      return { base, stop };
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  stop();
  throw new Error("the site did not start: run `npm run build` first");
}

export const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}(?:="([^"]*)")?(?=[\\s/>])`, "i").exec(tag);
  return m ? decode(m[1] ?? "") : undefined;
};
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? [];
const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 12);

/** The words a visitor reads, without scripts, styles, tags or the footer year (it changes every January). */
export const visibleText = (html) =>
  decode(
    html
      .replace(/<span class="yr">\d{4}<\/span>/g, "")
      .replace(/<script\b.*?<\/script>/gs, " ")
      .replace(/<style\b.*?<\/style>/gs, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();

/** Every link target in document order, so a broken or moved internal link changes the snapshot. */
export const linkTargets = (html) => [...html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => decode(m[1]));

/** Every <meta name|property=...> of a page: key -> contents in document order. */
export function metaTags(html) {
  const out = {};
  for (const t of tags(html, "meta")) {
    const k = attr(t, "property") ?? attr(t, "name");
    if (k) (out[k] ??= []).push(attr(t, "content"));
  }
  return out;
}

/** What search engines, GTM and the lead API depend on. */
export function readPage(html) {
  const meta = (k) => attr(tags(html, "meta").find((t) => attr(t, "name") === k || attr(t, "property") === k) ?? "", "content");
  const links = tags(html, "link");
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const form = /<form\b[^>]*id="lead"[^>]*>.*?<\/form>/s.exec(html)?.[0] ?? "";
  const root = tags(html, "html")[0];
  return {
    lang: attr(root, "lang"),
    dir: attr(root, "dir"),
    title: decode(/<title>(.*?)<\/title>/s.exec(html)?.[1] ?? ""),
    description: meta("description"),
    ogTitle: meta("og:title"),
    ogImage: meta("og:image"),
    canonical: attr(links.find((t) => attr(t, "rel") === "canonical") ?? "", "href"),
    hreflang: Object.fromEntries(links.filter((t) => attr(t, "hrefLang")).map((t) => [attr(t, "hrefLang"), attr(t, "href")])),
    jsonLd: jsonLd.map((d) => `${d["@type"] ?? "graph"} ${createHash("sha1").update(JSON.stringify(d)).digest("hex").slice(0, 10)}`),
    h1: tags(html, "h1").length,
    ...(meta("robots") ? { robots: meta("robots") } : {}),
    text: `${sha(visibleText(html))} ${visibleText(html).length}`,
    links: `${sha(linkTargets(html).join("\n"))} ${linkTargets(html).length}`,
    formFields: tags(form, "(?:input|select)").map((t) => `${attr(t, "name")}${attr(t, "required") === undefined ? "" : " required"}`),
    gtm: html.includes("GTM-W8QSFDCZ"),
  };
}

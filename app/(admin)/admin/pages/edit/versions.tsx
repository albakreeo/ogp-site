import { publicPath } from "@/lib/pages/rules";
import type { Version } from "@/lib/pages/store";
import type { PageDefaults } from "@/lib/pages/types";
import { restoreVersionAction } from "../actions";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Riyadh",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** "default page content" or "3 content fields edited". */
const edited = (v: Version) => {
  const n = Object.keys(v.values.content ?? {}).length;
  return n ? `${n} content ${n === 1 ? "field" : "fields"} edited` : "default page content";
};

/** The state before each of the last saves of one language. */
export function Versions({ versions, defaults }: { versions: Version[]; defaults: PageDefaults }) {
  const { key, lang } = defaults;
  return (
    <div className="card">
      <h2>Earlier versions</h2>
      {versions.length === 0 ? (
        <p className="none">None yet. Each save keeps the state it replaces (the last 20).</p>
      ) : (
        <>
          <p className="muted">What this language looked like before each save. Times in Riyadh time.</p>
          <ul className="versions">
            {versions.map((v) => (
              <li key={v.id}>
                <div>
                  <time dateTime={v.createdAt}>{dateFormat.format(new Date(v.createdAt))}</time>
                  <p dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>{v.values.metaTitle ?? defaults.title}</p>
                  <p className="muted">
                    {publicPath(lang, key === "/" ? "/" : (v.values.path ?? key))}
                    {v.values.noindex ? " · noindex" : ""}
                    {" · "}
                    {v.values.faq === null ? "default questions" : `${v.values.faq.length} ${v.values.faq.length === 1 ? "question" : "questions"}`}
                    {defaults.fields?.length ? ` · ${edited(v)}` : ""}
                  </p>
                </div>
                <form action={restoreVersionAction}>
                  <input type="hidden" name="id" value={v.id} />
                  <input type="hidden" name="key" value={key} />
                  <input type="hidden" name="lang" value={lang} />
                  <button type="submit" className="ghost">Restore</button>
                </form>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

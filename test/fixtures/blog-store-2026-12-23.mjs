// What the site did with the blog tables before each language became an article of its own (lib/blog/store.ts of
// 2026-12-23, commit 2313d0a): its reads, its save and its "new post", as SQL. If that version is deployed again it
// runs exactly these on the upgraded database, so test/articles.test.mjs runs them too. Do not update this file.
// `c` is a pg client or pool.

/** The posts as that version showed them: one row per address, shared settings, both languages' texts. */
export async function oldLoad(c) {
  const posts = await c.query(
    `select id, slug, category_id, author_id, status, publish_at, cover_url, toc, related_service, related_posts, created_at, updated_at,
         updated_on::text as updated_on, updated_at::text as version from posts order by publish_at desc nulls last, id asc`,
  );
  const texts = await c.query("select post_id, lang, title, lead, summary, body, cover_alt, content_updated_at from post_translations");
  const text = new Map(texts.rows.map((r) => [`${r.post_id}|${r.lang}`, r]));
  return posts.rows.map((r) => ({ ...r, live: r.status === "published" && r.publish_at !== null && r.publish_at <= new Date(), ar: text.get(`${r.id}|ar`), en: text.get(`${r.id}|en`) }));
}

/** Its save: the shared settings on posts, then both languages. `t` is { ar: [title, lead, summary, body, coverAlt], en: [...] }. */
export async function oldSave(c, id, s, t) {
  const cur = await c.query("select updated_at::text as version, cover_url from posts where id = $1 for update", [id]);
  const { rows } = await c.query(
    `update posts set category_id = $2, author_id = $3, status = $4, publish_at = $5, cover_url = $6, toc = $7, related_service = $8,
         related_posts = $9, updated_on = $10::date, updated_at = clock_timestamp() where id = $1 returning updated_at::text as version`,
    [id, s.categoryId, s.authorId, s.status, s.publishAt, s.cover, s.toc, s.relatedService, s.relatedPosts, s.updatedOn],
  );
  for (const lang of ["ar", "en"]) {
    const [title, lead, summary, body, coverAlt] = t[lang];
    await c.query(
      `insert into post_translations (post_id, lang, title, lead, summary, body, cover_alt, content_updated_at)
         values ($1, $2, $3, $4, $5, $6::jsonb, $7, clock_timestamp())
         on conflict (post_id, lang) do update set title = excluded.title, lead = excluded.lead, summary = excluded.summary, body = excluded.body,
           cover_alt = excluded.cover_alt,
           content_updated_at = case
             when $8::boolean or (post_translations.title, post_translations.lead, post_translations.summary, post_translations.body, post_translations.cover_alt)
               is distinct from (excluded.title, excluded.lead, excluded.summary, excluded.body, excluded.cover_alt) then clock_timestamp()
             else coalesce(post_translations.content_updated_at, $9::timestamptz) end`,
      [id, lang, title, lead, summary, JSON.stringify(body), coverAlt, s.cover !== cur.rows[0].cover_url, cur.rows[0].version],
    );
  }
  return rows[0].version;
}

/** Its "new post": a draft with both languages empty. */
export async function oldCreate(c, slug, categoryId) {
  const { rows } = await c.query("insert into posts (slug, category_id) values ($1, $2) returning id", [slug, categoryId]);
  for (const lang of ["ar", "en"]) await c.query("insert into post_translations (post_id, lang, body) values ($1, $2, $3::jsonb)", [rows[0].id, lang, JSON.stringify({ type: "doc", content: [] })]);
  return rows[0].id;
}

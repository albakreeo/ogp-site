"use client";

import { useEffect, useRef, useState } from "react";
import { HINTS, LIMITS } from "@/lib/pages/rules";
import type { ShareImage, ShareSource } from "@/lib/pages/share";
import type { TranslationInput } from "@/lib/pages/types";
import { ImageField } from "../../blog/image-field";
import { TextField } from "./text-field";
import type { FormValues } from "./values";

/** What the preview needs from the server: the site's domain, the image used when none is set, the code's title and description. */
export type ShareContext = {
  domain: string;
  fallback: { image: ShareImage; source: ShareSource };
  defaultTitle: string;
  defaultDescription: string;
};

const SOURCE: Record<ShareSource, string> = {
  cover: "the post cover",
  photo: "the author photo",
  site: "the share image set in SEO & content",
  default: "the default OGP card",
};

/** Fields of the form the preview follows as they are typed. */
const LIVE = ["metaTitle", "metaDescription", "ogTitle", "ogDescription"] as const;
type Live = Record<(typeof LIVE)[number], string>;

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * Open Graph / Twitter fields of one language and a preview of the card people see when the page is shared.
 * Empty fields fall back to the meta title and description; no image falls back to `ctx.fallback`.
 */
export function ShareFields({
  values,
  rtl,
  errors,
  uploadOn,
  ctx,
}: {
  values: FormValues;
  rtl: boolean;
  errors: Partial<Record<keyof TranslationInput, string>>;
  uploadOn: boolean;
  ctx: ShareContext;
}) {
  const ref = useRef<HTMLFieldSetElement>(null);
  const [live, setLive] = useState<Live>(() => ({
    metaTitle: values.metaTitle,
    metaDescription: values.metaDescription,
    ogTitle: values.ogTitle,
    ogDescription: values.ogDescription,
  }));
  const [image, setImage] = useState({ url: values.ogImage, width: values.ogImageWidth, height: values.ogImageHeight });

  // the text fields are uncontrolled (see TextField): follow what is typed through the form's input events
  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    const onInput = (e: Event) => {
      const t = e.target as HTMLInputElement;
      if ((LIVE as readonly string[]).includes(t.name)) setLive((x) => ({ ...x, [t.name]: t.value }));
    };
    form.addEventListener("input", onInput);
    return () => form.removeEventListener("input", onInput);
  }, []);

  const metaTitle = oneLine(live.metaTitle) || ctx.defaultTitle;
  const metaDescription = oneLine(live.metaDescription) || ctx.defaultDescription;
  const title = oneLine(live.ogTitle) || metaTitle;
  const description = oneLine(live.ogDescription) || metaDescription;
  const shown = image.url || ctx.fallback.image.url;
  const size = image.url && image.width && image.height ? { w: Number(image.width), h: Number(image.height) } : null;
  const dir = rtl ? "rtl" : "ltr";

  return (
    <fieldset ref={ref}>
      <legend>Social sharing</legend>
      <p className="muted small">
        The card Facebook, WhatsApp, LinkedIn and X show when someone shares this page (Open Graph and Twitter tags). Empty fields use the meta title and description.
      </p>
      <div className="share-grid">
        <div className="share-fields">
          <TextField
            name="ogTitle"
            label="Share title"
            defaultValue={values.ogTitle}
            placeholder={metaTitle}
            rtl={rtl}
            max={LIMITS.ogTitle}
            counterAt={HINTS.ogTitle}
            error={errors.ogTitle}
            hint="Empty = the meta title."
          />
          <TextField
            name="ogDescription"
            label="Share description"
            defaultValue={values.ogDescription}
            placeholder={metaDescription}
            rtl={rtl}
            rows={3}
            max={LIMITS.ogDescription}
            counterAt={HINTS.ogDescription}
            error={errors.ogDescription}
            hint="Empty = the meta description."
          />
          <ImageField
            name="ogImage"
            label="Share image"
            folder="og"
            initial={values.ogImage || null}
            uploadOn={uploadOn}
            invalid={Boolean(errors.ogImage)}
            onChange={(up) => setImage({ url: up.url, width: up.width ? String(up.width) : "", height: up.height ? String(up.height) : "" })}
            hint={`Best at 1200 × 630 px. Empty = ${SOURCE[ctx.fallback.source]}.`}
          />
          <input type="hidden" name="ogImageWidth" value={image.url ? image.width : ""} />
          <input type="hidden" name="ogImageHeight" value={image.url ? image.height : ""} />
          {errors.ogImage && <span className="err">{errors.ogImage}</span>}
          {image.url && (
            <TextField
              name="ogImageAlt"
              label="Alt text of the share image (required)"
              defaultValue={values.ogImageAlt}
              rtl={rtl}
              max={LIMITS.ogImageAlt}
              error={errors.ogImageAlt}
              hint="What the picture shows, in this language. Read out to people who cannot see it."
            />
          )}
          {!image.url && errors.ogImageAlt && <span className="err">{errors.ogImageAlt}</span>}
        </div>

        <figure className="share-preview">
          <figcaption className="lbl">Share preview</figcaption>
          <div className="share-card" data-testid="share-card">
            {/* a plain img: the admin needs no image optimizer */}
            <img src={shown} alt="" />
            <div dir={dir}>
              <span className="share-domain" dir="ltr">{ctx.domain}</span>
              <b>{title}</b>
              <p>{description}</p>
            </div>
          </div>
          <ul className="share-from muted small">
            <li>Title and description: {oneLine(live.ogTitle) || oneLine(live.ogDescription) ? "the share fields, else the meta tags" : "the meta title and description"}</li>
            <li>Image: {image.url ? "the share image above" : SOURCE[ctx.fallback.source]}{size ? ` (${size.w} × ${size.h} px)` : ""}</li>
          </ul>
          {size && (size.w < 600 || size.h < 315) && (
            <p className="note warn small">This picture is small ({size.w} × {size.h} px): networks may show it as a small thumbnail. Use 1200 × 630 px.</p>
          )}
        </figure>
      </div>
    </fieldset>
  );
}

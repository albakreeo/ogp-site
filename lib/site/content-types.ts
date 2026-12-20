// Types for the long-form content added after the Dec 2026 pre-launch review
// (deeper inner pages and the blog). Every text is bilingual: { en, ar }.
import type { CaseSlug, IndustrySlug, ServiceSlug, T } from "./data";
import type { TiptapDoc } from "../blog/types";

/** A titled block of body text: an H2, one or more paragraphs, and an optional bullet list. */
export type Section = { h: T; p: T[]; list?: T[] };

/**
 * A text card as a page shows it: the code's text, or the text edited in /admin/pages (`doc`, one language, shown
 * by the blog renderer instead of `p` and `list`). `id` keeps the heading's anchor of the code when it was edited.
 */
export type Shown<S extends { p: T[]; list?: T[] }> = S & { doc?: TiptapDoc; id?: string };
export type ShownSection = Shown<Section>;
export type QA = { q: T; a: T };

/** Extra depth for one service page (target 900–1,200 words of body text per language). */
export type ServiceDepth = {
  /** Expanded deliverables: each item a short title plus one or two sentences. */
  deliver: { t: T; d: T }[];
  /** Platforms and sectors paragraph(s), plus any other sections. */
  sections: Section[];
  /** Exactly five service-specific questions with full answers. */
  faq: QA[];
};

export type CaseDepth = { sections: Section[] };
export type IndustryDepth = { sections: Section[] };

export type HubDepth = {
  /** Opening paragraphs targeting the broad term. */
  intro: Section[];
  /** Two lines of explanation per grid item, keyed by slug. */
  items: Record<string, T>;
};

export type BlogCategory = {
  slug: string;
  /** Category names are commercial terms, as in the review (e.g. "Paid advertising in Saudi Arabia"). */
  name: T;
  description: T;
  /** The service page this category feeds. */
  service: ServiceSlug;
};

export type Article = {
  slug: string;
  category: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** H1. */
  title: T;
  /** <title> without the " | OGP" suffix, max 50 characters. */
  metaTitle: T;
  /** Meta description, 140–155 characters. */
  description: T;
  lead: T;
  sections: Section[];
  /** Closing paragraph that ends in a descriptive anchor link to a service page. */
  closing: { text: T; anchor: T; service: ServiceSlug };
};

export type { CaseSlug, IndustrySlug, ServiceSlug };

"use client";

import { useEffect, useRef, type RefObject } from "react";

/** What a form would post, as text. The version and "save anyway" are not the editor's own changes. */
export const formText = (form: HTMLFormElement) =>
  JSON.stringify([...new FormData(form)].filter(([name]) => name !== "version" && name !== "force").map(([name, value]) => [name, String(value)]));

/**
 * The browser asks before it leaves a page whose form has changes that are not saved. Returns the text of the form as
 * last saved: the form sets it after each save.
 */
export function useLeaveWarning(form: RefObject<HTMLFormElement | null>, on = true): RefObject<string> {
  const saved = useRef("");
  useEffect(() => {
    if (!on || !form.current) return;
    saved.current = formText(form.current);
    const ask = (e: BeforeUnloadEvent) => {
      if (form.current && formText(form.current) !== saved.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [form, on]);
  return saved;
}

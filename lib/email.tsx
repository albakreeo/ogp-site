"use client";
import { useEffect, useState } from "react";

// The address is assembled in the browser, so it never appears in the HTML that
// email-harvesting crawlers read. Until then it shows in a non-clickable "[at]" form.
const USER = "info";
const DOMAIN = "ogpdigital.com";

export function Email() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <span translate="no">{`${USER} [at] ${DOMAIN}`}</span>;
  const address = `${USER}@${DOMAIN}`;
  return (
    <a href={`mailto:${address}`} translate="no">
      {address}
    </a>
  );
}

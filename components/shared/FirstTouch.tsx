"use client";

import { useEffect } from "react";
import { trackWhatsApp } from "@/lib/analytics";
import { firstTouch } from "@/lib/inquiry-attribution";
import { WA_NUMBER } from "@/lib/wa";

// Also cover ordinary WhatsApp links in CMS content. Explicitly instrumented CTAs
// already know their placement; article-share links have no business recipient.
export function FirstTouch({ whatsappNumber }: { whatsappNumber?: string | null }) {
  useEffect(() => {
    firstTouch();
    const recipients = new Set([WA_NUMBER, whatsappNumber?.replace(/\D/g, "")].filter(Boolean));
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.hasAttribute("data-inquiry-wa")) return;
      let url: URL;
      try { url = new URL(anchor.href); } catch { return; }
      const recipient = url.hostname === "wa.me" ? url.pathname.slice(1)
        : url.hostname === "api.whatsapp.com" ? url.searchParams.get("phone") : null;
      if (recipient && recipients.has(recipient)) trackWhatsApp("general");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [whatsappNumber]);
  return null;
}

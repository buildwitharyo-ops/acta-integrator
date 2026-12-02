"use client";

import styles from "./scene.module.css";
import { useLayoutEffect, useRef, useState } from "react";

export function useRoomFullscreen() {
  const workspace = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const wasExpanded = useRef(false);

  useLayoutEffect(() => {
    const panel = workspace.current;
    if (!panel) return;
    if (!expanded) {
      if (!wasExpanded.current) return;
      wasExpanded.current = false;
      // Hiding a popover can restore its previous focus after the React cleanup.
      const frame = requestAnimationFrame(() => toggle.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(frame);
    }
    wasExpanded.current = true;

    panel.classList.add(styles.fullWorkspace!);
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "Editor ruang layar penuh");
    // One top-layer element keeps the canvas, toolbar and inspector in the same
    // hit-testing surface. A fixed editor is the fallback on older browsers.
    if (panel.showPopover) {
      panel.setAttribute("popover", "manual");
      try {
        panel.showPopover();
      } catch {
        panel.removeAttribute("popover");
      }
    }

    const hidden: HTMLElement[] = [];
    for (let node: HTMLElement = panel; node.parentElement; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert &&
            !sibling.matches("script,style,link")) {
          sibling.inert = true;
          hidden.push(sibling);
        }
      }
      if (node.parentElement === document.body) break;
    }
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const button = toggle.current;
    button?.focus({ preventScroll: true });

    function keyboard(event: KeyboardEvent) {
      if (event.defaultPrevented) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setExpanded(false);
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(panel!.querySelectorAll<HTMLElement>(
        "button:not(:disabled), summary, select:not(:disabled), input:not(:disabled), a[href], [tabindex='0']",
      )).filter((el) => el.getClientRects().length && getComputedStyle(el).visibility === "visible");
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => {
      window.removeEventListener("keydown", keyboard);
      if (panel.hasAttribute("popover")) {
        if (panel.isConnected && panel.matches(":popover-open")) panel.hidePopover();
        panel.removeAttribute("popover");
      }
      panel.classList.remove(styles.fullWorkspace!);
      panel.removeAttribute("role");
      panel.removeAttribute("aria-modal");
      panel.removeAttribute("aria-label");
      hidden.forEach((el) => { el.inert = false; });
      document.body.style.overflow = overflow;
    };
  }, [expanded]);

  return { workspace, toggle, expanded, setExpanded };
}

"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "./RouteTransition.module.css";

const ARRIVE = 460;
const LEAVE = 620;
/** If the next page takes longer than this, get out of the way and let its loading state show. */
const PATIENCE = 6000;

const OFFSTAGE = "calc(100vw + 46vh)";

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/** Resolves when the page has replaced its loading state, and has the section the address points to. */
async function pageReady(patience: number) {
  const until = performance.now() + patience;
  const id = decodeURIComponent(location.hash.slice(1));
  const waiting = () => document.querySelector("[data-loading]") || (id && !document.getElementById(id));
  while (waiting() && performance.now() < until) await nextFrame();
  return id ? document.getElementById(id) : null;
}

/** Covers the change between two pages with a passing train. Without it, links work as they always do. */
export function RouteTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const trainRef = useRef<HTMLDivElement>(null);
  const departRef = useRef<(() => void) | null>(null);
  const firstPathRef = useRef(pathname);
  const traversedRef = useRef(false);

  useEffect(() => {
    if (firstPathRef.current === pathname) return;
    firstPathRef.current = "";
    const traversed = traversedRef.current;
    traversedRef.current = false;
    let current = true;

    // Next looks for the section while the loading state is still up, so it never finds it.
    pageReady(PATIENCE).then((section) => {
      if (!current) return;
      if (section && !traversed) section.scrollIntoView({ behavior: "instant" });
      departRef.current?.();
    });
    return () => {
      current = false;
    };
  }, [pathname]);

  useEffect(() => {
    const overlay = overlayRef.current;
    const train = trainRef.current;
    if (!overlay || !train) return;
    let giveUp: ReturnType<typeof setTimeout>;

    const travel = (from: string, to: string, duration: number, easing: string) =>
      train.animate([{ transform: `translateX(${from})` }, { transform: `translateX(${to})` }], { duration, easing, fill: "forwards" }).finished;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target || link.hasAttribute("download") || link.origin !== location.origin || link.pathname === location.pathname) return;
      // The section is on this page too, so there is nowhere to travel to.
      if (link.hash && document.getElementById(decodeURIComponent(link.hash.slice(1)))) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      if (departRef.current) return;

      const destination = link.pathname + link.search + link.hash;
      const covered = travel(OFFSTAGE, "0px", ARRIVE, "cubic-bezier(0.3, 0, 0.35, 1)");
      overlay.style.visibility = "visible";

      let departed = false;
      departRef.current = async () => {
        if (departed) return;
        departed = true;
        clearTimeout(giveUp);
        delete overlay.dataset.waiting;
        try {
          await covered;
          await travel("0px", `calc(${OFFSTAGE} * -1)`, LEAVE, "cubic-bezier(0.55, 0, 0.6, 1)");
        } finally {
          overlay.style.visibility = "hidden";
          departRef.current = null;
        }
      };
      covered.finally(() => {
        router.push(destination);
        setTimeout(() => {
          if (!departed) overlay.dataset.waiting = "";
        }, 160);
      });
      giveUp = setTimeout(() => departRef.current?.(), PATIENCE);
    };

    const onTraverse = () => {
      traversedRef.current = true;
    };

    // Capture, so this runs before Next's own link handler, which then leaves the click alone.
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onTraverse);
    return () => {
      clearTimeout(giveUp);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onTraverse);
    };
  }, [router]);

  return (
    <div ref={overlayRef} aria-hidden="true" className={styles.passing}>
      <div ref={trainRef} className={styles.train}>
        <div className={styles.nose} />
        <div className={styles.body}>
          <div className={styles.windows}>
            <span />
            <span />
            <span />
          </div>
        </div>
        <div className={`${styles.nose} ${styles.tail}`} />
      </div>
    </div>
  );
}

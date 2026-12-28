"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import type { NavLink, SocialLink } from "@/entities/portfolio/model/portfolio";
import { ThemeChoice, ThemeToggle } from "@/features/theme-toggle/ui/ThemeToggle";
import { useStillness } from "@/shared/lib/use-stillness";
import { useLinePosition } from "@/widgets/navigation/model/use-line-position";
import styles from "./Navbar.module.css";

type NavbarProps = {
  navLinks: NavLink[];
  social: Record<string, SocialLink>;
};

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled])";
const SOCIAL_ICONS = { github: FaGithub, linkedin: FaLinkedin } as const;

const anchorOf = (href: string) => (href.startsWith("/#") ? href.slice(2) : undefined);

/** Every page ends with the contact section, so an anchor may already be on the page you are on. */
function followAnchor(event: MouseEvent<HTMLAnchorElement>, href: string) {
  const target = document.getElementById(anchorOf(href) ?? "");
  if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.history.pushState(null, "", `#${target.id}`);
  target.scrollIntoView();
}

export function Navbar({ navLinks, social }: NavbarProps) {
  const pathname = usePathname();
  const still = useStillness();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const currentStop = useLinePosition(stripRef, markerRef, headerRef, pathname);
  const close = useCallback(() => setOpen(false), []);

  const stops = navLinks.filter((link) => link.group === "primary");
  const pages = navLinks.filter((link) => link.group === "secondary");

  useEffect(() => {
    if (!open) return;

    const { body } = document;
    const menuButton = menuButtonRef.current;
    const originalOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key !== "Tab") return;
      const focusable = [...(menuRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
      const edge = event.shiftKey ? focusable[0] : focusable[focusable.length - 1];
      if (document.activeElement === edge) {
        event.preventDefault();
        (event.shiftKey ? focusable[focusable.length - 1] : focusable[0])?.focus();
      }
    };
    const wide = window.matchMedia?.("(min-width: 901px)");

    document.addEventListener("keydown", onKeyDown);
    wide?.addEventListener("change", close);
    return () => {
      body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", onKeyDown);
      wide?.removeEventListener("change", close);
      menuButton?.focus();
    };
  }, [close, open]);

  return (
    <>
      <header ref={headerRef} inert={open} data-surface="sky" className={styles.header}>
        <div className={styles.bar}>
          <Link href="/" aria-label="Håvard Vestbø, home" className={styles.brand}>
            a
          </Link>

          <nav ref={stripRef} aria-label="Main" className={styles.strip}>
            {stops.length > 0 && <span aria-hidden="true" className={styles.track} />}
            <span ref={markerRef} aria-hidden="true" className={styles.marker} style={{ visibility: "hidden" }} />
            {stops.map((link) => {
              const anchor = anchorOf(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-anchor={anchor}
                  aria-current={anchor && (anchor === currentStop || pathname === `/${anchor}`) ? "location" : undefined}
                  onClick={(event) => followAnchor(event, link.href)}
                  className={styles.stop}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className={styles.side}>
            {pages.map((link) => (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={styles.page}>
                {link.label}
              </Link>
            ))}
            <ThemeToggle />
            <button ref={menuButtonRef} type="button" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)} className={styles.menuButton}>
              Menu
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={styles.menu}
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: still ? 0 : 0.45, ease: [0.5, 0, 0.2, 1] }}
          >
            <div className={styles.bar}>
              <span aria-hidden="true" className={styles.brand}>
                a
              </span>
              <button type="button" onClick={close} className={styles.menuButton}>
                Close
              </button>
            </div>

            <nav aria-label="Mobile" style={{ display: "contents" }}>
              <ul className={styles.route}>
                {[...stops, ...pages].map((link, index) => (
                  <li key={link.href} className={link.group === "secondary" ? styles.minor : undefined} style={{ "--i": index } as CSSProperties}>
                    <Link
                      href={link.href}
                      aria-current={pathname === link.href ? "page" : undefined}
                      onClick={(event) => {
                        close();
                        followAnchor(event, link.href);
                      }}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.menuFoot}>
              <ThemeChoice />
              <div className={styles.socials}>
                {Object.entries(social).map(([key, { url, label }]) => {
                  const Icon = SOCIAL_ICONS[key as keyof typeof SOCIAL_ICONS];
                  return (
                    <a key={key} href={url} target="_blank" rel="noopener noreferrer">
                      {Icon ? <Icon aria-hidden="true" /> : null}
                      {label}
                    </a>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

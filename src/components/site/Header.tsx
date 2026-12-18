"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { EXTERNAL, NAV, PRIMARY } from "@/lib/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Le menu se ferme à chaque changement de page (synchronisation avec le routeur).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panelRef.current?.querySelector<HTMLElement>("a,button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Aller au contenu
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 h-[var(--header-h)] border-b transition-colors duration-300",
          scrolled || open ? "border-line bg-paper/92 backdrop-blur-md" : "border-transparent bg-paper/0",
        )}
      >
        <div className="shell flex h-full items-center justify-between gap-6">
          <Link href="/" aria-label="IntrepidCore, accueil" className="shrink-0">
            <Logo className="h-[22px] w-auto sm:h-[24px]" />
          </Link>

          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {PRIMARY.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={isActive(pathname, l.href) ? "page" : undefined}
                    className={cn(
                      "relative py-2 text-small transition-colors",
                      isActive(pathname, l.href) ? "text-ink" : "text-ink-2 hover:text-ink",
                    )}
                  >
                    {l.label}
                    <span
                      className={cn(
                        "absolute inset-x-0 -bottom-[3px] h-px origin-left bg-cyan transition-transform duration-300",
                        isActive(pathname, l.href) ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={EXTERNAL.beta}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-10 items-center bg-ink px-4 text-small text-paper transition-colors hover:bg-cyan-ink sm:inline-flex"
            >
              Rejoindre la bêta
            </a>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="menu-principal"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-10 items-center gap-3 border border-line px-4 text-small text-ink transition-colors hover:border-ink"
            >
              <span>{open ? "Fermer" : "Menu"}</span>
              <span aria-hidden className="relative block h-2.5 w-4">
                <span className={cn("absolute left-0 top-0 h-px w-4 bg-ink transition-transform duration-300", open && "translate-y-[5px] rotate-45")} />
                <span className={cn("absolute bottom-0 left-0 h-px w-4 bg-ink transition-transform duration-300", open && "-translate-y-[4px] -rotate-45")} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-principal"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className="fixed inset-0 top-[var(--header-h)] z-40 overflow-y-auto bg-paper"
      >
        <div className="shell grid-12 gap-y-12 pb-28 pt-10 sm:pb-16 md:pt-16">
          {NAV.map((g, gi) => (
            <section key={g.title} className="col-span-12 md:col-span-4" style={{ animation: open ? `menu-in 420ms var(--ease) ${gi * 60}ms both` : undefined }}>
              <h2 className="border-b border-line pb-3 text-small text-ink-3">{g.title}</h2>
              <ul className="mt-2">
                {g.links.map((l) => (
                  <li key={l.href} className="border-b border-line">
                    <a
                      href={l.href}
                      {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline justify-between gap-4 py-4"
                    >
                      <span className="text-h4 font-light text-ink transition-colors group-hover:text-cyan-ink">{l.label}</span>
                      {l.note ? <span className="hidden text-small text-ink-3 sm:inline">{l.note}</span> : null}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="col-span-12 text-small text-ink-3">Lomé, Togo. Logiciels de calcul pour l&apos;ingénierie civile.</p>
        </div>
      </div>

      {/* Téléphone : l'action principale reste sous le pouce. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 backdrop-blur-md sm:hidden">
        <div className="shell flex h-14 items-center justify-between gap-3">
          <span className="text-caption text-ink-3">Bêta de LCPI V1, du 28 décembre au 28 janvier</span>
          <a
            href={EXTERNAL.beta}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 shrink-0 items-center bg-ink px-4 text-small text-paper"
          >
            Rejoindre
          </a>
        </div>
      </div>
    </>
  );
}

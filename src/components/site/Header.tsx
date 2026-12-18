"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { EXTERNAL, PRIMARY } from "@/lib/site";
import { cn } from "@/lib/utils";

export type MenuArticle = { slug: string; title: string; dateLabel: string; category: string; cover: string | null };

type Entry = { label: string; href: string; note?: string; children?: { label: string; href: string }[] };

/** Navigation hiérarchique du menu : chaque page parente montre ses sous-parties. */
const NAVIGATION: Entry[] = [
  {
    label: "LCPI",
    href: "/produits/lcpi",
    note: "Logiciel de calcul et plateforme d'ingénierie",
    children: [
      { label: "LCPI AEP", href: "/produits/lcpi/aep" },
      { label: "LCPI Structure", href: "/produits/lcpi/structure" },
      { label: "LCPI Assainissement", href: "/produits/lcpi/assainissement" },
      { label: "Parcours d'un calcul", href: "/produits/lcpi#parcours" },
      { label: "Tarifs", href: "/tarifs" },
    ],
  },
  {
    label: "ICES",
    href: "/produits/ices",
    note: "Standard ouvert de preuve de calcul",
    children: [
      { label: "Trois garanties", href: "/produits/ices#doctrine" },
      { label: "Gouvernance", href: "/produits/ices#gouvernance" },
      { label: "Livre blanc (PDF)", href: EXTERNAL.whitepaper },
    ],
  },
  { label: "Publications", href: "/publications", note: "Articles de Medium et de Substack" },
  { label: "En développement", href: "/en-developpement", note: "Initiatives à l'étude" },
  {
    label: "Entreprise",
    href: "/entreprise",
    note: "Équipe, laboratoire, fondateurs",
    children: [
      { label: "Méthode IntrepidLab", href: "/entreprise#methode" },
      { label: "Fondateurs", href: "/entreprise#fondateurs" },
    ],
  },
  { label: "Contact", href: "/contact", note: "Canaux pour nous écrire" },
];

const QUICK = [
  { label: "LinkedIn", href: EXTERNAL.linkedin },
  { label: "Medium", href: EXTERNAL.medium },
  { label: "Substack", href: EXTERNAL.substack },
  { label: "Vérificateur ICES", href: EXTERNAL.icesRepo },
  { label: "Mentions légales", href: "/mentions-legales" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

function MenuLink({ href, className, children, onNavigate }: { href: string; className?: string; children: React.ReactNode; onNavigate: () => void }) {
  const external = href.startsWith("http") || href.endsWith(".pdf");
  return external ? (
    <a href={href} className={className} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" onClick={onNavigate}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className} onClick={onNavigate}>
      {children}
    </Link>
  );
}

export function Header({ latest }: { latest: MenuArticle[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Le menu se ferme à chaque changement de page.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Le verre s'adapte à la surface qu'il survole : on regarde ce qui se trouve juste sous la barre.
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
      const y = 40;
      const under = document.elementsFromPoint(window.innerWidth / 2, y).find((el) => !el.closest("[data-site-header]"));
      setDark(Boolean(under?.closest(".on-night")));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      // Le focus reste dans le menu et sur le bouton qui le ferme.
      if (e.key === "Tab" && panel) {
        const items = [toggleRef.current, ...Array.from(panel.querySelectorAll<HTMLElement>("a,button"))].filter(Boolean) as HTMLElement[];
        const i = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          items[items.length - 1].focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const glassDark = dark && !open;
  const close = () => setOpen(false);

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Aller au contenu
      </a>
      <header data-site-header className="pointer-events-none fixed inset-x-0 top-0 z-50 pt-2 sm:pt-3">
        <div className="shell">
          <div
            className={cn(
              "pointer-events-auto flex h-14 items-center justify-between gap-6 border px-4 transition-[background-color,border-color,box-shadow] duration-300 sm:px-5",
              "backdrop-blur-xl backdrop-saturate-150",
              glassDark
                ? "border-white/10 bg-night/55 text-night-ink"
                : scrolled || open
                  ? "border-ink/10 bg-paper/75 shadow-[0_8px_30px_-18px_rgba(19,23,27,0.35)]"
                  : "border-ink/5 bg-paper/45",
            )}
          >
            <Link href="/" aria-label="IntrepidCore, accueil" className="shrink-0">
              <Logo tone={glassDark ? "sombre" : "clair"} className="h-[22px] w-auto sm:h-[24px]" />
            </Link>

            <nav aria-label="Navigation principale" className="hidden lg:block">
              <ul className="flex items-center gap-5 xl:gap-7">
                {PRIMARY.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={isActive(pathname, l.href) ? "page" : undefined}
                      className={cn(
                        "relative whitespace-nowrap py-2 text-small transition-colors",
                        glassDark ? "text-night-ink-2 hover:text-night-ink" : "text-ink-2 hover:text-ink",
                        isActive(pathname, l.href) && (glassDark ? "text-night-ink" : "text-ink"),
                      )}
                    >
                      {l.label}
                      <span
                        className={cn(
                          "absolute inset-x-0 -bottom-[2px] h-px origin-left bg-cyan transition-transform duration-300",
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
                className={cn(
                  "hidden h-10 items-center whitespace-nowrap px-4 text-small transition-colors sm:inline-flex",
                  glassDark ? "bg-paper text-ink hover:bg-cyan" : "bg-ink text-paper hover:bg-cyan-ink",
                )}
              >
                Rejoindre la bêta
              </a>
              <button
                ref={toggleRef}
                type="button"
                aria-expanded={open}
                aria-controls="menu-principal"
                onClick={() => setOpen((v) => !v)}
                className={cn(
                  "inline-flex h-10 items-center gap-3 border px-4 text-small transition-colors",
                  glassDark ? "border-white/20 hover:border-white" : "border-ink/15 hover:border-ink",
                )}
              >
                <span>{open ? "Fermer" : "Menu"}</span>
                <span aria-hidden className="relative block h-2.5 w-4">
                  <span className={cn("absolute left-0 top-0 h-px w-4 bg-current transition-transform duration-300", open && "translate-y-[5px] rotate-45")} />
                  <span className={cn("absolute bottom-0 left-0 h-px w-4 bg-current transition-transform duration-300", open && "-translate-y-[4px] -rotate-45")} />
                </span>
              </button>
            </div>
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
        className="fixed inset-0 z-40 overflow-y-auto bg-paper/95 backdrop-blur-xl"
      >
        <div className="shell grid-12 gap-y-12 pb-28 pt-[calc(var(--header-h)+2.5rem)] sm:pb-16">
          <nav aria-label="Pages du site" className="col-span-12 lg:col-span-5" style={{ animation: open ? "menu-in 420ms var(--ease-out) both" : undefined }}>
            <h2 className="border-b border-line pb-3 text-small text-ink-3">Naviguer</h2>
            <ul>
              {NAVIGATION.map((e) => (
                <li key={e.href} className="border-b border-line py-4">
                  <MenuLink href={e.href} onNavigate={close} className="group flex items-baseline justify-between gap-4">
                    <span className="text-h3 font-light tracking-[-0.015em] transition-colors group-hover:text-cyan-ink">{e.label}</span>
                    {e.note ? <span className="hidden text-small text-ink-3 sm:inline">{e.note}</span> : null}
                  </MenuLink>
                  {e.children ? (
                    <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                      {e.children.map((c) => (
                        <li key={c.href}>
                          <MenuLink href={c.href} onNavigate={close} className="text-small text-ink-2 transition-colors hover:text-cyan-ink">
                            <span aria-hidden className="mr-1 text-ink-3">↳</span>
                            {c.label}
                          </MenuLink>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          </nav>

          <section aria-label="Dernières publications" className="col-span-12 md:col-span-7 lg:col-span-4 lg:col-start-7" style={{ animation: open ? "menu-in 420ms var(--ease-out) 60ms both" : undefined }}>
            <div className="flex items-baseline justify-between border-b border-line pb-3">
              <h2 className="text-small text-ink-3">Dernières publications</h2>
              <MenuLink href="/publications" onNavigate={close} className="text-small text-cyan-ink underline underline-offset-4">
                Toutes
              </MenuLink>
            </div>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2">
              {latest.map((a) => (
                <li key={a.slug}>
                  <MenuLink href={`/publications/${a.slug}`} onNavigate={close} className="group block">
                    <div className="aspect-[16/10] overflow-hidden border border-line bg-paper-2">
                      {a.cover ? (
                        <Image src={a.cover} alt="" width={480} height={300} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                      ) : null}
                    </div>
                    <p className="mt-3 text-caption text-ink-3">
                      {a.category}, {a.dateLabel}
                    </p>
                    <p className="mt-1 text-small text-ink transition-colors group-hover:text-cyan-ink">{a.title}</p>
                  </MenuLink>
                </li>
              ))}
            </ul>
          </section>

          <aside className="col-span-12 md:col-span-5 lg:col-span-2 lg:col-start-11" style={{ animation: open ? "menu-in 420ms var(--ease-out) 120ms both" : undefined }}>
            <h2 className="border-b border-line pb-3 text-small text-ink-3">LCPI V1</h2>
            <p className="mt-4 text-small text-ink-2">Bêta du 28 décembre 2026 au 28 janvier 2027, au plus 25 testeurs.</p>
            <a
              href={EXTERNAL.beta}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-10 items-center bg-ink px-4 text-small text-paper transition-colors hover:bg-cyan-ink"
            >
              Candidater
            </a>
            <h2 className="mt-10 border-b border-line pb-3 text-small text-ink-3">Liens rapides</h2>
            <ul className="mt-3 space-y-2">
              {QUICK.map((q) => (
                <li key={q.href}>
                  <MenuLink href={q.href} onNavigate={close} className="text-small text-ink-2 transition-colors hover:text-cyan-ink">
                    {q.label}
                  </MenuLink>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>

      {/* Téléphone : l'action principale reste sous le pouce (masquée menu ouvert, qui la contient déjà). */}
      <div hidden={open} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/80 backdrop-blur-xl sm:hidden">
        <div className="shell flex h-14 items-center justify-between gap-3">
          <span className="text-caption text-ink-3">Bêta de LCPI V1, du 28 décembre au 28 janvier</span>
          <a href={EXTERNAL.beta} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 shrink-0 items-center bg-ink px-4 text-small text-paper">
            Rejoindre
          </a>
        </div>
      </div>
    </>
  );
}

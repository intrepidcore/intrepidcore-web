"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/brand/Logo";
import { BETA, EXTERNAL, estActif, type NavGroup } from "@/lib/site";
import { cn } from "@/lib/utils";

export type MenuArticle = { slug: string; title: string; dateLabel: string; category: string; cover: string | null };

/** Le site est le même fichier pour tous : la barre lit seule, dans le navigateur, si un compte est ouvert. */
const sansSuite = () => () => {};
const compteOuvert = () => /(?:^|; )ic_compte=1/.test(document.cookie);

const QUICK = [
  { label: "LinkedIn", href: EXTERNAL.linkedin },
  { label: "Medium", href: EXTERNAL.medium },
  { label: "Substack", href: EXTERNAL.substack },
  { label: "Vérificateur ICES", href: EXTERNAL.icesRepo },
  { label: "Mentions légales", href: "/mentions-legales" },
];

function MenuLink({
  href,
  className,
  children,
  onNavigate,
  courant,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  onNavigate: () => void;
  courant?: boolean;
}) {
  const external = href.startsWith("http") || href.endsWith(".pdf");
  return external ? (
    <a href={href} className={className} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" onClick={onNavigate}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className} onClick={onNavigate} aria-current={courant ? "page" : undefined}>
      {children}
    </Link>
  );
}

/** Le panneau d'une famille : un texte court, puis ses pages en colonnes. */
function Panneau({ groupe, pathname, onNavigate }: { groupe: NavGroup; pathname: string; onNavigate: () => void }) {
  return (
    <div className="grid-12 gap-y-6 px-5 pb-8 pt-7">
      <p className="col-span-12 max-w-[26ch] text-h4 font-light leading-snug text-ink lg:col-span-4">{groupe.texte}</p>
      <ul className="col-span-12 grid grid-cols-2 gap-x-8 lg:col-span-8">
        {groupe.links.map((l) => (
          <li key={l.href} className="border-t border-line py-4">
            <MenuLink href={l.href} onNavigate={onNavigate} className="group/lien block" courant={estActif(pathname, l.href)}>
              <span className="block text-body text-ink transition-colors group-hover/lien:text-cyan-ink">{l.label}</span>
              {l.note ? <span className="mt-0.5 block text-caption text-ink-3">{l.note}</span> : null}
            </MenuLink>
            {l.sous ? (
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                {l.sous.map((c) => (
                  <li key={c.href}>
                    <MenuLink href={c.href} onNavigate={onNavigate} className="text-small text-ink-2 transition-colors hover:text-cyan-ink" courant={estActif(pathname, c.href)}>
                      {c.label}
                    </MenuLink>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Header({ latest, groupes }: { latest: MenuArticle[]; groupes: NavGroup[] }) {
  const pathname = usePathname();
  const signale = useSyncExternalStore(sansSuite, compteOuvert, () => false);
  // Ces deux pages ne s'affichent qu'une fois connecté.
  const connecte = signale || pathname === "/compte" || pathname.startsWith("/compte/administration");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  // Famille dont le panneau est ouvert dans la barre (ordinateur).
  const [famille, setFamille] = useState<string | null>(null);
  const barreRef = useRef<HTMLDivElement>(null);
  const attente = useRef(0);

  // Le menu se ferme à chaque changement de page.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setFamille(null);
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

  // Le panneau se ferme par Échap, par un clic ailleurs ou quand le focus quitte la barre.
  useEffect(() => {
    if (!famille) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setFamille(null);
      barreRef.current?.querySelector<HTMLElement>(`[data-famille="${famille}"]`)?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!barreRef.current?.contains(e.target as Node)) setFamille(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [famille]);

  // À la souris, le panneau suit le pointeur avec un court délai, pour ne pas clignoter au passage.
  const viser = (id: string | null, delai: number) => {
    window.clearTimeout(attente.current);
    attente.current = window.setTimeout(() => setFamille(id), delai);
  };

  const ouverte = groupes.find((g) => g.id === famille);
  const glassDark = dark && !open && !ouverte;
  const close = () => {
    window.clearTimeout(attente.current);
    setOpen(false);
    setFamille(null);
  };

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
            ref={barreRef}
            onPointerLeave={(e) => e.pointerType === "mouse" && viser(null, 220)}
            onPointerEnter={() => ouverte && window.clearTimeout(attente.current)}
            onBlur={(e) => {
              if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setFamille(null);
            }}
            className={cn(
              "pointer-events-auto border transition-[background-color,border-color,box-shadow] duration-300",
              "backdrop-blur-xl backdrop-saturate-150",
              glassDark
                ? "border-white/10 bg-night/55 text-night-ink"
                : ouverte
                  ? "border-ink/10 bg-paper shadow-[0_24px_48px_-28px_rgba(19,23,27,0.45)]"
                  : scrolled || open
                    ? "border-ink/10 bg-paper/75 shadow-[0_8px_30px_-18px_rgba(19,23,27,0.35)]"
                    : "border-ink/5 bg-paper/45",
            )}
          >
          <div className="flex h-14 items-center justify-between gap-6 px-4 sm:px-5 lg:gap-3 xl:gap-6">
            <Link href="/" aria-label="IntrepidCore, accueil" className="shrink-0">
              <Logo tone={glassDark ? "sombre" : "clair"} className="h-[22px] w-auto sm:h-[24px]" />
            </Link>

            <nav aria-label="Navigation principale" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {groupes.map((g) => {
                  const actif = g.links.some((l) => estActif(pathname, l.href) && l.href !== "/tarifs");
                  const deplie = famille === g.id;
                  return (
                    <li key={g.id}>
                      <button
                        type="button"
                        data-famille={g.id}
                        aria-expanded={deplie}
                        aria-controls="panneau-navigation"
                        onClick={() => {
                          window.clearTimeout(attente.current);
                          setFamille(deplie ? null : g.id);
                        }}
                        onPointerEnter={(e) => e.pointerType === "mouse" && viser(g.id, famille ? 60 : 140)}
                        className={cn(
                          "relative inline-flex h-10 items-center gap-1.5 whitespace-nowrap px-2 xl:px-3 text-small transition-colors",
                          glassDark ? "text-night-ink-2 hover:text-night-ink" : "text-ink-2 hover:text-ink",
                          (deplie || (actif && !famille)) && (glassDark ? "text-night-ink" : "text-ink"),
                        )}
                      >
                        {g.title}
                        <svg aria-hidden viewBox="0 0 10 6" className={cn("h-1.5 w-2.5 transition-transform duration-300", deplie && "rotate-180")} fill="none" stroke="currentColor" strokeWidth={1.3}>
                          <path d="M1 1l4 4 4-4" />
                        </svg>
                        <span className={cn("absolute inset-x-3 bottom-1 h-px origin-left bg-cyan transition-transform duration-300", deplie || (actif && !famille) ? "scale-x-100" : "scale-x-0")} />
                      </button>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href="/tarifs"
                    aria-current={estActif(pathname, "/tarifs") ? "page" : undefined}
                    onPointerEnter={(e) => e.pointerType === "mouse" && famille && viser(null, 60)}
                    className={cn(
                      "relative inline-flex h-10 items-center whitespace-nowrap px-2 xl:px-3 text-small transition-colors",
                      glassDark ? "text-night-ink-2 hover:text-night-ink" : "text-ink-2 hover:text-ink",
                      estActif(pathname, "/tarifs") && (glassDark ? "text-night-ink" : "text-ink"),
                    )}
                  >
                    Tarifs
                    <span className={cn("absolute inset-x-3 bottom-1 h-px origin-left bg-cyan transition-transform duration-300", estActif(pathname, "/tarifs") ? "scale-x-100" : "scale-x-0")} />
                  </Link>
                </li>
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/compte"
                aria-current={estActif(pathname, "/compte") ? "page" : undefined}
                className={cn(
                  "hidden h-10 items-center whitespace-nowrap px-3 text-small transition-colors md:inline-flex lg:hidden xl:inline-flex", // entre les deux, la barre est pleine
                  glassDark ? "text-night-ink-2 hover:text-night-ink" : "text-ink-2 hover:text-ink",
                )}
              >
                {connecte ? "Mon compte" : "Connexion"}
              </Link>
              <a
                href={EXTERNAL.beta}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "hidden h-10 items-center whitespace-nowrap px-4 text-small transition-colors sm:inline-flex",
                  glassDark ? "bg-paper text-ink hover:bg-cyan" : "bg-ink text-paper hover:bg-cyan-ink",
                )}
              >
                Suivre la bêta
              </a>
              <button
                ref={toggleRef}
                type="button"
                aria-expanded={open}
                aria-controls="menu-principal"
                onClick={() => {
                  setFamille(null);
                  setOpen((v) => !v);
                }}
                className={cn(
                  "inline-flex h-10 items-center gap-3 border px-4 text-small transition-colors",
                  glassDark ? "border-white/20 hover:border-white" : "border-ink/15 hover:border-ink",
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
          {/* Panneau d'une famille : il prolonge la barre, sans recouvrir la page entière. */}
          <div id="panneau-navigation" hidden={!ouverte} className="hidden border-t border-line text-ink lg:[&:not([hidden])]:block">
            {ouverte ? (
              <div key={ouverte.id} style={{ animation: "menu-in 260ms var(--ease-out) both" }}>
                <Panneau groupe={ouverte} pathname={pathname} onNavigate={close} />
              </div>
            ) : null}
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
          {/* Le compte en tête : c'est ce que cherche une personne qui ouvre le menu pour se connecter. */}
          <section
            aria-label="Mon compte"
            className="col-span-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border border-line bg-paper px-5 py-4"
            style={{ animation: open ? "menu-in 420ms var(--ease-out) both" : undefined }}
          >
            <p className="text-small text-ink-2">
              <span className="mr-2 text-ink">Mon compte.</span> Votre licence, vos ordinateurs et votre code d&apos;activation.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/compte" onClick={close} className="inline-flex h-10 items-center bg-ink px-4 text-small text-paper transition-colors hover:bg-cyan-ink">
                {connecte ? "Ouvrir mon compte" : "Se connecter"}
              </Link>
              {connecte ? null : (
                <Link href="/compte/creer" onClick={close} className="inline-flex h-10 items-center border border-ink/20 px-4 text-small text-ink transition-colors hover:border-ink">
                  Créer un compte
                </Link>
              )}
            </div>
          </section>

          <nav aria-label="Pages du site" className="col-span-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7" style={{ animation: open ? "menu-in 420ms var(--ease-out) both" : undefined }}>
            {groupes.map((g) => (
              <section key={g.id} aria-labelledby={`menu-${g.id}`}>
                <h2 id={`menu-${g.id}`} className="border-b border-ink pb-3 text-small text-ink-3">
                  {g.title}
                </h2>
                <ul>
                  {g.links.map((l) => (
                    <li key={l.href} className="border-b border-line py-3">
                      <MenuLink href={l.href} onNavigate={close} className="group block" courant={estActif(pathname, l.href)}>
                        <span className="block text-h4 font-light tracking-[-0.01em] transition-colors group-hover:text-cyan-ink">{l.label}</span>
                        {l.note ? <span className="block text-caption text-ink-3">{l.note}</span> : null}
                      </MenuLink>
                      {l.sous ? (
                        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                          {l.sous.map((c) => (
                            <li key={c.href}>
                              <MenuLink href={c.href} onNavigate={close} className="inline-block py-1 text-small text-ink-2 transition-colors hover:text-cyan-ink" courant={estActif(pathname, c.href)}>
                                {c.label}
                              </MenuLink>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>

          <div className="col-span-12 space-y-12 lg:col-span-4 lg:col-start-9">
          <section aria-label="Dernières publications" style={{ animation: open ? "menu-in 420ms var(--ease-out) 60ms both" : undefined }}>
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

          <aside style={{ animation: open ? "menu-in 420ms var(--ease-out) 120ms both" : undefined }}>
            <h2 className="border-b border-line pb-3 text-small text-ink-3">LCPI V1</h2>
            <p className="mt-4 text-small text-ink-2">Bêta {BETA.periode}. {BETA.candidatures}.</p>
            <a
              href={EXTERNAL.beta}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-10 items-center bg-ink px-4 text-small text-paper transition-colors hover:bg-cyan-ink"
            >
              Suivre la bêta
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
      </div>

      {/* Téléphone : l'action principale reste sous le pouce (masquée menu ouvert, qui la contient déjà). */}
      <div hidden={open} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/80 backdrop-blur-xl sm:hidden">
        <div className="shell flex h-14 items-center justify-between gap-3">
          <span className="text-caption text-ink-3">{BETA.bandeau}</span>
          <a href={EXTERNAL.beta} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 shrink-0 items-center bg-ink px-4 text-small text-paper">
            Suivre
          </a>
        </div>
      </div>
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TypeText } from "@/components/motion/TypeText";

/** Ouverture de page : grand titre à gauche, chapô à droite, filet qui se trace. */
export function PageIntro({
  title,
  lede,
  aside,
  kicker,
  className,
}: {
  title: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
  kicker?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("pt-[calc(var(--header-h)+3.5rem)] md:pt-[calc(var(--header-h)+6rem)]", className)}>
      <div className="shell">
        {kicker ? <p className="mb-6 text-small text-ink-3">{kicker}</p> : null}
        <div className="grid-12 gap-y-8 pb-12 md:pb-16">
          <h1 data-reveal="title" className="col-span-12 text-h1 font-light tracking-[-0.025em] text-balance lg:col-span-7">{title}</h1>
          {lede || aside ? (
            <div className="col-span-12 self-end lg:col-span-4 lg:col-start-9">
              {lede ? <p className="text-lede text-ink-2">{lede}</p> : null}
              {aside}
            </div>
          ) : null}
        </div>
        <div data-reveal className="pb-px">
          <div className="rule" />
        </div>
      </div>
    </section>
  );
}

/** En-tête de section : titre et texte, alignés sur la grille commune. */
export function SectionHead({
  title,
  children,
  id,
  tone = "paper",
  frappe = false,
}: {
  title: ReactNode;
  children?: ReactNode;
  id?: string;
  tone?: "paper" | "night";
  /** Le titre se tape lettre par lettre (réservé à quelques titres choisis). */
  frappe?: boolean;
}) {
  return (
    <div id={id} data-reveal className="grid-12 gap-y-6 pb-10 md:pb-14">
      <div className="col-span-12">
        <div className="rule" />
      </div>
      {frappe && typeof title === "string" ? (
        <TypeText as="h2" cadence="titre" text={title} className="col-span-12 block pt-6 text-h2 font-light tracking-[-0.02em] text-balance lg:col-span-6" />
      ) : (
        <h2 data-reveal="title" className="col-span-12 pt-6 text-h2 font-light tracking-[-0.02em] text-balance lg:col-span-6">{title}</h2>
      )}
      {children ? (
        <div className={cn("col-span-12 pt-0 text-body lg:col-span-5 lg:col-start-8 lg:pt-8", tone === "night" ? "text-night-ink-2" : "text-ink-2")}>
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "solid",
  external,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "solid" | "line" | "light";
  external?: boolean;
  className?: string;
}) {
  const cls = cn(
    "inline-flex h-12 items-center justify-center px-6 text-small transition-colors",
    variant === "solid" && "bg-ink text-paper hover:bg-cyan-ink",
    variant === "line" && "border border-ink text-ink hover:bg-ink hover:text-paper",
    variant === "light" && "bg-paper text-ink hover:bg-cyan",
    className,
  );
  if (external || href.startsWith("http") || href.endsWith(".pdf")) {
    return (
      <a href={href} className={cls} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const external = href.startsWith("http") || href.endsWith(".pdf");
  const cls = cn("link-trace text-small text-cyan-ink", className);
  return external ? (
    <a href={href} className={cls} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/**
 * Capture réelle de LCPI, présentée dans un cadre de fenêtre.
 * Le contenu n'est pas retouché ; la légende dit ce que l'on voit.
 */
export function Screen({
  src,
  width,
  height,
  alt,
  caption,
  priority,
  className,
  sizes = "(min-width: 1024px) 66vw, 100vw",
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: ReactNode;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  return (
    <figure className={cn("group", className)}>
      <div className="overflow-hidden border border-line bg-paper-2 shadow-[0_1px_0_var(--line),0_24px_48px_-32px_rgba(19,23,27,0.35)]">
        <div className="flex h-7 items-center gap-1.5 border-b border-line bg-paper px-3" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="ml-3 text-caption text-ink-3">LCPI</span>
        </div>
        <Image
          src={src}
          width={width}
          height={height}
          alt={alt}
          sizes={sizes}
          priority={priority}
          className="block h-auto w-full transition-transform duration-700 ease-[var(--ease)] group-hover:scale-[1.015]"
        />
      </div>
      {caption ? <figcaption className="mt-3 max-w-[70ch] text-caption text-ink-3">{caption}</figcaption> : null}
    </figure>
  );
}

/** Ligne d'index : nom, description, lien. Sert aux listes de produits et de pages. */
export function IndexRow({ href, title, desc, meta }: { href: string; title: ReactNode; desc?: ReactNode; meta?: ReactNode }) {
  const external = href.startsWith("http");
  const inner = (
    <div className="grid-12 items-baseline gap-y-2 py-7">
      <span className="col-span-12 text-h3 font-light tracking-[-0.015em] transition-colors group-hover:text-cyan-ink md:col-span-5">{title}</span>
      {desc ? <span className="col-span-12 text-body text-ink-2 md:col-span-5">{desc}</span> : null}
      <span className="col-span-12 text-small text-ink-3 md:col-span-2 md:text-right">{meta}</span>
    </div>
  );
  return (
    <li className="border-b border-line">
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="group block">
          {inner}
        </a>
      ) : (
        <Link href={href} className="group block">
          {inner}
        </Link>
      )}
    </li>
  );
}

/** Statut honnête d'une capacité, avec le vocabulaire de nos publications. */
export function Status({ children, tone = "neutral" }: { children: ReactNode; tone?: "ok" | "neutral" | "pending" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-caption",
        tone === "ok" && "text-cyan-ink",
        tone === "neutral" && "text-ink-2",
        tone === "pending" && "text-ink-3",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "h-2 w-2",
          tone === "ok" && "bg-cyan",
          tone === "neutral" && "border border-ink-2",
          tone === "pending" && "border border-dashed border-ink-3",
        )}
      />
      {children}
    </span>
  );
}

/**
 * Paire d'actions : deux boîtes de même largeur et de même hauteur, quel que
 * soit le libellé. Côte à côte sur ordinateur, l'une sous l'autre sur téléphone.
 */
export function ButtonPair({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid w-full max-w-[34rem] grid-cols-1 gap-3 sm:grid-cols-2 [&>*]:w-full", className)}>{children}</div>;
}

/**
 * Deux grands blocs d'action côte à côte, encadrés de deux filets : l'intitulé
 * en haut à gauche, la flèche en haut à droite. Le premier est clair, le
 * second sombre, pour marquer la hiérarchie.
 */
export function CtaBlocks({
  items,
  className,
}: {
  items: { label: string; href: string; external?: boolean; note?: string }[];
  className?: string;
}) {
  return (
    <div className={cn("border-y border-line-strong py-8", className)}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {items.map((it, i) => {
          const dark = i === items.length - 1 && items.length > 1;
          const cls = cn(
            "cta-block group flex min-h-[9rem] flex-col justify-between rounded-[3px] p-5 md:min-h-[11.5rem] md:p-6",
            dark ? "bg-ink text-paper hover:bg-[#262d33]" : "bg-paper-3 text-ink hover:bg-[#dcdfe2]",
          );
          const inner = (
            <>
              <span className="flex items-start justify-between gap-6">
                <span className="text-[clamp(1.6rem,2.6vw,2.6rem)] font-light leading-[1.05] tracking-[-0.025em]">{it.label}</span>
                <svg aria-hidden viewBox="0 0 24 24" className="cta-arrow mt-2 h-6 w-6 shrink-0 md:h-7 md:w-7" fill="none" stroke="currentColor" strokeWidth={1.4}>
                  <path d="M3 12h17M14 6l6 6-6 6" />
                </svg>
              </span>
              {it.note ? <span className={cn("text-small", dark ? "text-paper/70" : "text-ink-2")}>{it.note}</span> : null}
            </>
          );
          return it.external || it.href.startsWith("http") ? (
            <a key={it.href} href={it.href} target="_blank" rel="noopener noreferrer" className={cls}>
              {inner}
            </a>
          ) : (
            <Link key={it.href} href={it.href} className={cls}>
              {inner}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

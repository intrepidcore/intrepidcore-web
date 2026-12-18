"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type CarouselItem = {
  slug: string;
  label: string;
  title: string;
  category: string;
  dateLabel: string;
  cover: string | null;
};

/**
 * Carrousel des publications. La durée d'affichage de chaque élément est
 * dessinée dans son intitulé : le fond de l'onglet actif se remplit, puis le
 * carrousel passe au suivant. La lecture se met en pause au survol, au focus,
 * hors de l'écran et quand l'onglet du navigateur n'est plus actif ; toute
 * action de l'utilisateur (onglet, flèche, glissement) arrête la lecture
 * automatique jusqu'à ce qu'il la relance.
 */
export function FeatureCarousel({ items, duration = 7000 }: { items: CarouselItem[]; duration?: number }) {
  const [index, setIndex] = useState(0);
  const elapsed = useRef(0);
  const fill = useRef<HTMLSpanElement>(null);
  const indexRef = useRef(0);
  const [stopped, setStopped] = useState(false); // arrêt choisi par l'utilisateur
  const [hold, setHold] = useState(false); // survol ou focus
  const [inView, setInView] = useState(false);
  const [hidden, setHidden] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const programmatic = useRef(false);
  const tabs = useRef<HTMLDivElement>(null);

  const playing = !stopped && !hold && inView && !hidden;

  const go = useCallback(
    (i: number, smooth = true) => {
      const n = (i + items.length) % items.length;
      setIndex(n);
      indexRef.current = n;
      elapsed.current = 0;
      if (fill.current) fill.current.style.width = "0%";
      const el = track.current?.children[n] as HTMLElement | undefined;
      if (el && track.current) {
        programmatic.current = true;
        track.current.scrollTo({ left: el.offsetLeft - track.current.offsetLeft, behavior: smooth ? "smooth" : "auto" });
        window.setTimeout(() => (programmatic.current = false), 700);
      }
    },
    [items.length],
  );

  // L'onglet actif reste visible dans sa rangée, sans faire défiler la page.
  useEffect(() => {
    const row = tabs.current;
    const tab = row?.children[index] as HTMLElement | undefined;
    if (!row || !tab) return;
    const left = tab.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + tab.offsetWidth > row.scrollLeft + row.clientWidth - 40) {
      row.scrollTo({ left: Math.max(0, left - 16), behavior: "smooth" });
    }
  }, [index]);

  // Lecture : le temps avance image par image ; seule la barre de l'onglet actif est redessinée.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - last;
      last = now;
      if (fill.current) fill.current.style.width = `${Math.min(100, (elapsed.current / duration) * 100)}%`;
      if (elapsed.current >= duration) go(indexRef.current + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, duration, go]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rid = reduced ? requestAnimationFrame(() => setStopped(true)) : 0;
    return () => {
      cancelAnimationFrame(rid);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Glissement au doigt ou au pavé tactile : l'élément le plus visible devient actif.
  const onScroll = () => {
    const t = track.current;
    if (!t || programmatic.current) return;
    const center = t.scrollLeft + t.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(t.children).forEach((c, i) => {
      const el = c as HTMLElement;
      const d = Math.abs(el.offsetLeft - t.offsetLeft + el.clientWidth / 2 - center);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    if (best !== indexRef.current) {
      setIndex(best);
      indexRef.current = best;
      elapsed.current = 0;
    }
  };
  const userAct = () => setStopped(true);

  return (
    <div
      ref={root}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false);
      }}
      aria-roledescription="carrousel"
      aria-label="Publications à la une"
    >
      <div className="flex items-start justify-between gap-6">
        <div ref={tabs} role="tablist" aria-label="Choisir une publication" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 pr-10 [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((it, i) => (
            <button
              key={it.slug}
              role="tab"
              aria-selected={i === index}
              aria-controls={`diapo-${it.slug}`}
              onClick={() => {
                userAct();
                go(i);
              }}
              className={cn(
                "relative h-10 shrink-0 overflow-hidden px-3 text-small transition-colors",
                i === index ? "bg-paper-3 text-ink" : "bg-paper text-ink-2 hover:text-ink",
              )}
            >
              {/* La durée restante se lit dans l'intitulé lui-même. */}
              {i === index ? (
                <span ref={fill} aria-hidden className="absolute inset-y-0 left-0 bg-line-strong/60" style={{ width: stopped ? "100%" : "0%" }} />
              ) : null}
              <span className="relative">{it.label}</span>
            </button>
          ))}
        </div>
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => setStopped((s) => !s)}
            className="h-10 border border-line px-4 text-small text-ink-2 transition-colors hover:border-ink hover:text-ink"
            aria-label={stopped ? "Relancer le défilement automatique" : "Arrêter le défilement automatique"}
          >
            {stopped ? "Lecture" : "Pause"}
          </button>
          <Link href="/publications" className="inline-flex h-10 items-center border border-ink px-4 text-small transition-colors hover:bg-ink hover:text-paper">
            Toutes les publications
          </Link>
        </div>
      </div>

      <div className="relative mt-6">
        <div
          ref={track}
          onScroll={onScroll}
          onPointerDown={userAct}
          onWheel={(e) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) userAct();
          }}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((it, i) => (
            <article
              key={it.slug}
              id={`diapo-${it.slug}`}
              role="tabpanel"
              aria-label={`${i + 1} sur ${items.length}`}
              className={cn(
                "relative w-[86%] shrink-0 snap-start transition-opacity duration-500 md:w-[78%]",
                i === index ? "opacity-100" : "opacity-55",
              )}
            >
              <Link href={`/publications/${it.slug}`} className="group relative block" tabIndex={i === index ? 0 : -1}>
                <div className="relative aspect-[16/9] overflow-hidden border border-line bg-paper-2">
                  {it.cover ? (
                    <Image
                      src={it.cover}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 70vw, 86vw"
                      className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.02]"
                    />
                  ) : null}
                </div>
                {/* Téléphone : cartouche sous l'image ; à partir de la tablette, posé dessus. */}
                <div className="bg-night p-4 text-night-ink md:absolute md:left-5 md:top-5 md:max-w-[min(32rem,85%)] md:bg-night/90 md:p-5 md:backdrop-blur-sm">
                  <p className="text-caption text-night-ink-2">
                    {it.category}, {it.dateLabel}
                  </p>
                  <h3 className="mt-2 text-h4 font-light leading-snug md:text-h3">
                    {it.title} <span aria-hidden>↗</span>
                  </h3>
                </div>
              </Link>
            </article>
          ))}
        </div>
        <button
          type="button"
          aria-label="Publication précédente"
          onClick={() => {
            userAct();
            go(index - 1);
          }}
          className="absolute left-3 top-1/2 hidden h-11 w-14 -translate-y-1/2 place-items-center bg-paper/70 text-ink backdrop-blur-md transition-colors hover:bg-paper md:grid"
        >
          ←
        </button>
        <button
          type="button"
          aria-label="Publication suivante"
          onClick={() => {
            userAct();
            go(index + 1);
          }}
          className="absolute right-[calc(22%+0.75rem)] top-1/2 hidden h-11 w-14 -translate-y-1/2 place-items-center bg-paper/70 text-ink backdrop-blur-md transition-colors hover:bg-paper md:grid"
        >
          →
        </button>
      </div>
      <div className="mt-4 flex items-center justify-between md:hidden">
        <button type="button" onClick={() => setStopped((s) => !s)} className="h-10 border border-line px-4 text-small text-ink-2">
          {stopped ? "Lecture" : "Pause"}
        </button>
        <Link href="/publications" className="text-small text-cyan-ink underline underline-offset-4">
          Toutes les publications
        </Link>
      </div>
    </div>
  );
}

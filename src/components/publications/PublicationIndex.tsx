"use client";

import Link from "next/link";
import { useState } from "react";
import type { Article } from "@/lib/publications";
import { cn } from "@/lib/utils";

type Row = Pick<Article, "slug" | "title" | "category" | "source" | "url" | "reproduced"> & { dateLabel: string };

/** Index filtrable : les boutons filtrent réellement la liste, et le compte suit. */
export function PublicationIndex({ rows, categories }: { rows: Row[]; categories: readonly string[] }) {
  const [cat, setCat] = useState<string | null>(null);
  const list = cat ? rows.filter((r) => r.category === cat) : rows;
  return (
    <div>
      <div role="group" aria-label="Filtrer par thème" className="flex flex-wrap gap-2">
        {[null, ...categories].map((c) => {
          const n = c ? rows.filter((r) => r.category === c).length : rows.length;
          return (
            <button
              key={c ?? "tout"}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "h-10 border px-4 text-small transition-colors",
                cat === c ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-ink hover:text-ink",
              )}
            >
              {c ?? "Tous les thèmes"} <span className="tabular-nums opacity-70">({n})</span>
            </button>
          );
        })}
      </div>
      <ul className="mt-8 border-t border-ink" aria-live="polite">
        {list.map((r) => {
          const inner = (
            <div className="grid-12 items-baseline gap-y-2 py-6">
              <span className="col-span-12 text-small text-ink-3 tabular-nums md:col-span-2">{r.dateLabel}</span>
              <span className="col-span-12 text-h4 font-light text-balance transition-colors group-hover:text-cyan-ink md:col-span-7">{r.title}</span>
              <span className="col-span-6 text-small text-ink-2 md:col-span-2">{r.category}</span>
              <span className="col-span-6 text-right text-small text-ink-3 md:col-span-1">
                {r.source === "medium" ? "Medium" : "Substack"}
              </span>
            </div>
          );
          return (
            <li key={r.slug} className="border-b border-line">
              {r.reproduced ? (
                <Link href={`/publications/${r.slug}`} className="group block">
                  {inner}
                </Link>
              ) : (
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="group block">
                  {inner}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

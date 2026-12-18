import Image from "next/image";
import Link from "next/link";
import { type Article, formatDate, lede, SOURCE_LABEL } from "@/lib/publications";
import { cn } from "@/lib/utils";

/** Fiche d'article. « large » sert à l'article mis en avant. */
export function ArticleCard({ a, size = "normal", tone = "paper" }: { a: Article; size?: "normal" | "large"; tone?: "paper" | "night" }) {
  const href = a.reproduced ? `/publications/${a.slug}` : a.url;
  const external = !a.reproduced;
  const body = (
    <>
      {a.cover && size === "large" ? (
        <div className="mb-6 overflow-hidden border border-line bg-paper-2">
          <Image
            src={a.cover}
            alt=""
            width={1600}
            height={900}
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="aspect-[16/9] h-auto w-full object-cover transition-transform duration-700 ease-[var(--ease)] group-hover:scale-[1.02]"
          />
        </div>
      ) : null}
      <p className={cn("text-caption", tone === "night" ? "text-night-ink-2" : "text-ink-3")}>
        {a.category}, {formatDate(a.date)}
      </p>
      <h3
        className={cn(
          "mt-3 font-light tracking-[-0.015em] text-balance transition-colors",
          size === "large" ? "text-h3 md:text-[2.25rem] md:leading-[1.15]" : "text-h4",
          tone === "night" ? "group-hover:text-cyan" : "group-hover:text-cyan-ink",
        )}
      >
        {a.title}
      </h3>
      {size === "large" ? <p className={cn("mt-4 text-body measure", tone === "night" ? "text-night-ink-2" : "text-ink-2")}>{lede(a)}</p> : null}
      <p className={cn("mt-4 text-caption", tone === "night" ? "text-night-ink-2" : "text-ink-3")}>
        {external ? `Sur ${SOURCE_LABEL[a.source]}` : `Publié sur ${SOURCE_LABEL[a.source]}${a.readingMinutes ? `, ${a.readingMinutes} min de lecture` : ""}`}
      </p>
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group block">
      {body}
    </a>
  ) : (
    <Link href={href} className="group block">
      {body}
    </Link>
  );
}

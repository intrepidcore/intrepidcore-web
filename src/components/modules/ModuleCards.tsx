/* eslint-disable @next/next/no-img-element -- images WebP déjà déclinées en 900, 1600 et 2400 px, servies avec srcset et chargement différé. */
import Link from "next/link";
import { MODULES, srcSet } from "@/lib/modules";
import { cn } from "@/lib/utils";

/**
 * Les trois modules en rangées pleine largeur. Au repos : le logo officiel dans
 * un cadre fixe. Au survol ou au focus clavier : l'image du module s'ouvre
 * depuis la place du logo jusqu'à remplir le cadre, le logo s'efface, le nom
 * avance légèrement. Le cadre et la rangée gardent leurs dimensions : rien ne
 * bouge dans la grille. Sur téléphone, où le survol n'existe pas, l'image est
 * présentée d'emblée, le logo posé dans son coin.
 */
export function ModuleCards() {
  return (
    <ul className="border-b border-line">
      {MODULES.map((m) => (
        <li key={m.slug} className="border-t border-line">
          <Link
            href={`/produits/lcpi/${m.slug}`}
            className="module-card group relative block outline-none transition-colors duration-500 ease-[var(--ease-out)] hover:bg-paper-2 focus-visible:bg-paper-2"
          >
            <div className="shell grid-12 gap-y-6 py-8 md:min-h-[22rem] md:py-10">
              {/* Texte : ce que fait le module, puis son statut publié. */}
              <div className="order-3 col-span-12 flex flex-col justify-between gap-6 md:order-1 md:col-span-3">
                <p className="max-w-[24ch] text-body text-ink">{m.accroche}</p>
                <div className="space-y-2">
                  <p className="text-caption text-ink-3">{m.statut}</p>
                  <p className="text-small text-cyan-ink">
                    <span className="link-trace">Découvrir LCPI {m.nom}</span>
                  </p>
                </div>
              </div>

              {/* Cadre fixe : logo au repos, image au survol. */}
              <div className="relative order-2 col-span-12 aspect-[16/9] w-full overflow-hidden md:order-2 md:col-span-4 md:self-start">
                <img
                  src={`${m.visuel.base}-900.webp`}
                  srcSet={srcSet(m.visuel.base)}
                  sizes="(min-width: 768px) 34vw, 100vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="module-card-media absolute inset-0 h-full w-full object-cover"
                />
                <span className="module-card-logo absolute grid place-items-center">
                  <img src={m.logo.src} alt="" width={m.logo.w} height={m.logo.h} className="h-full w-full object-contain" loading="lazy" />
                </span>
              </div>

              {/* Nom du module, très grand : il avance au survol. */}
              <div className="order-1 col-span-12 flex items-start md:order-3 md:col-span-5 md:col-start-8 md:pt-2">
                <h3
                  className={cn(
                    "module-card-name font-light leading-[0.95] tracking-[-0.04em] text-ink",
                    "text-[clamp(2.75rem,5.6vw,5.75rem)]",
                  )}
                >
                  <span className="sr-only">LCPI </span>
                  {m.nom}
                </h3>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

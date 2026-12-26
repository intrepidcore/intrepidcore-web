import Link from "next/link";
import { TextLink } from "@/components/ui/primitives";
import { guidesDuMetier, metierParId, type MetierId } from "@/lib/guides";

/** Sur une page de module : les calculs du métier, à refaire à la main pour contrôler le logiciel. */
export function GuidesDuModule({ metier }: { metier: MetierId }) {
  const m = metierParId(metier)!;
  return (
    <section className="py-16 md:py-20" aria-labelledby="titre-guides">
      <div className="shell grid-12 gap-y-8">
        <div className="col-span-12 lg:col-span-5">
          <h2 id="titre-guides" className="text-h2 font-light tracking-[-0.02em] text-balance">Refaire le calcul à la main</h2>
          <p className="mt-6 max-w-[44ch] text-body text-ink-2">
            Pour contrôler un logiciel, il faut savoir retrouver ses ordres de grandeur. Chaque guide donne la méthode, un exemple chiffré et un calculateur gratuit.
          </p>
          <TextLink href={m.href} className="mt-4 inline-block">{m.titre}</TextLink>
        </div>
        <ul className="col-span-12 self-start border-b border-line-strong lg:col-span-6 lg:col-start-7">
          {guidesDuMetier(metier).map((g) => (
            <li key={g.slug} className="border-t border-line-strong">
              <Link href={g.href} className="block py-4 text-body transition-colors hover:text-cyan-ink">{g.titre}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

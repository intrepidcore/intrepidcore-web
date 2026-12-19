import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { NAVIGATION } from "@/lib/navigation";
import { AILLEURS, EXTERNAL, INFORMATIONS, type NavLink } from "@/lib/site";

function Lien({ l }: { l: NavLink }) {
  const cls = "inline-block py-1 text-small text-night-ink transition-colors hover:text-cyan";
  return l.external ? (
    <a href={l.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {l.label}
    </a>
  ) : (
    <Link href={l.href} className={cls}>
      {l.label}
    </Link>
  );
}

/** Le pied de page donne accès à tout l'écosystème : deux actions, quatre familles, puis les informations. */
export function Footer() {
  return (
    <footer className="on-night bg-night pb-20 text-night-ink sm:pb-0">
      <div className="shell pt-20 md:pt-24">
        <div className="grid-12 items-end gap-y-10 border-b border-night-line pb-14">
          <div className="col-span-12 lg:col-span-6">
            <Logo tone="sombre" className="h-[28px] w-auto" />
            <p className="mt-6 max-w-[36ch] text-h4 font-light text-night-ink-2">
              Logiciels de calcul pour l&apos;ingénierie civile, conçus à Lomé, prouvés avant d&apos;être promis.
            </p>
          </div>
          <ul className="col-span-12 grid gap-3 sm:grid-cols-2 lg:col-span-5 lg:col-start-8">
            <li>
              <Link href="/partenaires/devenir-partenaire" className="flex h-12 items-center justify-center border border-night-ink-2 px-5 text-small transition-colors hover:border-cyan hover:text-cyan">
                Devenir partenaire
              </Link>
            </li>
            <li>
              <a href={EXTERNAL.beta} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center bg-paper px-5 text-small text-ink transition-colors hover:bg-cyan">
                Rejoindre la bêta
              </a>
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-14 md:grid-cols-3 lg:grid-cols-5">
          {NAVIGATION.map((g) => (
            <nav key={g.id} aria-label={g.title}>
              <h2 className="text-small text-night-ink-2">{g.title}</h2>
              <ul className="mt-3 space-y-1">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Lien l={l} />
                    {l.sous ? (
                      <ul className="mb-1 border-l border-night-line pl-3">
                        {l.sous.map((c) => (
                          <li key={c.href}>
                            <Lien l={c} />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <nav aria-label="Nous suivre">
            <h2 className="text-small text-night-ink-2">Nous suivre</h2>
            <ul className="mt-3 space-y-1">
              {AILLEURS.map((l) => (
                <li key={l.href}>
                  <Lien l={l} />
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-4 border-t border-night-line py-6 text-caption text-night-ink-2 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} IntrepidCore. Lomé, Togo.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {INFORMATIONS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1 transition-colors hover:text-cyan">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

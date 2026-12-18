import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { FOOTER } from "@/lib/site";

export function Footer() {
  return (
    <footer className="on-night bg-night pb-20 text-night-ink sm:pb-0">
      <div className="shell grid-12 gap-y-12 pb-12 pt-20 md:pt-24">
        <div className="col-span-12 lg:col-span-4">
          <Logo tone="sombre" className="h-[26px] w-auto" />
          <p className="mt-6 max-w-[34ch] text-body text-night-ink-2">
            Logiciels de calcul pour l&apos;ingénierie civile, conçus à Lomé, prouvés avant d&apos;être promis.
          </p>
        </div>
        {FOOTER.map((g) => (
          <nav key={g.title} aria-label={g.title} className="col-span-6 sm:col-span-3 lg:col-span-2">
            <h2 className="text-small text-night-ink-2">{g.title}</h2>
            <ul className="mt-4 space-y-3">
              {g.links.map((l) => (
                <li key={l.href}>
                  {l.external ? (
                    <a
                      href={l.href}
                      target={l.href.startsWith("http") ? "_blank" : undefined}
                      rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="text-small text-night-ink transition-colors hover:text-cyan"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className="text-small text-night-ink transition-colors hover:text-cyan">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="shell">
        <div className="flex flex-col gap-2 border-t border-night-line py-6 text-caption text-night-ink-2 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} IntrepidCore. Lomé, Togo.</p>
          <p>Les textes et mesures publiés ici sont datés et sourcés dans nos publications.</p>
        </div>
      </div>
    </footer>
  );
}

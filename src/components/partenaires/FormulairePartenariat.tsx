"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { proposer, type EtatFormulaire } from "@/app/partenaires/devenir-partenaire/actions";
import { CONSENTEMENT, DOMAINES, FORMES, LIMITES, type Champ, type Erreurs, type Valeurs } from "@/lib/partenariat";
import { cn } from "@/lib/utils";

const LIBELLES: Record<Champ | "consentement", string> = {
  type: "Forme de partenariat",
  prenom: "Prénom",
  nom: "Nom",
  organisation: "Organisation",
  fonction: "Fonction",
  courriel: "Adresse électronique professionnelle",
  site: "Site de l'organisation",
  domaine: "Domaine d'intérêt",
  description: "Votre proposition",
  consentement: "Accord",
};

const SAISIE =
  "mt-2 block w-full border bg-paper px-4 text-body text-ink outline-offset-2 transition-colors placeholder:text-ink-3 hover:border-ink focus:border-ink aria-[invalid=true]:border-[#b42318]";

function Erreur({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className="mt-2 flex gap-2 text-small text-[#b42318]">
      <span aria-hidden>!</span>
      {children}
    </p>
  ) : null;
}

function Ligne({
  champ,
  erreurs,
  valeurs,
  className,
  aide,
  ...reste
}: { champ: Champ; erreurs: Erreurs; valeurs?: Valeurs; className?: string; aide?: string } & Omit<React.ComponentProps<"input">, "id" | "name">) {
  const erreur = erreurs[champ];
  return (
    <div className={className}>
      <label htmlFor={champ} className="text-small text-ink">
        {LIBELLES[champ]}
        {reste.required ? null : <span className="text-ink-3"> (facultatif)</span>}
      </label>
      <input
        id={champ}
        name={champ}
        defaultValue={valeurs?.[champ]}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={cn(erreur && `${champ}-erreur`, aide && `${champ}-aide`) || undefined}
        className={cn(SAISIE, "h-12 border-line-strong")}
        {...reste}
      />
      {aide ? (
        <p id={`${champ}-aide`} className="mt-2 text-caption text-ink-3">
          {aide}
        </p>
      ) : null}
      <Erreur id={`${champ}-erreur`}>{erreur}</Erreur>
    </div>
  );
}

function Partie({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-ink pt-6">
      <legend className="float-left mb-6 w-full text-h3 font-light tracking-[-0.015em]">{titre}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

/** Reçu de la proposition. Il ne s'affiche qu'après l'enregistrement réel. */
function Recu({ etat }: { etat: Extract<EtatFormulaire, { etape: "recue" }> }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titre.current?.focus({ preventScroll: true });
    titre.current?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <div className="border-t-2 border-cyan bg-paper-2 p-6 md:p-10" role="status">
      <h2 ref={titre} tabIndex={-1} className="text-h2 font-light tracking-[-0.02em] outline-none">
        Votre proposition est enregistrée
      </h2>
      <dl className="mt-8">
        <dt className="text-small text-ink-3">Votre référence</dt>
        <dd className="mt-1 text-h3 tracking-[0.02em]" data-reference>
          {etat.reference}
        </dd>
      </dl>
      <p className="mt-6 max-w-[56ch] text-body text-ink-2">
        {etat.accuse
          ? `Un accusé de réception vient de partir vers ${etat.courriel}. `
          : "Notez cette référence : aucun courriel automatique n'est envoyé pour le moment. "}
        L&apos;équipe lira votre proposition et vous répondra à l&apos;adresse {etat.courriel}.
      </p>
      <p className="mt-4 max-w-[56ch] text-small text-ink-2">
        Pour corriger ou retirer ces informations, citez la référence par l&apos;un des canaux de la page{" "}
        <Link href="/contact" className="text-cyan-ink underline underline-offset-4">
          Contact
        </Link>
        .
      </p>
    </div>
  );
}

export function FormulairePartenariat() {
  const [etat, action, enCours] = useActionState<EtatFormulaire, FormData>(proposer, { etape: "saisie", essai: 0 });
  const voulu = useSearchParams().get("type");
  const alerte = useRef<HTMLDivElement>(null);
  const [ouvertLe, setOuvertLe] = useState("");
  const [longueur, setLongueur] = useState(0);

  // L'heure d'ouverture ne se connaît que dans le navigateur.
  useEffect(() => {
    const id = window.setTimeout(() => setOuvertLe(String(Date.now())), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (etat.etape === "erreurs" || etat.etape === "echec") alerte.current?.focus();
  }, [etat]);

  if (etat.etape === "recue") return <Recu etat={etat} />;

  const erreurs: Erreurs = etat.etape === "erreurs" ? etat.erreurs : {};
  const valeurs = etat.etape === "saisie" ? undefined : etat.valeurs;
  const choix = valeurs?.type || (FORMES.some((f) => f.id === voulu) ? voulu : undefined);
  const fautes = Object.entries(erreurs) as [Champ | "consentement", string][];

  return (
    // Une nouvelle clé à chaque essai : les champs reprennent exactement ce qui a été saisi.
    <form key={etat.essai} action={action} noValidate className="space-y-14" aria-describedby="formulaire-note">
      <p id="formulaire-note" className="text-small text-ink-2">
        Tous les champs sont nécessaires, sauf le site de l&apos;organisation.
      </p>

      {etat.etape === "erreurs" || etat.etape === "echec" ? (
        <div ref={alerte} tabIndex={-1} role="alert" className="border border-[#b42318] bg-[#fef6f5] p-6 outline-none">
          {etat.etape === "echec" ? (
            <p className="text-body text-ink">{etat.message}</p>
          ) : (
            <>
              <p className="text-body text-ink">
                {fautes.length === 1 ? "Un champ est à revoir." : `${fautes.length} champs sont à revoir.`}{" "}
                Rien n&apos;a encore été transmis.
              </p>
              <ul className="mt-3 space-y-1 text-small">
                {fautes.map(([c, m]) => (
                  <li key={c}>
                    <a href={`#${c === "type" ? `type-${FORMES[0].id}` : c}`} className="text-[#b42318] underline underline-offset-4">
                      {LIBELLES[c]} : {m}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}

      <Partie titre="Quelle forme de partenariat ?">
        <div role="radiogroup" aria-label={LIBELLES.type} aria-describedby={erreurs.type ? "type-erreur" : undefined}>
          {FORMES.map((f) => (
            <label
              key={f.id}
              htmlFor={`type-${f.id}`}
              className="group flex cursor-pointer gap-4 border-b border-line py-4 transition-colors hover:border-ink has-[:checked]:border-cyan-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cyan-ink"
            >
              <input type="radio" id={`type-${f.id}`} name="type" value={f.id} defaultChecked={choix === f.id} className="mt-1.5 h-4 w-4 shrink-0 accent-[#0e7490] outline-none" />
              <span>
                <span className="block text-body text-ink">{f.nom}</span>
                <span className="mt-0.5 block text-small text-ink-2">{f.texte}</span>
              </span>
            </label>
          ))}
        </div>
        <Erreur id="type-erreur">{erreurs.type}</Erreur>
      </Partie>

      <Partie titre="Qui êtes-vous ?">
        <div className="grid gap-6 sm:grid-cols-2">
          <Ligne champ="prenom" erreurs={erreurs} valeurs={valeurs} required autoComplete="given-name" maxLength={LIMITES.prenom} />
          <Ligne champ="nom" erreurs={erreurs} valeurs={valeurs} required autoComplete="family-name" maxLength={LIMITES.nom} />
          <Ligne champ="organisation" erreurs={erreurs} valeurs={valeurs} required autoComplete="organization" maxLength={LIMITES.organisation} />
          <Ligne champ="fonction" erreurs={erreurs} valeurs={valeurs} required autoComplete="organization-title" maxLength={LIMITES.fonction} />
          <Ligne champ="courriel" erreurs={erreurs} valeurs={valeurs} required type="email" inputMode="email" autoComplete="email" maxLength={LIMITES.courriel} aide="C'est à cette adresse que nous répondrons." />
          <Ligne champ="site" erreurs={erreurs} valeurs={valeurs} inputMode="url" autoComplete="url" maxLength={LIMITES.site} placeholder="www.organisation.tg" />
        </div>
      </Partie>

      <Partie titre="Que proposez-vous ?">
        <div className="space-y-6">
          <div className="sm:max-w-[50%]">
            <label htmlFor="domaine" className="text-small text-ink">
              {LIBELLES.domaine}
            </label>
            <select
              id="domaine"
              name="domaine"
              required
              defaultValue={valeurs?.domaine ?? ""}
              aria-invalid={erreurs.domaine ? true : undefined}
              aria-describedby={erreurs.domaine ? "domaine-erreur" : undefined}
              className={cn(SAISIE, "h-12 border-line-strong")}
            >
              <option value="">Choisir un domaine</option>
              {DOMAINES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nom}
                </option>
              ))}
            </select>
            <Erreur id="domaine-erreur">{erreurs.domaine}</Erreur>
          </div>
          <div>
            <label htmlFor="description" className="text-small text-ink">
              {LIBELLES.description}
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={8}
              maxLength={LIMITES.descriptionMax}
              defaultValue={valeurs?.description}
              onInput={(e) => setLongueur(e.currentTarget.value.length)}
              aria-invalid={erreurs.description ? true : undefined}
              aria-describedby={cn("description-aide", erreurs.description && "description-erreur")}
              className={cn(SAISIE, "min-h-48 resize-y border-line-strong py-3")}
            />
            <p id="description-aide" className="mt-2 flex flex-wrap justify-between gap-x-6 text-caption text-ink-3">
              <span>Votre objectif, ce que vous apportez, ce que vous attendez de nous, et une échéance si vous en avez une.</span>
              <span className="tabular-nums">
                {longueur || valeurs?.description.length || 0} sur {LIMITES.descriptionMax}
              </span>
            </p>
            <Erreur id="description-erreur">{erreurs.description}</Erreur>
          </div>
        </div>
      </Partie>

      <div className="border-t border-ink pt-6">
        <label htmlFor="consentement" className="flex cursor-pointer gap-4 text-body text-ink-2">
          <input
            type="checkbox"
            id="consentement"
            name="consentement"
            value="oui"
            required
            defaultChecked={etat.etape !== "saisie" && etat.accord}
            aria-invalid={erreurs.consentement ? true : undefined}
            aria-describedby={erreurs.consentement ? "consentement-erreur" : undefined}
            className="mt-1.5 h-4 w-4 shrink-0 accent-[#0e7490]"
          />
          <span>{CONSENTEMENT.texte}</span>
        </label>
        <Erreur id="consentement-erreur">{erreurs.consentement}</Erreur>
        <p className="mt-3 pl-8 text-small text-ink-3">
          Le détail est dans la{" "}
          <Link href="/politique-confidentialite#partenariat" className="text-cyan-ink underline underline-offset-4">
            politique de confidentialité
          </Link>
          .
        </p>

        {/* Piège à robots : hors écran, hors du parcours clavier et des lecteurs d'écran. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Ne pas remplir
            <input type="text" name="telecopie" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <input type="hidden" name="ouvert_le" value={ouvertLe} readOnly />

        <button
          type="submit"
          disabled={enCours}
          className="mt-8 inline-flex h-12 w-full items-center justify-center bg-ink px-8 text-small text-paper transition-colors hover:bg-cyan-ink disabled:cursor-wait disabled:bg-ink-3 sm:w-auto"
        >
          {enCours ? "Envoi en cours…" : "Envoyer la proposition"}
        </button>
      </div>
    </form>
  );
}

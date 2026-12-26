/** Écrit des données structurées dans la page. Le caractère « < » est neutralisé. */
export function JsonLd({ donnees }: { donnees: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...donnees }).replace(/</g, "\\u003c") }}
    />
  );
}

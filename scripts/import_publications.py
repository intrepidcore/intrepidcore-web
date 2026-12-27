"""Importe les articles publiés sur Medium et Substack dans le site.

Lit les flux RSS téléchargés (contenu intégral), découpe chaque article en blocs
structurés (intertitres, paragraphes, listes, citations, figures, code), télécharge
les images dans public/publications/<slug>/ au format WebP, et écrit
src/content/publications/articles.json.

Le texte n'est pas réécrit : seules les balises inline sûres sont conservées.

Usage : python -I scripts/import_publications.py <dossier_des_flux> <racine_du_site>
Ajouter un seul article sans toucher aux autres : --seulement=<adresse courte>
"""

import html
import io
import json
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from pathlib import Path

from bs4 import BeautifulSoup, NavigableString, Tag
from PIL import Image

CONTENT = "{http://purl.org/rss/1.0/modules/content/}encoded"
CREATOR = "{http://purl.org/dc/elements/1.1/}creator"
INLINE_OK = {"strong", "b", "em", "i", "a", "code", "sup", "sub", "br"}
UA = {"User-Agent": "Mozilla/5.0 (compatible; site-import)"}

# Classement éditorial : décidé à la lecture des articles, pas déduit des étiquettes.
CATEGORIES = {
    "remplacer-un-mailleur": "Structures",
    "notre-solveur-de-structures": "Structures",
    "pourquoi-le-plus-petit": "Structures",
    "trois-defauts-deux-reseaux": "Hydraulique",
    "quand-lelectricite-se-coupe": "Hydraulique",
    "nexus-eau-energie": "Hydraulique",
    "cent-mille-calculs": "Fiabilité",
    "apprentissage-actif": "Fiabilité",
    "du-deterministe-au-stochastique": "Fiabilité",
    "trois-questions-a-poser": "Vérification",
    "savoir-verifier-un-resultat": "Vérification",
}
# Adresses courtes sur le site (préfixe de l'adresse d'origine -> slug du site).
SLUGS = {
    "remplacer-un-mailleur": "remplacer-un-mailleur-de-reference",
    "le-nexus-eau-energie": "nexus-eau-energie-intermittence",
    "lapprentissage-actif": "apprentissage-actif-fiabilite-hydraulique",
    "du-deterministe-au-stochastique": "du-deterministe-au-stochastique",
}
# Titres complets : le flux Medium coupe les titres longs par « … ».
TITRES = {
    "le-nexus-eau-energie": "Le nexus eau-énergie en Afrique exige une conception hydraulique robuste à l’intermittence de l’alimentation électrique",
    "lapprentissage-actif": "L’apprentissage actif limite le nombre de simulations nécessaires à l’évaluation de la fiabilité hydraulique",
}
# Articles parus en double, au même texte : seule la version Substack est reprise.
DOUBLONS_MEDIUM = ("savoir-verifier-un-resultat",)
# Articles dont le texte n'est pas reproduit sur le site (fiche et lien seulement).
TEXTE_NON_REPRODUIT = {
    "du-deterministe-au-stochastique": "L'article cite un produit qui ne figure plus dans la communication ; texte consultable sur Medium.",
}


def slugify(text: str) -> str:
    text = html.unescape(text).lower()
    text = (
        text.replace("’", "").replace("'", "")
        .translate(str.maketrans("àâäéèêëîïôöùûüç", "aaaeeeeiioouuuc"))
    )
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    return text[:80].rstrip("-")


def clean_inline(node: Tag) -> str:
    """Rend le contenu d'un nœud en HTML inline restreint."""
    out = []
    for child in node.children:
        if isinstance(child, NavigableString):
            out.append(html.escape(str(child), quote=False))
        elif isinstance(child, Tag):
            name = child.name.lower()
            if name == "br":
                out.append("<br>")
            elif name in INLINE_OK:
                tag = {"b": "strong", "i": "em"}.get(name, name)
                inner = clean_inline(child)
                if tag == "a":
                    href = child.get("href", "")
                    if href.startswith("http"):
                        out.append(
                            f'<a href="{html.escape(href)}" rel="noopener noreferrer" target="_blank">{inner}</a>'
                        )
                    else:
                        out.append(inner)
                elif inner.strip():
                    out.append(f"<{tag}>{inner}</{tag}>")
            else:
                out.append(clean_inline(child))
    text = "".join(out)
    # Titre en vigueur depuis le 27/12/2026 : les textes d'origine portent encore l'ancien.
    text = text.replace("CEO Lead Vision et Architecture", "Cofondateur, Lead Vision et Architecture")
    return re.sub(r"\s+", " ", text.replace("\u00a0", "\u00a0")).strip()


def best_image_url(img: Tag) -> str:
    attrs = img.get("data-attrs")
    if attrs:
        try:
            src = json.loads(html.unescape(attrs)).get("src")
            if src:
                return src
        except json.JSONDecodeError:
            pass
    src = img.get("src", "")
    return re.sub(r"/max/\d+/", "/max/2000/", src)


def lier_adresses(text: str) -> str:
    """Rend cliquables les adresses laissées en texte simple."""
    if "<a " in text:
        return text
    return re.sub(
        r"(https?://[^\s<]+)", r'<a href="\1" rel="noopener noreferrer" target="_blank">\1</a>', text
    )


def save_image(url: str, dest: Path) -> tuple[int, int]:
    req = urllib.request.Request(url, headers=UA)
    data = urllib.request.urlopen(req, timeout=60).read()
    im = Image.open(io.BytesIO(data))
    im = im.convert("RGBA") if im.mode in ("P", "LA") else im
    if im.mode == "RGBA":
        bg = Image.new("RGB", im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[3])
        im = bg
    else:
        im = im.convert("RGB")
    if im.width > 1600:
        im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "WEBP", quality=82, method=6)
    return im.width, im.height


def parse_blocks(soup: BeautifulSoup, slug: str, site: Path, download: bool):
    blocks = []
    n_img = 0
    for junk in soup.select(
        ".subscription-widget-wrap, .subscription-widget, .button-wrapper, form, button, svg, .image-link-expand"
    ):
        junk.decompose()

    def walk(node: Tag):
        nonlocal n_img
        for el in node.children:
            if not isinstance(el, Tag):
                continue
            name = el.name.lower()
            if name in ("h1", "h2", "h3"):
                blocks.append({"type": "h2", "text": clean_inline(el)})
            elif name in ("h4", "h5", "h6"):
                blocks.append({"type": "h3", "text": clean_inline(el)})
            elif name == "p":
                t = lier_adresses(clean_inline(el))
                # Une ligne tout en italique juste sous une figure en est la légende.
                legende = re.fullmatch(r"<em>((?:(?!</?em>).)+)</em>", t)
                if legende and blocks and blocks[-1]["type"] == "figure" and not blocks[-1]["caption"]:
                    blocks[-1]["caption"] = legende.group(1)
                elif t:
                    blocks.append({"type": "p", "html": t})
            elif name in ("ul", "ol"):
                items = [clean_inline(li) for li in el.find_all("li", recursive=False)]
                blocks.append({"type": "list", "ordered": name == "ol", "items": items})
            elif name == "blockquote":
                blocks.append({"type": "quote", "html": clean_inline(el)})
            elif name == "pre":
                blocks.append({"type": "code", "text": el.get_text()})
            elif name == "hr":
                blocks.append({"type": "rule"})
            elif name == "figure" or (name == "div" and "captioned-image-container" in el.get("class", [])):
                img = el.find("img")
                if img is None:
                    continue
                n_img += 1
                cap = el.find("figcaption")
                rel = f"/publications/{slug}/image-{n_img:02d}.webp"
                w, h = (0, 0)
                if download:
                    w, h = save_image(best_image_url(img), site / "public" / rel.lstrip("/"))
                else:
                    w, h = int(img.get("width", 0) or 0), int(img.get("height", 0) or 0)
                blocks.append(
                    {
                        "type": "figure",
                        "src": rel,
                        "width": w,
                        "height": h,
                        "alt": img.get("alt", "") or "",
                        "caption": clean_inline(cap) if cap else "",
                        "origin": best_image_url(img),
                    }
                )
            elif name == "div" and "youtube-wrap" in el.get("class", []):
                # Vidéo intégrée par Substack : un lien, sans lecteur tiers ni traceur.
                vid = re.search(r'"videoId":"([\w-]{11})"', html.unescape(el.get("data-attrs", "")))
                if vid:
                    lien = lier_adresses(f"https://www.youtube.com/watch?v={vid.group(1)}")
                    if blocks and blocks[-1]["type"] == "p" and blocks[-1]["html"].rstrip().endswith(","):
                        blocks[-1]["html"] = blocks[-1]["html"].rstrip() + " " + lien
                    else:
                        blocks.append({"type": "p", "html": lien})
            elif name == "div":
                walk(el)

    walk(soup)
    return blocks


def main():
    feeds, site = Path(sys.argv[1]), Path(sys.argv[2])
    download = "--sans-images" not in sys.argv
    seul = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--seulement=")), None)
    out = site / "src" / "content" / "publications" / "articles.json"
    articles = [a for a in json.loads(out.read_text(encoding="utf-8")) if a["slug"] != seul] if seul else []
    deja = len(articles)
    for fname, source in (("medium.xml", "medium"), ("substack.xml", "substack")):
        if seul and not (feeds / fname).exists():
            continue
        root = ET.parse(feeds / fname).getroot()
        for it in root.iter("item"):
            title = html.unescape(it.findtext("title")).strip()
            url = it.findtext("link").split("?")[0]
            date = parsedate_to_datetime(it.findtext("pubDate")).date().isoformat()
            raw = it.find(CONTENT).text
            soup = BeautifulSoup(raw, "html.parser")
            subtitle = html.unescape(it.findtext("description") or "").strip()
            if source == "medium":
                first = soup.find(["h4", "h3"])
                if first is not None and soup.find(True) is first:
                    subtitle = first.get_text(" ", strip=True)
                    first.decompose()
                # Medium allonge les titres coupés par « … » : le titre complet est dans l'URL.
                last = url.rsplit("/", 1)[-1]
                slug = slugify(urllib.parse.unquote(last).rsplit("-", 1)[0])
                pref = next((k for k in SLUGS if slug.startswith(k)), None)
                if pref:
                    title = TITRES.get(pref, title)
                    slug = SLUGS[pref]
                for tail in soup.find_all("img", width="1"):
                    tail.decompose()
            else:
                slug = url.rsplit("/p/", 1)[-1]
            if seul and slug != seul:
                continue
            if source == "medium" and slug.startswith(DOUBLONS_MEDIUM):
                continue
            key = next((k for k in CATEGORIES if slug.startswith(k)), None)
            reproduit = not any(slug.startswith(k) for k in TEXTE_NON_REPRODUIT)
            blocks = parse_blocks(soup, slug, site, download and reproduit) if reproduit else []
            words = sum(
                len(re.sub("<[^>]+>", " ", b.get("html", "") + b.get("text", "") + " ".join(b.get("items", []))).split())
                for b in blocks
            )
            cover = next((b for b in blocks if b["type"] == "figure"), None)
            articles.append(
                {
                    "slug": slug,
                    "source": source,
                    "title": title,
                    "subtitle": subtitle,
                    "date": date,
                    "url": url,
                    "author": it.findtext(CREATOR) or "Serge TABE DJATO",
                    "category": CATEGORIES.get(key, "Méthode"),
                    "readingMinutes": max(1, round(words / 220)) if words else None,
                    "reproduced": reproduit,
                    "note": TEXTE_NON_REPRODUIT.get(next((k for k in TEXTE_NON_REPRODUIT if slug.startswith(k)), ""), ""),
                    "cover": cover["src"] if cover else None,
                    "blocks": blocks,
                }
            )
    if seul and len(articles) == deja:
        sys.exit(f"article introuvable dans les flux : {seul}")
    articles.sort(key=lambda a: a["date"], reverse=True)
    norm = lambda s: re.sub(r"\W+", "", s.lower())  # noqa: E731
    for a in articles:
        # Medium répète le titre en tête du corps : ni chapô ni intertitre en double.
        if a["subtitle"] and norm(a["title"]).startswith(norm(a["subtitle"].rstrip("…"))[:60]):
            a["subtitle"] = ""
        b = a["blocks"]
        if b and b[0]["type"] == "h2" and norm(b[0]["text"])[:50] == norm(a["title"])[:50]:
            b.pop(0)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(articles, ensure_ascii=False, indent=1), encoding="utf-8")
    for a in articles:
        print(a["date"], a["source"], a["slug"], len(a["blocks"]), a["readingMinutes"], a["category"])


if __name__ == "__main__":
    main()

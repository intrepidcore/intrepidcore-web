# -*- coding: utf-8 -*-
"""Données réelles du récit ICES de la page produit : une petite note de calcul hydraulique, ses
empreintes SHA3-256, deux signatures (Ed25519 et SLH-DSA) produites avec des clés de démonstration (non enrôlées),
et la même note altérée (diamètre remplacé) pour montrer l'échec de la vérification.
Format simplifié pour l'illustration ; le format réel est celui du livre blanc ICES."""
import hashlib, json, os, subprocess, sys, tempfile
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives import serialization

def canon(o):
    return json.dumps(o, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")

def h(b):
    return hashlib.sha3_256(b).hexdigest()

def resultat(e):
    # Hazen-Williams : J = 10,67 L Q^1,852 / (C^1,852 D^4,87)
    q = e["debit_l_s"] / 1000; d = e["diametre_mm"] / 1000
    perte = 10.67 * e["longueur_m"] * q ** 1.852 / (e["rugosite_hw"] ** 1.852 * d ** 4.87)
    return {"perte_de_charge_m": round(perte, 3), "pression_aval_m": round(e["charge_amont_m"] - e["cote_aval_m"] - perte, 2)}

entrees = {"conduite": "C-12", "longueur_m": 420, "diametre_mm": 200, "rugosite_hw": 130, "debit_l_s": 18, "charge_amont_m": 165.0, "cote_aval_m": 128.4}
moteur = {"methode": "Hazen-Williams, conduite seule", "outil": "calcul de démonstration de la page ICES"}
res = resultat(entrees)

cle = Ed25519PrivateKey.from_private_bytes(hashlib.sha3_256(b"cle de demonstration intrepidcore, non enrolee").digest())
pub = cle.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw).hex()

def sceller(e, m, r):
    he, hm, hr = h(canon(e)), h(canon(m)), h(canon(r))
    racine = h((he + hm + hr).encode())
    return {"entrees": he, "moteur": hm, "resultat": hr, "racine": racine}

emp = sceller(entrees, moteur, res)
signature = cle.sign(bytes.fromhex(emp["racine"])).hex()

def slh(racine, racine_alteree):
    """Signature SLH-DSA-SHAKE-192s par OpenSSL 3.5 ou plus récent, et sa vérification sur les deux racines."""
    with tempfile.TemporaryDirectory() as d:
        f = lambda n: os.path.join(d, n)
        o = lambda *a: subprocess.run(["openssl", *a], capture_output=True, text=True)
        o("genpkey", "-algorithm", "SLH-DSA-SHAKE-192s", "-out", f("k"))
        o("pkey", "-in", f("k"), "-pubout", "-out", f("p"))
        for n, r in (("m", racine), ("a", racine_alteree)):
            open(f(n), "wb").write(bytes.fromhex(r))
        o("pkeyutl", "-sign", "-inkey", f("k"), "-rawin", "-in", f("m"), "-out", f("s"))
        bon = lambda n: o("pkeyutl", "-verify", "-pubin", "-inkey", f("p"), "-rawin", "-in", f(n), "-sigfile", f("s")).returncode == 0
        sig = open(f("s"), "rb").read()
        assert len(sig) == 16224 and bon("m") and not bon("a")
        return sig.hex()

alterees = dict(entrees, diametre_mm=150)  # le diamètre remplacé en silence ; le résultat recopié tel quel
emp_alt = sceller(alterees, moteur, res)
ok = True
try:
    cle.public_key().verify(bytes.fromhex(signature), bytes.fromhex(emp_alt["racine"]))
except Exception:
    ok = False

out = {"entrees": entrees, "moteur": moteur, "resultat": res, "empreintes": emp, "signature": signature,
       "signature_slh": slh(emp["racine"], emp_alt["racine"])[:128],  # début seulement : 16 224 octets au total
       "cle_publique": pub,
       "alteration": {"entrees": alterees, "empreintes": emp_alt, "signature_valide": ok}}
json.dump(out, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(res, emp["racine"][:16], emp_alt["racine"][:16], "valide après altération :", ok)

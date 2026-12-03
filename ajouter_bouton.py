from pathlib import Path

f = Path("compte.html")
s = f.read_text(encoding="utf-8")

ancien = "<h2>📦 Mes commandes</h2>"

if 'id="supprimerArchives"' in s:
    print("Le bouton existe déjà.")
elif ancien not in s:
    print("ERREUR : titre Mes commandes introuvable.")
else:
    bouton = '''<h2>📦 Mes commandes</h2>

            <button
                type="button"
                id="supprimerArchives"
                style="margin:12px 0;padding:12px 16px;background:#b42318;color:white;border:0;border-radius:8px;font-weight:bold;"
            >🗑️ Supprimer les commandes archivées</button>'''

    s = s.replace(ancien, bouton, 1)
    f.write_text(s, encoding="utf-8")
    print("Bouton ajouté dans compte.html.")

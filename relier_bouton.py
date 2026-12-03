from pathlib import Path

f = Path("compte.html")
s = f.read_text(encoding="utf-8")

marqueur = "async function supprimerCommandesArchivees()"

if marqueur in s:
    print("L'action du bouton existe déjà.")
else:
    code = '''
        async function supprimerCommandesArchivees() {
            if (!token) {
                alert("Connecte-toi pour gérer tes commandes.");
                return;
            }

            if (!confirm(
                "Supprimer définitivement tes commandes annulées et livrées ? Cette action est irréversible."
            )) {
                return;
            }

            const bouton = document.getElementById("supprimerArchives");
            bouton.disabled = true;
            bouton.textContent = "Suppression en cours...";

            try {
                const response = await fetch("/api/orders/archives/supprimer", {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Suppression impossible.");
                }

                alert(
                    data.nombreSupprime === 0
                    ? "Aucune commande archivée à supprimer."
                    : data.nombreSupprime + " commande(s) archivée(s) supprimée(s)."
                );

                await chargerCommandes();
            } catch (error) {
                console.error("Erreur suppression archives :", error);
                alert(error.message || "Une erreur est survenue.");
            } finally {
                bouton.disabled = false;
                bouton.textContent = "🗑️ Supprimer les commandes archivées";
            }
        }

        document.getElementById("supprimerArchives")
            ?.addEventListener("click", supprimerCommandesArchivees);

'''

    position = s.rfind("</script>")
    if position == -1:
        raise SystemExit("ERREUR : balise </script> introuvable.")

    s = s[:position] + code + s[position:]
    f.write_text(s, encoding="utf-8")
    print("Action du bouton ajoutée.")

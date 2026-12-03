from pathlib import Path

f = Path("routes/orders.js")
s = f.read_text(encoding="utf-8")

marqueur = "// SUPPRESSION SECURISEE DES COMMANDES ARCHIVEES"

if marqueur in s:
    print("La route existe déjà.")
elif "module.exports = router;" not in s:
    print("ERREUR : export du routeur introuvable.")
else:
    route = '''
// SUPPRESSION SECURISEE DES COMMANDES ARCHIVEES
router.delete("/archives/supprimer", protegerRoute, async (req, res) => {
    try {
        const resultat = await Order.deleteMany({
            client: req.user.id,
            statut: { $in: ["annulée", "livrée"] }
        });

        res.json({
            message: "Commandes archivées supprimées.",
            nombreSupprime: resultat.deletedCount
        });
    } catch (error) {
        console.error("Erreur suppression archives :", error);
        res.status(500).json({
            message: "Erreur serveur lors de la suppression."
        });
    }
});

'''
    s = s.replace("module.exports = router;", route + "module.exports = router;")
    f.write_text(s, encoding="utf-8")
    print("Route ajoutée.")

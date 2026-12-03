const express = require("express");
const mongoose = require("mongoose");

const Order = require("../models/Order");
const protegerRoute = require("../middleware/auth");

const router = express.Router();

// ==========================================
// CRÉER UNE COMMANDE
// POST /api/orders
// ==========================================

router.post("/", protegerRoute, async (req, res) => {

    try {

         const { produits, livraison } = req.body;

        // ==============================
        // VÉRIFIER LE PANIER
        // ==============================

        if (
            !produits ||
            !Array.isArray(produits) ||
            produits.length === 0
        ) {

            return res.status(400).json({
                message: "Le panier est vide"
            });

        }


        let total = 0;

        let totalSurDemande = false;


        // ==============================
        // PRÉPARER LES PRODUITS
        // ==============================

        const produitsCommande = produits.map(produit => {

            const nom =
                String(produit.nom || "").trim();

            const quantite =
                Number(produit.quantite) || 1;


            if (!nom) {

                throw new Error(
                    "Un produit n'a pas de nom"
                );

            }


            if (quantite < 1) {

                throw new Error(
                    "Quantité invalide"
                );

            }


            // ------------------------------
            // PRODUIT SUR DEMANDE
            // ------------------------------

            if (
                produit.prix === null ||
                produit.prix === undefined ||
                produit.prix === "" ||
                String(produit.prix)
                    .toLowerCase()
                    .includes("demande")
            ) {

                totalSurDemande = true;


                return {

                    nom,

                    prix: null,

                    prixSurDemande: true,

                    quantite

                };

            }


            // ------------------------------
            // PRODUIT AVEC PRIX
            // ------------------------------

            const prix =
                Number(produit.prix);


            if (
                !Number.isFinite(prix) ||
                prix < 0
            ) {

                throw new Error(
                    `Prix invalide pour : ${nom}`
                );

            }


            total +=
                prix * quantite;


            return {

                nom,

                prix,

                prixSurDemande: false,

                quantite

            };

        });


        // ==============================
        // TOTAL
        // ==============================

        const totalFinal =
            totalSurDemande
                ? null
                : total;


        // ==============================
        // CRÉER LA COMMANDE
        // ==============================

        const commande =
    await Order.create({

        client:
            req.user.id,

        livraison: {
            nom:
                String(livraison?.nom || "").trim(),

            telephone:
                String(livraison?.telephone || "").trim(),

            adresse:
                String(livraison?.adresse || "").trim()
        },

        produits:
            produitsCommande,

                total:
                    totalFinal,

                totalSurDemande:

                    totalSurDemande,

                statut:
                    "en attente"

            });


        // ==============================
        // RÉPONSE
        // ==============================

        res.status(201).json({

            message:
                "Commande créée avec succès",

            commande: {

                id:
                    commande._id,

                client:
                    commande.client,

                produits:
                    commande.produits,

                total:
                    commande.total,

                totalSurDemande:
                    commande.totalSurDemande,

                statut:
                    commande.statut,

                createdAt:
                    commande.createdAt

            }

        });


    } catch (error) {

        console.error(
            "Erreur création commande :",
            error
        );


        res.status(400).json({

            message:
                error.message ||
                "Erreur lors de la création de la commande"

        });

    }

});


// ==========================================
// MES COMMANDES
// GET /api/orders
// ==========================================

router.get("/", protegerRoute, async (req, res) => {

    try {

        const commandes =
            await Order.find({

                client:
                    req.user.id

            }).sort({

                createdAt:
                    -1

            });


        res.json(commandes);


    } catch (error) {

        console.error(
            "Erreur récupération commandes :",
            error
        );


        res.status(500).json({

            message:
                "Erreur serveur"

        });

    }

});


// ==========================================
// ANNULER UNE COMMANDE
// PUT /api/orders/:id/annuler
// ==========================================

router.put(
    "/:id/annuler",
    protegerRoute,
    async (req, res) => {

        try {

            if (
                !mongoose.Types.ObjectId.isValid(
                    req.params.id
                )
            ) {

                return res.status(400).json({

                    message:
                        "Identifiant de commande invalide"

                });

            }


            const commande =
                await Order.findOne({

                    _id:
                        req.params.id,

                    client:
                        req.user.id

                });


            if (!commande) {

                return res.status(404).json({

                    message:
                        "Commande introuvable"

                });

            }


            if (
                commande.statut ===
                "annulée"
            ) {

                return res.status(400).json({

                    message:
                        "Cette commande est déjà annulée"

                });

            }


            if (
                commande.statut !==
                "en attente"
            ) {

                return res.status(400).json({

                    message:
                        "Cette commande ne peut plus être annulée"

                });

            }


            commande.statut =
                "annulée";


            await commande.save({ validateModifiedOnly: true });


            res.json({

                message:
                    "Commande annulée avec succès",

                commande: {

                    id:
                        commande._id,

                    statut:
                        commande.statut

                }

            });


        } catch (error) {

            console.error(
                "Erreur annulation commande :",
                error
            );


            res.status(500).json({

                message:
                    "Erreur serveur"

            });

        }

    }
);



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

module.exports = router;

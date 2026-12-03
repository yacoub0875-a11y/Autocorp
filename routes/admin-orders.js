const express = require("express");
const mongoose = require("mongoose");

const Order = require("../models/Order");
const protegerAdmin = require("../middleware/admin");

const router = express.Router();

// ==========================================
// VOIR TOUTES LES COMMANDES
// GET /api/admin/orders
// ==========================================

router.get("/", protegerAdmin, async (req, res) => {

    try {

        const commandes = await Order.find()
            .populate(
                "client",
                "nom prenom email telephone ville"
            )
            .sort({
                createdAt: -1
            });

        res.json({
            nombre: commandes.length,
            commandes: commandes
        });

    } catch (error) {

        console.error(
            "Erreur récupération commandes admin :",
            error
        );

        res.status(500).json({
            message: "Erreur serveur"
        });
    }
});

// ==========================================
// MODIFIER LE STATUT D'UNE COMMANDE
// PUT /api/admin/orders/:id/statut
// ==========================================

router.put(
    "/:id/statut",
    protegerAdmin,
    async (req, res) => {

        try {

            const { statut } = req.body;

            const statutsAutorises = [
                "en attente",
                "confirmée",
                "en préparation",
                "expédiée",
                "livrée",
                "annulée"
            ];

            if (!statutsAutorises.includes(statut)) {

                return res.status(400).json({
                    message: "Statut invalide",
                    statutsAutorises: statutsAutorises
                });

            }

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
                await Order.findById(
                    req.params.id
                ).populate(
                    "client",
                    "nom prenom email telephone ville"
                );

            if (!commande) {

                return res.status(404).json({
                    message:
                        "Commande introuvable"
                });

            }

            commande.statut = statut;

            await commande.save();

            res.json({
                message:
                    "Statut de la commande mis à jour",
                commande: commande
            });

        } catch (error) {

            console.error(
                "Erreur modification statut :",
                error
            );

            res.status(500).json({
                message: "Erreur serveur"
            });

        }
    }
);

module.exports = router;

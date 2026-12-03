const mongoose = require("mongoose");

// ==========================================
// MODÈLE COMMANDE AUTOCORP
// ==========================================

const orderSchema = new mongoose.Schema(
    {
                client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        livraison: {
            nom: {
                type: String,
                required: true,
                trim: true
            },

            telephone: {
                type: String,
                required: true,
                trim: true
            },

            adresse: {
                type: String,
                required: true,
                trim: true
            }
        },

        produits: [

            {
                nom: {
                    type: String,
                    required: true,
                    trim: true
                },

                prix: {
                    type: Number,
                    default: null
                },

                prixSurDemande: {
                    type: Boolean,
                    default: false
                },

                quantite: {
                    type: Number,
                    required: true,
                    min: 1
                }
            }
        ],

        total: {
            type: Number,
            default: null
        },

        totalSurDemande: {
            type: Boolean,
            default: false
        },

        statut: {
            type: String,

            enum: [
                "en attente",
                "confirmée",
                "en préparation",
                "expédiée",
                "livrée",
                "annulée"
            ],

            default: "en attente"
        }
    },

    {
        timestamps: true
    }
);

module.exports =
    mongoose.model("Order", orderSchema);

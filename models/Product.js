const mongoose = require("mongoose");

// ==========================================
// MODÈLE PRODUIT AUTOCORP
// ==========================================

const productSchema = new mongoose.Schema(
    {
        nom: {
            type: String,
            required: true,
            trim: true
        },

        categorie: {
            type: String,
            required: true,
            enum: [
                "moteurs",
                "pieces",
                "boiteavitesse",
                "petitevoitures",
                "tracteurs",
                "semi-remorques"
            ]
        },

        description: {
            type: String,
            default: "",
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

        image: {
            type: String,
            default: ""
        },

        disponible: {
            type: Boolean,
            default: true
        }
    },

    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Product",
    productSchema
);

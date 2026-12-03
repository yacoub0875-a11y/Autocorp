const express = require("express");
const mongoose = require("mongoose");
const upload = require("../middleware/upload");

const Product = require("../models/Product");
const protegerAdmin = require("../middleware/admin");

const router = express.Router();


// ==========================================
// VOIR TOUS LES PRODUITS
// GET /api/products
// ==========================================

router.get("/", async (req, res) => {

    try {

        const produits = await Product.find()
            .sort({
                createdAt: -1
            });

        res.json({
            nombre: produits.length,
            produits: produits
        });

    } catch (error) {

        console.error(
            "Erreur récupération produits :",
            error
        );

        res.status(500).json({
            message: "Erreur serveur"
        });
    }
});


// ==========================================
// VOIR UN PRODUIT
// GET /api/products/:id
// ==========================================

router.get("/:id", async (req, res) => {

    try {

        if (
            !mongoose.Types.ObjectId.isValid(
                req.params.id
            )
        ) {

            return res.status(400).json({
                message:
                    "Identifiant de produit invalide"
            });
        }

        const produit =
            await Product.findById(
                req.params.id
            );

        if (!produit) {

            return res.status(404).json({
                message:
                    "Produit introuvable"
            });
        }

        res.json(produit);

    } catch (error) {

        console.error(
            "Erreur récupération produit :",
            error
        );

        res.status(500).json({
            message: "Erreur serveur"
        });
    }
});


// ==========================================
// CRÉER UN PRODUIT
// POST /api/products
// ADMIN UNIQUEMENT
// ==========================================

router.post(
    "/",
    protegerAdmin,
    upload.single("image"),
    async (req, res) => {

        try {

            const {
                nom,
                categorie,
                description,
                prix,
                prixSurDemande,
                image,
                disponible
            } = req.body;


            if (!nom || !categorie) {

                return res.status(400).json({
                    message:
                        "Le nom et la catégorie sont obligatoires"
                });
            }


            const categoriesAutorisees = [
                "moteurs",
                "pieces",
                "boiteavitesse",
                "petitevoitures",
                "tracteurs",
                "semi-remorques"
            ];


            if (
                !categoriesAutorisees.includes(
                    categorie
                )
            ) {

                return res.status(400).json({
                    message:
                        "Catégorie invalide"
                });
            }


            let prixFinal = null;
            let surDemande =
                Boolean(prixSurDemande);


            if (!surDemande) {

                if (
                    prix === null ||
                    prix === undefined ||
                    prix === ""
                ) {

                    return res.status(400).json({
                        message:
                            "Le prix est obligatoire ou choisissez Sur demande"
                    });
                }


                prixFinal = Number(prix);


                if (
                    !Number.isFinite(prixFinal) ||
                    prixFinal < 0
                ) {

                    return res.status(400).json({
                        message:
                            "Prix invalide"
                    });
                }
            }


            const produit =
                await Product.create({

                    nom: String(nom).trim(),

                    categorie,

                    description:
                        String(
                            description || ""
                        ).trim(),

                    prix: prixFinal,

                    prixSurDemande:
                        surDemande,

                    image: req.file
    ? `/uploads/${req.file.path.split("/uploads/")[1]}`
    : String(image || "").trim(),

                    disponible:
                        disponible !== false
                });


            res.status(201).json({

                message:
                    "Produit créé avec succès",

                produit
            });

        } catch (error) {

            console.error(
                "Erreur création produit :",
                error
            );

            res.status(500).json({
                message: "Erreur serveur"
            });
        }
    }
);


// ==========================================
// MODIFIER UN PRODUIT
// PUT /api/products/:id
// ADMIN UNIQUEMENT
// ==========================================

router.put(
    "/:id",
    protegerAdmin,
    upload.single("image"),
    async (req, res) => {

        try {

            if (
                !mongoose.Types.ObjectId.isValid(
                    req.params.id
                )
            ) {

                return res.status(400).json({
                    message:
                        "Identifiant de produit invalide"
                });
            }


            const produit =
                await Product.findById(
                    req.params.id
                );


            if (!produit) {

                return res.status(404).json({
                    message:
                        "Produit introuvable"
                });
            }


            const {
                nom,
                categorie,
                description,
                prix,
                prixSurDemande,
                image,
                disponible
            } = req.body;


            if (nom !== undefined) {
                produit.nom =
                    String(nom).trim();
            }


            if (categorie !== undefined) {

                const categoriesAutorisees = [
                    "moteurs",
                    "pieces",
                    "boiteavitesse",
                    "petitevoitures",
                    "tracteurs",
                    "semi-remorques"
                ];


                if (
                    !categoriesAutorisees.includes(
                        categorie
                    )
                ) {

                    return res.status(400).json({
                        message:
                            "Catégorie invalide"
                    });
                }


                produit.categorie =
                    categorie;
            }


            if (description !== undefined) {

                produit.description =
                    String(description).trim();
            }


            if (req.file) {
    produit.image =
        `/uploads/${req.file.path.split("/uploads/")[1]}`;
}


     if (disponible !== undefined) {
    produit.disponible =
        disponible === true ||
        disponible === "true";
}

if (prixSurDemande !== undefined) {
    produit.prixSurDemande =
        prixSurDemande === true ||
        prixSurDemande === "true";
}


            if (produit.prixSurDemande) {

                produit.prix = null;

            } else if (prix !== undefined) {

                const prixFinal =
                    Number(prix);


                if (
                    !Number.isFinite(
                        prixFinal
                    ) ||
                    prixFinal < 0
                ) {

                    return res.status(400).json({
                        message:
                            "Prix invalide"
                    });
                }


                produit.prix =
                    prixFinal;
            }


            await produit.save();


            res.json({

                message:
                    "Produit modifié avec succès",

                produit
            });

        } catch (error) {

            console.error(
                "Erreur modification produit :",
                error
            );

            res.status(500).json({
                message: "Erreur serveur"
            });
        }
    }
);


// ==========================================
// SUPPRIMER UN PRODUIT
// DELETE /api/products/:id
// ADMIN UNIQUEMENT
// ==========================================

router.delete(
    "/:id",
    protegerAdmin,
    async (req, res) => {

        try {

            if (
                !mongoose.Types.ObjectId.isValid(
                    req.params.id
                )
            ) {

                return res.status(400).json({
                    message:
                        "Identifiant de produit invalide"
                });
            }


            const produit =
                await Product.findByIdAndDelete(
                    req.params.id
                );


            if (!produit) {

                return res.status(404).json({
                    message:
                        "Produit introuvable"
                });
            }


            res.json({

                message:
                    "Produit supprimé avec succès",

                produit: {
                    id: produit._id,
                    nom: produit.nom
                }
            });

        } catch (error) {

            console.error(
                "Erreur suppression produit :",
                error
            );

            res.status(500).json({
                message: "Erreur serveur"
            });
        }
    }
);


module.exports = router;

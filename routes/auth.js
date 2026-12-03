const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();


// ==========================================
// INSCRIPTION
// POST /api/auth/register
// ==========================================

router.post("/register", async (req, res) => {
    try {
        const {
            nom,
            prenom,
            ville,
            email,
            telephone,
            password
        } = req.body;

        // Vérification des champs
        if (
            !nom ||
            !prenom ||
            !ville ||
            !email ||
            !telephone ||
            !password
        ) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires"
            });
        }

        // Vérifier si l'utilisateur existe déjà
        const utilisateurExiste = await User.findOne({
            email: email.toLowerCase()
        });

        if (utilisateurExiste) {
            return res.status(409).json({
                message: "Cette adresse email est déjà utilisée"
            });
        }

        // Chiffrer le mot de passe
        const passwordHash = await bcrypt.hash(password, 10);

        // Créer l'utilisateur
        const utilisateur = await User.create({
            nom,
            prenom,
            ville,
            email: email.toLowerCase(),
            telephone,
            password: passwordHash
        });

        res.status(201).json({
            message: "Inscription réussie",
            utilisateur: {
                id: utilisateur._id,
                nom: utilisateur.nom,
                prenom: utilisateur.prenom,
                ville: utilisateur.ville,
                email: utilisateur.email,
                telephone: utilisateur.telephone,
                role: utilisateur.role
            }
        });

    } catch (error) {
        console.error("Erreur inscription :", error);

        res.status(500).json({
            message: "Erreur serveur"
        });
    }
});


// ==========================================
// CONNEXION
// POST /api/auth/login
// ==========================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email et mot de passe obligatoires"
            });
        }

        // Chercher l'utilisateur
        const utilisateur = await User.findOne({
            email: email.toLowerCase()
        });

        if (!utilisateur) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect"
            });
        }

        // Vérifier le mot de passe
        const motDePasseCorrect = await bcrypt.compare(
            password,
            utilisateur.password
        );

        if (!motDePasseCorrect) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect"
            });
        }

        // Créer le token JWT
        const token = jwt.sign(
            {
                id: utilisateur._id,
                role: utilisateur.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        res.json({
            message: "Connexion réussie",
            token,
            utilisateur: {
                id: utilisateur._id,
                nom: utilisateur.nom,
                prenom: utilisateur.prenom,
                ville: utilisateur.ville,
                email: utilisateur.email,
                telephone: utilisateur.telephone,
                role: utilisateur.role
            }
        });

    } catch (error) {
        console.error("Erreur connexion :", error);

        res.status(500).json({
            message: "Erreur serveur"
        });
    }
});


module.exports = router;

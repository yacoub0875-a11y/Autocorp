require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

async function importerVoitures() {

    try {

        let uri = process.env.MONGODB_URI;

        if (!uri) {
            throw new Error("MONGODB_URI est introuvable dans .env");
        }

        uri = uri
            .replace(/^mongodb\+srv:\/\//, "mongodb://")
            .replace(
                "cluster0.yi1fytq.mongodb.net",
                "ac-t4fedca-shard-00-00.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-01.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-02.yi1fytq.mongodb.net:27017"
            );

        uri += "&replicaSet=atlas-5lkmmd-shard-0&authSource=admin&tls=true";

        await mongoose.connect(uri);

        console.log("MongoDB connecté.");

        const voitures = [

            {
                nom: "Petite voiture",
                description: "Petite voiture disponible à la vente.",
                image: "images/voitures/Petite voiture.jpg"
            },

            {
                nom: "Porsche",
                description: "Voiture Porsche disponible à la vente.",
                image: "images/voitures/porsche-6.jpg"
            }

        ];

        for (const voiture of voitures) {

            const existe = await Product.findOne({
                nom: voiture.nom,
                categorie: "petitevoitures"
            });

            if (existe) {

                console.log(
                    `Déjà présente : ${voiture.nom}`
                );

                continue;
            }

            const produit = await Product.create({

                nom: voiture.nom,

                categorie: "petitevoitures",

                description: voiture.description,

                prix: null,

                prixSurDemande: true,

                image: voiture.image,

                disponible: true

            });

            console.log(
                `✅ Ajoutée : ${produit.nom}`
            );
        }

        console.log("");
        console.log("Importation terminée.");

    } catch (error) {

        console.error(
            "Erreur :",
            error.message
        );

    } finally {

        await mongoose.disconnect();

        console.log("MongoDB déconnecté.");

    }
}

importerVoitures();

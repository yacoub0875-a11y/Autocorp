require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

async function importerCamions() {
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

        uri +=
            "&replicaSet=atlas-5lkmmd-shard-0" +
            "&authSource=admin" +
            "&tls=true";

        await mongoose.connect(uri);

        console.log("MongoDB connecté.");

        const camions = [

            {
                nom: "Camion IVECO",
                description: "Camion IVECO disponible à la vente.",
                image: "images/camions/10473469-camion-iveco.jpg"
            },

            {
                nom: "Camion",
                description: "Camion disponible à la vente.",
                image: "images/camions/10635875-foto-camion.jpg"
            },

            {
                nom: "Camion IVECO à châssis",
                description: "Camion IVECO à châssis disponible à la vente.",
                image: "images/camions/10865890-camion-iveco-telaio.jpg"
            },

            {
                nom: "Camion à châssis",
                description: "Camion à châssis disponible à la vente.",
                image: "images/camions/11062511-camion-telaio.jpg"
            },

            {
                nom: "Camion avec remorque",
                description: "Camion avec remorque disponible à la vente.",
                image: "images/camions/9863330-photo-camion_remorque_th.jpg"
            },

            {
                nom: "Camion-remorque",
                description: "Camion-remorque disponible à la vente.",
                image: "images/camions/Camion-remorque.jpg"
            },

            {
                nom: "Camion HOWO 371",
                description: "Camion-benne HOWO 371 disponible à la vente.",
                image: "images/camions/howo-371-dump-truck-1.webp"
            },

            {
                nom: "Renault Premium 400",
                description: "Camion Renault Premium 400 disponible à la vente.",
                image: "images/camions/Renault-Premium-400-for-sale-the-Netherlands-Netherlands_8115_5861408543578.jpg"
            },

            {
                nom: "Semi-remorque",
                description: "Semi-remorque disponible à la vente.",
                image: "images/camions/Semi-remorque.jpg"
            },

            {
                nom: "Semi-remorque 2",
                description: "Semi-remorque disponible à la vente.",
                image: "images/camions/Semi remorque.jpg"
            }
        ];

        for (const camion of camions) {

            const existe = await Product.findOne({
                nom: camion.nom,
                categorie: "semi-remorques"
            });

            if (existe) {
                console.log(`Déjà présent : ${camion.nom}`);
                continue;
            }

            const produit = await Product.create({

                nom: camion.nom,

                categorie: "semi-remorques",

                description: camion.description,

                prix: null,

                prixSurDemande: true,

                image: camion.image,

                disponible: true
            });

            console.log(`✅ Ajouté : ${produit.nom}`);
        }

        console.log("");
        console.log("Importation des camions terminée.");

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

importerCamions();

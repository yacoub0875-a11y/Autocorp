require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

async function corrigerImages() {
    try {
        let uri = process.env.MONGODB_URI;

        uri = uri
            .replace(/^mongodb\+srv:\/\//, "mongodb://")
            .replace(
                "cluster0.yi1fytq.mongodb.net",
                "ac-t4fedca-shard-00-00.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-01.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-02.yi1fytq.mongodb.net:27017"
            );

        uri += "&replicaSet=atlas-5lkmmd-shard-0&authSource=admin&tls=true";

        await mongoose.connect(uri);

        console.log("MongoDB connecté.\n");

        const corrections = [
            {
                nom: "Moteur Iveco Cursor",
                image: "images/moteurs/20160827094808_Foto_Cursor_13___On_Road__3_-scaled-e1593615569132.jpg"
            },
            {
                nom: "Moteur Mercedes-Benz OM401LA",
                image: "images/moteurs/Mercedes-Benz-OM401LA-V6-E2-Mercedes-Benz-ACTROS-MP1-Roumanie_44597_88615331.jpg"
            },
            {
                nom: "Moteur Mercedes-Benz OM442LA",
                image: "images/moteurs/moteur_mercedes_om442la_0.jpg"
            },
            {
                nom: "Moteur Mercedes-Benz OM501LA",
                image: "images/moteurs/moteur_mercedes_om501la_0_0.jpg"
            }
        ];

        for (const correction of corrections) {
            const produit = await Product.findOneAndUpdate(
                { nom: correction.nom },
                { image: correction.image },
                { new: true }
            );

            if (produit) {
                console.log(`✓ ${produit.nom}`);
                console.log(`  Image : ${produit.image}\n`);
            } else {
                console.log(`✗ Produit introuvable : ${correction.nom}\n`);
            }
        }

        console.log("Correction terminée.");

    } catch (error) {
        console.error("Erreur :", error.message);
    } finally {
        await mongoose.connection.close();
    }
}

corrigerImages();

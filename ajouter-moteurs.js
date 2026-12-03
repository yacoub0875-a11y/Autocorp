const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");

async function ajouterMoteurs() {

try {

    let uri = process.env.MONGODB_URI;

    uri = uri
        .replace(
            /^mongodb\+srv:\/\//,
            "mongodb://"
        )
        .replace(
            "cluster0.yi1fytq.mongodb.net",
            "ac-t4fedca-shard-00-00.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-01.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-02.yi1fytq.mongodb.net:27017"
        );

    uri +=
        "&replicaSet=atlas-5lkmmd-shard-0&authSource=admin&tls=true";


    await mongoose.connect(uri);

    console.log("");
    console.log("MongoDB connecté.");
    console.log("");


    const moteurs = [

        {
            nom: "Moteur Mercedes-Benz OM401LA",
            categorie: "moteurs",
            description:
                "Moteur Mercedes-Benz OM401LA disponible chez AutoCorp.",
            prix: null,
            prixSurDemande: true,
            image:
                "Corp/Mercedes-Benz-OM401LA-V6-E2-Mercedes-Benz-ACTROS-MP1-Roumanie_44597_88615331.jpg",
            disponible: true
        },

        {
            nom: "Moteur Mercedes-Benz OM442LA",
            categorie: "moteurs",
            description:
                "Moteur Mercedes-Benz OM442LA disponible chez AutoCorp.",
            prix: null,
            prixSurDemande: true,
            image:
                "Corp/moteur_mercedes_om442la_0.jpg",
            disponible: true
        },

        {
            nom: "Moteur Mercedes-Benz OM501LA",
            categorie: "moteurs",
            description:
                "Moteur Mercedes-Benz OM501LA disponible chez AutoCorp.",
            prix: null,
            prixSurDemande: true,
            image:
                "Corp/moteur_mercedes_om501la_0_0.jpg",
            disponible: true
        }

    ];


    for (const moteur of moteurs) {

        const existe =
            await Product.findOne({
                nom: moteur.nom
            });


        if (existe) {

            console.log(
                `Déjà présent : ${moteur.nom}`
            );

            continue;
        }


        const produit =
            await Product.create(moteur);


        console.log(
            `Ajouté : ${produit.nom}`
        );
    }


    console.log("");
    console.log("Import terminé.");
    console.log("");


} catch (error) {

    console.error(
        "Erreur :",
        error.message
    );

} finally {

    await mongoose.disconnect();

}

}

ajouterMoteurs();

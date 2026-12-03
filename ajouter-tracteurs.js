const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");

async function connecterMongoDB() {

    let uri = process.env.MONGODB_URI;

    uri = uri
        .replace(/^mongodb\+srv:\/\//, "mongodb://")
        .replace(
            "cluster0.yi1fytq.mongodb.net",
            "ac-t4fedca-shard-00-00.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-01.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-02.yi1fytq.mongodb.net:27017"
        );

    uri += "&replicaSet=atlas-5lkmmd-shard-0&authSource=admin&tls=true";

    await mongoose.connect(uri);

    console.log("MongoDB connecté.");
}

const tracteurs = [
    {
        nom: "Tracteur agricole John Deere",
        categorie: "tracteurs",
        description: "Tracteur agricole polyvalent.",
        prix: null,
        prixSurDemande: true,
        image: "",
        disponible: true
    },
    {
        nom: "Tracteur agricole Massey Ferguson",
        categorie: "tracteurs",
        description: "Tracteur agricole destiné aux travaux agricoles.",
        prix: null,
        prixSurDemande: true,
        image: "",
        disponible: true
    },
    {
        nom: "Tracteur New Holland",
        categorie: "tracteurs",
        description: "Tracteur agricole polyvalent et robuste.",
        prix: null,
        prixSurDemande: true,
        image: "",
        disponible: true
    },
    {
        nom: "Tracteur Case IH",
        categorie: "tracteurs",
        description: "Tracteur agricole pour travaux professionnels.",
        prix: null,
        prixSurDemande: true,
        image: "",
        disponible: true
    },
    {
        nom: "Tracteur agricole moderne",
        categorie: "tracteurs",
        description: "Tracteur agricole moderne et polyvalent.",
        prix: null,
        prixSurDemande: true,
        image: "",
        disponible: true
    }
];

async function ajouterTracteurs() {

    try {

        await connecterMongoDB();

        for (const tracteur of tracteurs) {

            const existe = await Product.findOne({
                nom: tracteur.nom,
                categorie: "tracteurs"
            });

            if (existe) {

                console.log(`Déjà présent : ${tracteur.nom}`);

            } else {

                await Product.create(tracteur);

                console.log(`Ajouté : ${tracteur.nom}`);
            }
        }

        console.log("");
        console.log("================================");
        console.log("5 tracteurs traités avec succès");
        console.log("================================");

    } catch (error) {

        console.error("Erreur :", error.message);

    } finally {

        await mongoose.connection.close();
    }
}

ajouterTracteurs();

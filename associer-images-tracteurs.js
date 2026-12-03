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


const modifications = [

    {
        ancienNom: "Tracteur agricole John Deere",
        nouveauNom: "Tracteur agricole Massey Ferguson",
        image: "images/tracteurs/Massey_Ferguson_tractor_pulling_Cambridge_rollers,_North_Lincolnshire.jpg"
    },

    {
        ancienNom: "Tracteur agricole Massey Ferguson",
        nouveauNom: "Massey Ferguson 5M.95",
        image: "images/tracteurs/Massey_Ferguson_5M.95.jpg"
    },

    {
        ancienNom: "Tracteur New Holland",
        nouveauNom: "Tracteur agricole - modèle 3",
        image: "images/tracteurs/Innov-Agri_2016_@_Outarville_(29446914051).jpg"
    },

    {
        ancienNom: "Tracteur Case IH",
        nouveauNom: "Tracteur agricole - modèle 4",
        image: "images/tracteurs/Fiona_Euro-DR.jpg"
    },

    {
        ancienNom: "Tracteur agricole moderne",
        nouveauNom: "Tracteur agricole - modèle 5",
        image: "images/tracteurs/30.8.15_Země_živitelka_11_(20814579748).jpg"
    }

];


async function associerImages() {

    try {

        await connecterMongoDB();

        for (const modification of modifications) {

            const produit = await Product.findOneAndUpdate(

                {
                    nom: modification.ancienNom,
                    categorie: "tracteurs"
                },

                {
                    $set: {
                        nom: modification.nouveauNom,
                        image: modification.image
                    }
                },

                {
                    returnDocument: "after"
                }
            );

            if (produit) {

                console.log(
                    `OK : ${produit.nom}`
                );

            } else {

                console.log(
                    `Introuvable : ${modification.ancienNom}`
                );
            }
        }

        console.log("");
        console.log("================================");
        console.log("Images des tracteurs associées");
        console.log("================================");

    } catch (error) {

        console.error("Erreur :", error.message);

    } finally {

        await mongoose.connection.close();
    }
}


associerImages();

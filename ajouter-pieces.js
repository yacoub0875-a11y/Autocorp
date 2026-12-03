require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

async function importerPieces() {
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

        const pieces = [
            {
                nom: "Démarreur DAF",
                image: "images/pieces/271546002-4149_demarreur-pour-daf.png"
            },
            {
                nom: "Démarreur automobile",
                image: "images/pieces/Demarreur.png"
            },
            {
                nom: "Turbo Land Rover Range Rover 3.6 TDV8",
                image: "images/pieces/Land-Rover-Range-Rover-3.6-TDV8-5439-970-0063-Passenger-Side-Turbo-Image-1-scaled.jpg"
            },
            {
                nom: "Turbo BorgWarner Land Rover",
                image: "images/pieces/borgwarner-turbo-for-land-rover-range-tdv8-bv39-lh-side-5439-988-0112-844.jpg"
            },
            {
                nom: "Soupape d'admission",
                image: "images/pieces/236_Soupape-Admission-1.250-inch-31.75-mm-998-scaled.jpg"
            },
            {
                nom: "Soupape d'échappement",
                image: "images/pieces/soupape-d-echappement-106-s16-saxo-vts.jpg"
            },
            {
                nom: "Joint de culasse",
                image: "images/pieces/joint-de-culasse.jpg"
            },
            {
                nom: "Joint de collecteur d'échappement",
                image: "images/pieces/joint-collecteur-bas-echappement-new-mini-r50-r52-r53.jpg"
            },
            {
                nom: "Pochette de joints",
                image: "images/pieces/pochette_joints.jpg"
            },
            {
                nom: "Bielle piston",
                image: "images/pieces/bielle-piston-r6-0304.jpg"
            }
        ];

        for (const piece of pieces) {

            const existe = await Product.findOne({
                nom: piece.nom,
                categorie: "pieces"
            });

            if (existe) {
                console.log(`Déjà présent : ${piece.nom}`);
                continue;
            }

            await Product.create({
                nom: piece.nom,
                categorie: "pieces",
                description: `Pièce automobile ${piece.nom} disponible chez AutoCorp.`,
                prix: null,
                prixSurDemande: true,
                image: piece.image,
                disponible: true
            });

            console.log(`✓ Ajouté : ${piece.nom}`);
        }

        console.log("\nImport des pièces terminé.");

    } catch (error) {
        console.error("Erreur :", error.message);
    } finally {
        await mongoose.connection.close();
    }
}

importerPieces();

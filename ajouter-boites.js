require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

async function importerBoites() {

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


        const boites = [

            {
                nom: "Boîte de vitesses mécanique",
                image: "images/boites/Boite-de-vitesses-mecanique-8-2048.jpg"
            },

            {
                nom: "Boîte de vitesses automatique DAF TraXon",
                image: "images/boites/spare-part-gearbox-DAF-XD-12TX1850-TO-TraXon-12TX1850-TO-TraXon-Automatic---1751525936389889326_common--25070309585463235800.jpg"
            },

            {
                nom: "Boîte de vitesses DAF 12 TX 2210 TD",
                image: "images/boites/spare-part-gearbox-DAF-12-TX-2210-TD---1770328367617724072_common--26020522062638070800.jpg"
            },

            {
                nom: "Boîte de vitesses IVECO 0414701006",
                image: "images/boites/spare-part-gearbox-IVECO-0414701006---1584640212998441031_common--20031919501243105300.jpg"
            },

            {
                nom: "Boîte de vitesses IVECO 12 TX 2210",
                image: "images/boites/spare-part-gearbox-IVECO-12-TX-2210-TO-BMC---1714674533981943122_big--24050221285133399900.jpg"
            },

            {
                nom: "Boîte de vitesses IVECO 16 S 151",
                image: "images/boites/spare-part-gearbox-IVECO-16-S-151---1762345608890420838_common--25110513011279188500.jpg"
            },

            {
                nom: "Boîte de vitesses 6S380OD",
                image: "images/boites/spare-part-gearbox-6S380OD---1579082007944808611_big--20011511532727752000.jpg"
            },

            {
                nom: "Boîte de vitesses Scania Opticruise",
                image: "images/boites/scania-opticruiset-transmission-big.jpg"
            },

            {
                nom: "Boîte de vitesses Scania G38",
                image: "images/boites/scania-reflex-visual-gearbox-g38.jpg"
            },

            {
                nom: "Boîte de vitesses ZF",
                image: "images/boites/ZF-aftermarket.jpg"
            }

        ];


        for (const boite of boites) {

            const existe = await Product.findOne({
                nom: boite.nom,
                categorie: "boiteavitesse"
            });


            if (existe) {

                console.log(
                    `Déjà présente : ${boite.nom}`
                );

                continue;
            }


            await Product.create({

                nom: boite.nom,

                categorie: "boiteavitesse",

                description:
                    `Boîte de vitesse ${boite.nom} disponible chez AutoCorp.`,

                prix: null,

                prixSurDemande: true,

                image: boite.image,

                disponible: true

            });


            console.log(
                `✓ Ajoutée : ${boite.nom}`
            );
        }


        console.log(
            "\nImport des boîtes de vitesse terminé."
        );

    } catch (error) {

        console.error(
            "Erreur :",
            error.message
        );

    } finally {

        await mongoose.connection.close();
    }
}


importerBoites();

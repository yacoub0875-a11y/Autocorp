const mongoose = require("mongoose");
require("dotenv").config();

async function connectDB() {
    try {
        let uri = process.env.MONGODB_URI;

        // Transformer la connexion SRV en connexion directe
        uri = uri
            .replace(/^mongodb\+srv:\/\//, "mongodb://")
            .replace(
                "cluster0.yi1fytq.mongodb.net",
                "ac-t4fedca-shard-00-00.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-01.yi1fytq.mongodb.net:27017,ac-t4fedca-shard-00-02.yi1fytq.mongodb.net:27017"
            );

        // Options MongoDB Atlas
        uri += "&replicaSet=atlas-5lkmmd-shard-0&authSource=admin&tls=true";

        await mongoose.connect(uri);

        console.log("================================");
        console.log("MongoDB connecté à AutoCorp");
        console.log("================================");

    } catch (error) {
        console.error("Erreur MongoDB :", error.message);
        process.exit(1);
    }
}

module.exports = connectDB;

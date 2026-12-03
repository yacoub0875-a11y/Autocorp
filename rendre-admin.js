require("dotenv").config();

const bcrypt = require("bcryptjs");
const connectDB = require("./config/database");
const User = require("./models/User");

async function creerAdmin() {
    try {

        await connectDB();

        const email = "yacoub0875@gmail.com";

        const motDePasse = "Doumby875@";

        const motDePasseHash =
            await bcrypt.hash(motDePasse, 10);

        const admin = await User.create({
            nom: "Doumbia",
            prenom: "Yacoub",
            ville: "Abidjan",
            email: email,
            telephone: "0717511077",
            password: motDePasseHash,
            role: "admin"
        });

        console.log("================================");
        console.log("COMPTE ADMINISTRATEUR CRÉÉ");
        console.log("================================");
        console.log("Email :", admin.email);
        console.log("Rôle  :", admin.role);
        console.log("================================");

        process.exit(0);

    } catch (error) {

        console.error(
            "Erreur création admin :",
            error.message
        );

        process.exit(1);
    }
}

creerAdmin();

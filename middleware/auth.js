const jwt = require("jsonwebtoken");


// ==========================================
// MIDDLEWARE AUTHENTIFICATION JWT
// ==========================================

const protegerRoute = (req, res, next) => {

    try {

        // Récupérer le header Authorization

        const authorization =
            req.headers.authorization;


        // Vérifier la présence du token

        if (!authorization) {

            return res.status(401).json({
                message: "Authentification requise"
            });

        }


        // Vérifier le format Bearer

        if (!authorization.startsWith("Bearer ")) {

            return res.status(401).json({
                message: "Format du token invalide"
            });

        }


        // Extraire le token

        const token =
            authorization.split(" ")[1];


        // Vérifier le JWT

        const decoded =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );


        // Ajouter les informations
        // de l'utilisateur à la requête

        req.user = decoded;


        // Continuer vers la route

        next();


    } catch (error) {

        console.error(
            "Erreur JWT :",
            error.message
        );

        return res.status(401).json({
            message: "Token invalide ou expiré"
        });

    }

};


module.exports = protegerRoute;

const protegerRoute = require("./auth");

const protegerAdmin = (req, res, next) => {

    protegerRoute(req, res, () => {

        if (!req.user) {
            return res.status(401).json({
                message: "Authentification requise"
            });
        }

        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Accès réservé à l'administrateur"
            });
        }

        next();
    });
};

module.exports = protegerAdmin;

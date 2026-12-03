const express = require("express");
const protegerRoute = require("../middleware/auth");

const router = express.Router();

router.get("/me", protegerRoute, (req, res) => {

    res.json({
        message: "Authentification JWT réussie",
        utilisateur: req.user
    });

});

module.exports = router;

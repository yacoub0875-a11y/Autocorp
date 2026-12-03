const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const categorie = req.body.categorie;

        const dossiers = {
            moteurs: "moteurs",
            pieces: "pieces",
            boiteavitesse: "boites",
            petitevoitures: "voitures",
            tracteurs: "tracteurs",
            "semi-remorques": "camions"
        };

        const dossier = dossiers[categorie] || "autres";

        const destination = path.join(
            __dirname,
            "..",
            "uploads",
            dossier
        );

        fs.mkdirSync(destination, {
            recursive: true
        });

        cb(null, destination);
    },

    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname);

        const nom = path
            .basename(file.originalname, extension)
            .replace(/[^a-zA-Z0-9-_]/g, "-")
            .toLowerCase();

        cb(
            null,
            `${Date.now()}-${nom}${extension.toLowerCase()}`
        );
    }
});

const fileFilter = function (req, file, cb) {
    const typesAutorises = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (typesAutorises.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(
            new Error(
                "Format d'image non autorisé. Utilisez JPG, PNG, WEBP ou GIF."
            )
        );
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 25 * 1024 * 1024
    }
});

module.exports = upload;

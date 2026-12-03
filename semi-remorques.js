const API_URL = "/api/products";

let tousLesCamions = [];

/* ==========================================
CHEMIN DE L'IMAGE
========================================== */

function obtenirImage(produit) {

const image = produit.image || "";

if (!image) {
    return "";
}

// Image déjà avec son chemin
if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("/") ||
    image.startsWith("images/")
) {
    return image;
}

// Si seulement le nom du fichier est enregistré
return `images/camions/${image}`;

}

/* ==========================================
CHARGER LES CAMIONS
========================================== */

async function chargerCamions() {

const album = document.querySelector("#album");

if (!album) return;

album.innerHTML = `
    <div class="chargement-produits">
        Chargement des camions et semi-remorques...
    </div>
`;

try {

    const response = await fetch(
        `${API_URL}?categorie=semi-remorques`
    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.message ||
            "Impossible de charger les camions."
        );
    }

    /*
     * Le backend peut retourner directement
     * un tableau ou un objet contenant produits.
     */

    tousLesCamions =
        Array.isArray(data)
            ? data
            : (data.produits || []);

    tousLesCamions =
        tousLesCamions.filter(
            produit =>
                produit.categorie === "semi-remorques"
        );

    afficherCamions(tousLesCamions);

} catch (error) {

    console.error(
        "Erreur chargement camions :",
        error
    );

    album.innerHTML = `
        <div class="chargement-produits">
            Impossible de charger les camions.
            <br><br>
            ${echapperHTML(error.message)}
        </div>
    `;
}

}

/* ==========================================
AFFICHER LES CAMIONS
========================================== */

function afficherCamions(produits) {

const album = document.querySelector("#album");

if (!produits || produits.length === 0) {

    album.innerHTML = `
        <div class="chargement-produits">
            Aucun camion ou semi-remorque
            disponible pour le moment.
        </div>
    `;

    return;
}

album.innerHTML =
    produits
        .map(produit => creerCarteCamion(produit))
        .join("");

}

/* ==========================================
CRÉER UNE CARTE
========================================== */

function creerCarteCamion(produit) {

let prix = "Sur demande";

if (
    produit.prixSurDemande !== true &&
    produit.prix !== null &&
    produit.prix !== undefined
) {

    prix =
        Number(produit.prix)
            .toLocaleString("fr-FR") +
        " FCFA";
}


const etat =
    produit.disponible === true
        ? "Disponible"
        : "Indisponible";


const cheminImage =
    obtenirImage(produit);


const image = cheminImage
    ? `
        <img
            src="${echapperHTML(cheminImage)}"
            alt="${echapperHTML(produit.nom)}"
            onerror="this.style.display='none';"
        >
    `
    : `
        <div class="image-indisponible">
            Aucune image
        </div>
    `;


return `
    <article class="produit">

        ${image}

        <div class="detail">

            <p>
                <strong>Véhicule :</strong>
                ${echapperHTML(produit.nom)}
            </p>

            <p>
                <strong>État :</strong>
                ${etat}
            </p>

            <p>
                <strong>Prix :</strong>
                ${prix}
            </p>

            <button
                type="button"
                class="btn-commander"
                data-produit="${echapperHTML(produit.nom)}"
                data-prix="${produit.prix ?? ""}"
                data-prix-sur-demande="${produit.prixSurDemande}"
                data-image="${echapperHTML(cheminImage)}"
            >
                <i class="fa-solid fa-cart-shopping"></i>
                Commander
            </button>

        </div>

    </article>
`;

}

/* ==========================================
RECHERCHE
========================================== */

function rechercherCamion(texte) {

const recherche =
    texte.trim().toLowerCase();

if (!recherche) {

    afficherCamions(tousLesCamions);

    return;
}

const resultats =
    tousLesCamions.filter(produit =>
        produit.nom
            .toLowerCase()
            .includes(recherche)
    );

afficherCamions(resultats);

}

/* ==========================================
ÉCHAPPER LE HTML
========================================== */

function echapperHTML(texte) {

return String(texte ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

}

/* ==========================================
INITIALISATION
========================================== */

document.addEventListener(
"DOMContentLoaded",
function () {

    chargerCamions();

    const recherche =
        document.querySelector("#recherche");

    if (recherche) {

        recherche.addEventListener(
            "input",
            function () {
                rechercherCamion(
                    recherche.value
                );
            }
        );
    }
}

);

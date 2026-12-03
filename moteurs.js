const API_URL = "/api/products";

let tousLesMoteurs = [];

// ==========================================
// CHARGER LES MOTEURS DEPUIS MONGODB
// ==========================================

async function chargerMoteurs() {

const album = document.querySelector("#album");

if (!album) {
    return;
}

album.innerHTML = `
    <div class="chargement-produits">
        Chargement des moteurs...
    </div>
`;

try {

    const response = await fetch(
        `${API_URL}?categorie=moteurs`
    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.message ||
            "Impossible de charger les moteurs."
        );
    }


    // Le backend renvoie tous les produits.
    // On garde uniquement la catégorie moteurs.

    tousLesMoteurs =
        (data.produits || []).filter(
            produit =>
                produit.categorie === "moteurs"
        );


    afficherMoteurs(tousLesMoteurs);


} catch (error) {

    console.error(
        "Erreur chargement moteurs :",
        error
    );

    album.innerHTML = `
        <div class="chargement-produits">
            Impossible de charger les moteurs.
            <br><br>
            ${echapperHTML(error.message)}
        </div>
    `;
}

}

// ==========================================
// AFFICHER LES MOTEURS
// ==========================================

function afficherMoteurs(produits) {

const album =
    document.querySelector("#album");

if (!produits || produits.length === 0) {

    album.innerHTML = `
        <div class="chargement-produits">
            Aucun moteur disponible pour le moment.
        </div>
    `;

    return;
}


album.innerHTML =
    produits
        .map(produit => creerCarteMoteur(produit))
        .join("");

}

// ==========================================
// CRÉER UNE CARTE MOTEUR
// ==========================================

function creerCarteMoteur(produit) {

let prix = "Sur demande";

if (
    produit.prixSurDemande !== true &&
    produit.prix !== null &&
    produit.prix !== undefined
) {

    prix =
        Number(produit.prix)
            .toLocaleString("fr-FR")
        + " FCFA";
}


const etat =
    produit.disponible === true
        ? "Disponible"
        : "Indisponible";


const image = produit.image
    ? `
        <img
            src="${echapperHTML(produit.image)}"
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
                <strong>Produit :</strong>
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
                data-image="${produit.image || ""}"
            >

                <i class="fa-solid fa-cart-shopping"></i>

                Commander

            </button>

        </div>

    </article>
`;

}

// ==========================================
// RECHERCHE
// ==========================================

function rechercherMoteur(texte) {

const recherche =
    texte
        .trim()
        .toLowerCase();


if (!recherche) {

    afficherMoteurs(tousLesMoteurs);

    return;
}


const resultats =
    tousLesMoteurs.filter(produit => {

        const nom =
            (produit.nom || "")
                .toLowerCase();

        const description =
            (produit.description || "")
                .toLowerCase();

        return (
            nom.includes(recherche) ||
            description.includes(recherche)
        );
    });


afficherMoteurs(resultats);

}

// ==========================================
// ÉVÉNEMENT RECHERCHE
// ==========================================

function initialiserRecherche() {

const formulaire =
    document.querySelector("#formRecherche");

const champ =
    document.querySelector("#recherche");


if (!formulaire || !champ) {
    return;
}


formulaire.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        rechercherMoteur(
            champ.value
        );
    }
);


champ.addEventListener(
    "input",
    function() {

        rechercherMoteur(
            champ.value
        );
    }
);

}

// ==========================================
// PROTECTION HTML
// ==========================================

function echapperHTML(texte) {

return String(texte)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

}

// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener(
"DOMContentLoaded",
function() {

    chargerMoteurs();

    initialiserRecherche();

}

);

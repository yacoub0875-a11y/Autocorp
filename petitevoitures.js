const API_URL = "/api/products";

let toutesLesVoitures = [];

async function chargerVoitures() {
    const album = document.querySelector("#album");

    if (!album) return;

    album.innerHTML = `
        <div class="chargement-produits">
            Chargement des petites voitures...
        </div>
    `;

    try {
        const response = await fetch(
            `${API_URL}?categorie=petitevoitures`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message ||
                "Impossible de charger les petites voitures."
            );
        }

        toutesLesVoitures =
            (data.produits || []).filter(
                produit =>
                    produit.categorie === "petitevoitures"
            );

        afficherVoitures(toutesLesVoitures);

    } catch (error) {
        console.error(
            "Erreur chargement voitures :",
            error
        );

        album.innerHTML = `
            <div class="chargement-produits">
                Impossible de charger les petites voitures.
                <br><br>
                ${echapperHTML(error.message)}
            </div>
        `;
    }
}

function afficherVoitures(produits) {
    const album = document.querySelector("#album");

    if (!produits || produits.length === 0) {
        album.innerHTML = `
            <div class="chargement-produits">
                Aucune petite voiture disponible pour le moment.
            </div>
        `;
        return;
    }

    album.innerHTML =
        produits
            .map(produit => creerCarteVoiture(produit))
            .join("");
}

function creerCarteVoiture(produit) {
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
                    data-image="${produit.image || ""}"
                >
                    <i class="fa-solid fa-cart-shopping"></i>
                    Commander
                </button>

            </div>

        </article>
    `;
}

function rechercherVoiture(texte) {
    const recherche =
        texte.trim().toLowerCase();

    if (!recherche) {
        afficherVoitures(toutesLesVoitures);
        return;
    }

    const resultats =
        toutesLesVoitures.filter(produit => {

            const nom =
                (produit.nom || "").toLowerCase();

            const description =
                (produit.description || "").toLowerCase();

            return (
                nom.includes(recherche) ||
                description.includes(recherche)
            );
        });

    afficherVoitures(resultats);
}

function initialiserRecherche() {
    const formulaire =
        document.querySelector("#formRecherche");

    const champ =
        document.querySelector("#recherche");

    if (!formulaire || !champ) return;

    formulaire.addEventListener(
        "submit",
        function(event) {
            event.preventDefault();
            rechercherVoiture(champ.value);
        }
    );

    champ.addEventListener(
        "input",
        function() {
            rechercherVoiture(champ.value);
        }
    );
}

function echapperHTML(texte) {
    return String(texte)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

document.addEventListener(
    "DOMContentLoaded",
    function() {
        chargerVoitures();
        initialiserRecherche();
    }
);

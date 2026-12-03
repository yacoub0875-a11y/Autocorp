const API_URL = "/api/products";

let toutesLesBoites = [];


async function chargerBoites() {

    const album = document.querySelector("#album");

    if (!album) return;

    album.innerHTML = `
        <div class="chargement-produits">
            Chargement des boîtes de vitesse...
        </div>
    `;

    try {

        const response = await fetch(
            `${API_URL}?categorie=boiteavitesse`
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Impossible de charger les boîtes de vitesse."
            );
        }

        toutesLesBoites =
            (data.produits || []).filter(
                produit =>
                    produit.categorie === "boiteavitesse"
            );

        afficherBoites(toutesLesBoites);

    } catch (error) {

        console.error(
            "Erreur chargement boîtes :",
            error
        );

        album.innerHTML = `
            <div class="chargement-produits">

                Impossible de charger les boîtes de vitesse.

                <br><br>

                ${echapperHTML(error.message)}

            </div>
        `;
    }
}


function afficherBoites(produits) {

    const album = document.querySelector("#album");

    if (!produits || produits.length === 0) {

        album.innerHTML = `
            <div class="chargement-produits">
                Aucune boîte de vitesse disponible pour le moment.
            </div>
        `;

        return;
    }

    album.innerHTML =
        produits
            .map(produit => creerCarteBoite(produit))
            .join("");
}


function creerCarteBoite(produit) {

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
                    data-prix-sur-demande="${produit.prixSurDemande}"data-prix="${produit.prix ?? ""}"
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


function rechercherBoite(texte) {

    const recherche =
        texte.trim().toLowerCase();

    if (!recherche) {

        afficherBoites(toutesLesBoites);

        return;
    }


    const resultats =
        toutesLesBoites.filter(produit => {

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


    afficherBoites(resultats);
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

            rechercherBoite(champ.value);
        }
    );


    champ.addEventListener(
        "input",
        function() {

            rechercherBoite(champ.value);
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

        chargerBoites();

        initialiserRecherche();
    }
);

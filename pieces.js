const API_URL = "/api/products";

let toutesLesPieces = [];

async function chargerPieces() {

    const album = document.querySelector("#album");

    if (!album) return;

    album.innerHTML = `
        <div class="chargement-produits">
            Chargement des pièces...
        </div>
    `;

    try {

        const response = await fetch(
            `${API_URL}?categorie=pieces`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message ||
                "Impossible de charger les pièces."
            );
        }

        toutesLesPieces =
            (data.produits || []).filter(
                produit =>
                    produit.categorie === "pieces"
            );

        afficherPieces(toutesLesPieces);

    } catch (error) {

        console.error(
            "Erreur chargement pièces :",
            error
        );

        album.innerHTML = `
            <div class="chargement-produits">
                Impossible de charger les pièces.
                <br><br>
                ${echapperHTML(error.message)}
            </div>
        `;
    }
}


function afficherPieces(produits) {

    const album = document.querySelector("#album");

    if (!produits || produits.length === 0) {

        album.innerHTML = `
            <div class="chargement-produits">
                Aucune pièce disponible pour le moment.
            </div>
        `;

        return;
    }

    album.innerHTML =
        produits
            .map(produit => creerCartePiece(produit))
            .join("");
}


function creerCartePiece(produit) {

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


function rechercherPiece(texte) {

    const recherche =
        texte.trim().toLowerCase();

    if (!recherche) {

        afficherPieces(toutesLesPieces);

        return;
    }


    const resultats =
        toutesLesPieces.filter(produit => {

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


    afficherPieces(resultats);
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

            rechercherPiece(champ.value);
        }
    );


    champ.addEventListener(
        "input",
        function() {

            rechercherPiece(champ.value);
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

        chargerPieces();

        initialiserRecherche();
    }
);

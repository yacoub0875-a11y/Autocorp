// ==========================================
// AUTOCORP - TRACTEURS
// ==========================================

document.addEventListener("DOMContentLoaded", async function () {

    const album = document.getElementById("album");
    const recherche = document.getElementById("recherche");
    const formRecherche = document.getElementById("formRecherche");

    let produits = [];

    // ------------------------------------------
    // Charger les tracteurs
    // ------------------------------------------

    async function chargerTracteurs() {

        try {

            const response = await fetch("/api/products?categorie=tracteurs");

            if (!response.ok) {
                throw new Error("Erreur lors du chargement des tracteurs");
            }

            const data = await response.json();

            produits = (data.produits || []).filter(
                produit => produit.categorie === "tracteurs"
            );

            afficherProduits(produits);

        } catch (error) {

            console.error(error);

            album.innerHTML = `
                <div class="chargement-produits">
                    <p>Impossible de charger les tracteurs.</p>
                </div>
            `;
        }
    }


    // ------------------------------------------
    // Afficher les produits
    // ------------------------------------------

    function afficherProduits(liste) {

        if (liste.length === 0) {

            album.innerHTML = `
                <div class="chargement-produits">
                    <i class="fa-solid fa-tractor"></i>

                    <h3>Aucun tracteur disponible</h3>

                    <p>
                        Les tracteurs seront bientôt disponibles.
                    </p>
                </div>
            `;

            return;
        }


        album.innerHTML = liste.map(produit => {

            let prixHTML = "";

            if (produit.prixSurDemande) {

                prixHTML = `
                    <p class="prix">
                        <strong>Prix :</strong> Sur demande
                    </p>
                `;

            } else if (
                produit.prix !== null &&
                produit.prix !== undefined
            ) {

                prixHTML = `
                    <p class="prix">
                        <strong>Prix :</strong>
                        ${Number(produit.prix).toLocaleString("fr-FR")} FCFA
                    </p>
                `;

            } else {

                prixHTML = `
                    <p class="prix">
                        <strong>Prix :</strong> Sur demande
                    </p>
                `;
            }


            const imageHTML = produit.image
                ? `
                    <img
                        src="${produit.image}"
                        alt="${produit.nom}"
                        loading="lazy"
                    >
                `
                : `
                    <div class="image-indisponible">
                        <i class="fa-solid fa-tractor"></i>
                        <span>Image bientôt disponible</span>
                    </div>
                `;


            return `
                <article class="produit">

                    ${imageHTML}

                    <div class="detail">

                        <h3>
                            ${produit.nom}
                        </h3>

                        <p>
                            <strong>État :</strong>
                            ${
                                produit.disponible
                                    ? "Disponible"
                                    : "Indisponible"
                            }
                        </p>

                        ${prixHTML}

                        <button
                            class="btn-commander"
data-id="${produit._id}"
data-produit="${produit.nom}"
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

        }).join("");
    }


    // ------------------------------------------
    // Recherche
    // ------------------------------------------

    formRecherche.addEventListener("submit", function (event) {

        event.preventDefault();

        rechercher();

    });


    recherche.addEventListener("input", function () {

        rechercher();

    });


    function rechercher() {

        const texte = recherche.value
            .toLowerCase()
            .trim();

        const resultats = produits.filter(produit =>
            produit.nom.toLowerCase().includes(texte)
        );

        afficherProduits(resultats);
    }


    // ------------------------------------------
    // Démarrage
    // ------------------------------------------

    await chargerTracteurs();

});

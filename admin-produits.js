// ==========================================
// AUTOCORP - GESTION DES PRODUITS
// ==========================================

const API_URL = "/api/products";

let produitEnModification = null;


// ==========================================
// CHARGER LES PRODUITS
// ==========================================

async function chargerProduits() {

    const token = localStorage.getItem("userToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const liste =
        document.querySelector("#listeProduits");

    liste.innerHTML =
        '<div class="chargement">Chargement des produits...</div>';

    try {

        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {

            if (
                response.status === 401 ||
                response.status === 403
            ) {

                afficherMessage(
                    data.message || "Accès refusé.",
                    true
                );

                liste.innerHTML = `
                    <div class="aucun-produit">
                        ${echapperHTML(
                            data.message || "Accès refusé."
                        )}
                    </div>
                `;

                return;
            }

            throw new Error(
                data.message ||
                "Erreur lors du chargement."
            );
        }

        afficherProduits(data.produits);

    } catch (error) {

        console.error(error);

        liste.innerHTML = `
            <div class="aucun-produit">
                Impossible de charger les produits.
                <br><br>
                ${echapperHTML(error.message)}
            </div>
        `;
    }
}


// ==========================================
// AFFICHER LES PRODUITS
// ==========================================

function afficherProduits(produits) {

    const liste =
        document.querySelector("#listeProduits");

    if (
        !produits ||
        produits.length === 0
    ) {

        liste.innerHTML = `
            <div class="aucun-produit">
                Aucun produit enregistré.
            </div>
        `;

        return;
    }

    liste.innerHTML =
        produits
            .map(produit => creerCarteProduit(produit))
            .join("");
}


// ==========================================
// CRÉER UNE CARTE PRODUIT
// ==========================================

function creerCarteProduit(produit) {

    let prix = "Sur demande";

    if (
        !produit.prixSurDemande &&
        produit.prix !== null &&
        produit.prix !== undefined
    ) {

        prix =
            Number(produit.prix)
                .toLocaleString("fr-FR")
            + " FCFA";
    }


    const disponibilite =
        produit.disponible
            ? `
                <div class="produit-disponibilite disponible">
                    ✓ Disponible
                </div>
            `
            : `
                <div class="produit-disponibilite indisponible">
                    ✕ Indisponible
                </div>
            `;


    const image =
        produit.image
            ? `
                <img
                    src="${echapperHTML(produit.image)}"
                    alt="${echapperHTML(produit.nom)}"
                    onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
                >

                <span
                    class="image-vide"
                    style="display:none;"
                >
                    Image introuvable
                </span>
            `
            : `
                <span class="image-vide">
                    Aucune image
                </span>
            `;


    return `
        <article
            class="produit-card"
            data-id="${produit._id}"
        >

            <div class="produit-image">
                ${image}
            </div>


            <div class="produit-contenu">

                <span class="produit-categorie">
                    ${echapperHTML(
                        produit.categorie
                    )}
                </span>


                <h3>
                    ${echapperHTML(
                        produit.nom
                    )}
                </h3>


                <p class="produit-description">
                    ${echapperHTML(
                        produit.description ||
                        "Aucune description."
                    )}
                </p>


                <div class="produit-prix">
                    ${prix}
                </div>


                ${disponibilite}


                <div class="produit-actions">

                    <button
                        class="btn-modifier"
                        onclick="modifierProduit(
                            '${produit._id}'
                        )"
                    >
                        ✏️ Modifier
                    </button>


                    <button
                        class="btn-supprimer"
                        onclick="supprimerProduit(
                            '${produit._id}'
                        )"
                    >
                        🗑️ Supprimer
                    </button>

                </div>

            </div>

        </article>
    `;
}


// ==========================================
// AJOUTER UN PRODUIT
// ==========================================

async function enregistrerProduit(event) {

    event.preventDefault();

    const token =
        localStorage.getItem("userToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const nom =
        document.querySelector("#nom").value.trim();

    const categorie =
        document.querySelector("#categorie").value;

    const description =
        document.querySelector("#description").value.trim();

    const prix =
        document.querySelector("#prix").value;

    const prixSurDemande =
        document.querySelector("#prixSurDemande").checked;

    const disponible =
        document.querySelector("#disponible").checked;


    // ------------------------------------------
    // VALIDATION
    // ------------------------------------------

    if (!nom || !categorie) {

        afficherMessage(
            "Le nom et la catégorie sont obligatoires.",
            true
        );

        return;
    }


    if (!prixSurDemande && prix === "") {

        afficherMessage(
            "Indiquez un prix ou cochez « Prix sur demande ».",
            true
        );

        return;
    }


    // ------------------------------------------
    // FORM DATA
    // ------------------------------------------

    const formulaire =
        new FormData();

    formulaire.append(
        "nom",
        nom
    );

    formulaire.append(
        "categorie",
        categorie
    );

    formulaire.append(
        "description",
        description
    );

    formulaire.append(
        "prixSurDemande",
        prixSurDemande
            ? "true"
            : "false"
    );

    formulaire.append(
        "disponible",
        disponible
            ? "true"
            : "false"
    );


    if (!prixSurDemande) {

        formulaire.append(
            "prix",
            Number(prix)
        );
    }


    // ------------------------------------------
    // IMAGE
    // ------------------------------------------

    const fichierImage =
        document.querySelector("#image").files[0];

    if (fichierImage) {

        formulaire.append(
            "image",
            fichierImage
        );
    }


    // ------------------------------------------
    // ENVOI
    // ------------------------------------------

    try {

        const response =
            await fetch(
                API_URL,
                {
                    method: "POST",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    },

                    body: formulaire
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Erreur lors de l'ajout du produit."
            );
        }


        afficherMessage(
            data.message ||
            "Produit ajouté avec succès.",
            false
        );


        // Recharger les produits
        chargerProduits();


        // Réinitialiser le formulaire
        document
            .querySelector("#formProduit")
            .reset();


        // Très important :
        // aucun produit n'est en modification
        produitEnModification = null;


        const titre =
            document.querySelector(
                "#titreFormulaire"
            );

        if (titre) {

            titre.textContent =
                "Ajouter un produit";
        }


        // Bouton Ajouter
        const btnAjouter =
            document.querySelector(
                "#btnAjouter"
            );

        if (btnAjouter) {

            btnAjouter.textContent =
                "➕ Ajouter le produit";
        }


        // Bouton Modifier
        const btnModifier =
            document.querySelector(
                "#btnModifier"
            );

        if (btnModifier) {

            btnModifier.style.display =
                "inline-block";
        }


        // Annuler
        const btnAnnuler =
            document.querySelector(
                "#btnAnnuler"
            );

        if (btnAnnuler) {

            btnAnnuler.style.display =
                "none";
        }


    } catch (error) {

        console.error(
            "Erreur ajout produit :",
            error
        );

        afficherMessage(
            error.message,
            true
        );
    }
}


// ==========================================
// MODIFIER UN PRODUIT
// ==========================================

async function modifierProduit(id) {

    try {

        const token = localStorage.getItem("userToken");

        if (!token) {
            window.location.href = "login.html";
            return;
        }

        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const produit = await response.json();

        if (!response.ok) {
            throw new Error(
                produit.message ||
                "Impossible de récupérer le produit."
            );
        }

        // Mémoriser le produit en modification
        produitEnModification = id;

        // Remplir le formulaire
        document.querySelector("#nom").value =
            produit.nom || "";

        document.querySelector("#categorie").value =
            produit.categorie || "";

        document.querySelector("#description").value =
            produit.description || "";

        document.querySelector("#prix").value =
            produit.prix || "";

        document.querySelector("#prixSurDemande").checked =
            produit.prixSurDemande || false;

        document.querySelector("#disponible").checked =
            produit.disponible !== false;

        // IMPORTANT :
        // Un input type="file" ne peut pas recevoir
        // directement le chemin d'une ancienne image.
        document.querySelector("#image").value = "";

        // Changer le titre du formulaire
        const titre =
            document.querySelector("#titreFormulaire");

        if (titre) {
            titre.textContent =
                "Modifier le produit";
        }

        // Faire défiler vers le formulaire
        document.querySelector("#formProduit")
            .scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

    } catch (error) {

        console.error(
            "Erreur modification :",
            error
        );

        afficherMessage(
            error.message,
            true
        );
    }
}

// ==========================================
// ENREGISTRER LA MODIFICATION D'UN PRODUIT
// ==========================================

async function enregistrerModification() {

    // Vérifier qu'un produit a été sélectionné
    if (!produitEnModification) {

        afficherMessage(
            "Sélectionnez d'abord un produit avec le bouton Modifier de sa carte.",
            true
        );

        return;
    }

    const token =
        localStorage.getItem("userToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }


    // ------------------------------------------
    // RÉCUPÉRER LES VALEURS
    // ------------------------------------------

    const nom =
        document.querySelector("#nom").value.trim();

    const categorie =
        document.querySelector("#categorie").value;

    const description =
        document.querySelector("#description").value.trim();

    const prix =
        document.querySelector("#prix").value;

    const prixSurDemande =
        document.querySelector("#prixSurDemande").checked;

    const disponible =
        document.querySelector("#disponible").checked;


    // ------------------------------------------
    // VALIDATION
    // ------------------------------------------

    if (!nom || !categorie) {

        afficherMessage(
            "Le nom et la catégorie sont obligatoires.",
            true
        );

        return;
    }


    if (!prixSurDemande && prix === "") {

        afficherMessage(
            "Indiquez un prix ou cochez « Prix sur demande ».",
            true
        );

        return;
    }


    // ------------------------------------------
    // FORM DATA
    // ------------------------------------------

    const formulaire =
        new FormData();

    formulaire.append(
        "nom",
        nom
    );

    formulaire.append(
        "categorie",
        categorie
    );

    formulaire.append(
        "description",
        description
    );

    formulaire.append(
        "prixSurDemande",
        prixSurDemande
            ? "true"
            : "false"
    );

    formulaire.append(
        "disponible",
        disponible
            ? "true"
            : "false"
    );


    if (!prixSurDemande) {

        formulaire.append(
            "prix",
            Number(prix)
        );
    }


    // ------------------------------------------
    // NOUVELLE IMAGE FACULTATIVE
    // ------------------------------------------

    const fichierImage =
        document.querySelector("#image").files[0];

    if (fichierImage) {

        formulaire.append(
            "image",
            fichierImage
        );
    }


    // ------------------------------------------
    // MODIFICATION
    // ------------------------------------------

    try {

        const response =
            await fetch(
                `${API_URL}/${produitEnModification}`,
                {
                    method: "PUT",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    },

                    body: formulaire
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Erreur lors de la modification."
            );
        }


        afficherMessage(
            data.message ||
            "Produit modifié avec succès.",
            false
        );


        // Recharger la liste
        chargerProduits();


        // Réinitialiser
        document
            .querySelector("#formProduit")
            .reset();


        produitEnModification = null;


        // Remettre le titre
        const titre =
            document.querySelector(
                "#titreFormulaire"
            );

        if (titre) {

            titre.textContent =
                "Ajouter un produit";
        }


        // Bouton Ajouter
        const btnAjouter =
            document.querySelector(
                "#btnAjouter"
            );

        if (btnAjouter) {

            btnAjouter.style.display =
                "inline-block";
        }


        // Bouton Modifier
        const btnModifier =
            document.querySelector(
                "#btnModifier"
            );

        if (btnModifier) {

            btnModifier.style.display =
                "inline-block";
        }


        // Annuler
        const btnAnnuler =
            document.querySelector(
                "#btnAnnuler"
            );

        if (btnAnnuler) {

            btnAnnuler.style.display =
                "none";
        }


    } catch (error) {

        console.error(
            "Erreur modification produit :",
            error
        );

        afficherMessage(
            error.message,
            true
        );
    }
}

// ==========================================
// BOUTON MODIFIER LE PRODUIT
// ==========================================

const btnModifier =
    document.querySelector("#btnModifier");

if (btnModifier) {

    btnModifier.addEventListener(
        "click",
        enregistrerModification
    );
}

// ==========================================
// SUPPRIMER UN PRODUIT
// ==========================================

async function supprimerProduit(id) {

    const confirmation =
        confirm(
            "Voulez-vous vraiment supprimer ce produit ?"
        );


    if (!confirmation) {
        return;
    }


    const token =
        localStorage.getItem("userToken");


    if (!token) {
        window.location.href = "login.html";
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/${id}`,
                {
                    method: "DELETE",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Impossible de supprimer le produit."
            );
        }


        afficherMessage(
            data.message ||
            "Produit supprimé.",
            false
        );


        chargerProduits();

    } catch (error) {

        console.error(error);

        afficherMessage(
            error.message,
            true
        );
    }
}


// ==========================================
// RÉINITIALISER LE FORMULAIRE
// ==========================================

function reinitialiserFormulaire() {

    produitEnModification = null;

    document
        .querySelector("#formProduit")
        .reset();

    document
        .querySelector("#disponible")
        .checked = true;

    document
        .querySelector("#titreFormulaire")
        .textContent = "Ajouter un produit";


    // Bouton Ajouter
    const btnAjouter =
        document.querySelector("#btnAjouter");

    if (btnAjouter) {

        btnAjouter.style.display =
            "inline-block";
    }


    // Bouton Modifier
    const btnModifier =
        document.querySelector("#btnModifier");

    if (btnModifier) {

        btnModifier.style.display =
            "inline-block";
    }


    // Bouton Annuler
    const btnAnnuler =
        document.querySelector("#btnAnnuler");

    if (btnAnnuler) {

        btnAnnuler.style.display =
            "none";
    }
}

// ==========================================
// MESSAGE
// ==========================================

function afficherMessage(
    message,
    erreur = false
) {

    const element =
        document.querySelector(
            "#messageAdmin"
        );


    if (!element) {
        return;
    }


    element.textContent =
        message;


    element.style.display =
        "block";


    element.style.background =
        erreur
            ? "#fee2e2"
            : "#dcfce7";


    element.style.color =
        erreur
            ? "#991b1b"
            : "#166534";


    setTimeout(() => {

        element.style.display =
            "none";

    }, 4000);
}


// ==========================================
// ÉCHAPPER HTML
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
// DÉCONNEXION
// ==========================================

function deconnecterAdmin() {

    localStorage.removeItem("userToken");
    localStorage.removeItem("user");

    window.location.href =
        "login.html";
}


// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const formulaire =
            document.querySelector(
                "#formProduit"
            );


        if (formulaire) {

            formulaire.addEventListener(
                "submit",
                enregistrerProduit
            );
        }


        const btnAnnuler =
            document.querySelector(
                "#btnAnnuler"
            );


        if (btnAnnuler) {

            btnAnnuler.addEventListener(
                "click",
                reinitialiserFormulaire
            );
        }


        const btnActualiser =
            document.querySelector(
                "#btnActualiser"
            );


        if (btnActualiser) {

            btnActualiser.addEventListener(
                "click",
                chargerProduits
            );
        }


        const btnDeconnexion =
            document.querySelector(
                "#btnDeconnexion"
            );


        if (btnDeconnexion) {

            btnDeconnexion.addEventListener(
                "click",
                deconnecterAdmin
            );
        }


        chargerProduits();
    }
);


// ==========================================
// BOUTON MODIFIER UN PRODUIT
// ==========================================

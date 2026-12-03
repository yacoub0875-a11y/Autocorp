// ==========================================
// AUTOCORP - SCRIPT PRINCIPAL
// Version unifiée pour toutes les pages
// ==========================================


// ==========================================
// 1. PANIER
// ==========================================

let panier = chargerPanierLocal();

function chargerPanierLocal() {
    try {
        const sauvegarde = localStorage.getItem("panier");

        if (!sauvegarde) {
            return [];
        }

        const donnees = JSON.parse(sauvegarde);

        return Array.isArray(donnees) ? donnees : [];

    } catch (erreur) {
        console.error("Erreur lecture panier :", erreur);
        return [];
    }
}


function sauvegarderPanier() {
    localStorage.setItem(
        "panier",
        JSON.stringify(panier)
    );

    mettreAJourCompteurPanier();
}


function mettreAJourCompteurPanier() {

    const compteurs = document.querySelectorAll(
        ".nombre, .compteur-panier, #compteurPanier"
    );

    compteurs.forEach(compteur => {
        compteur.textContent = panier.length;
    });
}

function modifierQuantite(index, variation) {

    if (!panier[index]) {
        return;
    }

    panier[index].quantite =
        (panier[index].quantite || 1) + variation;

    if (panier[index].quantite <= 0) {
        panier.splice(index, 1);
    }

    sauvegarderPanier();
    afficherPanier();
}

// ==========================================
// 2. EXTRAIRE UN PRODUIT
// ==========================================

function extraireProduit(element) {

    if (!element) {
        return null;
    }

    // Chercher la carte du produit
    const produit =
        element.closest(".produit") ||
        element.closest(".detail") ||
        element.closest(".product-card") ||
        element.closest(".card");

    if (!produit) {
        return null;
    }

    // ==========================================
    // IMAGE
    // ==========================================

    const imageElement = produit.querySelector("img");

    const image = imageElement
        ? imageElement.getAttribute("src")
        : "";

    const imageAlt = imageElement
        ? imageElement.getAttribute("alt") || ""
        : "";

    // ==========================================
    // TITRE
    // ==========================================

    const titreElement =
        produit.querySelector("h2") ||
        produit.querySelector("h3");

    const titreHTML = titreElement
        ? titreElement.textContent.trim()
        : "";

    // ==========================================
    // PARAGRAPHES
    // ==========================================

    const paragraphes =
        produit.querySelectorAll("p");

    let marque = "";
    let modele = "";
    let etat = "";
    let prix = "";

    paragraphes.forEach(paragraphe => {

        const texte =
            paragraphe.textContent
                .replace(/\s+/g, " ")
                .trim();

        if (!marque && /^Marque\s*:/i.test(texte)) {
            marque = texte
                .replace(/^Marque\s*:/i, "")
                .trim();
        }

        if (!modele && /^Mod[eè]le\s*:/i.test(texte)) {
            modele = texte
                .replace(/^Mod[eè]le\s*:/i, "")
                .trim();
        }

        if (!etat && /^État\s*:/i.test(texte)) {
            etat = texte
                .replace(/^État\s*:/i, "")
                .trim();
        }

        if (!prix && /^Prix\s*:/i.test(texte)) {
            prix = texte
                .replace(/^Prix\s*:/i, "")
                .trim();
        }
    });

    // ==========================================
    // DATA ATTRIBUTES
    // ==========================================
const bouton =
        event.target.closest(".btn-commander");
        produit.querySelector("[data-produit]");

    const dataProduit =
        bouton?.dataset.produit ||
        produit.dataset.produit ||
        "";

    const dataMarque =
        produit.dataset.marque ||
        "";

    const dataModele =
        produit.dataset.modele ||
        "";

    if (!marque && dataMarque) {
        marque = dataMarque;
    }

    if (!modele && dataModele) {
        modele = dataModele;
    }

    // ==========================================
    // NOM DU PRODUIT
    // ==========================================

    let nom = dataProduit || titreHTML;

    const nomsGeneriques = [
        "",
        "produit",
        "produit automobile",
        "pièce automobile",
        "piece automobile",
        "boite a vitesse",
        "boîte à vitesse",
        "moteur"
    ];

    const nomEstGenerique =
        nomsGeneriques.includes(
            nom.toLowerCase()
        );

    // Si le data-produit est générique,
    // utiliser le titre visible
    if (nomEstGenerique) {

        if (
            titreHTML &&
            !nomsGeneriques.includes(
                titreHTML.toLowerCase()
            )
        ) {
            nom = titreHTML;

        } else if (marque && modele) {

            nom = `${marque} ${modele}`;

        } else if (marque) {

            nom = marque;
        }
    }

    // Si le nom est toujours générique,
    // utiliser l'alt de l'image
    if (
        (
            !nom ||
            nomsGeneriques.includes(
                nom.toLowerCase()
            )
        ) &&
        imageAlt
    ) {
        nom = imageAlt;
    }

    // ==========================================
    // TEXTE COMPLET
    // ==========================================

    const texte =
        produit.textContent
            .replace(/\s+/g, " ")
            .trim();

    // ==========================================
    // RETOUR
    // ==========================================

    return {

        nom:
            nom || "Produit AutoCorp",

        marque:
            marque === "À préciser"
                ? ""
                : marque,

        modele:
            modele === "À préciser"
                ? ""
                : modele,

        etat:
            etat,

        prix:
            prix || "Sur demande",

        image:
            image,

        texte:
            texte
    };
}

// ==========================================
// 3. AJOUTER AU PANIER
// ==========================================

function ajouterPanier(produit) {

    if (
        !produit ||
        typeof produit !== "object"
    ) {
        return;
    }


    panier.push(produit);

    sauvegarderPanier();

    alert(
        "Produit ajouté au panier !"
    );
}


// ==========================================
// 4. COMMANDER UN PRODUIT
// ==========================================

function preparerCommandeProduit(element) {

    const bouton =
        element.matches(".btn-commander")
            ? element
            : element.querySelector(".btn-commander");

    if (!bouton) {
        alert("Impossible de récupérer le produit.");
        return;
    }

    const nom =
        bouton.dataset.produit ||
        "Produit AutoCorp";

    const image =
        bouton.dataset.image ||
        "";

    const prixSurDemande =
        bouton.dataset.prixSurDemande === "true";

    const prix =
        bouton.dataset.prix &&
        bouton.dataset.prix !== ""
            ? Number(bouton.dataset.prix)
            : null;

    const produitExistant =
        panier.find(produit =>
            produit.nom === nom
        );

    if (produitExistant) {

        produitExistant.quantite =
            (produitExistant.quantite || 1) + 1;

    } else {

        panier.push({
            nom: nom,
            image: image,
            prix: prixSurDemande
                ? "Sur demande"
                : prix,
            prixSurDemande: prixSurDemande,
            quantite: 1
        });
    }

    sauvegarderPanier();

    window.location.href =
        "panier.html";
}

// ==========================================
// 5. ANCIENNE FONCTION commander()
// ==========================================

function commander(nomProduit) {

    const produits =
        document.querySelectorAll(".produit");


    let produitTrouve = null;


    produits.forEach(produit => {

        const informations =
            extraireProduit(produit);


        if (!informations) {
            return;
        }


        if (
            informations.nom
                .toLowerCase() ===
            String(nomProduit)
                .toLowerCase()
        ) {

            produitTrouve =
                informations;
        }

    });


    if (!produitTrouve) {

        produitTrouve = {

            nom: nomProduit,

            marque: "",

            modele: "",

            etat: "",

            prix: "Sur demande",

            image: "",

            texte: nomProduit
        };
    }


    panier.push(produitTrouve);

    sauvegarderPanier();


    localStorage.setItem(
        "produitCommande",
        JSON.stringify(produitTrouve)
    );


    window.location.href =
        "checkout.html";
}


// ==========================================
// 6. AFFICHER LE PANIER
// ==========================================

function afficherPanier() {

    const conteneur =
        document.querySelector("#panier") ||
        document.querySelector(".panier");

    if (!conteneur) {
        return;
    }

    if (panier.length === 0) {

        conteneur.innerHTML = `
            <div class="panier-vide">
                <h2>Votre panier est vide</h2>
                <p>Ajoutez un produit pour continuer.</p>
                <a href="index.html">Continuer mes achats</a>
            </div>
        `;

        mettreAJourTotalPanier();
        return;
    }

    conteneur.innerHTML = "";

    panier.forEach((produit, index) => {

        const article = document.createElement("div");
        article.className = "cart-item";

        const imageProduit =
            produit.image ||
            produit.imageUrl ||
            produit.photo ||
            produit.src ||
            "";

        article.innerHTML = `

            <div class="cart-item-image">
                ${
                    imageProduit
                        ? `<img
                            src="${imageProduit}"
                            alt="${produit.nom || "Produit AutoCorp"}"
                            onerror="this.style.display='none'; this.parentElement.classList.add('image-indisponible');"
                          >`
                        : `
                            <div class="image-indisponible">
                                <i class="fa-solid fa-car"></i>
                            </div>
                          `
                }
            </div>

            <div class="cart-item-info">

           <h3>${produit.nom || "Produit automobile"}</h3>

<div class="quantity-controls">
    <button
        type="button"
        onclick="modifierQuantite(${index}, -1)"
    >
        −
    </button>

    <span>${produit.quantite || 1}</span>

    <button
        type="button"
        onclick="modifierQuantite(${index}, 1)"
    >
        +
    </button>
</div>
                ${
                    produit.marque
                        ? `<p><strong>Marque :</strong> ${produit.marque}</p>`
                        : ""
                }

                ${
                    produit.modele
                        ? `<p><strong>Modèle :</strong> ${produit.modele}</p>`
                        : ""
                }

                ${
                    produit.etat
                        ? `<p><strong>État :</strong> ${produit.etat}</p>`
                        : ""
                }

                <p class="prix">
                    ${produit.prix || "Sur demande"}
                </p>

                <button
                    type="button"
                    onclick="supprimerProduit(${index})"
                >
                    <i class="fa-solid fa-trash"></i>
                    Supprimer
                </button>

            </div>
        `;

        conteneur.appendChild(article);
    });

    mettreAJourTotalPanier();
}

// ==========================================
// 7. SUPPRIMER UN PRODUIT
// ==========================================

function supprimerProduit(index) {

    if (
        index < 0 ||
        index >= panier.length
    ) {
        return;
    }


    panier.splice(index, 1);

    sauvegarderPanier();

    afficherPanier();
}


// ==========================================
// 8. VIDER LE PANIER
// ==========================================

function annulerPanier() {

    if (panier.length === 0) {

        return;
    }


    const confirmation =
        confirm(
            "Voulez-vous vraiment vider votre panier ?"
        );


    if (!confirmation) {
        return;
    }


    panier = [];


    sauvegarderPanier();


    localStorage.removeItem(
        "produitCommande"
    );


    afficherPanier();

    chargerCommande();
}


// ==========================================
// 9. CALCULER LE TOTAL
// ==========================================

function obtenirPrixNumerique(prix) {

    if (!prix) {
        return null;
    }


    const texte =
        String(prix)
            .replace(/\s/g, "")
            .replace(/FCFA/gi, "")
            .replace(/CFA/gi, "");


    /*
       Exemple :

       150000
       150 000
       150.000
       150000 FCFA
       150 000 FCFA
    */


    const nombre =
        parseFloat(
            texte
                .replace(/\./g, "")
                .replace(",", ".")
                .replace(/[^\d.]/g, "")
        );


    return Number.isNaN(nombre)
        ? null
        : nombre;
}


function mettreAJourTotalPanier() {

    const totalElement =
        document.querySelector("#total");


    if (!totalElement) {
        return;
    }


    let total = 0;

    let prixDisponible = false;


    panier.forEach(produit => {

        const prix =
            obtenirPrixNumerique(
                produit.prix
            );


        if (prix !== null) {

       const quantite =
    Number(produit.quantite) || 1;

total += prix * quantite;
            prixDisponible = true;
        }

    });


    if (prixDisponible) {

        totalElement.textContent =
            total.toLocaleString("fr-FR") +
            " FCFA";

    } else {

        totalElement.textContent =
            "Sur demande";
    }
}


// ==========================================
// 10. OUVRIR LE PANIER
// ==========================================

function ouvrirPanier() {

    window.location.href =
        "panier.html";
}


// ==========================================
// 11. FAVORIS
// ==========================================

function ouvrirFavoris() {

    alert(
        "La fonctionnalité Favoris sera disponible prochainement."
    );
}


// ==========================================
// 12. RECHERCHE
// ==========================================

function initialiserRecherche() {

    const formulaires =
        document.querySelectorAll(
            ".form-recherche, #formRecherche"
        );


    formulaires.forEach(formulaire => {

        formulaire.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                const input =
                    formulaire.querySelector(
                        ".recherche, #recherche"
                    );


                if (!input) {
                    return;
                }


                const recherche =
                    input.value
                        .trim()
                        .toLowerCase();


                const produits =
                    document.querySelectorAll(
                        ".produit"
                    );


                let resultat = 0;


                produits.forEach(produit => {

                    const texte =
                        produit.textContent
                            .toLowerCase();


                    const correspond =
                        recherche === "" ||
                        texte.includes(
                            recherche
                        );


                    if (correspond) {

                        produit.style.display =
                            "";

                        resultat++;

                    } else {

                        produit.style.display =
                            "none";
                    }

                });


                const aucunResultat =
                    document.querySelector(
                        "#aucun-resultat"
                    );


                if (aucunResultat) {

                    aucunResultat.style.display =
                        resultat === 0
                            ? "block"
                            : "none";
                }

            }
        );

    });
}


// ==========================================
// 13. FILTRE
// ==========================================

function initialiserFiltre() {

    const bouton =
        document.querySelector(
            "#btnFiltre"
        );


    if (!bouton) {
        return;
    }


    bouton.addEventListener(
        "click",
        function () {

            const produits =
                document.querySelectorAll(
                    ".produit"
                );


            produits.forEach(produit => {

                produit.style.display = "";

            });


            const recherche =
                document.querySelector(
                    ".recherche, #recherche"
                );


            if (recherche) {
                recherche.value = "";
            }


            const aucunResultat =
                document.querySelector(
                    "#aucun-resultat"
                );


            if (aucunResultat) {

                aucunResultat.style.display =
                    "none";
            }

        }
    );
}


// ==========================================
// 14. BOUTONS COMMANDER
// ==========================================

function initialiserBoutonsProduits() {

    document.addEventListener("click", function (event) {

        const bouton =
            event.target.closest(".btn-commander");

        if (!bouton) {
            return;
        }

        // Le bouton "Passer la commande" du panier
        // ne possède pas data-produit.
        if (!bouton.dataset.produit) {
            return;
        }

        event.preventDefault();

        preparerCommandeProduit(bouton);

    });

}


// ==========================================
// 15. LOGO
// ==========================================

function initialiserLogo() {

    // On cible uniquement le nom AutoCorp,
    // pas tout le bloc .logo qui contient le menu.

    const logos =
        document.querySelectorAll(
            ".logo > h3"
        );

    logos.forEach(logo => {

        logo.style.cursor =
            "pointer";

        logo.addEventListener(
            "click",
            function () {

                window.location.href =
                    "index.html";

            }
        );

    });
}

// ==========================================
// 16. ANNÉE
// ==========================================

function initialiserAnnee() {

    const elements =
        document.querySelectorAll(
            "#annee, .annee"
        );


    elements.forEach(element => {

        element.textContent =
            new Date()
                .getFullYear();

    });
}


// ==========================================
// 17. IMAGES
// ==========================================

function initialiserImages() {

    const images =
        document.querySelectorAll(
            "img"
        );


    images.forEach(image => {

        image.addEventListener(
            "error",
            function () {

                console.warn(
                    "Image introuvable :",
                    this.src
                );

                this.style.opacity =
                    "0.5";
            }
        );

    });
}


// ==========================================
// 18. CHECKOUT
// ==========================================

function chargerCommande() {

    const conteneur =
        document.querySelector(
            "#commande"
        );


    if (!conteneur) {
        return;
    }


    if (panier.length === 0) {

        conteneur.innerHTML = `

            <div class="panier-vide">

                <i class="fa-solid fa-cart-shopping"></i>

                <h2>
                    Aucune commande
                </h2>

                <p>
                    Votre panier est vide.
                </p>

                <a href="index.html">
                    Continuer mes achats
                </a>

            </div>
        `;


        mettreAJourTotalPanier();

        return;
    }


    conteneur.innerHTML = "";


    panier.forEach(produit => {

        const article =
            document.createElement(
                "article"
            );


        article.className =
            "checkout-item";


        article.innerHTML = `

            ${
                produit.image
                    ? `
                        <img
                            src="${produit.image}"
                            alt="${produit.nom}"
                        >
                      `
                    : ""
            }


            <div>

                <h3>
                    ${produit.nom}
                </h3>


                ${
                    produit.marque
                        ? `
                            <p>
                                Marque :
                                ${produit.marque}
                            </p>
                          `
                        : ""
                }


                ${
                    produit.modele
                        ? `
                            <p>
                                Modèle :
                                ${produit.modele}
                            </p>
                          `
                        : ""
                }


                ${
                    produit.etat
                        ? `
                            <p>
                                État :
                                ${produit.etat}
                            </p>
                          `
                        : ""
                }


                <strong>
                    ${
                        produit.prix ||
                        "Sur demande"
                    }
                </strong>

            </div>
        `;


        conteneur.appendChild(article);

    });


    mettreAJourTotalPanier();
}


// ==========================================
// 19. AFFICHER LE BOUTON ANNULER COMMANDE
// ==========================================

function initialiserBoutonAnnulation() {

    const bouton =
        document.querySelector(
            "#btnAnnulerCommande"
        );


    if (!bouton) {
        return;
    }


    const commandeId =
        localStorage.getItem(
            "commandeId"
        );


    if (commandeId) {

        bouton.style.display =
            "block";

    } else {

        bouton.style.display =
            "none";
    }
}


// ==========================================
// 20. CONTACT
// ==========================================

function initialiserContact() {

    const formulaires =
        document.querySelectorAll(
            "#contactForm, #contact-form, #contact form"
        );


    formulaires.forEach(formulaire => {

        formulaire.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                alert(
                    "Votre message a bien été préparé. Le formulaire sera connecté au serveur prochainement."
                );


                formulaire.reset();

            }
        );

    });
}


// ==========================================
// 21. VALIDER LA COMMANDE
// ==========================================


async function validerCommande() {

    const nom =
        document.querySelector("#nom")?.value.trim();

    const telephone =
        document.querySelector("#telephone")?.value.trim();

    const adresse =
        document.querySelector("#adresse")?.value.trim();


    // ==============================
    // INFORMATIONS CLIENT
    // ==============================

    if (!nom || !telephone || !adresse) {

        alert(
            "Veuillez remplir tous les champs obligatoires."
        );

        return;
    }


    // ==============================
    // PANIER
    // ==============================

    if (panier.length === 0) {

        alert(
            "Votre panier est vide."
        );

        return;
    }


    // ==============================
    // CONNEXION
    // ==============================

    const token =
        localStorage.getItem("userToken");


    if (!token) {

        alert(
            "Veuillez vous connecter avant de passer commande."
        );

        window.location.href =
            "login.html";

        return;
    }


    // ==============================
    // PRÉPARER LES PRODUITS
    // ==============================

    const produits = panier.map(produit => {

        const prix =
            obtenirPrixNumerique(
                produit.prix
            );


        // Produit "Sur demande"

        if (prix === null) {

            return {

                nom:
                    produit.nom,

                prix:
                    null,

                quantite:
                    Number(produit.quantite) || 1

            };

        }


        // Produit avec prix

        return {

            nom:
                produit.nom,

            prix:
                prix,

            quantite:
                Number(produit.quantite) || 1

        };

    });


    // ==============================
    // ENVOYER AU SERVEUR
    // ==============================

    try {

        const response =
    await fetch(
        "/api/orders",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                produits: produits,

                livraison: {
                    nom: nom,
                    telephone: telephone,
                    adresse: adresse
                }
            })
        }
    );

        const data =
            await response.json();


        // ==============================
        // ERREUR
        // ==============================

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Erreur lors de la création de la commande."
            );

        }


        // ==============================
        // COMMANDE
        // ==============================

        const commande =
            data.commande;


        if (!commande) {

            throw new Error(
                "Réponse du serveur invalide."
            );

        }


        // ==============================
        // SAUVEGARDER ID
        // ==============================

        localStorage.setItem(
            "commandeId",
            commande.id
        );


        // ==============================
        // CONFIRMATION
        // ==============================

        const confirmation =
            document.querySelector(
                "#commandeEnregistree"
            );


        if (confirmation) {

            if (
                commande.totalSurDemande
            ) {

                confirmation.textContent =
                    "Votre demande a été enregistrée. AutoCorp vous contactera pour confirmer le prix.";

            } else {

                confirmation.textContent =
                    "Votre commande a été enregistrée avec succès.";

            }


            confirmation.style.display =
                "block";

        }


        // ==============================
        // STATUT
        // ==============================

        const statut =
            document.querySelector(
                "#statutCommande"
            );


        if (statut) {

            if (
                commande.totalSurDemande
            ) {

                statut.textContent =
                    "Statut : en attente — prix à confirmer";

            } else {

                statut.textContent =
                    "Statut : " +
                    commande.statut;

            }


            statut.style.display =
                "block";

        }


        // ==============================
        // VIDER LE PANIER
        // ==============================

        panier = [];

        sauvegarderPanier();


        localStorage.removeItem(
            "produitCommande"
        );


        // ==============================
        // BOUTON ANNULER
        // ==============================

        initialiserBoutonAnnulation();


        alert(
            "Votre commande a été enregistrée !"
        );


    } catch (erreur) {

        console.error(
            "Erreur commande :",
            erreur
        );


        alert(
            erreur.message ||
            "Impossible d'enregistrer la commande pour le moment."
        );

    }

}


// ==========================================
// 22. ANNULER UNE COMMANDE
// ==========================================

async function annulerCommande() {

    const commandeId =
        localStorage.getItem(
            "commandeId"
        );


    const token =
        localStorage.getItem(
            "userToken"
        );


    if (!commandeId) {

        alert(
            "Aucune commande à annuler."
        );

        return;
    }


    if (!token) {

        alert(
            "Vous devez être connecté."
        );

        return;
    }


    try {

        const response =
            await fetch(
                `/api/orders/${commandeId}/annuler`,
                {
                    method: "PUT",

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
                "Impossible d'annuler la commande."
            );
        }


        localStorage.removeItem(
            "commandeId"
        );


        const statut =
            document.querySelector(
                "#statutCommande"
            );


        if (statut) {

            statut.textContent =
                "Commande annulée";

            statut.style.display =
                "block";
        }


        const bouton =
            document.querySelector(
                "#btnAnnulerCommande"
            );


        if (bouton) {

            bouton.style.display =
                "none";
        }


        alert(
            "Commande annulée avec succès."
        );


    } catch (erreur) {

        console.error(
            "Erreur annulation :",
            erreur
        );


        alert(
            "Erreur lors de l'annulation de la commande."
        );
    }
}


// ==========================================
// 23. INITIALISATION
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        mettreAJourCompteurPanier();

        initialiserRecherche();

        initialiserFiltre();

        initialiserBoutonsProduits();

        initialiserLogo();

        initialiserAnnee();

        initialiserImages();

        initialiserContact();

        afficherPanier();

        chargerCommande();

        initialiserBoutonAnnulation();

    }
);


// ==========================================
// AUTOCORP - BOUTON COMPTE
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const authButton =
        document.getElementById("authButton");

    if (!authButton) {
        return;
    }

    const token =
        localStorage.getItem("userToken");

    const user =
        localStorage.getItem("user");


    // ==========================================
    // UTILISATEUR CONNECTÉ
    // ==========================================

    if (token && user) {

        authButton.href = "compte.html";

        authButton.innerHTML = `
            <i class="fa-solid fa-user"></i>
            Mon compte
        `;

    }

});

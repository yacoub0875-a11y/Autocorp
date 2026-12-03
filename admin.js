// ==========================================
// AUTOCORP - ADMIN.JS
// ==========================================

const API_URL = "/api/admin/orders";


// ==========================================
// CHARGER LES COMMANDES
// ==========================================

async function chargerCommandes() {

    const token = localStorage.getItem("userToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const liste = document.querySelector("#listeCommandes");

    liste.innerHTML =
        '<div class="chargement">Chargement des commandes...</div>';

    try {

        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {

            if (response.status === 401 ||
                response.status === 403) {

                afficherMessage(
                    data.message || "Accès refusé.",
                    true
                );

                liste.innerHTML = `
                    <div class="aucune-commande">
                        ${echapperHTML(
                            data.message || "Accès refusé."
                        )}
                    </div>
                `;

                return;
            }

            throw new Error(
                data.message || "Erreur lors du chargement."
            );
        }

        afficherStatistiques(data.commandes);
        afficherCommandes(data.commandes);

    } catch (error) {

        console.error(error);

        liste.innerHTML = `
            <div class="aucune-commande">
                Impossible de charger les commandes.
                <br><br>
                ${echapperHTML(error.message)}
            </div>
        `;
    }
}


// ==========================================
// STATISTIQUES
// ==========================================

function afficherStatistiques(commandes) {

    document.querySelector("#nombreCommandes").textContent =
        commandes.length;

    document.querySelector("#commandesAttente").textContent =
        commandes.filter(
            commande => commande.statut === "en attente"
        ).length;

    document.querySelector("#commandesConfirmees").textContent =
        commandes.filter(
            commande => commande.statut === "confirmée"
        ).length;

    document.querySelector("#commandesLivrees").textContent =
        commandes.filter(
            commande => commande.statut === "livrée"
        ).length;
}


// ==========================================
// AFFICHER LES COMMANDES
// ==========================================

function afficherCommandes(commandes) {

    const liste = document.querySelector("#listeCommandes");

    if (!commandes || commandes.length === 0) {

        liste.innerHTML = `
            <div class="aucune-commande">
                Aucune commande pour le moment.
            </div>
        `;

        return;
    }

    liste.innerHTML = commandes
        .map(commande => creerCarteCommande(commande))
        .join("");
}


// ==========================================
// CARTE COMMANDE
// ==========================================

function creerCarteCommande(commande) {

    const client = commande.client || {};
    const livraison = commande.livraison || {};

    const nomClient =
        livraison.nom ||
        `${client.prenom || ""} ${client.nom || ""}`.trim() ||
        "Client inconnu";

    const telephone =
        livraison.telephone ||
        client.telephone ||
        "Non renseigné";

    const adresse =
        livraison.adresse ||
        "Adresse non renseignée";

    const produits = commande.produits || [];

    const listeProduits = produits
        .map(produit => {

            let prix = "Sur demande";

            if (
                !produit.prixSurDemande &&
                produit.prix !== null &&
                produit.prix !== undefined
            ) {

                const quantite =
                    Number(produit.quantite) || 1;

                prix = formaterPrix(
                    produit.prix * quantite
                );
            }

            return `
                <div class="produit-ligne">

                    <div>
                        <span class="produit-nom">
                            ${echapperHTML(produit.nom)}
                        </span>

                        × ${produit.quantite}
                    </div>

                    <div class="produit-prix">
                        ${prix}
                    </div>

                </div>
            `;
        })
        .join("");

    const total = commande.totalSurDemande
        ? "Sur demande"
        : formaterPrix(commande.total);

    const date = commande.createdAt
        ? formaterDate(commande.createdAt)
        : "Date inconnue";

    return `
        <article
            class="commande-card"
            data-id="${commande._id}"
        >

            <div class="commande-header">

                <div>

                    <strong>
                        Commande
                    </strong>

                    <div class="commande-id">
                        ${commande._id}
                    </div>

                </div>

                <strong>
                    ${date}
                </strong>

            </div>


            <div class="commande-client">

                <h3>
                    👤 ${echapperHTML(nomClient)}
                </h3>

                <p>
                    📧 ${echapperHTML(
                        client.email || "Non renseigné"
                    )}
                </p>

                <p>
                    📞 ${echapperHTML(telephone)}
                </p>

                <p>
                    📍 ${echapperHTML(adresse)}
                </p>

                <p>
                    🏙️ ${echapperHTML(
                        client.ville || "Ville non renseignée"
                    )}
                </p>

            </div>


            <div class="produits">
                ${listeProduits}
            </div>


            <div class="commande-total">

                <span>
                    Total
                </span>

                <strong>
                    ${total}
                </strong>

            </div>


            <div class="commande-actions">

                <span class="statut-label">
                    Statut :
                </span>

                <select
                    onchange="modifierStatut(
                        '${commande._id}',
                        this.value
                    )"
                >

                    ${optionStatut(
                        "en attente",
                        commande.statut
                    )}

                    ${optionStatut(
                        "confirmée",
                        commande.statut
                    )}

                    ${optionStatut(
                        "en préparation",
                        commande.statut
                    )}

                    ${optionStatut(
                        "expédiée",
                        commande.statut
                    )}

                    ${optionStatut(
                        "livrée",
                        commande.statut
                    )}

                    ${optionStatut(
                        "annulée",
                        commande.statut
                    )}

                </select>

            </div>

        </article>
    `;
}

// ==========================================
// OPTION STATUT
// ==========================================

function optionStatut(valeur, statutActuel) {

    const selected =
        valeur === statutActuel
            ? "selected"
            : "";

    return `
        <option value="${valeur}" ${selected}>
            ${valeur}
        </option>
    `;
}


// ==========================================
// MODIFIER LE STATUT
// ==========================================

async function modifierStatut(
    commandeId,
    nouveauStatut
) {

    const token =
        localStorage.getItem("userToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/${commandeId}/statut`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    statut: nouveauStatut
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message ||
                "Impossible de modifier le statut."
            );
        }

        afficherMessage(
            "Statut mis à jour avec succès.",
            false
        );

        chargerCommandes();

    } catch (error) {

        console.error(error);

        afficherMessage(
            error.message ||
            "Erreur lors de la modification.",
            true
        );
    }
}


// ==========================================
// MESSAGE
// ==========================================

function afficherMessage(message, erreur) {

    const element =
        document.querySelector("#messageAdmin");

    if (!element) {
        return;
    }

    element.textContent = message;

    element.style.display = "block";

    if (erreur) {

        element.style.background = "#fee2e2";
        element.style.color = "#991b1b";

    } else {

        element.style.background = "#dcfce7";
        element.style.color = "#166534";
    }

    setTimeout(() => {

        element.style.display = "none";

    }, 4000);
}


// ==========================================
// FORMAT PRIX
// ==========================================

function formaterPrix(prix) {

    if (prix === null || prix === undefined) {
        return "Sur demande";
    }

    return (
        Number(prix).toLocaleString("fr-FR")
        + " FCFA"
    );
}


// ==========================================
// FORMAT DATE
// ==========================================

function formaterDate(date) {

    try {

        return new Date(date).toLocaleString(
            "fr-FR",
            {
                dateStyle: "short",
                timeStyle: "short"
            }
        );

    } catch (error) {

        return "Date inconnue";
    }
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

    window.location.href = "login.html";
}


// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const btnActualiser =
            document.querySelector("#btnActualiser");

        if (btnActualiser) {

            btnActualiser.addEventListener(
                "click",
                chargerCommandes
            );
        }

        const btnDeconnexion =
            document.querySelector("#btnDeconnexion");

        if (btnDeconnexion) {

            btnDeconnexion.addEventListener(
                "click",
                deconnecterAdmin
            );
        }

        chargerCommandes();
    }
);

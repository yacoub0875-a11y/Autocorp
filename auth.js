// ==========================================
// AUTOCORP - AUTHENTIFICATION
// auth.js
// ==========================================

const API_URL = "/api/auth";


// ==========================================
// INSCRIPTION
// ==========================================

const inscriptionForm =
    document.getElementById("inscriptionForm");

if (inscriptionForm) {

    inscriptionForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const nom =
            document.getElementById("nom").value.trim();

        const prenom =
            document.getElementById("prenom").value.trim();

        const ville =
            document.getElementById("ville").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const telephone =
            document.getElementById("telephone").value.trim();


        // ==========================================
        // VÉRIFICATION DES CHAMPS
        // ==========================================

        if (
            !nom ||
            !prenom ||
            !ville ||
            !email ||
            !password ||
            !confirmPassword ||
            !telephone
        ) {
            alert("Veuillez remplir tous les champs.");
            return;
        }


        // ==========================================
        // VÉRIFICATION EMAIL
        // ==========================================

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {

            alert("Veuillez entrer une adresse email valide.");
            return;
        }


        // ==========================================
        // VÉRIFICATION MOT DE PASSE
        // ==========================================

        if (password.length < 6) {

            alert(
                "Le mot de passe doit contenir au moins 6 caractères."
            );

            return;
        }


        // ==========================================
        // CONFIRMATION MOT DE PASSE
        // ==========================================

        if (password !== confirmPassword) {

            alert(
                "Les mots de passe ne correspondent pas."
            );

            return;
        }


        // ==========================================
        // ENVOI AU SERVEUR
        // ==========================================

        try {

            const response = await fetch(
                `${API_URL}/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        nom: nom,
                        prenom: prenom,
                        ville: ville,
                        email: email,
                        telephone: telephone,
                        password: password
                    })
                }
            );


            const data = await response.json();


            // ==========================================
            // ERREUR
            // ==========================================

            if (!response.ok) {

                alert(
                    data.message ||
                    "Une erreur est survenue lors de l'inscription."
                );

                return;
            }


            // ==========================================
            // SUCCÈS
            // ==========================================

            alert(
                "Inscription réussie ! Vous pouvez maintenant vous connecter."
            );

            console.log(
                "Utilisateur créé :",
                data.utilisateur
            );


            // Redirection vers connexion

            window.location.href = "login.html";


        } catch (error) {

            console.error(
                "Erreur inscription :",
                error
            );

            alert(
                "Impossible de contacter le serveur."
            );
        }

    });
}



// ==========================================
// CONNEXION
// ==========================================

const loginForm =
    document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();


        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;


        // ==========================================
        // VÉRIFICATION
        // ==========================================

        if (!email || !password) {

            alert(
                "Veuillez entrer votre email et votre mot de passe."
            );

            return;
        }


        // ==========================================
        // VÉRIFICATION EMAIL
        // ==========================================

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {

            alert(
                "Veuillez entrer une adresse email valide."
            );

            return;
        }


        // ==========================================
        // CONNEXION SERVEUR
        // ==========================================

        try {

            const response = await fetch(
                `${API_URL}/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );


            const data = await response.json();


            // ==========================================
            // ERREUR
            // ==========================================

            if (!response.ok) {

                alert(
                    data.message ||
                    "Email ou mot de passe incorrect."
                );

                return;
            }


            // ==========================================
            // SAUVEGARDER LE JWT
            // ==========================================

            localStorage.setItem(
                "userToken",
                data.token
            );


            // Sauvegarder également l'utilisateur

            localStorage.setItem(
                "user",
                JSON.stringify(data.utilisateur)
            );


            console.log(
                "Connexion réussie :",
                data.utilisateur
            );


            alert("Connexion réussie !");


            // ==========================================
            // REDIRECTION
            // ==========================================

            window.location.href = "index.html";


        } catch (error) {

            console.error(
                "Erreur connexion :",
                error
            );

            alert(
                "Impossible de contacter le serveur."
            );
        }

    });
}



// ==========================================
// MOT DE PASSE OUBLIÉ
// ==========================================

const forgotPasswordForm =
    document.getElementById("forgotPasswordForm");

if (forgotPasswordForm) {

    forgotPasswordForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const email =
                document.getElementById("email").value.trim();


            if (!email) {

                alert(
                    "Veuillez entrer votre adresse email."
                );

                return;
            }


            const emailRegex =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(email)) {

                alert(
                    "Veuillez entrer une adresse email valide."
                );

                return;
            }


            alert(
                "La récupération du mot de passe sera disponible prochainement."
            );

        }
    );
}

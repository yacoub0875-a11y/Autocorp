AUTOCORP — BUSINESS PLAN WEB RESPONSIVE

Fichiers :
- index.html
- css/business-plan.css
- js/business-plan.js

Prévisualisation sur Android/Termux :
1. Décompressez le ZIP dans votre dossier AutoCorp.
2. Ouvrez Termux et entrez :
   cd ~/AutoCorp
3. Vérifiez le dossier :
   ls
4. Ouvrez la page dans le navigateur via le serveur déjà utilisé par AutoCorp.
   Si le site AutoCorp sert les fichiers statiques depuis sa racine, ouvrez :
   http://localhost:3000/business-plan/index.html
   après avoir placé ce dossier sous ~/AutoCorp/business-plan/.
   Sinon, testez localement avec :
   cd ~/AutoCorp/business-plan
   python -m http.server 8080
   puis ouvrez http://127.0.0.1:8080

Intégration :
- Copiez le dossier business-plan dans la racine de ~/AutoCorp.
- Pour ajouter un lien dans le menu principal, ajoutez un lien vers /business-plan/index.html
  (ajustez le chemin selon le routage de votre serveur).
- Testez le lien sur Android avant mise en production.
- Le bouton « Imprimer / PDF » utilise la boîte d'impression du navigateur.
- Le bouton « Télécharger ce business plan » télécharge la page HTML.

Important :
Les montants sont des hypothèses de travail, pas des garanties. Vérifiez les devis fournisseurs,
formalités, coûts et données de marché avant de transmettre le plan à un investisseur.

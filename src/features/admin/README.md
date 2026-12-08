# Interface ADMIN

L’espace d’administration est implémenté dans `src/features/admin` et exposé sous `/admin/*`.
Les écrans sont chargés à la demande et protégés côté interface par `RequireRole`.
Les autorisations serveur restent indispensables.

## Fichiers

```text
features/admin/
├── api/adminApi.js                 # Requêtes via le client Axios de l’application
├── components/
│   ├── AdminLayout.jsx             # Navigation responsive, recherche, notifications, profil
│   └── AdminUI.jsx                 # Éléments partagés : panneaux, formulaires, erreurs, états
├── mocks/adminMockData.js          # Données et mutations locales de démonstration
├── pages/
│   ├── AdminDashboardPage.jsx
│   ├── UsersPage.jsx
│   ├── RolesPage.jsx
│   ├── LayersPage.jsx
│   ├── ReferentialsPage.jsx
│   ├── SettingsPage.jsx
│   ├── AuditPage.jsx
│   └── BackupsPage.jsx
└── RequireRole.jsx
```

## Installation et lancement

Les dépendances nécessaires sont déclarées dans `package.json` et `package-lock.json`.
Depuis la racine du projet :

```bash
npm install
npm run dev
```

Le build de production se vérifie avec `npm run build`.
Les variables d’environnement déjà requises par l’application (notamment `VITE_API_URL` et
la configuration Keycloak) doivent être présentes dans `.env`.

## Mode de démonstration et contrat API

Chaque requête utilise `axiosConfig`, inclut `withCredentials` et utilise les endpoints `/admin/*`.
Ces requêtes cookie-authentifiées n’ajoutent pas le jeton bearer de l’intercepteur historique.
Un échec réseau ou une réponse 404 bascule vers `mocks/adminMockData.js`. Les réponses 401, 403,
409 et 422 ne sont jamais masquées par le mock et sont affichées à l’utilisateur.
Les modifications du mode démonstration restent en mémoire et disparaissent au rechargement.

Le formulaire d’utilisateur utilise les propriétés `name`, `email`, `role`, `sector` et `status`.
Le secteur n’est requis que pour BDLU. Vérifier les noms de propriétés attendus par le serveur.
Les listes de rôles sont chargées depuis `/serviceauth/roles/application/{VITE_APP_ID}` ; le dépôt
configure `VITE_APP_ID=65` et `roleService` utilise cette même valeur.
Les référentiels ne disposent que des endpoints GET/POST dans le contrat fourni ; l’écran permet
donc la consultation et l’ajout, mais pas la modification ni la suppression.
La restauration n’ayant pas d’endpoint distinct spécifié, l’interface envoie
`POST /admin/sauvegardes` avec `{ action: "restaurer", backup_id }` après deux confirmations.
Confirmer ce format avec le backend avant activation en production.

La carte démarre au centre géographique déjà utilisé dans `src/components/cartographie/carte.jsx`.
Les fichiers GeoJSON sont prévisualisés ; les fichiers KML et Shapefile compressés sont transmis
au serveur pour traitement.

L’interface n’écrit aucun jeton dans le stockage navigateur. Les autres appels existants de
l’application conservent leur mécanisme bearer historique ; les routes `/admin/*` utilisent le
cookie HttpOnly. Vérifier les réglages CORS/SameSite du serveur et les contrôles CSRF avant le
déploiement.

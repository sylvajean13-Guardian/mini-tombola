
# YSB Technologies - Mini Tombola

Application web de tombola numérique permettant aux utilisateurs de participer à un tirage au sort et de gagner des récompenses.

## Fonctionnalités

- Participation avec nom et numéro de téléphone.
- Tirage au sort effectué côté serveur.
- Une seule participation par numéro de téléphone et par jour.
- Gestion des probabilités et des stocks des lots.
- Mise à jour automatique des stocks après un gain.
- Tableau de bord avec statistiques des participations, gagnants et perdants.
- Interface responsive adaptée aux ordinateurs et mobiles.
- Tests automatisés du backend.

## Technologies utilisées

### Backend
- Node.js
- Express.js
- SQLite avec better-sqlite3
- Zod
- Vitest
- Supertest

### Frontend
- React 19
- Vite
- Axios
- Lucide React

## Architecture du projet

mini-tombola/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
├── README.md
├── AI_USAGE.md
├── LICENSE
└── .gitignore

## Installation

### Prérequis

- Node.js
- npm
- Git

### 1. Cloner le projet

```bash
git clone https://github.com/sylvajean13-Guardian/mini-tombola.git
cd mini-tombola
```

### 2. Installer le backend

```bash
cd backend
npm install
```

### 3. Démarrer le backend

```bash
npm run dev
```

Le serveur démarre sur :

http://localhost:3000

### 4. Installer le frontend

Dans un deuxième terminal :

```bash
cd frontend
npm install
npm run dev
```

L'interface est accessible sur :

http://localhost:5173

## API REST

| Méthode | Endpoint | Description |
|---|---|---|
| GET | /api/health | Vérifier le serveur |
| POST | /api/participations | Participer au tirage |
| GET | /api/stats | Consulter les statistiques |

### Exemple de participation

Requête :

```json
{
  "name": "Daniel Test",
  "phone": "+2250700000000"
}
```

Réponse possible :

```json
{
  "success": true,
  "result": "won",
  "message": "Félicitations ! Vous avez gagné.",
  "prize": {
    "id": 1,
    "name": "Smartphone",
    "remainingStock": 4
  }
}
```

## Configuration des lots

La campagne de démonstration est initialisée automatiquement dans SQLite.

| Lot | Stock initial | Probabilité |
|---|---:|---:|
| Smartphone | 5 | 5 % |
| Casque Bluetooth | 10 | 10 % |
| Power Bank | 15 | 15 % |

Les probabilités sont exprimées en pourcentage. Leur somme ne doit pas dépasser 100 %.

## Tests

Depuis le dossier backend :

```bash
npm test
```

Les tests vérifient notamment :
- La disponibilité de l'API.
- La récupération des statistiques.
- La validation des données.
- La prévention des participations multiples.

## Sécurité et règles métier

- Validation des données avec Zod.
- Limitation de la taille des requêtes JSON.
- Protection contre les participations quotidiennes multiples grâce à SQLite.
- Gestion transactionnelle du tirage et des stocks.
- Aucun numéro de téléphone n'est exposé dans l'endpoint des statistiques.

## Licence

Ce projet est distribué sous licence MIT.

Consultez le fichier LICENSE pour plus d'informations.

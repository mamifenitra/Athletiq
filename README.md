# ATHLÉTIQ

Application de suivi d'entraînement et de performance en pliométrie : séances, exercices, RPE, volume hebdomadaire et statistiques.

## Stack

- React 19, React Router 7, React Query 5
- Vite 8
- Supabase (PostgreSQL, Auth, RLS, RPC)
- Recharts, date-fns
- ESLint, Vitest, Testing Library

## Prérequis

- Node.js 20.19 ou supérieur (`nvm use` lit `.nvmrc`)
- Un projet Supabase

## Installation

```bash
npm install
cp .env.example .env
```

Renseignez ensuite dans `.env` :

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

La clé `anon` est publique par conception : la sécurité repose sur les policies RLS. Ne jamais exposer la clé `service_role` côté client.

```bash
npm run dev
```

L'application est disponible sur http://localhost:3000.

## Configuration Supabase

1. **Nouveau projet** : exécutez `supabase_schema.sql` dans le SQL Editor.
2. **Projet existant** : appliquez dans l'ordre les fichiers de `supabase/migrations/` (trigger utilisateur, puis index/contraintes/RPC).
3. **Auth > URL Configuration** : ajoutez `http://localhost:3000/reset-password` et l'URL de production `https://votre-domaine/reset-password` aux Redirect URLs.
4. Vérifiez que la confirmation d'email est activée si souhaitée ; l'application gère les deux cas.

Les écritures de séances passent par les RPC transactionnelles `create_workout_with_sets` et `update_workout_with_sets`.

## Scripts

| Commande | Description |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualisation du build |
| `npm run lint` | Analyse ESLint |
| `npm test` | Tests Vitest (exécution unique) |
| `npm run test:watch` | Tests en mode watch |

## Structure

```text
src/
  api/          appels Supabase
  components/   composants réutilisables
  hooks/        hooks React Query et auth
  lib/          client Supabase et QueryClient
  pages/        pages de l'application
  test/         configuration des tests
  utils/        helpers dates, statistiques, formatage
supabase/
  migrations/   migrations SQL
  schema.sql    schéma de référence
```

## Qualité

- ESLint flat config (`eslint.config.js`)
- Tests unitaires des helpers et composants clés avec Vitest et Testing Library
- CI GitHub Actions : lint, tests et build sur chaque push et pull request

## Déploiement

Le build produit un site statique dans `dist/`. Les configurations `netlify.toml` et `vercel.json` incluent la réécriture SPA nécessaire aux routes React Router.

Variables d'environnement à définir sur la plateforme :

```bash
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

## Sécurité

- `.env` est ignoré par git ; seul `.env.example` est versionné.
- Si une clé a déjà été exposée dans l'historique, régénérez-la dans Supabase (Project Settings > API).
- Les policies RLS limitent chaque utilisateur à ses propres données.

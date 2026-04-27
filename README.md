# NEST-TP — Monorepo microservices (NestJS + gRPC)

Projet de travaux pratiques : architecture **microservices** avec une **API Gateway** et un service métier **Courses**, communiquant en **gRPC**. Le contrat Protobuf est partagé dans la bibliothèque `libs/common`.

## Sommaire

- [Architecture](#architecture)
- [Structure du dépôt](#structure-du-dépôt)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Lancer en local](#lancer-en-local)
- [Docker Compose](#docker-compose)
- [Variables d’environnement](#variables-denvironnement)
- [Contrat gRPC](#contrat-grpc)
- [Tests et qualité](#tests-et-qualité)
- [Build production](#build-production)

## Architecture

```
Client (grpcurl, autre client gRPC)
        │
        ▼  gRPC :3000
┌───────────────────┐     gRPC      ┌─────────────────────┐
│   api-gateway      │ ────────────► │  courses-service    │
│   (point d’entrée) │               │  (logique métier)   │
└───────────────────┘               └─────────────────────┘
```

- **api-gateway** : expose le service gRPC `courses.Courses` et **relaye** les appels vers le microservice.
- **courses-service** : implémente `PurchaseCourse` (traitement simulé : logs + réponse).

## Structure du dépôt

| Chemin | Rôle |
|--------|------|
| `apps/api-gateway` | Gateway gRPC (Nest microservice) |
| `apps/courses-service` | Microservice Courses (Nest + gRPC) |
| `libs/common` | DTO partagés, types gRPC, **`proto/courses.proto`** |
| `docker-compose.yml` | Orchestration dev (gateway + courses) |

## Prérequis

- **Node.js** (recommandé : LTS / version alignée avec le `Dockerfile`, ex. 24)
- **pnpm** (Corepack : `corepack enable`)
- Optionnel : **[grpcurl](https://github.com/fullstorydev/grpcurl)** pour tester les RPC depuis le terminal

## Installation

```bash
pnpm install
```

## Lancer en local

Deux terminaux, à la racine du projet :

```bash
# Terminal 1 — microservice Courses (port gRPC 3002 par défaut)
pnpm run start:dev courses-service

# Terminal 2 — API Gateway (port gRPC 3000 par défaut)
pnpm run start:dev api-gateway
```

Ordre conseillé : démarrer **courses-service** avant la gateway pour éviter des erreurs de connexion au backend.

## Docker Compose

```bash
docker compose up --build
```

- Gateway exposée sur le port **3000** (hôte → conteneur).
- Le réseau Docker résout `courses-service` ; la gateway utilise `COURSES_GRPC_URL=courses-service:3002`.

## Variables d’environnement

| Variable | Description | Défaut (local) |
|----------|-------------|----------------|
| `API_GATEWAY_GRPC_PORT` | Port d’écoute de la gateway gRPC | `3000` |
| `COURSES_GRPC_URL` | Adresse `host:port` du microservice Courses | `127.0.0.1:3002` |
| `COURSES_GRPC_PORT` | Port d’écoute du microservice Courses | `3002` |

Sous Docker Compose, `COURSES_GRPC_URL` est défini pour pointer vers le service `courses-service`.

## Contrat gRPC

- Fichier : **`libs/common/proto/courses.proto`**
- Package : `courses`
- Service : `Courses`
- RPC : **`PurchaseCourse`** — requête avec `courseId`, `userId`, `amount` ; réponse avec `message` et `data`.

Exemple avec **grpcurl** (gateway sur `localhost:3000`) :

```bash
grpcurl -plaintext -d "{\"courseId\":\"c1\",\"userId\":\"u1\",\"amount\":49.99}" localhost:3000 courses.Courses/PurchaseCourse
```

## Tests et qualité

```bash
# Tests unitaires (apps + libs)
pnpm test

# E2E courses-service
pnpm exec jest --config ./apps/courses-service/test/jest-e2e.json

# E2E api-gateway
pnpm exec jest --config ./apps/api-gateway/test/jest-e2e.json

# ESLint
pnpm lint
```

## Build production

```bash
pnpm exec nest build api-gateway
pnpm exec nest build courses-service
```

Les entrées compilées sont dans `dist/` (voir `nest-cli.json` pour le détail par application).

---

Projet à des fins pédagogiques (Ynov / NestJS).

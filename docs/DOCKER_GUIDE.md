# Guide Docker - AREA Project

Ce guide explique comment construire et lancer les conteneurs Docker pour le projet AREA.

## 📋 Prérequis

- Docker et Docker Compose installés
- Node.js et pnpm installés localement
- Variables d'environnement configurées (fichiers `.env`)

## 🗂️ Structure des services

Le projet contient 3 services Docker :

| Service    | Port | Description        | Technology                   |
|------------|------|--------------------|------------------------------|
| **server** | 8080 | API Backend        | Node.js/Express              |
| **web**    | 8081 | Frontend Web       | React/Vite (servi par serve) |
| **mobile** | 8082 | Application Mobile | React Native/Expo            |

## 🚀 Démarrage rapide

### 1. Build des assets (obligatoire)
```bash
# Depuis la racine du projet
pnpm run build
```

### 2. Lancement des conteneurs
```bash
# Construction et démarrage
docker compose up -d --build

# Ou simplement (si les images existent déjà)
docker compose up -d
```

### 3. Vérification
```bash
# Voir les conteneurs en cours
docker compose ps

# Voir les logs
docker compose logs -f
```

## 🔄 Workflow de développement

### Développement avec hot-reload

Grâce aux volumes Docker configurés, vous pouvez développer avec des mises à jour en temps réel :

```bash
# 1. Modifiez votre code source
# 2. Rebuilder les assets
pnpm run build

# 3. Les changements sont automatiquement reflétés dans les conteneurs ! 🎉
# Pas besoin de rebuild Docker
```

### Si vous devez redémarrer les services
```bash
# Redémarrer tous les services
docker compose restart

# Redémarrer un service spécifique
docker compose restart server
docker compose restart web
```

## 🔧 Commandes Docker utiles

### Gestion des conteneurs
```bash
# Arrêter tous les services
docker compose down

# Arrêter et supprimer les volumes
docker compose down -v

# Forcer la reconstruction des images
docker compose up -d --build --force-recreate

# Voir les logs d'un service spécifique
docker compose logs -f server
docker compose logs -f web
docker compose logs -f mobile
```

### Debugging
```bash
# Accéder au shell d'un conteneur
docker compose exec server sh
docker compose exec web sh

# Voir l'utilisation des ressources
docker stats

# Inspecter la configuration
docker compose config
```

## 🌐 Accès aux services

Une fois les conteneurs lancés :

- **API Server** : http://localhost:8080
- **Web Frontend** : http://localhost:8081  
- **Mobile App** : http://localhost:8082

## 📁 Configuration des volumes (développement)

Les volumes suivants sont configurés pour le développement :

```yaml
# Server
./apps/server/dist → /app/apps/server/dist (dans le conteneur)

# Web  
./apps/web/dist → /app/src (dans le conteneur)
```

Cela permet :
- ✅ Mises à jour instantanées après `pnpm run build`
- ✅ Conservation des `node_modules` dans le conteneur
- ✅ Workflow de développement optimisé

## ⚠️ Points d'attention

### Variables d'environnement
Assurez-vous d'avoir les fichiers `.env` :
- `apps/server/.env`
- `apps/web/.env`  
- `apps/mobile/.env`

### Build obligatoire
Les dossiers `dist/` doivent exister avant le premier lancement :
```bash
# TOUJOURS faire avant le premier docker compose up
pnpm run build
```

### Ports occupés
Si les ports sont déjà utilisés, modifiez les ports dans `docker-compose.yaml` :
```yaml
ports:
  - "8080:8080"  # Changer le premier port : "9080:8080"
```

## 🐛 Dépannage

### Problème : "No such file or directory"
**Cause** : Dossiers `dist/` manquants  
**Solution** : 
```bash
pnpm run build
docker compose up -d --build
```

### Problème : Port déjà utilisé
**Cause** : Un service utilise déjà le port  
**Solution** : 
```bash
# Voir qui utilise le port
netstat -ano | findstr :8080

# Ou changer le port dans docker-compose.yaml
```

### Problème : Changements non reflétés
**Cause** : Build pas fait ou volumes mal configurés  
**Solution** : 
```bash
pnpm run build
docker compose restart server web
```

### Problème : Conteneur qui crash au démarrage
**Cause** : Dépendances manquantes ou erreur de configuration  
**Solution** : 
```bash
# Voir les logs détaillés
docker compose logs server

# Rebuild complet
docker compose down
docker compose up -d --build
```

## 🔗 Liens utiles

- [Documentation Docker Compose](https://docs.docker.com/compose/)
- [Guide Docker](https://docs.docker.com/get-started/)
- [Turbo (Build System)](https://turbo.build/repo/docs)



---

# TODO: translate this file to english
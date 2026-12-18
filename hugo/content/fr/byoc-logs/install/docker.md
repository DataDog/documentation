---
aliases:
- /fr/cloudprem/install/docker/
description: Découvrez comment démarrer avec BYOC pour les logs localement à l'aide
  de Docker ou Docker Compose
further_reading:
- link: /byoc-logs/ingest/
  tag: Documentation
  text: Configurer l'ingestion de logs
- link: /byoc-logs/configure/
  tag: Documentation
  text: Configurer BYOC pour les logs
title: Installer BYOC pour les logs localement avec Docker
---
## Présentation {#overview}

<div class="alert alert-warning">
<strong>Cette méthode d'installation est réservée à une évaluation locale.</strong> Docker n'est pas pris en charge pour les déploiements en production. Pour les charges de travail en production, déployez BYOC pour les logs sur une <a href="/byoc-logs/install/">plateforme Kubernetes prise en charge</a> (EKS, GKE ou AKS).
</div>

Ce guide d'installation vous montre comment exécuter Datadog BYOC (Bring Your Own Cloud) pour les logs localement à l'aide de conteneurs Docker autonomes ou de Docker Compose. Suivez ces étapes pour déployer un environnement BYOC minimal sur votre machine, idéal pour explorer les fonctionnalités BYOC et tester l'ingestion de logs avec Datadog.

## Prérequis {#prerequisites}

Avant de commencer avec BYOC, confirmez que vous disposez des éléments suivants :

- Un **compte Datadog** avec la fonctionnalité BYOC activée.
- **Identifiants API** : Ayez votre [clé d'API Datadog][2] à portée de main.
- **Docker** : [Docker][4] installé et en cours d'exécution sur votre machine.
- **Docker Compose** (facultatif) : [Docker Compose][5] pour une configuration avec une seule commande.

## Étapes d'installation {#installation-steps}

Choisissez l'une des méthodes d'installation suivantes :

1. **Conteneurs Docker autonomes** : Configuration minimale pour les tests
2. **Docker Compose** : Une seule ligne de commande pour exécuter BYOC et le Datadog Agent

{{< tabs >}}
{{% tab "Configuration Docker autonome" %}}

Cette méthode utilise des conteneurs Docker individuels pour une configuration BYOC minimale.

Exportez vos identifiants Datadog en tant que variables d'environnement :

```shell
export DD_SITE="datadoghq.com"  # or your specific Datadog site
export DD_API_KEY="your_datadog_api_key"
```

### Étape 1 : Démarrer BYOC {#step-1-start-byoc-logs}

Créez le répertoire de données et démarrez le conteneur BYOC :

```shell
# Start BYOC
docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

### Étape 2 : Démarrer le Datadog Agent {#step-2-start-the-datadog-agent}

Pour collecter les logs de vos conteneurs locaux et les envoyer à BYOC, démarrez le Datadog Agent :

```shell
docker run \
  --name dd-agent \
  -e DD_API_KEY=${DD_API_KEY} \
  -e DD_SITE=${DD_SITE} \
  -e DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true \
  -e DD_ENV=dev \
  -e DD_LOGS_ENABLED=true \
  -e DD_LOGS_CONFIG_LOGS_DD_URL=http://host.docker.internal:7280 \
  -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
  -e DD_CONTAINER_EXCLUDE="name:dd-agent" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -v /var/lib/docker/containers:/var/lib/docker/containers:ro \
  registry.datadoghq.com/agent:latest
```
{{% /tab %}}

{{% tab "Configuration Docker Compose" %}}

Cette méthode fournit une configuration BYOC avec l'intégration Datadog Agent.

### Étape 1 : Créer le fichier Docker Compose {#step-1-create-the-docker-compose-file}

Créez un fichier `docker-compose.yml` dans votre répertoire de travail :

```yaml
services:
  byoc-logs:
    image: datadog/cloudprem:edge
    command: ["run"]
    ports:
      - "127.0.0.1:7280:7280"
    environment:
      - DD_SITE=${DD_SITE:-datadoghq.com}
      - DD_API_KEY=${DD_API_KEY}
    volumes:
      - ./qwdata:/quickwit/qwdata
    restart: unless-stopped

  datadog-agent:
    image: registry.datadoghq.com/agent:latest
    environment:
      - DD_API_KEY=${DD_API_KEY}
      - DD_SITE=${DD_SITE:-datadoghq.com}
      - DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true
      - DD_LOGS_ENABLED=true
      - DD_LOGS_CONFIG_LOGS_DD_URL=http://byoc-logs:7280
      - DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true
      - DD_LOGS_CONFIG_EXPECTED_TAGS_DURATION=100000
      - DD_CONTAINER_EXCLUDE="name:datadog-agent"
      - DD_ENV=dev
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - /proc/:/host/proc/:ro
      - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
    depends_on:
      byoc-logs:
        condition: service_healthy
    restart: unless-stopped
```

La configuration Docker Compose :
1. Démarre BYOC et attend qu'il soit opérationnel.
2. Démarre le Datadog Agent pour collecter les logs des conteneurs.

### Étape 2 : Définir les variables d'environnement {#step-2-set-environment-variables}

Créez un fichier `.env` dans le même répertoire :

```shell
DD_SITE=datadoghq.com
DD_API_KEY=your_datadog_api_key
```

### Étape 3 : Démarrer docker compose {#step-3-start-docker-compose}

```shell
docker compose up -d
```
{{% /tab %}}
{{< /tabs >}}

## Étapes suivantes {#next-steps}

Après avoir démarré BYOC avec l'une ou l'autre méthode, vérifiez que l'installation fonctionne correctement :

### Vérifier le statut de BYOC {#check-byoc-logs-status}

**Vérifiez que BYOC est en cours d'exécution** :

```shell
curl http://localhost:7280/api/v1/version
```

Vous devriez voir une réponse contenant les informations de version.

### Envoyer un log {#send-a-log}

Dans votre terminal, envoyez une entrée de log « Hello World » directement à votre instance BYOC locale en utilisant l'API :

```shell
curl -X POST "http://localhost:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -d '[
    {
      "message": "Hello world from BYOC",
      "level": "info",
      "service": "demo"
    }
  ]'
```

### Rechercher vos logs locaux depuis le Log Explorer {#search-your-local-logs-from-the-log-explorer}

Vérifiez que BYOC est en cours d'exécution. Dans le Log Explorer, sélectionnez votre index BYOC pour rechercher et analyser vos logs.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://docs.docker.com/get-docker/
[5]: https://docs.docker.com/compose/install/
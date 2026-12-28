---
aliases:
- /fr/cloudprem/quickstart/
description: Démarrer avec BYOC Logs localement en moins de 5 minutes
further_reading:
- link: /byoc-logs/install/docker/
  tag: Documentation
  text: Installation de BYOC Logs avec Docker
- link: /byoc-logs/ingest_logs/rest_api/
  tag: Documentation
  text: API REST de BYOC Logs
title: Démarrage rapide de BYOC Logs
---
## Présentation {#overview}

Démarrez avec BYOC (Bring Your Own Cloud) Logs localement en moins de 5 minutes. Ce guide de démarrage rapide couvre les points suivants :
1. Démarrez BYOC Logs localement à l'aide de Docker.
2. Vérifiez le statut du cluster.
3. Envoyez un log « Hello World ».
4. Affichez le log dans le Datadog Log Explorer.

## Prérequis {#prerequisites}

- Accès à BYOC Logs. Contactez l'équipe Datadog chargée de votre compte pour demander l'accès.
- **Clé d'API Datadog** : [Obtenez votre clé d'API][2].
- **Docker** : [Installez Docker][3].

## Étape 1 : Démarrer BYOC Logs {#step-1-start-byoc-logs}

Exécutez la commande suivante dans votre terminal pour démarrer une instance locale de BYOC Logs. Remplacez `<YOUR_API_KEY>` par votre clé d'API Datadog réelle.

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_SITE="datadoghq.com"

docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

## Étape 2 : Vérifier le statut dans la console BYOC Logs {#step-2-verify-status-in-the-byoc-logs-console}

Dans Datadog, accédez à la [console BYOC Logs][4] et vérifiez que votre cluster est connecté. Vous devriez voir le statut `connected`.

{{< img src="/cloudprem/quickstart/clouprem_console.png" alt="Capture d'écran de la console BYOC Logs montrant le statut de connexion du cluster" style="width:100%;" >}}

## Étape 3 : Envoyer un log {#step-3-send-a-log}

Dans votre terminal, envoyez une entrée de log « Hello World » directement vers votre instance BYOC Logs locale en utilisant l'API :

```shell
curl -X POST "http://localhost:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -d '[
    {
      "message": "Hello world from BYOC Logs",
      "level": "info",
      "service": "demo"
    }
  ]'
```

## Étape 4 : Explorer les logs {#step-4-explore-logs}

1. Accédez au [Datadog Log Explorer][5].
2. Dans le panneau des facettes à gauche, cochez la case correspondant à votre index sous {{< ui >}}BYOC INDEXES{{< /ui >}}.
3. Vous devriez voir votre entrée de log « Hello world from BYOC Logs ».

{{< img src="/cloudprem/quickstart/cloudprem_indexes.png" alt="La sélection de l'index BYOC Logs dans le Datadog Log Explorer" style="width:100%;" >}}

## Étapes suivantes {#next-steps}

Une fois BYOC Logs en cours d'exécution, vous pouvez :
- [Envoyer des logs avec le Datadog Agent][6] pour collecter automatiquement les logs de vos conteneurs.
- [Envoyer des logs avec Observability Pipelines][7].

[2]: /fr/account_management/api-app-keys/#add-an-api-key-or-client-token
[3]: https://docs.docker.com/get-docker/
[4]: https://app.datadoghq.com/byoc-logs
[5]: https://app.datadoghq.com/logs
[6]: /fr/byoc-logs/ingest/agent/
[7]: /fr/byoc-logs/ingest/observability_pipelines/
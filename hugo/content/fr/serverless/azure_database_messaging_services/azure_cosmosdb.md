---
title: Serverless Monitoring pour Azure Cosmos DB
---
## Présentation {#overview}

Datadog APM utilise des **spans déduits** pour collecter des traces et des métriques de trace à partir des opérations CRUD d'Azure Cosmos DB. Ces spans apparaissent directement dans les vues en graphique de flammes et en cascade. Le traçage distribué de Cosmos DB ne nécessite aucune configuration supplémentaire au-delà de l'instrumentation existante pour les utilisateurs d'APM.

{{< img src="serverless/azure_database_messaging/azure_cosmosdb/azure_cosmos_flame_graph.png" alt="Graphique de flammes Datadog affichant des spans de base de données Cosmos DB aux côtés de spans d'API et de traitement de file d'attente dans une application .NET distribuée." style="width:100%;">}}

## Environnements d'exécution pris en charge {#supported-runtimes}

| Environnement d'exécution | Version minimale du traceur | Couche Lambda minimale | SDK Azure minimal |
|---|---|---|---|
| Python 3.10+ | dd-trace-py v4.8.0 | lambda-python v8.125.0 | azure-cosmos >= 4.9.0 |
| Node.js | dd-trace-js v5.105.0 | N/A | @azure/cosmos >= 4.4.1 |
| .NET | dd-trace-dotnet v3.36.0 | N/A | Microsoft.Azure.Cosmos.Client >= 3.12.0 |
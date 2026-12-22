---
title: Serverless Monitoring pour Azure Service Bus
---
## Présentation {#overview}

Datadog APM utilise des **spans déduits** pour collecter des traces et des métriques de trace à partir d'Azure Service Bus. Ces spans apparaissent directement dans les vues en graphique de flammes et en cascade.

Pour Python et Node.js, Datadog trace les producteurs Service Bus et les consommateurs Azure Functions. .NET prend en charge le traçage complet des producteurs et des consommateurs. Le traçage distribué de Service Bus ne nécessite aucune configuration supplémentaire au-delà de l'instrumentation existante pour les utilisateurs d'APM.

{{< img src="serverless/azure_database_messaging/azure_service_bus/azure_service_bus_service_map.png" alt="Carte des services montrant une requête passant par Azure API Management pour atteindre les services back-end. Texte alternatif suggéré : trace distribuée Datadog reliant les requêtes front-end aux services .NET back-end via Azure API Management." style="width:100%;">}}

## Environnements d'exécution pris en charge {#supported-runtimes}

| Environnement d'exécution | Version minimale du traceur | Couche Lambda minimale | SDK Azure minimal |
|---|---|---|---|
| Python 3.8/3.9 (Producteur + consommateur Azure Functions) | dd-trace-py v3.10.0 | lambda-python v3.19.6 | azure-servicebus >= 7.14.2 |
| Python 3.10+ (Producteur + consommateur Azure Functions) | dd-trace-py v3.10.0 | lambda-python v4.8.1 | azure-servicebus >= 7.14.2 |
| Node.js (Producteur + consommateur Azure Functions) | dd-trace-js v5.73.0 | lambda-js v12.129.0 | @azure/service-bus >= 7.9.2 |
| .NET (Producteur et consommateur) | dd-trace-dotnet v3.30.0 | N/A | Azure.Messaging.ServiceBus >= 7.14.0 |
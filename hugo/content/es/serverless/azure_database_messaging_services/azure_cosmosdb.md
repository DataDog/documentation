---
title: Serverless Monitoring para Azure Cosmos DB
---
## Descripción general {#overview}

Datadog APM utiliza **spans inferidos** para recopilar trazas y métricas de traza de las operaciones CRUD de Azure Cosmos DB. Estos spans aparecen directamente en las vistas de flame chart y waterfall. El rastreo distribuido de Cosmos DB no requiere configuración adicional más allá de la instrumentación existente para los usuarios de APM.

{{< img src="serverless/azure_database_messaging/azure_cosmosdb/azure_cosmos_flame_graph.png" alt="Flame chart de Datadog que muestra spans de la base de datos Cosmos DB junto con spans de API y de procesamiento de colas en una aplicación .NET distribuida." style="width:100%;">}}

## Entornos de ejecución admitidos {#supported-runtimes}

| Entorno de ejecución | Versión mínima del trazador | Capa Lambda mínima | SDK de Azure mínimo |
|---|---|---|---|
| Python 3.10+ | dd-trace-py v4.8.0 | lambda-python v8.125.0 | azure-cosmos >= 4.9.0 |
| Node.js | dd-trace-js v5.105.0 | N/A | @azure/cosmos >= 4.4.1 |
| .NET | dd-trace-dotnet v3.36.0 | N/A | Microsoft.Azure.Cosmos.Client >= 3.12.0 |
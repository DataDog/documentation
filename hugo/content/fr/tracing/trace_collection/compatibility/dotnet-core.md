---
aliases:
- /fr/tracing/compatibility_requirements/dotnet-core
- /fr/tracing/setup_overview/compatibility_requirements/dotnet-core
code_lang: dotnet-core
code_lang_weight: 70
description: Exigences de compatibilité pour le traceur .NET
further_reading:
- link: tracing/trace_collection/dd_libraries/dotnet-core
  tag: Documentation
  text: Instrumenter votre application
- link: https://github.com/DataDog/dd-trace-dotnet/tree/master/tracer/samples
  tag: Code source
  text: Exemples d'instrumentation personnalisée
- link: https://www.datadoghq.com/blog/asp-dotnet-core-monitoring/
  tag: Blog
  text: Surveiller les applications ASP.NET Core conteneurisées
title: Exigences de compatibilité .NET et .NET Core
type: multi-code-lang
---
Le traceur Datadog .NET prend en charge tous les langages basés sur .NET (par exemple, C#, F#, Visual Basic). Il offre une [prise en charge en préversion des applications avec suppression du code inutilisé][12].

Le traceur .NET est open source. Pour plus d'informations, consultez le [dépôt du traceur .NET][1].

## Runtimes .NET et .NET Core pris en charge {#supported-net-and-net-core-runtimes}

Le traceur .NET prend en charge l'instrumentation automatique sur les versions .NET et .NET Core suivantes. Il prend également en charge le [.NET Framework][2].

| Version .NET         | Fin de vie Microsoft | Niveau de support        | Version du package      |
| -------------------- | --------------------- | -------------------- | -------------------- |
| .NET 10              | _14 novembre 2028_   | [GA](#support-ga)    | la plus récente (>= 3.31.0)   |
| .NET 9               | _10 novembre 2026_   | [GA](#support-ga)    | la plus récente (>= 3.6.0)    |
| .NET 8               | _10 novembre 2026_   | [GA](#support-ga)    | la plus récente (>= 2.42.0)   |
| .NET 7               | 14 mai 2024          | [GA](#support-ga)    | la plus récente (>= 2.20.0)   |
| .NET 6               | 12 novembre 2024     | [GA](#support-ga)    | la plus récente (>= 2.0.0)    |
| .NET 5               | 10 mai 2022          | [GA](#support-ga)    | la plus récente (>= 2.0.0)    |
| .NET Core 3.1        | 13 décembre 2022     | [GA](#support-ga)    | la plus récente               |
| .NET Core 3.0        | 3 mars 2020         | [EOL](#support-eol)  | Non recommandé      |
| .NET Core 2.2        | 23 décembre 2019     | [EOL](#support-eol)  | Non recommandé      |
| .NET Core 2.1        | 21 août 2021       | [EOL](#support-eol)  | Non recommandé      |
| .NET Core 2.0        | 1er octobre 2018       | [EOL](#support-eol)  | Non recommandé      |

Des informations supplémentaires sont disponibles dans la [politique de cycle de vie de .NET et .NET Core de Microsoft][3], [Versions du runtime .NET en fin de vie](#end-of-life-net-runtime-versions) et [politique de support du runtime .NET](#net-runtime-support-policy).

## Systèmes d'exploitation pris en charge {#supported-operating-systems}

Le traceur .NET prend en charge l'instrumentation automatique des applications .NET et .NET Core sur les systèmes d'exploitation Windows et Linux. Il prend en charge macOS uniquement pour CI Test Optimization. Des informations supplémentaires sur les systèmes d'exploitation pris en charge par .NET et .NET Core sont disponibles dans les [notes de version de .NET][19]

### Windows {#windows}

| Système d'exploitation             | Version      | Niveau de support       | Version du package       |
| -----------------------------|--------------|---------------------|-----------------------|
| Windows Server               | 2012+        | [GA](#support-ga)   | la plus récente                |
| Windows Client               | 8.1+         | [GA](#support-ga)   | la plus récente                |
| Windows Server (x86)         | Toutes les versions | [EOL](#support-eol) | < 3.0.0 (par ex. 2.48.0) |
| Windows Server               | < 2012       | [EOL](#support-eol) | < 3.0.0 (par ex. 2.48.0) |

**Remarque :** Windows Server inclut toutes les éditions et options d'installation :
- **Éditions :** Datacenter, Standard, Essentials, etc.
- **Options d'installation :** Server Core, Server with Desktop Experience, Nano Server (image de conteneur uniquement)

L'instrumentation des applications 32 bits (x86) est prise en charge sur Windows 64 bits (x64). Windows sur ARM64 n'est pas pris en charge.

### Linux {#linux}

Le traceur .NET prend en charge les distributions Linux dans la mesure du possible, sous réserve de leur compatibilité avec la version minimale de libc :

- x64 : [glibc][20] 2.17 (à partir de CentOS 7)
- arm64 : [glibc][20] 2.23 (à partir de Debian 10)
- Alpine x64 : [musl][21] 1.2.2 (à partir d'Alpine 3.14)
- Alpine arm64 : [musl][21] 1.2.4 (à partir d'Alpine 3.18)

| Système d'exploitation         | Version | Architectures | Niveau de support                         | Version du package                 |
| -------------------------|---------|---------------|---------------------------------------|---------------------------------|
| Alpine Linux (x64)       | 3.14+   |  x64          | [GA](#support-ga)                     | la plus récente (.NET 5+ uniquement, v1.27.0+) |
| Alpine Linux (arm64)     | 3.18+   |  arm64        | [GA](#support-ga)                     | la plus récente (.NET 6+ uniquement, v3.2.0+)  |
| CentOS Linux             | 7+      |  x64          | [Maintenance](#support-maintenance)   | la plus récente (fin de vie dans la v4.0.0)          |
| CentOS Stream Linux      | 8       |  x64          | [Maintenance](#support-maintenance)   | la plus récente (fin de vie dans la v4.0.0)          |
| Debian                   | 10+     |  x64, arm64   | [GA](#support-ga)                     | la plus récente                          |
| Fedora                   | 29+     |  x64          | [GA](#support-ga)                     | la plus récente                          |
| openSUSE                 | 15+     |  x64          | [GA](#support-ga)                     | la plus récente                          |
| Red Hat Enterprise Linux | 7+      |  x64          | [GA](#support-ga)                     | la plus récente                          |
| Ubuntu                   | 18.04+  |  x64, arm64   | [GA](#support-ga)                     | la plus récente                          |

### macOS {#macos}

Le traceur .NET prend en charge macOS uniquement pour CI Test Optimization.

| Système d'exploitation         | Version | Architectures | Niveau de support           | Version du package            |
| -------------------------|---------|---------------|-------------------------|----------------------------|
| macOS                    | 15.0+   |  x64, arm64   | [GA](#support-ga)       | latest                     |
| macOS                    | 14.0    |  x64, arm64   | [EOL](#support-eol)     | <= 3.57.0                  |
| macOS                    | 13.0    |  x64, arm64   | [EOL](#support-eol)     | <= 3.30.0                  |
| macOS                    | 12.0    |  x64, arm64   | [EOL](#support-eol)     | <= 3.3.1                   |
| macOS                    | 11.0    |  x64          | [EOL](#support-eol)     | < 3.0.0                    |
| macOS                    | 11.0    |  arm64        | [EOL](#support-eol)     | < 3.0.0 (Ajouté dans 2.20.0)  |

## Intégrations {#integrations}

La [dernière version du .NET Tracer][4] peut instrumenter automatiquement les bibliothèques suivantes :

| Framework ou bibliothèque            | Package NuGet                                                                                        | Nom de l'intégration     |
| ------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------- |
| ADO.NET                         | Toutes les intégrations AdoNet                                                                              | `AdoNet`             |
| Aerospike                       | `Aerospike.Client` 4.0.0+                                                                            | `Aerospike`          |
| ASP.NET Core                    | `Microsoft.AspNetCore`</br>`Microsoft.AspNetCore.App`</br>2.0+ et 3.0+                              | `AspNetCore`         |
| Azure Functions                 | `Microsoft.Azure.Webjobs` 3.0+                                                                       | `AzureFunctions`     |
| Amazon DynamoDB                 | `AWSSDK.DynamoDBv2`  3.0+                                                                            | `AwsDynamoDb`        |
| Amazon Kinesis                  | `AWSSDK.Kinesis`  3.0+                                                                               | `AwsKinesis`         |
| Amazon SNS                      | `AWSSDK.SNS`  3.0+                                                                                   | `AwsSns`             |
| Amazon SQS                      | `AWSSDK.SQS`  3.0+                                                                                   | `AwsSqs`             |
| Azure Cosmos DB                 | `Microsoft.Azure.Cosmos` 3.6.0+                                                                      | `CosmosDb`           |
| Azure Event Hubs                | `Azure.Messaging.EventHubs` 5.9.2+                                                                   | `AzureEventHubs`     |
| Azure Service Bus               | `Azure.Messaging.ServiceBus` 7.14+                                                                   | `AzureServiceBus`    |
| Couchbase                       | `CouchbaseNetClient` 2.2.8+                                                                          | `Couchbase`          |
| Elasticsearch                   | `Elasticsearch.Net` 5.3.0+                                                                           | `ElasticsearchNet`   |
| GraphQL .NET                    | `GraphQL` 2.3.0+                                                                                     | `GraphQL`            |
| gRPC                            | `Grpc.Net.Client`2.30.0+ (.NET Core 3.0+ uniquement)</br>`Grpc.Core` 2.30.0+</br>`Grpc.AspNetCore` 2.30.0+ | `Grpc`               |
| HotChocolate                    | `HotChocolate` 11.0.0+                                                                               | `HotChocolate`       |
| HttpClient / HttpMessageHandler | `System.Net.Http` 4.0+                                                                               | `HttpMessageHandler` |
| Kafka                           | `Confluent.Kafka` 1.4+                                                                               | `Kafka`              |
| IBM MQ                          | `amqmdnetstd` 9.0.0+                                                                                 | `IbmMq`              |
| MongoDB                         | `MongoDB.Driver.Core` 2.1.0+                                                                         | `MongoDb`            |
| MySql                           | `MySql.Data` 6.7.0+</br>`MySqlConnector` 0.61.0+                                                     | `MySql`              |
| Oracle                          | `Oracle.ManagedDataAccess` 4.122.0+                                                                  | `Oracle`             |
| PostgreSQL                      | `Npgsql` 4.0+                                                                                        | `Npgsql`             |
| Process                         | `System.Diagnostics.Process` 4.0+                                                                    | `Process`            |
| RabbitMQ                        | `RabbitMQ.Client` 3.6.9+ .                                                                           | `RabbitMQ`           |
| Redis (client ServiceStack)     | `ServiceStack.Redis` 4.0.48+                                                                         | `ServiceStackRedis`  |
| Redis (client StackExchange)    | `StackExchange.Redis` 1.0.187+                                                                       | `StackExchangeRedis` |
| Service Fabric Remoting         | `Microsoft.ServiceFabric.Services.Remoting` 4.0.470+                                                 | `ServiceRemoting`    |
| SQLite                          | `System.Data.Sqlite` 2.0.0+ </br>`Microsoft.Data.Sqlite` 1.0.0+                                      | `Sqlite`             |
| SQL Server                      | `System.Data` 4.0.0+</br>`System.Data.SqlClient` 4.0.0+</br>`Microsoft.Data.SqlClient` 1.0.0+        | `SqlClient`          |
| WebClient / WebRequest          | `System.Net.Requests` 4.0+                                                                           | `WebRequest`         |

**Remarque** : Redis 6.0+ prend en charge l'authentification intégrée aux commandes telles que `HELLO`, `MIGRATE` et `ACL SETUSER`.

  - **Datadog Trace Agent** : La version minimale requise et recommandée est `7.76.1` pour garantir que les paramètres d'authentification sont automatiquement masqués dans les métadonnées de trace.
  - **Datadog Lambda Extension** (environnements Serverless) : La version minimale requise est `v28.0.0`.

Vous ne trouvez pas la bibliothèque que vous recherchez ? Tout d'abord, vérifiez si la bibliothèque produit des données d'observabilité compatibles avec OpenTelemetry (consultez [Utilisation des bibliothèques d'instrumentation OpenTelemetry][13] pour plus de détails). Si ce n'est pas le cas, Datadog étend constamment sa prise en charge. [Contactez l'équipe Datadog][5] pour obtenir de l'aide.

## Versions du runtime .NET en fin de vie {#end-of-life-net-runtime-versions}

Le .NET Tracer fonctionne sur .NET Core 2.0, 2.1, 2.2, 3.0 et 3.1, ainsi que sur .NET 5 et 7, mais ces versions ont atteint leur fin de vie et ne sont plus prises en charge par Microsoft. Consultez la [politique de support de Microsoft][3] pour plus de détails. Datadog recommande d'utiliser la dernière version corrective de .NET 6 ou .NET 8. Les anciennes versions de .NET et .NET Core peuvent rencontrer les problèmes d'exécution suivants lors de l'activation de l'instrumentation automatique :

| Problème                                                                          | Versions .NET affectées                                   | Solution                                                                           | Plus d'informations                        |
|--------------------------------------------------------------------------------|----------------------------------------------------------|------------------------------------------------------------------------------------|-----------------------------------------|
| Bug du compilateur JIT sur Linux/x64                                                  | 2.0.x,</br>2.1.0-2.1.11,</br>2.2.0-2.2.5                 | Mettez à niveau .NET Core vers la dernière version corrective, ou suivez les étapes indiquées dans le ticket en lien | [DataDog/dd-trace-dotnet/issues/302][6] |
| Bug de recherche de ressources avec une locale non `en-US`                                  | 2.0.0                                                    | Mettez à niveau .NET Core vers la version 2.0.3 ou ultérieure                                                | [dotnet/runtime/issues/23938][7]        |
| Bug du compilateur JIT provoquant un plantage à l'arrêt                                     | 2.0.0-2.2.x                                              | Mettez à niveau .NET Core vers la version 3.1.0 ou ultérieure                                                | [dotnet/runtime/pull/11885][15]         |
| Bug du compilateur JIT                                                               | 2.x, 3.x, 5.x, 6.x, 7.x, 8.0.0-8.0.5                     | Mettez à niveau .NET vers la version 8.0.6 ou ultérieure                                                     | [dotnet/runtime/pull/73760][16]         |
| Bug du compilateur JIT                                                               | Toutes les versions de .NET                                     | Aucune solution de contournement actuelle                                                              | [dotnet/runtime/issues/85777][17]       |
| Bug du runtime .NET provoquant des plantages lors de l'utilisation avec les métriques du runtime | 6.0.0-6.0.10 | Mettez à niveau .NET vers la version 6.0.11 ou ultérieure, ou désactivez les métriques du runtime | [dotnet/runtime/pull/76431][18]                                                    |                                         |
| Bug du compilateur JIT provoquant des plantages                                               | 2.x, 3.x, 5.x, 6.x, 7.x, 8.x                             | Mettez à niveau .NET vers la version 9.0.0 ou ultérieure                                                     | [dotnet/runtime/pull/95653][22]         |
| Bug du compilateur JIT provoquant des plantages                                               | 2.x, 3.x, 5.x, 6.x, 7.x, 8.x, 9.x, 10.x                  | Mettez à niveau .NET vers la version 10.0.10 ou ultérieure                                                   | [dotnet/runtime/issues/127957][23]      |
| Bug du runtime .NET provoquant des plantages dans les filtres d'exception (`catch ... when`)       | 9.x, 10.x                                                | Définissez `DD_PROFILING_EXCEPTION_ENABLED=0`, ou effectuez une mise à niveau vers .NET 11 ou une version ultérieure             | [dotnet/runtime/issues/132462][24]      |

## Versions du Datadog Agent prises en charge {#supported-datadog-agent-versions}

| Version du Datadog Agent | Version du package |
|-----------------------|-----------------|
| [7.x][8]              | Dernière          |
| [6.x][8]              | Dernière          |
| [5.x][9]              | Dernière          |

## Politique de prise en charge du runtime .NET {#net-runtime-support-policy}

Le traceur .NET dépend du système d'exploitation du host, du runtime .NET, de certaines bibliothèques .NET et du Datadog Agent/de l'API. Ces systèmes logiciels tiers prennent en charge des versions spécifiques de .NET et .NET Core. Lorsque le logiciel externe ne prend plus en charge une version de .NET, le traceur .NET limite également sa prise en charge pour cette version.

### Niveaux de prise en charge {#levels-of-support}

| **Niveau**                                              | **Prise en charge fournie**                                                                                                                       |
|--------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| <span id="support-unsupported">Non pris en charge</span>      |  Aucune implémentation. [Contactez le support client pour les demandes spéciales.][10]                                                                   |
| <span id="support-beta">Preview</span>                 |  Implémentation initiale. Peut ne pas encore contenir toutes les fonctionnalités. Prise en charge des nouvelles fonctionnalités ainsi que des correctifs de bugs et de sécurité assurée dans la mesure du possible. |
| <span id="support-ga">Disponibilité générale (GA)</span> |  Implémentation complète de toutes les fonctionnalités. Prise en charge complète des nouvelles fonctionnalités ainsi que des correctifs de bugs et de sécurité.                                                 |
| <span id="support-maintenance">Maintenance</span>      |  Implémentation complète des fonctionnalités existantes. Ne reçoit pas de nouvelles fonctionnalités. Prise en charge des correctifs de bugs et de sécurité uniquement.                           |
| <span id="support-eol">Fin de vie (EOL)</span>        |  Aucune prise en charge.                                                                                                                               |

### Gestion des versions des packages {#package-versioning}

Le traceur .NET suit la [gestion sémantique des versions][11].
Les mises à jour de version impliquent les changements suivants concernant la prise en charge du runtime :

  - **Les mises à jour de version majeure** (par exemple de `1.0.0` à `2.0.0`) peuvent faire passer le niveau de prise en charge de tout runtime de [Preview](#support-beta)/[GA](#support-ga) à [Maintenance](#support-maintenance)/[EOL](#support-eol).
  - **Les mises à jour de version mineure** (par exemple de `1.0.0` à `1.1.0`) ne réduiront pas le niveau de prise en charge d'un runtime, mais peuvent permettre d'en prendre un nouveau en charge.
  - **Les mises à jour de version corrective** (par exemple de `1.0.0` à `1.0.1`) ne modifieront la prise en charge d'aucun runtime.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-dotnet
[2]: /fr/tracing/compatibility_requirements/dotnet-framework/
[3]: https://dotnet.microsoft.com/platform/support/policy/dotnet-core
[4]: https://github.com/DataDog/dd-trace-dotnet/releases/latest
[5]: /fr/help/
[6]: https://github.com/DataDog/dd-trace-dotnet/issues/302#issuecomment-603269367
[7]: https://github.com/dotnet/runtime/issues/23938
[8]: /fr/agent/basic_agent_usage/?tab=agentv6v7
[9]: /fr/agent/basic_agent_usage/?tab=agentv5
[10]: https://www.datadoghq.com/support/
[11]: https://semver.org/
[12]: https://www.nuget.org/packages/Datadog.Trace.Trimming/
[13]: /fr/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/?tab=net
[15]: https://github.com/dotnet/runtime/pull/73760
[16]: https://github.com/dotnet/runtime/issues/11885
[17]: https://github.com/dotnet/runtime/issues/85777
[18]: https://github.com/dotnet/runtime/pull/76431
[19]: https://github.com/dotnet/core/tree/main/release-notes
[20]: https://www.gnu.org/software/libc/
[21]: https://musl.libc.org/
[22]: https://github.com/dotnet/runtime/issues/95653
[23]: https://github.com/dotnet/runtime/issues/127957
[24]: https://github.com/dotnet/runtime/issues/132462
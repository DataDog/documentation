---
further_reading:
- link: /integrations/azure_app_services/
  tag: Documentation
  text: Azure App Service
- link: /integrations/azure_app_service_environment/
  tag: Documentation
  text: Environnement Azure App Service
title: Instrumenter Azure App Service avec serverless-init - Containers Linux
---
## Présentation {#overview}

<div class="alert alert-info">Pour instrumenter vos conteneurs Azure App Service avec un sidecar (recommandé), consultez <a href="/serverless/azure_app_services/azure_app_services_container">Instrumenter Azure App Service</a>.</div>

Cette méthode d'instrumentation utilise `serverless-init` et fournit les capacités de surveillance supplémentaires suivantes pour les charges de travail Azure App Service Linux conteneurisées :

- Traçage APM entièrement distribué grâce à l'instrumentation automatique.
- Vues personnalisées des services et des traces APM affichant les métriques et les métadonnées pertinentes d'Azure App Service.
- Prise en charge de l'instrumentation APM manuelle pour personnaliser les spans.
- `Trace_ID` injection dans les logs d'application.
- Prise en charge de la soumission de métriques personnalisées à l'aide de DogStatsD.
- [Métriques améliorées][18] se distinguant par l'espace de noms `azure.app_services.enhanced.*`.

### Prérequis {#prerequisites}

Assurez-vous de disposer d'une [clé d'API Datadog][6] et d'utiliser un langage de programmation [pris en charge par un SDK Datadog][2].

## Instrumentez votre application {#instrument-your-application}

### Dockerfile {#dockerfile}

Datadog publie de nouvelles versions de l'image de conteneur serverless-init sur l'Azure Container Registry (ACR). Utilisez ACR pour les charges de travail Azure. Docker Hub est disponible en tant que solution de secours :

| Registre | Image |
| ---- | ---- |
| Azure Container Registry (recommandé) | `datadoghq.azurecr.io/serverless-init` |
| Docker Hub (solution de secours) | `datadog/serverless-init` |

Les images sont taguées selon le versionnage sémantique, chaque nouvelle version recevant trois tags pertinents :

* `1`, `1-alpine` : utilisez-les pour suivre les dernières versions mineures, sans changements cassants
* `1.x.x`, `1.x.x-alpine` : utilisez-les pour fixer une version précise de la bibliothèque
* `latest`, `latest-alpine` : utilisez-les pour suivre la dernière version publiée, qui peut inclure des changements cassants

{{< programming-lang-wrapper langs="nodejs,python,java,go,dotnet,ruby,php" >}}
{{< programming-lang lang="nodejs" >}}

{{% svl-init-nodejs %}}

{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

{{% svl-init-python %}}

{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

{{% svl-init-java %}}

{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

{{% svl-init-go %}}

{{< /programming-lang >}}
{{< programming-lang lang="dotnet" >}}

{{% svl-init-dotnet %}}

{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

{{% svl-init-ruby %}}

{{< /programming-lang >}}
{{< programming-lang lang="php" >}}

{{% svl-init-php %}}

{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

### 2. Configurer votre application {#2-configure-your-application}

Une fois le conteneur généré et envoyé vers votre registre, la dernière étape consiste à définir les variables d'environnement requises pour le Datadog Agent :
- `DD_API_KEY` : clé d'API Datadog, utilisée pour envoyer des données à votre compte Datadog. Elle doit être configurée en tant qu'[Azure Secret][7] pour des raisons de confidentialité et de sécurité.
- `DD_SITE` : endpoint et site Datadog. Sélectionnez votre site sur le côté droit de cette page. Votre site est : {{< region-param key="dd_site" code="true" >}}.
- `DD_TRACE_ENABLED` : définissez sur `true` pour activer le traçage.

Pour découvrir d'autres variables d'environnement et leur fonction, consultez [Configurations supplémentaires](#additional-configurations).

### 3. Résultats {#3-results}

Une fois le déploiement terminé, vos métriques et traces sont envoyées à Datadog. Dans Datadog, accédez à {{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Serverless{{< /ui >}} pour consulter vos métriques et traces serverless.

## Déploiement {#deployment}

{{% aas-workflow-linux %}}

## Configurations supplémentaires {#additional-configurations}

- **Traçage avancé :** Le Datadog Agent fournit déjà un traçage de base pour les frameworks courants. Suivez le [guide de traçage avancé][2] pour plus d'informations.

- **Logs :** Si vous utilisez l'[intégration Azure][1], vos logs sont déjà collectés. Vous pouvez également définir la variable d'environnement `DD_LOGS_ENABLED` sur `true` pour capturer les logs d'application directement via l'instrumentation serverless.

- **Custom Metrics :** Vous pouvez soumettre des Custom Metrics à l'aide d'un [client DogStatsD][3]. Pour surveiller Cloud Run et d'autres applications serverless, utilisez des métriques de [distribution][8]. Les distributions fournissent des agrégations `avg`, `sum`, `max`, `min` et `count` par défaut. Sur la page {{< ui >}}Metrics Catalog{{< /ui >}}, vous pouvez activer les agrégations de centiles (p50, p75, p90, p95, p99) et également gérer les tags. Pour surveiller une distribution pour un type de métrique jauge, utilisez `avg` pour les [agrégations temporelles et spatiales][9]. Pour surveiller une distribution pour un type de métrique de comptage, utilisez `sum` pour les agrégations temporelles et spatiales.

- **Échantillonnage des traces :** Pour gérer le taux d'échantillonnage des requêtes tracées APM pour les applications serverless, définissez la variable d'environnement DD_TRACE_SAMPLE_RATE sur la fonction à une valeur comprise entre 0,000 (aucun traçage des requêtes Container App) et 1,000 (traçage de toutes les requêtes Container App).

Les métriques sont calculées sur la base de 100 % du trafic de l'application et restent précises indépendamment de toute configuration d'échantillonnage.

### Variables d'environnement {#environment-variables}

| Variable | Description |
| -------- | ----------- |
|`DD_API_KEY`| [Clé d'API Datadog][6] - **Requise**|
| `DD_SITE` | [Site Datadog][4] - **Requis** |
| `DD_LOGS_ENABLED` | Si défini sur true, envoie les logs (stdout et stderr) à Datadog. La valeur par défaut est false. |
| `DD_LOGS_INJECTION`| Enrichissez tous les logs avec des données de trace pour les loggers pris en charge en [Java][10], [Node.js][11], [.NET][12] et [PHP][13]. Consultez la documentation supplémentaire pour [Python][14], [Go][15] et [Ruby][16]. |
| `DD_TRACE_SAMPLE_RATE`|  Contrôle le taux d'échantillonnage de l'ingestion de traces entre `0.0` et `1.0`.|
| `DD_SERVICE`      | Consultez [Unified Service Tagging][5].                                       |
| `DD_VERSION`      | Consultez [Unified Service Tagging][5].                                       |
| `DD_ENV`          | Consultez [Unified Service Tagging][5].                                       |
| `DD_SOURCE`       | Consultez [Unified Service Tagging][5].                                       |
| `DD_TAGS`         | Consultez [Unified Service Tagging][5].                                       |

## Dépannage {#troubleshooting}

Si vous ne recevez pas les traces ou les données de métriques personnalisées comme prévu, activez {{< ui >}}App Service logs{{< /ui >}} pour recevoir les logs de débogage.

{{< img src="serverless/azure_app_service/app-service-logs.png" style="width:100%;" >}}

Partagez le contenu de {{< ui >}}Log stream{{< /ui >}} avec [Datadog Support][17].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /fr/integrations/azure/#log-collection
[2]: /fr/tracing/trace_collection/library_config
[3]: /fr/metrics/custom_metrics/dogstatsd_metrics_submission/
[4]: /fr/getting_started/site/
[5]: /fr/getting_started/tagging/unified_service_tagging/
[6]: /fr/account_management/api-app-keys/
[7]: https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets
[8]: /fr/metrics/distributions/
[9]: /fr/metrics/#time-and-space-aggregation
[10]: /fr/tracing/other_telemetry/connect_logs_and_traces/java/?tab=log4j2
[11]: /fr/tracing/other_telemetry/connect_logs_and_traces/nodejs
[12]: /fr/tracing/other_telemetry/connect_logs_and_traces/dotnet?tab=serilog
[13]: /fr/tracing/other_telemetry/connect_logs_and_traces/php
[14]: /fr/tracing/other_telemetry/connect_logs_and_traces/python
[15]: /fr/tracing/other_telemetry/connect_logs_and_traces/go
[16]: /fr/tracing/other_telemetry/connect_logs_and_traces/ruby
[17]: /fr/help
[18]: /fr/integrations/azure-app-services/#metrics
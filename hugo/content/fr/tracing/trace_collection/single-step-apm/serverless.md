---
code_lang: serverless
code_lang_weight: 40
further_reading:
- link: /tracing/trace_collection/single-step-apm/compatibility/
  tag: Documentation
  text: Compatibilité de l'instrumentation en une seule étape
- link: /tracing/metrics/runtime_metrics/
  tag: Documentation
  text: Activer les métriques d'exécution
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentation
  text: Unified Service Tagging
title: Instrumentation APM en une seule étape sur Serverless
type: multi-code-lang
---
## Présentation {#overview}

<div class="alert alert-info">L'instrumentation en une seule étape pour les plateformes serverless est en Preview.</div>

Sur les plateformes serverless prises en charge, l'instrumentation en une seule étape (SSI) utilise la Datadog CLI, Terraform ou AWS CDK pour ajouter le sidecar du Datadog Agent et installer le SDK Datadog. Vous n'avez pas besoin de modifier le code de l'application ou de reconstruire les images de conteneur.

{{< skill-callout
    title="Configurer APM avec un agent"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## Activez APM sur vos applications {#enable-apm-on-your-applications}

<div class="alert alert-info">Avant de continuer, confirmez que votre environnement est compatible en consultant le <a href="/tracing/trace_collection/single-step-apm/compatibility/?tab=serverless">guide de compatibilité SSI</a>.</div>

Sélectionnez votre plateforme serverless pour obtenir les instructions de configuration :

{{< tabs >}}
{{% tab "Amazon ECS Fargate" %}}

### Datadog CLI {#datadog-cli}

Stockez votre [clé d'API Datadog][101] dans AWS Secrets Manager, puis exécutez la [Datadog CLI][102] depuis [AWS CloudShell][106] ou un shell local avec des identifiants AWS :

```shell
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest ecs-fargate instrument \
  --task-definition <TASK_DEFINITION> \
  --region <AWS_REGION> \
  --api-key-secret-arn <SECRET_ARN> \
  --tracing inject \
  --language <LANGUAGE>
```

Définissez `DD_SITE` sur {{< region-param key="dd_site" code="true" >}} (par défaut `datadoghq.com`). Transmettez `--ecs-service <SERVICE_NAME>` et `--cluster <CLUSTER_NAME>` pour déployer la nouvelle révision de définition de tâche sur votre service. Omettez `--language` pour activer la détection automatique multilingue.

### Terraform {#terraform}

Utilisez le [module Terraform Datadog ECS Fargate][103] (`v1.3.0` ou une version ultérieure) avec `dd_apm` et `dd_apm_instrumentation`. Définissez `dd_site` sur {{< region-param key="dd_site" code="true" >}}:

```hcl
module "ecs_fargate_task" {
  source  = "DataDog/ecs-datadog/aws//modules/ecs_fargate"
  version = "~> 1.3"

  dd_api_key = var.dd_api_key
  dd_site    = "<DATADOG_SITE>"
  dd_apm = {
    enabled = true
  }
  dd_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  family                = "<TASK_FAMILY>"
  container_definitions = jsonencode([/* ... */])
}
```

### AWS CDK {#aws-cdk}

Utilisez [`datadog-cdk-constructs-v2`][104] (`v5.3.0` ou une version ultérieure) avec `apmInstrumentation`. Définissez `site` sur {{< region-param key="dd_site" code="true" >}}:

```typescript
import { ContainerImage } from "aws-cdk-lib/aws-ecs";
import { DatadogECSFargate, TracerLanguage } from "datadog-cdk-constructs-v2";

const ecsDatadog = new DatadogECSFargate({
  apiKeySecret: secret,
  site: "<DATADOG_SITE>",
});

const taskDefinition = ecsDatadog.fargateTaskDefinition(
  this,
  "DatadogTask",
  { /* FargateTaskDefinitionProps */ },
  {
    apm: { isEnabled: true },
    apmInstrumentation: {
      language: TracerLanguage.NODEJS, // JAVA, NODEJS, DOTNET, PYTHON, RUBY, or PHP
    },
  },
);

taskDefinition.addContainer("app", {
  image: ContainerImage.fromRegistry("<CONTAINER_IMAGE>"),
});
```

Pour une configuration complète, les autorisations IAM, la collecte de logs et les options de configuration, consultez la [documentation Amazon ECS sur AWS Fargate][105].

[101]: https://app.datadoghq.com/organization-settings/api-keys
[102]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-ecs-fargate
[103]: https://registry.terraform.io/modules/DataDog/ecs-datadog/aws/latest/submodules/ecs_fargate
[104]: https://github.com/DataDog/datadog-cdk-constructs/tree/main/src/ecs/fargate
[105]: /fr/integrations/ecs_fargate/
[106]: https://console.aws.amazon.com/cloudshell/home

{{% /tab %}}

{{% tab "Google Cloud Run" %}}

### Datadog CLI {#datadog-cli-1}

Après avoir déployé votre service Cloud Run, exécutez la [Datadog CLI][201] depuis [Google Cloud Shell][205] ou un shell local avec des identifiants GCP :

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest cloud-run instrument \
  -p <GCP_PROJECT> \
  -r <GCP_REGION> \
  -s <SERVICE_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

Définissez `DD_SITE` sur {{< region-param key="dd_site" code="true" >}} (par défaut `datadoghq.com`). Omettez `--language` pour activer la détection automatique multilingue.

### Terraform {#terraform-1}

Utilisez le [module Terraform Datadog Cloud Run][202] (`v2.3.0` ou version ultérieure) avec `datadog_apm_instrumentation`. Définissez `datadog_site` sur {{< region-param key="dd_site" code="true" >}}:

```hcl
module "cloud_run_service" {
  source  = "DataDog/cloud-run-datadog/google"
  version = "~> 2.3"

  name     = "<SERVICE_NAME>"
  location = "<GCP_REGION>"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    containers = [{
      image = "<CONTAINER_IMAGE>"
      ports = {
        container_port = 8080 // Replace with your application's port
      }
    }]
  }
}
```

Par défaut, la SSI sur Cloud Run copie le traceur dans un volume en mémoire, ce qui ajoute une surcharge de mémoire par instance et un délai de démarrage à froid. Pour utiliser un volume de disque éphémère de 10 GiB à la place, définissez `--tracer-volume-medium disk` dans l'interface de ligne de commande ou `volume_medium = "DISK"` dans `datadog_apm_instrumentation`. Les volumes de disque éphémère nécessitent l'environnement d'exécution de 2e génération et la phase de lancement `BETA`.

Pour une configuration complète, les prérequis et les détails par langage, consultez la [documentation sur l'instrumentation sidecar de Google Cloud Run][203] et la [documentation sur les fonctions Cloud Run][204].

[201]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run
[202]: https://registry.terraform.io/modules/DataDog/cloud-run-datadog/google/latest
[203]: /fr/serverless/google_cloud_run/containers/sidecar/
[204]: /fr/serverless/google_cloud_run/functions/
[205]: https://shell.cloud.google.com/

{{% /tab %}}

{{% tab "Azure Container Apps" %}}

### Datadog CLI {#datadog-cli-2}

Exécutez la [Datadog CLI][301] depuis [Azure Cloud Shell][304] ou un shell local authentifié avec Azure (par exemple, après `az login`) :

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest container-app instrument \
  --subscription-id <SUBSCRIPTION_ID> \
  --resource-group <RESOURCE_GROUP> \
  --name <CONTAINER_APP_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

Définissez `DD_SITE` sur {{< region-param key="dd_site" code="true" >}} (par défaut `datadoghq.com`). Omettez `--language` pour activer la détection automatique multilingue.

### Terraform {#terraform-2}

Utilisez le [module Terraform Datadog Azure Container Apps][302] (`v1.3.0` ou version ultérieure) avec `datadog_apm_instrumentation`. Définissez `datadog_site` sur {{< region-param key="dd_site" code="true" >}}:

```hcl
module "container_app" {
  source  = "DataDog/container-app-datadog/azurerm"
  version = "~> 1.3"

  name                         = "<CONTAINER_APP_NAME>"
  resource_group_name          = "<RESOURCE_GROUP>"
  container_app_environment_id = azurerm_container_app_environment.example.id
  revision_mode                = "Single"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    container = [{
      name   = "main"
      image  = "<CONTAINER_IMAGE>"
      cpu    = 0.5
      memory = "1Gi"
    }]
  }
}
```

L'instrumentation automatique peut augmenter les délais de démarrage à froid lorsque votre Container App réduit son nombre d'instances à zéro. Pour obtenir les étapes complètes de configuration et d'intégration à Azure, consultez la [documentation Azure Container Apps][303].

[301]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app
[302]: https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest
[303]: /fr/serverless/azure_container_apps/
[304]: https://portal.azure.com/#cloudshell/

{{% /tab %}}

{{% tab "Azure App Service (Linux Code)" %}}

Utilisez la Datadog CLI pour configurer SSI sur Azure App Service. Terraform et Bicep ne sont pas pris en charge.

Exécutez la [Datadog CLI][401] depuis [Azure Cloud Shell][403] ou un shell local authentifié auprès d'Azure (par exemple, après `az login`) :

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest aas instrument \
  -s <SUBSCRIPTION_ID> \
  -g <RESOURCE_GROUP> \
  -n <APP_SERVICE_NAME> \
  --apm-enabled
```

Définissez `DD_SITE` sur {{< region-param key="dd_site" code="true" >}} (par défaut `datadoghq.com`). La Datadog CLI détecte la pile d'exécution configurée de votre application Web (`linuxFxVersion`) et installe le SDK Datadog correspondant via le site SCM (Kudu) de l'application. L'instrumentation persiste après les déploiements de code.

L'instrumentation automatique peut augmenter les temps de déploiement sur Azure App Service. Pour obtenir la configuration complète, les prérequis et les instructions d'instrumentation manuelle, consultez la [documentation Azure App Service - Linux Code][402].

[401]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-aas
[402]: /fr/serverless/azure_app_service/linux_code/
[403]: https://portal.azure.com/#cloudshell/

{{% /tab %}}
{{< /tabs >}}

### Injection monolangue et multilangue {#single-language-and-multi-language-injection}

Sur les plateformes de conteneurs (Amazon ECS Fargate, Google Cloud Run et Azure Container Apps), un conteneur `datadog-tracer` copie le SDK dans un volume partagé avant le démarrage de votre application :

- **Injection monolangue (recommandée)** : spécifiez le langage avec `--language` dans la Datadog CLI, `language` dans Terraform ou `TracerLanguage` dans AWS CDK. L'injection monolangue copie l'image du traceur d'un seul langage pour réduire la latence de démarrage et la surcharge mémoire. L'injection monolangue vous permet également de fixer la version du traceur (`--tracer-version`, `tracer_version` ou `tracerVersion`) ou de sélectionner `musl` pour les images basées sur Alpine (`--tracer-libc`, `tracer_libc` ou `tracerLibc`).
- **Détection automatique multilangue (Datadog CLI uniquement)** : omettez `--language` avec `--tracing inject` pour copier une image de traceur composite qui détecte l'environnement d'exécution au démarrage. La détection automatique évite de spécifier un langage par service, au prix d'une image plus volumineuse, d'une surcharge mémoire plus élevée et de démarrages à froid plus lents.

Go n'est pas pris en charge pour SSI sur les plateformes serverless. Installez plutôt `dd-trace-go` dans l'image de votre application.

## Vérifiez l'installation {#verify-the-installation}

1. Confirmez que votre définition de tâche, votre révision ou votre application Web mise à jour est déployée et en cours d'exécution.
1. Envoyez du trafic vers votre application.
1. Confirmez que votre service et vos traces apparaissent sur la [page APM Services][1].

## Configurez les tags de service unifiés {#configure-unified-service-tags}

Les Unified Service Tags (UST) corrèlent les traces, les métriques et les logs dans Datadog. Définissez `service`, `env` et `version` avec votre outil d'instrumentation (`--service` ou `--service-tag`, `--env` et `--version` dans la Datadog CLI, ou les paramètres Terraform et AWS CDK équivalents). Consultez [Unified Service Tagging][2].

## Activer les produits et fonctionnalités dépendants du SDK {#enable-sdk-dependent-products-and-features}

Une fois que SSI a chargé le SDK Datadog, activez des produits supplémentaires dépendants du SDK en définissant des variables d'environnement sur votre conteneur d'application ou votre Web App :

{{< ssi-products >}}

## Supprimer l'instrumentation APM en une étape {#remove-single-step-apm-instrumentation}

Pour supprimer à la fois l'instrumentation APM en une étape et le sidecar du Datadog Agent :
- **Datadog CLI** : exécutez la commande `uninstrument` correspondante (`ecs-fargate uninstrument`, `cloud-run uninstrument`, `container-app uninstrument` ou `aas uninstrument`) avec les mêmes spécificateurs de cible.
- **Terraform ou AWS CDK** : remplacez le module ou le construct Datadog par la ressource cloud sous-jacente et redéployez.

## Passer à l'instrumentation SDK manuelle {#switch-to-manual-sdk-instrumentation}

Pour les configurations avancées telles que [l'instrumentation personnalisée][4] ou pour réduire la surcharge au démarrage, désactivez l'injection automatique du SDK et [installez le SDK Datadog manuellement][5]. Le sidecar du Datadog Agent reste en place et continue de recevoir les traces de votre application. Pour désactiver l'injection du SDK :

| Plateforme | Datadog CLI | Terraform ou AWS CDK |
| --- | --- | --- |
| **Amazon ECS Fargate** | Relancez `ecs-fargate instrument` sans `--tracing inject` (ou avec `--tracing manual`) et déployez la nouvelle révision | Supprimez `dd_apm_instrumentation` (Terraform) ou `apmInstrumentation` (CDK) et redéployez |
| **Google Cloud Run** | Relancez `cloud-run instrument` avec `--tracing manual` | Supprimez `datadog_apm_instrumentation` et exécutez `terraform apply` |
| **Azure Container Apps** | Relancez `container-app instrument` avec `--tracing manual` | Supprimez `datadog_apm_instrumentation` et exécutez `terraform apply` |
| **Azure App Service (Linux Code)** | Relancez `aas instrument` sans `--apm-enabled` | Non applicable |

## Dépannage {#troubleshooting}

Si les traces n'apparaissent pas au bout de quelques minutes :
- Sur les plateformes de conteneurs, inspectez les logs du `datadog-tracer` et du conteneur sidecar Datadog Agent pour détecter des erreurs de copie ou de démarrage.
- Sur Azure App Service (Linux Code), vérifiez que le site SCM (Kudu) de l'application est accessible et consultez les logs de l'application.
- Consultez le [guide de dépannage SSI][3].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/apm/services
[2]: /fr/getting_started/tagging/unified_service_tagging/
[3]: /fr/tracing/trace_collection/single-step-apm/troubleshooting/
[4]: /fr/tracing/trace_collection/custom_instrumentation/
[5]: /fr/tracing/trace_collection/dd_libraries/
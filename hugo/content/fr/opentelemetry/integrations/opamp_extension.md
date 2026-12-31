---
description: Utilisez l'extension OpenTelemetry OpAMP pour afficher la configuration
  et l'état de santé du collecteur OpenTelemetry en amont dans Fleet Automation.
further_reading:
- link: /opentelemetry/integrations/datadog_extension/
  tag: Documentation
  text: Datadog Extension
- link: /opentelemetry/integrations/collector_health_metrics/
  tag: Documentation
  text: Métriques de santé de Collector
- link: /opentelemetry/fleet_automation/
  tag: Documentation
  text: Fleet Automation pour les collecteurs OpenTelemetry
- link: https://opentelemetry.io/docs/specs/opamp/
  tag: Site externe
  text: Spécification de l'Open Agent Management Protocol (OpAMP)
site_support_id: opamp_extension
title: Extension OpAMP
---
{{< callout header="faux" btn_hidden="true" >}}
L'extension OpAMP est en Preview.
{{< /callout >}}

## Présentation {#overview}

L'[extension OpenTelemetry OpAMP][1] utilise l'[Open Agent Management Protocol (OpAMP)][2] pour connecter un collecteur OpenTelemetry (OTel) en amont à Datadog. Le collecteur signale sa configuration, son état de santé et ses composants disponibles, que vous pouvez consulter dans [Fleet Automation][3].

L'extension OpAMP est une alternative à la [Datadog Extension][4], qui est la méthode recommandée pour connecter les collecteurs en amont à Fleet Automation. L'extension OpAMP ne prend pas en charge la configuration à distance du collecteur.

L'extension OpAMP fait partie d'OpenTelemetry Collector Contrib. Elle est incluse dans les distributions contrib et k8s du collecteur OpenTelemetry en amont, et vous pouvez l'ajouter à des [compilations personnalisées][6]. Le niveau de stabilité en amont de l'extension est alpha.

<div class="alert alert-info">Si vous utilisez le <a href="/opentelemetry/setup/agent/#agents-collector">collecteur de l'Agent</a> ou le <a href="/opentelemetry/setup/ddot_collector/">collecteur DDOT</a>, vous n'avez pas besoin de l'extension OpAMP. Tous deux se connectent à Fleet Automation sans configuration supplémentaire.</div>

## Configuration {#setup}

L'extension OpAMP nécessite OpenTelemetry Collector Contrib v0.154.0 ou une version ultérieure.

### 1. Ajoutez l'extension OpAMP à la configuration de votre collecteur {#1-add-the-opamp-extension-to-your-collector-configuration}

Ajoutez l'extension `opamp` et listez-la sous `service.extensions` :

```yaml
extensions:
  opamp:
    server:
      http:
        endpoint: ${env:DD_OPAMP_ENDPOINT}
        headers:
          DD-API-KEY: ${env:DD_API_KEY}

service:
  extensions: [opamp]
```

Définissez les variables d'environnement suivantes :

- `DD_OPAMP_ENDPOINT` : l'endpoint OpAMP Datadog pour votre [site Datadog][10].
- `DD_API_KEY` : votre [clé d'API Datadog][7].

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Définissez `DD_OPAMP_ENDPOINT` sur l'endpoint OpAMP pour votre site Datadog : {{< region-param key="opamp_endpoint" code="true" >}}.
{{< /site-region >}}

Les fonctionnalités `reports_health`, `reports_effective_config` et `reports_available_components` de l'extension sont activées par défaut. Ne les désactivez pas. Fleet Automation les utilise comme suit :

| Fonctionnalité | Utilisée pour | Si vous la désactivez |
|---|---|---|
| `reports_health` | État de santé du collecteur dans Fleet Automation | Fleet Automation n'affiche pas l'état de santé du collecteur. |
| `reports_effective_config` | Configuration du collecteur et recommandations basées sur celle-ci | Les recommandations qui dépendent de la configuration n'apparaissent pas. |
| `reports_available_components` | Recommandations basées sur les composants et les versions du collecteur | Les recommandations qui dépendent des composants n'apparaissent pas. |

### 2. (Facultatif) Identifiez les collecteurs individuellement {#2-optional-identify-individual-collectors}

Fleet Automation identifie chaque collecteur grâce à son OpAMP `instance_uid`. Si vous ne définissez pas `instance_uid`, l'extension en génère un nouveau à chaque démarrage du collecteur. Après chaque déploiement, Fleet Automation répertorie les collecteurs qui ne sont plus en cours d'exécution, et leur état de santé indique qu'ils ne communiquent plus.

Pour réduire ce bruit et faciliter l'identification des collecteurs individuels :

- Taguez vos collecteurs sous `service.telemetry.resource` et définissez `include_resource_attributes` afin que l'extension OpAMP envoie les tags à Fleet Automation :

  ```yaml
  extensions:
    opamp:
      agent_description:
        include_resource_attributes: true

  service:
    telemetry:
      resource:
        deployment.environment.name: production
        k8s.cluster.name: <CLUSTER_NAME>
  ```

- Attribuez à chaque collecteur un ID d'instance persistant avec l'[OpAMP Supervisor][12], qui génère et stocke l'ID. Sur Kubernetes, cela nécessite une image personnalisée incluant à la fois le superviseur et le collecteur, ainsi qu'un stockage persistant pour l'ID. Pour les collecteurs passerelles, vous pouvez laisser `instance_uid` non défini.

### 3. Envoyer la télémétrie interne du collecteur {#3-send-the-collectors-internal-telemetry}

Envoyez les métriques internes du collecteur à Datadog pour surveiller l'état de santé du collecteur et le débit du pipeline. Vous pouvez les envoyer directement à l'endpoint d'ingestion des métriques OTLP ou les collecter avec le récepteur Prometheus. Pour les deux configurations, consultez [Métriques d'état de santé du collecteur][8].

## Exemple de configuration de l'extension OpAMP {#opamp-extension-configuration-example}

L'exemple suivant combine l'extension OpAMP avec la télémétrie interne envoyée à l'[endpoint d'ingestion des métriques OTLP de Datadog][9]. Fusionnez-le dans votre configuration de collecteur existante, qui définit vos récepteurs, exportateurs et pipelines :

```yaml
extensions:
  opamp:
    server:
      http:
        endpoint: ${env:DD_OPAMP_ENDPOINT}
        headers:
          DD-API-KEY: ${env:DD_API_KEY}

service:
  extensions: [opamp]
  telemetry:
    metrics:
      readers:
        - periodic:
            interval: 10000
            exporter:
              otlp:
                protocol: http/protobuf
                endpoint: ${env:DD_OTLP_METRICS_ENDPOINT}
                temporality_preference: delta
                headers:
                  - name: dd-api-key
                    value: ${env:DD_API_KEY}
```

Définissez `DD_OTLP_METRICS_ENDPOINT` sur l'endpoint d'ingestion des métriques OTLP de votre [site Datadog][10] : {{< region-param key="otlp_metrics_endpoint" code="true" >}}. Cette configuration ignore les processeurs de pipeline. Pour ajouter des tags de host et d'environnement, consultez [Métriques d'état de santé du collecteur][8].

## Afficher le collecteur dans Fleet Automation {#view-the-collector-in-fleet-automation}

1. Accédez à [Fleet Automation][11].
1. Filtrez pour les collecteurs OTel.
1. Sélectionnez un collecteur pour ouvrir son panneau de détails.
1. Cliquez sur l'onglet {{< ui >}}Configuration{{< /ui >}} pour afficher la configuration du collecteur.

Pour savoir quelles fonctionnalités de Fleet Automation chaque type de collecteur prend en charge, consultez [Fleet Automation pour les collecteurs OpenTelemetry][3].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/extension/opampextension
[2]: https://opentelemetry.io/docs/specs/opamp/
[3]: /fr/opentelemetry/fleet_automation/
[4]: /fr/opentelemetry/integrations/datadog_extension/
[6]: https://opentelemetry.io/docs/collector/custom-collector/
[7]: https://app.datadoghq.com/organization-settings/api-keys
[8]: /fr/opentelemetry/integrations/collector_health_metrics/
[9]: /fr/opentelemetry/setup/otlp_ingest/metrics/
[10]: /fr/getting_started/site
[11]: https://app.datadoghq.com/fleet
[12]: https://opentelemetry.io/docs/collector/management/
---
aliases:
- /fr/opentelemetry/guide/migrate_operation_names/
- /fr/opentelemetry/guide/migrate/migrate_operation_names/
further_reading:
- link: /opentelemetry/schema_semantics/
  tag: Documentation
  text: Mappage des conventions Datadog et OpenTelemetry
title: Migrez vers les nouveaux mappages de noms d'opération
---
## Présentation {#overview}

Lorsque vous utilisez des SDK OpenTelemetry en amont avec Datadog, vous pouvez constater des noms d'opération peu clairs ou longs dans vos traces, et certaines traces peuvent ne pas apparaître dans vos pages de service. Cela se produit en raison de l'absence de mappages entre les informations du SDK OpenTelemetry et les noms d'opération de Datadog APM, qui sont des attributs de span classant les [points d'entrée dans un service][1].

Datadog a introduit une nouvelle logique pour générer les noms d'opération pour les traces OpenTelemetry, contrôlée par l'indicateur de fonctionnalité `enable_operation_and_resource_name_logic_v2`. Cette nouvelle logique améliore la visibilité des traces dans les pages de service APM et normalise la dénomination des opérations selon les règles décrites ci-dessous.

<div class="alert alert-warning">
<strong>Changement majeur :</strong> Lorsque cette nouvelle logique est active (soit par activation volontaire, soit par défaut à l'avenir), il s'agit d'un changement majeur pour les moniteurs ou les dashboards qui font référence aux noms d'opération basés sur les anciennes conventions. Vous devez mettre à jour vos moniteurs et dashboards pour utiliser les nouvelles conventions de dénomination décrites dans <a href="#new-mapping-logic">Nouvelle logique de mappage</a>. Si vous ne pouvez pas encore les mettre à jour, vous pouvez <a href="#disabling-the-new-logic-opt-out">désactiver cette option</a>.
</div>

## Planning de déploiement par défaut {#default-rollout-schedule}

L'indicateur de fonctionnalité `enable_operation_and_resource_name_logic_v2` contrôle cette nouvelle logique. Il est activé par défaut à partir des versions suivantes :

- **Collecteur de l'Agent** : Datadog Agent v7.65+
- **Collecteur OpenTelemetry en amont** : v0.126.0+
- **Endpoint OTLP du Datadog Agent** : Datadog Agent v7.66+

Si vous utilisez une version antérieure et souhaitez utiliser la nouvelle logique sans effectuer de mise à niveau, vous pouvez [activer explicitement la nouvelle logique](#enabling-the-new-logic-opt-in).

## Nouvelle logique de mappage {#new-mapping-logic}

Lorsque l'indicateur de fonctionnalité `enable_operation_and_resource_name_logic_v2` est actif, le tableau suivant montre comment les noms d'opération sont déterminés en fonction des attributs et du type de span. Le système traite les conditions de haut en bas et utilise la première règle correspondante.

Par exemple, avec la nouvelle logique active, un span précédemment nommé `go.opentelemetry.io_contrib_instrumentation_net_http_otelhttp.server` est désormais nommé `http.server.request`.

| Condition sur les attributs de span                         | Type de span                       | Nom de l'opération résultante      |
|-------------------------------------------------------|---------------------------------|-------------------------------|
| `operation.name` est défini                               | Tout                             | Valeur de `operation.name`     |
| `http.request.method` ou `http.method` est défini         | Server                          | `http.server.request`         |
| `http.request.method` ou `http.method` est défini         | Client                          | `http.client.request`         |
| `db.system` est défini                                    | Client                          | `<db.system>.query`           |
| `messaging.system` et `messaging.operation` sont définis  | Client/Server/Consumer/Producer | `<system>.<operation>`        |
| `rpc.system == "aws-api"` et `rpc.service` sont définis   | Client                          | `aws.<service>.request`       |
| `rpc.system == "aws-api"`                             | Client                          | `aws.client.request`          |
| `rpc.system` est défini                                   | Client                          | `<rpc.system>.client.request` |
| `rpc.system` est défini                                   | Server                          | `<rpc.system>.server.request` |
| `faas.invoked_provider` et `faas.invoked_name` sont définis | Client                          | `<provider>.<name>.invoke`    |
| `faas.trigger` est défini                                 | Server                          | `<trigger>.invoke`            |
| `graphql.operation.type` est défini                       | Tout                             | `graphql.server.request`      |
| `network.protocol.name` est défini                        | Server                          | `<protocol>.server.request`   |
| `network.protocol.name` est défini                        | Client                          | `<protocol>.client.request`   |
| Aucun attribut correspondant                                | Server                          | `server.request`              |
| Aucun attribut correspondant                                | Client                          | `client.request`              |
| Aucun attribut correspondant                                | Tout type autre que Unspecified        | `<spanKind>.String()`         |
| Aucun attribut correspondant                                | Unspecified                     | `internal`                    |

**Remarque** : `<attribute>` les espaces réservés comme `<db.system>` représentent la valeur de l'attribut de span correspondant.

**Remarque** : Les conventions sémantiques actuelles d'OpenTelemetry renomment `db.system` en `db.system.name`. Lorsque vous envoyez des traces au point d'ingestion OTLP de Datadog, `db.system.name` est traité de la même manière que `db.system` pour la dénomination des opérations et des ressources. Si un span possède les deux attributs, `db.system.name` a la priorité.

## Prérequis {#prerequisites}

Avant d'activer la nouvelle logique (soit en l'activant volontairement, soit en effectuant une mise à niveau vers une version où elle est activée par défaut), supprimez toutes les anciennes configurations de noms de span susceptibles d'entrer en conflit :

{{< tabs >}}
{{% tab "Collecteur OpenTelemetry en amont" %}}

Supprimez `span_name_as_resource_name` et `span_name_remappings` de vos configurations d'exportateur et de connecteur Datadog :

{{< highlight py "hl_lines=4-7 11-12" >}}
# Remove the highlighted lines if they exist in your configuration
exporters:
  datadog:
    traces:
      span_name_as_resource_name: true
      span_name_remappings:
        "old_name1": "new_name"

connectors:
  datadog/connector:
    traces:
      span_name_as_resource_name: true
{{< /highlight >}}

{{% /tab %}}
{{% tab "Datadog Agent" %}}

1. Supprimez `span_name_as_resource_name` et `span_name_remappings` de la configuration d'ingestion OTLP de votre Datadog Agent (`otlp_config` dans `datadog.yaml`) :
{{< highlight py "hl_lines=4-6" >}}
# Remove the highlighted lines if they exist in your configuration
otlp_config:
  traces:
    span_name_as_resource_name: true
    span_name_remappings:
      "old_name1": "new_name"
{{< /highlight >}}

2. Supprimez ces variables d'environnement si elles ont été définies précédemment pour le Datadog Agent :
   - `DD_OTLP_CONFIG_TRACES_SPAN_NAME_AS_RESOURCE_NAME`
   - `DD_OTLP_CONFIG_TRACES_SPAN_NAME_REMAPPINGS`

{{% /tab %}}
{{< /tabs >}}

## Activation de la nouvelle logique (activation volontaire) {#enabling-the-new-logic-opt-in}

Si vous utilisez une version du Datadog Agent ou du collecteur OpenTelemetry en amont antérieure aux versions indiquées dans le [planning de déploiement](#default-rollout-schedule), vous pouvez activer la nouvelle logique à l'aide des méthodes suivantes. Datadog recommande vivement d'activer cette logique et d'adapter vos moniteurs et dashboards.

{{< tabs >}}
{{% tab "Collecteur OpenTelemetry en amont" %}}

Lancez le collecteur OpenTelemetry en amont avec le mécanisme d'activation de fonctionnalité (nécessite le collecteur v0.98.0+) :

```shell
otelcol --config=config.yaml --feature-gates=datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

Activez la fonctionnalité pour l'ingestion OTLP en utilisant l'une de ces méthodes :

- Ajoutez l'indicateur de fonctionnalité à la configuration de votre Datadog Agent (`datadog.yaml`) :

   ```yaml
   # datadog.yaml
   apm_config:
     features: ["enable_operation_and_resource_name_logic_v2"]
   ```
- Définissez la variable d'environnement pour le processus du Datadog Agent :

   ```shell
   export DD_APM_FEATURES="enable_operation_and_resource_name_logic_v2"
   ```
   **Remarque :** Si vous ajoutez cette fonctionnalité à celles déjà présentes, utilisez une liste séparée par des virgules, par exemple : `export DD_APM_FEATURES="existing_feature:true,enable_operation_and_resource_name_logic_v2"`

{{% /tab %}}
{{< /tabs >}}

## Désactivation de la nouvelle logique (désactivation volontaire) {#disabling-the-new-logic-opt-out}

Si vous utilisez une version où cette logique est activée par défaut (voir le [planning de déploiement](#default-rollout-schedule)), ou si vous l'avez activée manuellement, vous pouvez la désactiver et conserver l'ancien comportement des noms d'opération à l'aide des méthodes suivantes :

{{< tabs >}}
{{% tab "Collecteur OpenTelemetry en amont" %}}

Lancez le collecteur OpenTelemetry en amont en désactivant explicitement le mécanisme d'activation de fonctionnalité à l'aide d'un signe moins (`-`) :

```shell
otelcol --config=config.yaml --feature-gates=-datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

Désactivez la fonctionnalité pour l'ingestion OTLP en utilisant l'une de ces méthodes :

- Ajoutez l'indicateur de désactivation à la configuration de votre Datadog Agent (`datadog.yaml`) :

   ```yaml
   # datadog.yaml
   apm_config:
     features: ["disable_operation_and_resource_name_logic_v2"]
   ```

- Définissez la variable d'environnement pour le processus du Datadog Agent :

   ```shell
   export DD_APM_FEATURES="disable_operation_and_resource_name_logic_v2"
   ```

   **Remarque** : si vous avez déjà des fonctionnalités configurées avec cette variable, utilisez une liste séparée par des virgules, en vous assurant de désactiver le bon indicateur :

   ```shell
   export DD_APM_FEATURES="existing_feature:true,disable_operation_and_resource_name_logic_v2"
   ```

{{% /tab %}}
{{% tab "Collecteur de l'Agent" %}}

Comme le collecteur de l'Agent active cette logique par défaut, vous devrez peut-être la désactiver :

### Helm {#helm}

Transmettez l'indicateur du mécanisme d'activation de fonctionnalité au collecteur de l'Agent à l'aide des valeurs Helm :

```shell
helm upgrade -i <RELEASE_NAME> datadog/datadog \
  -f datadog-values.yaml \
  --set datadog.otelCollector.featureGates="-datadog.EnableOperationAndResourceNameV2"
```

### Datadog Operator {#datadog-operator}

Si vous utilisez Datadog Operator, utilisez la surcharge de variable d'environnement `DD_APM_FEATURES` dans `datadog-agent.yaml` :

```yaml
# datadog-agent.yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent: # Or clusterAgent depending on where the Collector runs
      env:
        - name: DD_APM_FEATURES
          value: "disable_operation_and_resource_name_logic_v2" # Add comma-separated existing features if needed
```

{{% /tab %}}
{{< /tabs >}}

## Adaptation des moniteurs, des dashboards et de la configuration personnalisée {#adapting-monitors-dashboards-and-custom-configuration}

Une fois la nouvelle logique de nommage active, effectuez les étapes suivantes :

1.  **(Obligatoire) Mettez à jour les moniteurs et les dashboards :**
    - Consultez le tableau [Nouvelle logique de mappage](#new-mapping-logic) pour prédire comment vos noms d'opération vont changer.
    - Mettez à jour tous les moniteurs ou dashboards qui effectuent des requêtes, filtrent ou regroupent les données selon `operation_name` afin d'utiliser les nouveaux noms attendus.
    - Mettez à jour tous les moniteurs de métriques ou dashboards observant des métriques dérivées de traces susceptibles de changer en raison des nouveaux noms d'opération (par exemple, les métriques commençant par `trace.*` et marquées par nom d'opération).
2.  **(Facultatif) Répliquez les personnalisations précédentes :**
    Si vous avez utilisé `span_name_as_resource_name` ou `span_name_remappings`, que vous avez supprimés dans [Prérequis](#prerequisites), remplacez-les comme suit :

{{< tabs >}}
{{% tab "Upstream OpenTelemetry Collector" %}}

Utilisez un processeur `transform` dans le pipeline de votre Collector :

- **Pour reproduire `span_name_as_resource_name`** : définissez `operation.name` sur le nom du span. Datadog ne recommande pas cette approche, car elle remplace la nouvelle logique de nommage pour tous les spans. Utilisez-la uniquement si vous avez besoin que les noms des spans servent de noms d'opération.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            - set(attributes["operation.name"], name)
    ```
- **Pour reproduire `span_name_remappings`** : définissez `operation.name` uniquement sur les spans que vous faites correspondre. La nouvelle logique de nommage continue de nommer tous les autres spans.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            # Example: Rename spans named "old_name" to "new_name"
            - set(attributes["operation.name"], "new_name") where name == "old_name"
            # Add more specific renaming rules as needed
    ```

{{% /tab %}}
{{% tab "Datadog Agent" %}}

Utilisez cette méthode uniquement si vos applications envoient des données OTLP à l'endpoint OTLP du Datadog Agent sans collecteur. Sans pipeline de collecteur, vous ne pouvez pas utiliser le processeur `transform` ni d'autres fonctionnalités de l'OpenTelemetry Transformation Language (OTTL). Si vous utilisez le collecteur de l'Agent, consultez l'onglet **Agent's Collector**.

Pour reproduire `span_name_as_resource_name` ou `span_name_remappings`, définissez l'attribut de span `operation.name` dans le code de votre application avant que le SDK n'exporte le span. Pour savoir comment définir des attributs de span, consultez la documentation du SDK OpenTelemetry pour votre langage.

{{% /tab %}}
{{% tab "Agent's Collector" %}}

Le collecteur de l'Agent inclut le processeur `transform`. Utilisez-le de la même manière que dans un collecteur OpenTelemetry en amont :

- **Pour reproduire `span_name_as_resource_name`** : définissez `operation.name` sur le nom du span. Datadog ne recommande pas cette approche, car elle remplace la nouvelle logique de nommage pour tous les spans. Utilisez-la uniquement si vous avez besoin que les noms des spans servent de noms d'opération.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            - set(attributes["operation.name"], name)
    ```
- **Pour reproduire `span_name_remappings`** : définissez `operation.name` uniquement sur les spans que vous faites correspondre. La nouvelle logique de nommage continue de nommer tous les autres spans.
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: span
            statements:
            # Example: Rename spans named "old_name" to "new_name"
            - set(attributes["operation.name"], "new_name") where name == "old_name"
            # Add more specific renaming rules as needed
    ```

Ajoutez ensuite `transform` à la liste `processors` de votre pipeline `traces`. Par exemple, avec la configuration par défaut :

```yaml
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, transform]
      exporters: [datadog, datadog/connector]
```

Pour fournir une configuration de collecteur personnalisée avec Helm ou le Datadog Operator, consultez [Configurer le collecteur OpenTelemetry][2].

[2]: /fr/opentelemetry/setup/ddot_collector/install/kubernetes_daemonset/#configure-the-opentelemetry-collector

{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/guide/configuring-primary-operation/#primary-operations
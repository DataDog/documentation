---
further_reading:
- link: /opentelemetry/setup/
  tag: Documentation
  text: Envoyer des données OpenTelemetry à Datadog
title: Corréler les traces OpenTelemetry et DBM
---
## Présentation {#overview}

Datadog Database Monitoring (DBM) corrèle les traces backend de votre application instrumentée avec OpenTelemetry avec des données détaillées sur les performances de la base de données. Cela vous permet de lier les spans de votre application aux métriques de requête et aux plans d'exécution associés, vous aidant ainsi à identifier les requêtes exactes qui ralentissent vos services.

## Prérequis {#requirements}

Avant de commencer, assurez-vous d'avoir configuré le [balisage unifié des services][1]. Ceci est requis pour toute corrélation de données dans Datadog.

## Configuration {#setup}

Pour corréler les traces et les métriques, vous devez :

1. **Instrumenter les spans de base de données** : Ajoutez des attributs OpenTelemetry spécifiques à vos spans de base de données pour permettre la corrélation avec DBM.

2. **Configurer le chemin d'ingestion des traces** : Activez l'option de fonctionnalité appropriée sur votre Collector ou Agent pour vous assurer que les spans de base de données sont correctement traités pour DBM.

### Étape 1 : Instrumenter vos spans de base de données {#step-1-instrument-your-database-spans}

Pour que la corrélation DBM fonctionne, vos spans de base de données doivent inclure les attributs suivants.


| Attribut      | Requis ? | Description                                                                                                       | Exemple                                 |
|----------------|-----------|:------------------------------------------------------------------------------------------------------------------|-----------------------------------------|
| `db.system`    | Oui       | La technologie de base de données.                                                                                          | `postgres`, `mysql`, `sqlserver`        |
| `db.statement` | Oui       | Le texte brut de la requête SQL. Datadog l'utilise pour définir le nom de la ressource du span après obfuscation et normalisation.    | `SELECT * FROM users WHERE id = ?`      |
| `span.type`    | Oui*      | **(spécifique à Datadog)** Identifie les spans de base de données. *Dérivé automatiquement d'autres attributs OpenTelemetry selon les [règles de mappage de type de span][6]. Ne le définissez manuellement que lors de la création directe de spans avec un SDK. | `sql`, `postgres`, `mysql`, `sql.query` |
| `db.name`      | Non        | Le nom de la base de données logique ou du schéma interrogé.                                                                | `user_accounts`                         |

<div class="alert alert-info">
Les entrées <code>span.type</code> L'attribut est une convention spécifique à Datadog pour identifier et traiter les spans de base de données.
Lors de l'utilisation de l'instrumentation automatique OpenTelemetry ou du Datadog Agent, cet attribut est défini automatiquement.
Ne l'ajoutez manuellement que si vous instrumentez directement les spans avec le SDK.
</div>

#### Utilisation de l'instrumentation automatique {#using-auto-instrumentation}

Pour commencer, instrumentez votre application à l'aide de la bibliothèque d'instrumentation automatique OpenTelemetry appropriée pour votre langage. Pour les instructions de configuration, consultez la [documentation officielle sur l'instrumentation OpenTelemetry][4].

Ces bibliothèques ajoutent automatiquement les attributs `db.system` et `db.statement` requis. Le Datadog Agent ou le SDK déduit alors automatiquement `span.type`, aucune configuration manuelle d'attribut n'est donc nécessaire.

{{% collapse-content title="Définir les attributs manuellement (avancé)" level="h5" %}}
Si votre environnement implique un client de base de données personnalisé ou des spans non reconnus par la bibliothèque, vous pouvez les enrichir à l'aide du processeur `attributes` de l'OpenTelemetry Collector.

Par exemple, vous pouvez ajouter `span.type: sql` à tout span possédant l'attribut `db.system` :

```yaml
processors:
  attributes/add_span_type:
    actions:
      - key: span.type
        value: "sql"
        action: insert
        # Apply this action only to spans that have the db.system attribute
        from_context: span
        when:
          - span.attributes["db.system"] != nil

service:
  pipelines:
    traces:
      # Add the processor to your traces pipeline
      processors: [..., attributes/add_span_type, ...]
```
{{% /collapse-content %}}

#### Utilisation de l'instrumentation manuelle {#using-manual-instrumentation}

Si vous créez manuellement des spans avec le SDK OpenTelemetry, vous pouvez définir les attributs directement dans votre code. Pour plus d'informations, consultez la [documentation OpenTelemetry][4].

Voici un exemple conceptuel d'instrumentation manuelle utilisant le SDK OpenTelemetry pour Python :

```python
from opentelemetry import trace

tracer = trace.get_tracer("my-app.instrumentation")

# When making a database call, create a span and set attributes
with tracer.start_as_current_span("postgres.query") as span:
    # Set attributes required for DBM correlation
    span.set_attribute("span.type", "sql")
    span.set_attribute("db.system", "postgres")
    span.set_attribute("db.statement", "SELECT * FROM users WHERE id = ?")
    span.set_attribute("db.name", "user_accounts")

    # Your actual database call would go here
    # db_cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
```

### Étape 2 : Configurer votre chemin d'ingestion {#step-2-configure-your-ingest-path}

Selon la manière dont vous envoyez les traces à Datadog, vous devrez peut-être activer des options de fonctionnalité spécifiques pour garantir que les spans de base de données sont traités correctement.

{{< tabs >}}
{{% tab "Datadog Agent (Collector de l'Agent)" %}}


Si vous utilisez le chart Helm Datadog (v3.107.0 ou version ultérieure), activez l'option de fonctionnalité dans votre `values.yaml` :

```yaml
datadog:
  otelCollector:
    featureGates: "datadog.EnableReceiveResourceSpansV2,datadog.EnableOperationAndResourceNameV2"
```

{{% /tab %}}
{{% tab "OTel Collector" %}}

Lors du démarrage du Collector, vous devez activer l'option de fonctionnalité appropriée pour votre version.

#### Collector v0.124.0 et ultérieur {#collector-v01240-and-later}

Pour les versions récentes du Collector, activez l'option de fonctionnalité `datadog.EnableOperationAndResourceNameV2` :

```sh
otelcontribcol --config=config.yaml \
--feature-gates=datadog.EnableOperationAndResourceNameV2
```
#### Collector v0.118.0 - v0.123.0 {#collector-v01180-v01230}

Pour les versions plus anciennes du Collector, les deux options de fonctionnalité suivantes sont requises :

```sh
otelcontribcol --config=config.yaml \
--feature-gates=datadog.EnableReceiveResourceSpansV2,datadog.EnableOperationAndResourceNameV2
```

{{% /tab %}}

{{% tab "Datadog Agent (OTLP Ingest)" %}}

Dans votre configuration du Datadog Agent, assurez-vous que la variable d'environnement `DD_APM_FEATURES` inclut `enable_operation_and_resource_name_logic_v2`.

{{% /tab %}}

{{< /tabs >}}

### Afficher les données corrélées dans Datadog {#view-correlated-data-in-datadog}

Une fois que votre application envoie des traces, vous pouvez voir la corrélation dans APM Trace View :

1. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][3].
2. Recherchez et cliquez sur une trace provenant de votre service instrumenté.
3. Dans le graphique en flammes de la trace, sélectionnez un span de base de données (par exemple, un span avec `span.type: sql`)
4. Dans le panneau des détails, cliquez sur l'onglet {{< ui >}}SQL Queries{{< /ui >}}. Vous devriez voir les métriques de performance et les plans d'exécution de la requête.

## Niveaux de corrélation {#correlation-levels}

La corrélation DBM pour les traces OpenTelemetry fonctionne à deux niveaux :

- **Corrélation au niveau de l'instruction** : lie un échantillon de requête ou un plan d'exécution à la signature de requête calculée à partir de `db.statement`. Cela fonctionne automatiquement une fois que vous avez terminé les étapes de configuration ci-dessus.
- **Corrélation au niveau du service** : remplit l'onglet {{< ui >}}Databases{{< /ui >}} et la liste {{< ui >}}Calling Services{{< /ui >}} sur une page d'instance de base de données, en reliant une requête au service qui l'a émise. Cela nécessite un commentaire SQL contenant les métadonnées du service dans la requête.

Les SDK Datadog ajoutent ce commentaire automatiquement. L'instrumentation automatique OpenTelemetry n'ajoute pas ce commentaire. La corrélation au niveau du service nécessite donc son ajout manuel :

```sql
/*dddbs='<service>',dde='<env>',ddps='<service>',ddpv='<version>'*/ SELECT * FROM users WHERE id = ?
```

| Champ   | Description                       |
|---------|------------------------------------|
| `dddbs` | Le nom du service émettant la requête. |
| `dde`   | L'environnement du service.    |
| `ddps`  | Le nom du service parent.           |
| `ddpv`  | La version du service.        |

Sans ce commentaire, une instance de base de données n'affiche aucun service appelant. La page de service APM n'affiche aucune section de base de données, même lorsque la corrélation au niveau de l'instruction fonctionne.

### Procédures stockées {#stored-procedures}

La corrélation n'est pas prise en charge pour les appels de procédures stockées (par exemple, `CALL my_procedure()`). Le span enregistre l'appel de procédure lui-même, tandis que DBM capture les instructions SQL individuelles que la procédure exécute en interne. Ces deux représentations ne correspondent pas, donc DBM ne peut pas lier le span aux instructions que la procédure exécute.

## Dépannage {#troubleshooting}

Si vous ne voyez pas la corrélation attendue entre vos traces APM et DBM, cela est généralement dû à une configuration manquante ou incorrecte. Vérifiez les causes courantes suivantes :

- **Attributs manquants** : Le span de la base de données doit contenir `db.system` et `db.statement`. L'attribut `span.type` est également requis mais est généralement dérivé automatiquement par Datadog.
- **Balisage unifié des services incorrect** : Le tag `service` sur vos spans de base de données doit être défini. Vérifiez que le [balisage unifié des services][1] est configuré correctement.
- **La requête SQL peut ne pas être analysable** : La corrélation repose sur la capacité de Datadog à analyser la requête SQL à partir de l'attribut `db.statement`. Si la requête utilise une syntaxe non standard ou complexe, le parsing peut échouer. Si vous pensez que c'est le cas, [contactez le support Datadog][5] pour obtenir de l'aide.
- **Les mécanismes d'activation des fonctionnalités appropriés doivent être activés** pour votre chemin d'ingestion des traces, comme indiqué dans les étapes de configuration.
- **Absence de services appelants ou section de base de données vide sur la page du service APM** : OpenTelemetry n'injecte pas automatiquement de commentaires SQL. Consultez [Niveaux de corrélation](#correlation-levels) pour les ajouter manuellement.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/correlate/#prerequisite-unified-service-tagging
[2]: /fr/opentelemetry/integrations/host_metrics
[3]: https://app.datadoghq.com/apm/traces
[4]: https://opentelemetry.io/docs/languages/
[5]: /fr/help
[6]: /fr/opentelemetry/mapping/semantic_mapping/#span-type-mapping
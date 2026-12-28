---
description: Apprenez à exclure les ressources indésirables, comme les vérifications
  de santé, des traces en utilisant des règles d'échantillonnage et le filtrage pour
  réduire le bruit et gérer les coûts.
title: Ignorer les ressources non désirées dans APM
---
Les services gèrent souvent des endpoints dont vous ne souhaitez peut-être pas tracer le trafic (par exemple, les vérifications de santé). Ce guide explique les approches suivantes pour exclure ce trafic :

- **Échantillonnage** : à utiliser lorsque vous souhaitez que les requêtes restent visibles dans les métriques de trace, mais que vous voulez réduire le volume d'ingestion des traces.
- **Filtrage dans le Datadog Agent** : à utiliser pour exclure entièrement les requêtes (y compris des métriques de trace) dans tous les services qui transmettent des données à l'Agent.
- **Configuration du traceur** : à utiliser lorsque la logique de filtrage doit être appliquée par service ou dépend d'un contexte spécifique à l'application (par exemple, les attributs de requête ou l'état d'exécution).

Si vous avez besoin d'aide pour décider quelle option est la plus pertinente pour votre cas d'utilisation, contactez le [support Datadog][1]. 

## Échantillonnage {#sampling}

Si vous souhaitez que le span soit inclus dans les métriques de trace mais que vous ne voulez pas qu'il soit ingéré, utilisez des règles d'échantillonnage. Pour plus d'informations sur l'échantillonnage, consultez [Ingestion Controls][4].

### Utilisation des règles d'échantillonnage {#using-sampling-rules}

L'approche recommandée consiste à utiliser des règles d'échantillonnage, qui vous permettent d'échantillonner les traces en fonction des noms de ressources, des noms de services, des tags et des noms d'opérations :

```shell
DD_TRACE_SAMPLING_RULES='[{"resource": "GET healthcheck", "sample_rate": 0.0}]'
```

Ou pour échantillonner en fonction des tags d'URL HTTP :

```shell
DD_TRACE_SAMPLING_RULES='[{"tags": {"http.url": "http://.*/healthcheck$"}, "sample_rate": 0.0}]'
```

<div class="alert alert-info">Les décisions d'échantillonnage sont déterminées en utilisant le premier span d'une trace. Si le span contenant le tag sur lequel vous souhaitez filtrer n'est pas un {{< tooltip glossary="trace_root_span" case="sentence" >}}, cette règle n'est pas appliquée.</div>

## Filtrage dans le Datadog Agent {#filtering-in-the-datadog-agent}

Si vous ne souhaitez pas que le span soit ingéré ou reflété dans les métriques de trace, utilisez le filtrage dans le Datadog Agent.

Le composant Trace Agent du Datadog Agent dispose de deux méthodes pour empêcher l'envoi de certaines traces : le filtrage par tags de span ou le filtrage par ressources. Si des traces sont abandonnées en raison de ces paramètres, les métriques de trace excluent ces requêtes.

La configuration du Trace Agent pour ignorer certaines traces ou ressources s'applique à tous les services qui envoient des traces à ce Datadog Agent. Si vous avez des exigences spécifiques à l'application, utilisez plutôt [Configuration du traceur](#tracer-configuration).

<div class="alert alert-info">
Si aucune des options de ce guide ne répond à vos besoins, envisagez d'ajouter un <a href="/tracing/trace_collection/custom_instrumentation/otel_instrumentation/">tag de span personnalisé</a> dans votre application et de l'utiliser pour abandonner les traces au niveau de l'Agent.
</div>

### Ignorer les traces en fonction des tags de span {#ignoring-traces-based-on-span-tags}

À partir de Datadog Agent 6.27.0/7.27.0, l'option **filter tags** abandonne les traces dont les spans racines correspondent aux tags de span spécifiés. Cette option s'applique à tous les services qui envoient des traces à ce Datadog Agent. Les traces abandonnées par l'option filter tags ne sont pas incluses dans les métriques de trace.

<div class="alert alert-info">
Les spans individuels au sein d'une trace ne peuvent pas être abandonnés sélectivement ; si le span racine correspond aux critères de filtrage, la trace complète est rejetée.
</div>

**Comportement de correspondance :**

L'option filter tags nécessite une correspondance exacte des chaînes de caractères. Pour un filtrage basé sur des expressions régulières, consultez [Ignorer en fonction des ressources](#ignoring-traces-based-on-resources).

Lorsque vous spécifiez plusieurs tags, le filtre utilise une **logique OU**: les traces sont abandonnées si le span racine correspond à **l'un** des tags. Pour faire correspondre plusieurs conditions simultanément, ajoutez un tag personnalisé qui représente ces critères combinés.

**Configuration :**

Vous pouvez spécifier des tags de span à exiger ou à rejeter en utilisant une liste de clés et de valeurs séparées par des espaces dans les variables d'environnement :

`DD_APM_FILTER_TAGS_REQUIRE`
: Collecte uniquement les traces dont les spans racines correspondent exactement aux tags de span et aux valeurs spécifiés. Si elle ne correspond pas à cette règle, la trace est supprimée. Par exemple, `DD_APM_FILTER_TAGS_REQUIRE="key1:value1 key2:value2"`. Dans Datadog Agent 7.49+, des expressions régulières peuvent être fournies avec `DD_APM_FILTER_TAGS_REGEX_REQUIRE`.

`DD_APM_FILTER_TAGS_REJECT`
 : Rejette les traces dont les spans racines correspondent exactement aux tags de span et aux valeurs spécifiés. Si elle correspond à cette règle, la trace est supprimée. Par exemple, `DD_APM_FILTER_TAGS_REJECT="key1:value1 key2:value2"`. Dans Datadog Agent 7.49+, des expressions régulières peuvent être fournies avec `DD_APM_FILTER_TAGS_REGEX_REJECT`.

{{< tabs >}}

{{% tab "Kubernetes" %}}

#### Datadog Operator {#datadog-operator}

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      containers:
        trace-agent:
          env:
            - name: DD_APM_FILTER_TAGS_REJECT
              value: tag_key1:tag_val2 tag_key2:tag_val2
{{< /code-block >}}

{{% k8s-operator-redeploy %}}

#### Helm {#helm}

{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
agents:
  containers:
    traceAgent:
      env:
        - name: DD_APM_FILTER_TAGS_REJECT
          value: tag_key1:tag_val2 tag_key2:tag_val2

{{< /code-block >}}

{{% k8s-helm-redeploy %}}

[1]: /fr/agent/kubernetes/?tab=helm#installation

{{% /tab %}}

{{% tab "datadog.yaml" %}}

Vous pouvez également définir ces valeurs dans le fichier de configuration de l'Agent en utilisant une liste séparée par des virgules :

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
  filter_tags:
    require: ["db:sql", "db.instance:mysql"]
    reject: ["outcome:success", "key2:value2"]
{{< /code-block >}}

Par exemple, pour ignorer les vérifications de l'état de santé pour lesquelles `http.url` correspond à cet endpoint :

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
  filter_tags:
    reject: ["http.url:http://localhost:5050/healthcheck"]
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}


#### Tags de span disponibles {#available-span-tags}

Sur le backend, Datadog crée les tags de span suivants sur les spans après l'ingestion. 

**Remarque** : Ces tags ne peuvent pas être utilisés pour supprimer des traces au niveau du Datadog Agent. L'agent filtre uniquement en fonction des tags disponibles avant l'ingestion.

| Nom                                    | Description                                      |
|-----------------------------------------|--------------------------------------------------|
| `http.path_group`                       | Le chemin d'URL complet à partir du tag `http.url`.        |
| `http.url_details.host`                 | La partie correspondant au nom du host dans le tag `http.url`.      |
| `http.url_details.path`                 | La cible complète de la requête telle qu'elle est transmise dans une ligne de requête HTTP ou équivalent. |
| `http.url_details.scheme`               | Le schéma de la requête indiqué par le tag `http.url`.       |
| `http.url_details.queryString`          | La partie correspondant à la chaîne de requête dans le tag `http.url`. |
| `http.url_details.port`                 | Le port HTTP indiqué par le tag `http.url`.            |
| `http.useragent_details.os.family`      | La famille de système d'exploitation rapportée par l'User-Agent.         |
| `http.useragent_details.browser.family` | La famille de navigateur rapportée par l'User-Agent.    |
| `http.useragent_details.device.family`  | La famille d'appareil rapportée par l'User-Agent.     |

<div class="alert alert-danger">À partir du 2022-10-01, le backend Datadog effectue un remappage afin d'appliquer <a href="/tracing/trace_collection/tracing_naming_convention">Span Tags Semantics
</a> à tous les spans ingérés par tous les traceurs. Si vous souhaitez supprimer des traces en fonction des tags du span racine au niveau du Datadog Agent, utilisez les tags de la colonne {{< ui >}}Remap from{{< /ui >}}.</div>

##### Communications réseau {#network-communications}

| **Nom**                   | **Remappage depuis**                                      |
|----------------------------|-----------------------------------------------------|
| `network.host.ip`          | `tcp.local.address` - Node.js                       |
| `network.destination.ip`   | `out.host` - Tous les langages  |
| `network.destination.port` | `grpc.port` - Python<br>`tcp.remote.port` - Node.js<br>`out.port` - Tous les langages  |

##### Requêtes HTTP {#http-requests}

| **Nom**                       | **Remappé depuis**                                                                                        |
|--------------------------------|-------------------------------------------------------------------------------------------------------|
| `http.route`                   | `aspnet_core.route` - .NET<br>`aspnet.route` - .NET<br>`laravel.route` - PHP<br>`symfony.route` - PHP |
| `http.useragent`               | `user_agent` - Java, C++                                                                                   |
| `http.url_details.queryString` | `http.query.string` - Python                                                                          |

##### Base de données {#database}

| **Nom**                         | **Remappé depuis**                                                                                                                                                                                                                  |
|----------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `db.system`                      | `db.type` - Java, Python, Node.js, Go<br>`active_record.db.vendor` - Ruby<br>`sequel.db.vendor` - Ruby                                                                                                                          |
| `db.instance`                    | `mongodb.db` - Python<br> `sql.db` - Python<br> `db.name` - Toutes les langues                                           |
| `db.statement`                   | `cassandra.query` - Go<br>`consul.command` - Python<br>`memcached.query` - Python<br>`mongodb.query` - Python, .NET, Go<br>`redis.raw_command` - Python<br>`sql.query` - Python, PHP, Node.js, Java |
| `db.row_count`                   | `cassandra.row_count` - Python<br>`db.rowcount` - Python, PHP<br>`mongodb.rows` - Python<br>`sql.rows` - Python                                                                                                                 |
| `db.cassandra.cluster`           | `cassandra.cluster` - Python, Go                                                                                                                                                                                                |
| `db.cassandra.consistency_level` | `cassandra.consistency_level` - Python, Go                                                                                                                                                                                      |
| `db.cassandra.table`             | `cassandra.keyspace` - Python, Go                                                                                                                                                                                               |
| `db.redis.database_index`        | `db.redis.dbIndex` - Java<br>`out.redis_db` - Python, Ruby                                                                                                                                                                      |
| `db.mongodb.collection`          | `mongodb.collection` - Python, .NET, Ruby, PHP                                                                                                                                                                                  |
| `db.cosmosdb.container`          | `cosmosdb.container` - .NET                                                                                                                                                                                                     |

##### File d'attente de messages {#message-queue}

| **Nom**                               | **Remapper depuis**                                                                                             |
|----------------------------------------|------------------------------------------------------------------------------------------------------------|
| `messaging.destination`                | `amqp.destination` - Node.js<br>`amqp.queue` - .NET<br>`msmq.queue.path` - .NET<br>`aws.queue.name` - .NET |
| `messaging.url`                        | `aws.queue.url` - .NET, Java                                                                               |
| `messaging.message_id`                 | `server_id` - Go                                                                                           |
| `messaging.message_payload_size`       | `message.size` - .NET, Java                                                                                |
| `messaging.operation`                  | `amqp.command` - .NET<br>`msmq.command` - .NET                                                             |
| `messaging.rabbitmq.routing_key`       | `amqp.routing_key` - Java<br>`amqp.routingKey` - Nodes.js                                                  |
| `messaging.rabbitmq.delivery_mode`     | `messaging.rabbitmq.exchange` - .NET                                                                       |
| `messaging.msmq.message.transactional` | `msmq.message.transactional` - .NET                                                                        |
| `messaging.msmq.queue.transactional`   | `msmq.queue.transactional` - .NET                                                                          |
| `messaging.kafka.consumer_group`       | `kafka.group` - Java                                                                                       |
| `messaging.kafka.tombstone`            | `kafka.tombstone` - .NET<br>`tombstone` - Java                                                             |
| `messaging.kafka.partition`            | `kafka.partition` - .NET<br>`partition` - Node.js, Go, Java                                                |
| `messaging.kafka.offset`               | `kafka.offset` - .NET                                                                                      |
| `messaging.msmq.message.transactional` | `msmq.message.transactional` - .NET                                                                        |


##### Appels de procédure à distance {#remote-procedure-calls}

| **Nom**                       | **Remapper depuis**                                                                                          |
|--------------------------------|---------------------------------------------------------------------------------------------------------|
| `rpc.service`                  | `grpc.method.service` - Python, .NET                                                                    |
| `rpc.method`                   | `grpc.method.name` - Python, .NET, Go                                                                   |
| `rpc.grpc.package`             | `grpc.method.package` - Python, .NET, Go                                                                |
| `rpc.grpc.status_code`         | `grpc.code` - Go<br>`status.code` - Python, .NET, Node.js<br>`grpc.status.code` - Python, .NET, Node.js |
| `rpc.grpc.kind`                | `grpc.method.kind` - Python, Node.js, Go, .NET                                                          |
| `rpc.grpc.path`                | `rpc.grpc.path` - Python, Node.js, Go, .NET                                                             |
| `rpc.grpc.request.metadata.*`  | `grpc.request.metadata.*` - Python, Node.js<br>`rpc.grpc.request.metadata` - Go                         |
| `rpc.grpc.response.metadata.*` | `grpc.response.metadata.*` - Python, Node.js

##### Erreurs {#errors}

| **Nom**                       | **Remapper depuis**                                                                                          |
|--------------------------------|---------------------------------------------------------------------------------------------------------|
| `error.message`                  | `error.msg` - Toutes les langues                      |

### Ignorer les traces en fonction des ressources {#ignoring-traces-based-on-resources}

L'option **ignore resources** permet d'exclure des ressources si le span racine global de la trace correspond à certains critères. Consultez [Exclure des ressources de la collecte][5]. Cette option s'applique à tous les services qui envoient des traces à ce Datadog Agent particulier. Les traces abandonnées en raison de l'option ignore resources ne sont pas incluses dans les métriques de trace.

Vous pouvez spécifier les ressources à ignorer soit dans le fichier de configuration de l'Agent, `datadog.yaml`, soit avec la variable d'environnement `DD_APM_IGNORE_RESOURCES`. Consultez les exemples ci-dessous.

Utilisation de `datadog.yaml` :

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
## @param ignore_resources - list of strings - optional
## A list of regular expressions can be provided to exclude certain traces based on their resource name.
## All entries must be surrounded by double quotes and separated by commas.

  ignore_resources: ["(GET|POST) /healthcheck","API::NotesController#index"]
{{< /code-block >}}

Utilisation de `DD_APM_IGNORE_RESOURCES` :

```shell
DD_APM_IGNORE_RESOURCES="(GET|POST) /healthcheck,API::NotesController#index"
```

**Remarques** :
- Lorsque vous utilisez le format de variable d'environnement (`DD_APM_IGNORE_RESOURCES`), les valeurs doivent être fournies sous forme de liste de chaînes séparées par des virgules.
- La syntaxe regex acceptée par le Trace Agent est évaluée par [regexp][6] de Go.
- Selon votre stratégie de déploiement, vous devrez peut-être ajuster la regex en échappant les caractères spéciaux.
- Si vous utilisez des conteneurs dédiés avec Kubernetes, assurez-vous que la variable d'environnement de l'option permettant d'ignorer les ressources est appliquée au conteneur **trace-agent**.

#### Exemple {#example}

Considérez une trace contenant des appels vers `/api/healthcheck` dont vous souhaitez ignorer les traces :

{{< img src="tracing/guide/ignoring_apm_resources/ignoreresources.png" alt="Graphique de flammes d'une ressource que vous souhaitez que le SDK ignore" style="width:90%;">}}

Notez le nom de la ressource du span racine global.

- Nom de l'opération : `rack.request`
- Nom de la ressource : `Api::HealthchecksController#index`
- Http.url : `/api/healthcheck`

Pour utiliser correctement l'option permettant d'ignorer les ressources, la règle regex définie doit correspondre au nom de la ressource, `Api::HealthchecksController#index`. Plusieurs expressions régulières sont possibles, mais pour filtrer les traces de cette ressource précisément, vous pouvez utiliser `Api::HealthchecksController#index$`.

Selon votre méthode de déploiement, la syntaxe diffère légèrement :

{{< tabs >}}
{{% tab "datadog.yaml" %}}

{{< code-block lang="yaml" filename="datadog.yaml" >}}
apm_config:
  ignore_resources: Api::HealthchecksController#index$
{{< /code-block >}}

Pour plusieurs valeurs :

{{< code-block lang="yaml" >}}
apm_config:
  ignore_resources: ["value1","Api::HealthchecksController#index$"]
{{< /code-block >}}

{{% /tab %}}
{{% tab "Docker Compose" %}}

Dans la liste des variables d'environnement du conteneur Datadog Agent, ajoutez `DD_APM_IGNORE_RESOURCES` avec un modèle comme dans l'exemple ci-dessous. Docker Compose possède sa propre [substitution de variable][1] à prendre en compte lorsque vous utilisez des caractères spéciaux comme `$`.

{{< code-block lang="yaml" >}}
    environment:
      // other Datadog Agent environment variables
      - DD_APM_IGNORE_RESOURCES=Api::HealthchecksController#index$$
{{< /code-block >}}

Pour plusieurs valeurs :

{{< code-block lang="yaml" >}}
    environment:
      // other Datadog Agent environment variables
      - DD_APM_IGNORE_RESOURCES="value1","Api::HealthchecksController#index$$"
{{< /code-block >}}

[1]: https://docs.docker.com/compose/compose-file/compose-file-v3/#variable-substitution
{{% /tab %}}
{{% tab "Docker run" %}}

Dans votre commande docker run pour lancer le Datadog Agent, ajoutez `DD_APM_IGNORE_RESOURCES` :

{{< code-block lang="shell" >}}
docker run -d --name datadog-agent \
              --cgroupns host \
              --pid host \
              -v /var/run/docker.sock:/var/run/docker.sock:ro \
              -v /proc/:/host/proc/:ro \
              -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
              -e DD_API_KEY=<> \
              -e DD_APM_IGNORE_RESOURCES="Api::HealthchecksController#index$" \
              -e DD_APM_ENABLED=true \
              -e DD_APM_NON_LOCAL_TRAFFIC=true \
              registry.datadoghq.com/agent:latest
{{< /code-block >}}

Pour plusieurs valeurs :

{{< code-block lang="yaml" >}}
              -e DD_APM_IGNORE_RESOURCES=["value1","Api::HealthchecksController#index$"] \
{{< /code-block >}}

{{% /tab %}}
{{% tab "Kubernetes DaemonSet" %}}

Dans le conteneur trace-agent dédié, ajoutez la variable d'environnement `DD_APM_IGNORE_RESOURCES` :

{{< code-block lang="yaml" >}}
    - name: trace-agent
        image: "registry.datadoghq.com/agent:latest"
        imagePullPolicy: IfNotPresent
        command: ["trace-agent", "-config=/etc/datadog-agent/datadog.yaml"]
        resources: {}
        ports:
        - containerPort: 8126
          hostPort: 8126
          name: traceport
          protocol: TCP
        env:
        - name: DD_API_KEY
          valueFrom:
            secretKeyRef:
              name: "datadog-secret"
              key: api-key
        - name: DD_KUBERNETES_KUBELET_HOST
          valueFrom:
            fieldRef:
              fieldPath: status.hostIP
        - name: KUBERNETES
          value: "yes"
        - name: DOCKER_HOST
          value: unix:///host/var/run/docker.sock
        - name: DD_LOG_LEVEL
          value: "INFO"
        - name: DD_APM_ENABLED
          value: "true"
        - name: DD_APM_NON_LOCAL_TRAFFIC
          value: "true"
        - name: DD_APM_RECEIVER_PORT
          value: "8126"
        - name: DD_KUBELET_TLS_VERIFY
          value: "false"
        - name: DD_APM_IGNORE_RESOURCES
          value: "Api::HealthchecksController#index$"
{{< /code-block >}}

Pour plusieurs valeurs :

{{< code-block lang="yaml" >}}
        - name: DD_APM_IGNORE_RESOURCES
          value: '"value1","Api::HealthchecksController#index$"'
{{< /code-block >}}

{{% /tab %}}
{{% tab "Kubernetes Helm" %}}

Dans la section `traceAgent` du fichier `values.yaml`, ajoutez `DD_APM_IGNORE_RESOURCES` dans la section `env`, puis [lancez helm comme d'habitude][1].

{{< code-block lang="yaml" filename="values.yaml" >}}
    traceAgent:
      # agents.containers.traceAgent.env -- Additional environment variables for the trace-agent container
      env:
        - name: DD_APM_IGNORE_RESOURCES
          value: Api::HealthchecksController#index$

{{< /code-block >}}

Pour plusieurs valeurs :

{{< code-block lang="yaml" >}}
        - name: DD_APM_IGNORE_RESOURCES
          value: value1, Api::HealthchecksController#index$
{{< /code-block >}}

Sinon, vous pouvez définir `agents.containers.traceAgent.env` dans la commande `helm install` :

{{< code-block lang="shell" >}}
helm install dd-agent -f values.yaml \
  --set datadog.apiKeyExistingSecret="datadog-secret" \
  --set agents.containers.traceAgent.env[0].name=DD_APM_IGNORE_RESOURCES, \
    agents.containers.traceAgent.env[0].value="Api::HealthchecksController#index$" \
  datadog/datadog
{{< /code-block >}}

[1]: /fr/agent/kubernetes/?tab=helm#installation
{{% /tab %}}
{{% tab "Définition de tâche Amazon ECS" %}}

Si vous utilisez Amazon ECS (par exemple sur EC2), dans votre définition de conteneur Datadog Agent, ajoutez la variable d'environnement `DD_APM_IGNORE_RESOURCES` avec les valeurs telles que le JSON s'évalue comme suit :

{{< code-block lang="json" >}}
    "environment": [
	// other environment variables for the Datadog Agent
        {
          "name": "DD_APM_IGNORE_RESOURCES",
          "value": "Api::HealthchecksController#index$"
        }
     ]
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

### Choisir entre les tags de filtrage et les ressources ignorées {#choosing-between-filter-tags-and-ignore-resources}

Les deux options vérifient uniquement le span racine d'une trace :

- **Les tags de filtrage** correspondent à une clé de tag et à une valeur sur le span racine. Le nom de l'opération et le nom de la ressource ne sont pas des tags. Les tags de filtrage ne peuvent donc pas correspondre à ces noms.
- **Les ressources à ignorer** comparent le nom de la ressource du span racine à une expression régulière.

Par exemple, pour supprimer les traces dont le span racine est une commande Redis `SET`, recherchez d'abord le span racine dans Trace Explorer et vérifiez son nom d'opération, son nom de ressource et ses tags. Dans le SDK Python :

- Le nom de l'opération est `redis.command`. Comme il ne s'agit pas d'un tag, `DD_APM_FILTER_TAGS_REJECT="redis.command:SET"` ne supprime pas ces traces.
- Par défaut, le nom de la ressource est le nom de la commande, `SET`. Faites correspondre ce nom à l'aide de l'option ignore resources :

  ```shell
  DD_APM_IGNORE_RESOURCES="^SET$"
  ```

Si l'appel Redis est un span enfant d'une trace plus large, telle qu'une requête web, aucune des deux options ne supprime cette trace.

<div class="alert alert-danger">Le filtrage des traces de cette manière supprime ces requêtes des <a href="/tracing/guide/metrics_namespace/">métriques de trace</a>. Pour plus d'informations sur la façon de réduire l'ingestion sans affecter les métriques de trace, consultez les <a href="/tracing/trace_ingestion/ingestion_controls">contrôles d'ingestion</a>.</div>

## Configuration du traceur {#tracer-configuration}

Certains traceurs propres à un langage peuvent supprimer des traces avant leur envoi au Datadog Agent. Utilisez cette option si vous avez des exigences spécifiques à l'application.

<div class="alert alert-warning">
1. Si la requête est associée à une trace distribuée, la trace résultante peut présenter une imprécision d'échantillonnage si vous en supprimez des portions en raison de ces règles de filtrage.<br> 
2. Filtrer les traces de cette manière supprime ces requêtes des <a href="/tracing/guide/metrics_namespace/">métriques de trace</a>. Pour plus d'informations sur la façon de réduire l'ingestion sans affecter les métriques de trace, consultez les <a href="/tracing/trace_ingestion/ingestion_controls">contrôles d'ingestion</a>.</div>


{{< programming-lang-wrapper langs="ruby,python,nodeJS,java" >}}

{{< programming-lang lang="ruby" >}}

Le traceur Ruby dispose d'un pipeline de post-traitement qui supprime les traces répondant à certains critères. Vous trouverez plus d'informations et d'exemples dans [Post-traitement des traces][1].

Par exemple, si le nom de la ressource est `Api::HealthchecksController#index`, utilisez la classe `Datadog::Tracing::Pipeline::SpanFilter` pour supprimer les traces qui contiennent le nom de la ressource. Ce filtre peut également être utilisé pour filtrer en fonction d'autres métadonnées disponibles pour l'[objet span][2].

```
Datadog::Tracing.before_flush(
   Datadog::Tracing::Pipeline::SpanFilter.new { |span| span.resource =~ /Api::HealthchecksController#index/ }
)
```

[1]: /fr/tracing/trace_collection/custom_instrumentation/ruby/?tab=activespan#post-processing-traces
[2]: /fr/tracing/trace_collection/dd_libraries/ruby/#manual-instrumentation
{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

Le traceur Python offre une option pour filtrer les traces indésirables :

### Utilisation de filtres personnalisés {#using-custom-filters}

Pour les cas d'utilisation avancés, vous pouvez créer des filtres personnalisés :

```py
from ddtrace.trace import tracer
from ddtrace.trace import TraceFilter
import re

class CustomFilter(TraceFilter):
    def __init__(self, pattern):
        self.pattern = re.compile(pattern)

    def process_trace(self, trace):
        for span in trace:
            if span.get_tag('http.url') and self.pattern.match(span.get_tag('http.url')):
                return None  # Drop the trace
        return trace  # Keep the trace

# Configure the SDK with your custom filter
tracer.configure(trace_processors=[CustomFilter(r'http://.*/healthcheck$')])
```

{{< /programming-lang >}}

{{< programming-lang lang="nodeJS" >}}

Configurez une liste de blocage sur le plugin [Http][1]. Consultez la documentation de l'API pour savoir sur quels éléments porte la liste de blocage. Par exemple, pour les requêtes Http entrantes, la correspondance s'effectue sur les chemins d'URL ; donc, si le tag de span `http.url` de la trace est `http://<domain>/healthcheck`, écrivez une règle qui correspond à l'URL `healthcheck` :


```
const tracer = require('dd-trace').init();
tracer.use('http', {
  // incoming http requests match on the path
  server: {
    blocklist: ['/healthcheck']
  },
  // outgoing http requests match on a full URL
  client: {
    blocklist: ['https://telemetry.example.org/api/v1/record']
  }
})

//import http

```
<div class="alert alert-info">La configuration du SDK pour l'intégration doit être effectuée <em>avant</em> que ce module instrumenté ne soit importé.</div>

[1]: https://datadoghq.dev/dd-trace-js/interfaces/export_.plugins.connect.html#blocklist
{{< /programming-lang >}}

{{< programming-lang lang="java" >}}

Le traceur Java dispose d'une option pour un `TraceInterceptor` personnalisé afin de filtrer certains spans. Consultez [Étendre les traceurs][1].

Par exemple, si votre nom de ressource est `GET /healthcheck`, écrivez un intercepteur de trace qui supprime les traces contenant ce nom de ressource. Ajustez la logique pour répondre à votre cas d'utilisation.

```
public class GreetingController {
   static {
       // In a class static block to avoid initializing multiple times.
       GlobalTracer.get().addTraceInterceptor(new TraceInterceptor() {
           @Override
           public Collection<? extends MutableSpan> onTraceComplete(Collection<? extends MutableSpan> trace) {
               for (MutableSpan span : trace) {
                   if ("GET /healthcheck".contentEquals(span.getResourceName())) {
                       return Collections.emptyList();
                   }
               }
               return trace;
           }
           @Override
           public int priority() {
               return 200;  // Some unique number
           }
       });
   }
}
```

[1]: /fr/tracing/trace_collection/custom_instrumentation/java/#extending-tracers
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}


[1]: /fr/help/
[2]: /fr/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[3]: /fr/tracing/guide/metrics_namespace/
[4]: /fr/tracing/trace_ingestion/ingestion_controls
[5]: /fr/tracing/configure_data_security/?tab=mongodb#exclude-resources-from-being-collected
[6]: https://golang.org/pkg/regexp/
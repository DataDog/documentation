---
description: Configurez Datadog Serverless Monitoring pour les MicroVM AWS Lambda.
further_reading:
- link: https://docs.aws.amazon.com/lambda/latest/dg/lambda-microvms-guide.html
  tag: Site externe
  text: Présentation des MicroVM AWS Lambda
- link: https://docs.aws.amazon.com/lambda/latest/dg/microvms-how-it-works.html
  tag: Site externe
  text: Fonctionnement des MicroVM AWS Lambda
- link: https://docs.aws.amazon.com/lambda/latest/dg/microvms-images-snapshots.html
  tag: Site externe
  text: Images et instantanés de MicroVM AWS Lambda
- link: /tracing/trace_collection/dd_libraries/nodejs/
  tag: Documentation
  text: Tracer des applications Node.js
- link: /tracing/trace_collection/dd_libraries/python/
  tag: Documentation
  text: Tracer des applications Python
- link: /tracing/other_telemetry/connect_logs_and_traces/
  tag: Documentation
  text: Corréler vos logs et vos traces
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentation
  text: Étiquetage unifié des services
- link: /serverless/google_cloud_run/containers/in_container/
  tag: Documentation
  text: Instrumentation des conteneurs Google Cloud Run dans le conteneur
title: Surveillance des MicroVM AWS Lambda
---
{{< callout url=false btn_hidden="true" header="Rejoignez la Preview !" >}}
Datadog Serverless Monitoring pour les MicroVM AWS Lambda est en Preview. Pour vous inscrire, contactez votre représentant Datadog.
{{< /callout >}}

Datadog collecte les logs, les traces et les métriques de vos [AWS Lambda MicroVMs][11], notamment l'utilisation du processeur, tout au long de leur cycle de vie. Les MicroVM exécutent des applications dans des machines virtuelles [Firecracker][12] isolées. Chaque instance démarre à partir d'un instantané d'image et peut se suspendre lorsqu'elle est inactive, puis reprendre avec son état de mémoire et de disque intact.

## Prérequis {#prerequisites}

Pour utiliser Datadog Serverless Monitoring pour les MicroVM AWS Lambda, vous devez disposer des éléments suivants :

- Une clé d'API Datadog et une sortie réseau vers Datadog
- Une application qui suit le modèle de service AWS MicroVM

Pour collecter des traces, vous pouvez également installer un SDK Datadog qui respecte la version minimale suivante. Sans SDK, `serverless-init` collecte toujours les logs et les métriques.

| Composant | Version minimale |
|---|---|
| SDK Node.js (`dd-trace`) | 6.15.0 |
| SDK Python (`ddtrace`) | 4.17.0 |

Si votre application utilise OpenSSL, utilisez une version compatible avec les instantanés. AWS en fournit une dans l'image de base du conteneur `public.ecr.aws/lambda/microvms:al2023-minimal`. Vous pouvez également utiliser votre propre image de base avec la bibliothèque OpenSSL corrigée. Consultez les [recommandations d'AWS sur les instantanés][10] pour plus d'informations.

## Configuration {#setup}

### Instrumenter l'image {#instrument-the-image}

1. Ajoutez `serverless-init` v1.11.4 ou une version ultérieure à votre image MicroVM. Définissez-le comme point d'entrée du conteneur, avec votre application comme commande. Le mode Sidecar n'est pas pris en charge. L'image est disponible sur [Docker Hub][7] et dans l'[Amazon ECR Public Gallery][8].

   Les exemples suivants incluent le traçage optionnel et utilisent une application sur le port `8080` ainsi que des hooks de cycle de vie sur le port `9000`. Remplacez les noms de fichiers de l'application et les commandes de démarrage selon vos besoins.

   {{< tabs >}}

   {{% tab "Node.js" %}}

   Ajoutez `dd-trace` v6.15.0 ou une version ultérieure à `package.json` et mettez à jour `package-lock.json`, par exemple avec `npm install dd-trace@6.15.0`. Installez Node.js à partir des paquets Amazon Linux pour utiliser une version d'OpenSSL compatible avec les instantanés.

   ```dockerfile
   FROM public.ecr.aws/lambda/microvms:al2023-minimal
   WORKDIR /app
   RUN dnf install -y nodejs22 nodejs22-npm && dnf clean all
   COPY package.json package-lock.json ./
   RUN npm ci --omit=dev
   COPY . .
   COPY --from=datadog/serverless-init:1.11.4 /datadog-init /serverless-init
   ENV DD_AWS_MICROVM_USER_APP_PORT=8080 \
       DD_AWS_MICROVM_ENABLE_RUN=true
   EXPOSE 8080 9000
   ENTRYPOINT ["/serverless-init"]
   CMD ["node", "--require", "dd-trace/init", "app.js"]
   ```

   L'option `--require dd-trace/init` initialise le SDK avant de charger le code de l'application. Si `app.js` appelle déjà `require('dd-trace').init()` avant d'importer d'autres bibliothèques, utilisez `CMD ["node", "app.js"]` à la place.

   Pour plus d'informations, consultez [Tracer des applications Node.js](/tracing/trace_collection/dd_libraries/nodejs/).

   {{% /tab %}}

   {{% tab "Python" %}}

   Ajoutez `ddtrace` v4.17.0 ou une version ultérieure à `requirements.txt`. Installez les dépendances, puis démarrez l'application avec `ddtrace-run` :

   ```dockerfile
   FROM public.ecr.aws/lambda/microvms:al2023-minimal
   WORKDIR /app
   RUN dnf install -y python3.12 python3.12-pip && dnf clean all
   COPY requirements.txt ./
   RUN python3.12 -m pip install --no-cache-dir -r requirements.txt
   COPY . .
   COPY --from=datadog/serverless-init:1.11.4 /datadog-init /serverless-init
   ENV PYTHONUNBUFFERED=1 \
       DD_AWS_MICROVM_USER_APP_PORT=8080 \
       DD_AWS_MICROVM_ENABLE_RUN=true
   EXPOSE 8080 9000
   ENTRYPOINT ["/serverless-init"]
   CMD ["ddtrace-run", "python3.12", "app.py"]
   ```

   `ddtrace-run` initialise le traçage avant le démarrage de l'application. Le traçage Python prend en charge les applications WSGI et ASGI, notamment Flask, Django, FastAPI et Starlette.

   Pour plus d'informations, consultez [Tracer des applications Python](/tracing/trace_collection/dd_libraries/python/).

   {{% /tab %}}

   {{< /tabs >}}

   Pour le traçage, transférez le hook `/run` à votre application, comme indiqué dans les exemples. Les instances MicroVM démarrent à partir du même instantané d'image, de sorte que les ID de trace et de span peuvent entrer en conflit entre les instances. Le transfert de `/run` permet au traceur de générer de nouveaux ID pour chaque instance.

   <div class="alert alert-info">Pour collecter des logs et des métriques sans traçage, omettez la dépendance du SDK et l'initialisation du traceur. Utilisation <code>CMD ["node", "app.js"]</code> pour Node.js ou <code>CMD ["python3.12", "app.py"]</code> pour Python. Vous pouvez également omettre <code>DD_AWS_MICROVM_USER_APP_PORT</code> et <code>DD_AWS_MICROVM_ENABLE_RUN</code> sauf si votre application a besoin de hooks de cycle de vie transférés.</div>

2. Définissez les variables d'environnement suivantes :

   ```text
   DD_API_KEY=<DATADOG_API_KEY>
   DD_SITE=<DATADOG_SITE>
   DD_SERVICE=<SERVICE_NAME>
   DD_ENV=<ENVIRONMENT>
   DD_VERSION=<VERSION>
   ```

   Définissez `DD_SITE` sur votre [site Datadog][1] : {{< region-param key="dd_site" code="true" >}}.

3. Activez les hooks de cycle de vie MicroVM AWS Lambda dans la configuration de l'image.

   `serverless-init` démarre et supervise votre application. Il gère les hooks `/ready` et `/validate` lors de la configuration de l'image, et les hooks `/run`, `/resume`, `/suspend` et `/terminate` lors de l'exécution.

### Activer les logs {#enable-logs}

Définissez `DD_LOGS_ENABLED=true` pour collecter les logs. Pour corréler les logs avec les traces, activez l'injection de logs dans votre traceur et configurez le pipeline de logs pour analyser les identifiants de trace et de span. Avec l'injection de logs activée, les logs JSON incluent les identifiants de trace et de span actifs. Les outils de journalisation Node.js pris en charge incluent Bunyan, Pino et Winston. Pour Python, utilisez `structlog`.

Consultez [Corréler les logs et les traces][4] pour [Node.js][5] et [Python][6].

### (Facultatif) Transférer des hooks de cycle de vie supplémentaires vers votre application {#optional-forward-additional-lifecycle-hooks-to-your-application}

Les exemples de Dockerfile dans la section [Instrumenter l'image](#instrument-the-image) transfèrent déjà le hook `/run` pour le traçage.

Par défaut, `serverless-init` gère les hooks de cycle de vie sur le port `9000` et ne les transfère pas à votre application. Pour transférer un hook, définissez `DD_AWS_MICROVM_USER_APP_PORT` sur le port sur lequel votre application écoute à `127.0.0.1`, puis définissez la variable `DD_AWS_MICROVM_ENABLE_<HOOK>` correspondante sur `true`. Les ports de l'application et du cycle de vie doivent être différents. Vous avez besoin des deux paramètres. Un seul des deux paramètres ne suffit pas à activer le transfert.

<table>
  <thead>
    <tr>
      <th style="white-space: nowrap; width: 320px; min-width: 320px;">Variable d'environnement</th>
      <th>Description</th>
      <th>Par défaut</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_LIFECYCLE_PORT</code></td>
      <td>Port <code>serverless-init</code> sur lequel votre application écoute pour les hooks de cycle de vie.</td>
      <td><code>9000</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_USER_APP_PORT</code></td>
      <td>Port sur lequel votre application écoute au niveau de <code>127.0.0.1</code>. Requis pour transférer les hooks.</td>
      <td>Non défini (aucun transfert)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_READY</code></td>
      <td>Transférer <code>/ready</code> vers votre application.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_VALIDATE</code></td>
      <td>Transférer <code>/validate</code> vers votre application.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_RUN</code></td>
      <td>Transférer <code>/run</code> vers votre application.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_RESUME</code></td>
      <td>Transférer <code>/resume</code> vers votre application.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_SUSPEND</code></td>
      <td>Transférer <code>/suspend</code> vers votre application.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_TERMINATE</code></td>
      <td>Transférer <code>/terminate</code> vers votre application.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_READY_TIMEOUT_MS</code></td>
      <td>Délai d'attente pour un hook <code>/ready</code> transféré, en millisecondes.</td>
      <td><code>30000</code> (30 s)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_VALIDATE_TIMEOUT_MS</code></td>
      <td>Délai d'attente pour un hook <code>/validate</code> transféré, en millisecondes.</td>
      <td><code>30000</code> (30 s)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_FORWARD_TIMEOUT_MS</code></td>
      <td>Délai d'attente pour les hooks <code>/run</code>, <code>/resume</code>, <code>/suspend</code>, et <code>/terminate</code> transférés, en millisecondes.</td>
      <td><code>1000</code> (1 s)</td>
    </tr>
  </tbody>
</table>

Les délais d'attente s'appliquent uniquement aux hooks transférés. Vous n'avez pas besoin de transférer les hooks pour collecter les logs et les métriques.

## Données collectées {#collected-data}

### Métriques {#metrics}

Datadog collecte les métriques d'utilisation CPU et de cycle de vie suivantes pour chaque MicroVM sans configuration supplémentaire :

| Métrique | Description |
|---|---|
| `aws.lambda.microvm.enhanced.cpu.usage` | Utilisation CPU pour la MicroVM, en nanocœurs. |
| `aws.lambda.microvm.enhanced.cpu.limit` | Nombre de CPU disponibles pour l'invité, en nanocœurs. |
| `aws.lambda.microvm.enhanced.validate` | Nombre d'événements de hook de validation. |
| `aws.lambda.microvm.enhanced.run` | Nombre d'événements de hook d'exécution. |
| `aws.lambda.microvm.enhanced.resume` | Nombre d'événements de hook de reprise. |
| `aws.lambda.microvm.enhanced.suspend` | Nombre d'événements de hook de suspension. |
| `aws.lambda.microvm.enhanced.terminate` | Nombre d'événements de hook de terminaison. |
| `aws.lambda.microvm.enhanced.active_instances` | Signal de présence périodique lorsqu'une MicroVM est en cours d'exécution ou a repris son exécution. Il s'agit d'un échantillon périodique, et non d'un nombre d'instances exact. |

#### Métriques CPU {#cpu-metrics}

`serverless-init` échantillonne les métriques CPU toutes les 3 secondes, à partir du démarrage de la MicroVM. Les métriques CPU sont activées par défaut. Pour les désactiver, définissez `DD_ENHANCED_METRICS_ENABLED=false`. Les métriques de cycle de vie et de signal de présence sont toujours transmises.

Les deux métriques CPU rapportent des valeurs brutes en nanocœurs : 1 cœur CPU équivaut à 1 000 000 000 de nanocœurs. Le dashboard fourni les convertit en cœurs, l'unité qu'AWS utilise pour la capacité CPU, en divisant les valeurs par `1e9`. Les métriques utilisent les mêmes unités que [`container.cpu.usage` et `container.cpu.limit`][9].

Les métriques CPU sont disponibles avec ou sans cgroups. Lorsque les cgroups ne sont pas disponibles, `cpu.limit` reflète le nombre de CPU visible par la MicroVM, ce qui peut différer de sa capacité CPU AWS.

### Tags {#tags}

Les logs et les traces incluent l'ARN de l'image de la MicroVM en tant que `resource_id`, le nom de l'image en tant que `image_name` et la version de l'image en tant que `lambda_microvm_image_version`. Les métriques CPU et de cycle de vie incluent les tags `resource_id` et `image_name`. Le signal de présence de l'instance inclut également l'ARN de l'image en tant que `microvm_image_arn`.

Une fois qu'AWS envoie le hook `/run`, les logs, les traces, les métriques de cycle de vie et le signal de présence de l'instance incluent également le tag d'ID d'instance `lambda_microvm_id`. Les métriques CPU utilisent des tags d'image, et non des tags d'instance. Si les tags de service unifiés sont configurés, les métriques CPU, les métriques de cycle de vie et le signal de présence de l'instance incluent `env`, `service` et `version`.

### Vidage des données lors de la suspension et de la terminaison {#data-flush-on-suspend-and-terminate}

Lorsqu'une MicroVM est suspendue ou terminée, `serverless-init` envoie les métriques, logs et traces en attente à Datadog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/getting_started/site/
[4]: /fr/tracing/other_telemetry/connect_logs_and_traces/
[5]: /fr/tracing/other_telemetry/connect_logs_and_traces/nodejs/
[6]: /fr/tracing/other_telemetry/connect_logs_and_traces/python/
[7]: https://hub.docker.com/r/datadog/serverless-init
[8]: https://gallery.ecr.aws/datadog/serverless-init
[9]: /fr/integrations/container/
[10]: https://docs.aws.amazon.com/lambda/latest/dg/microvms-images-snapshots.html
[11]: https://docs.aws.amazon.com/lambda/latest/dg/lambda-microvms-guide.html
[12]: https://firecracker-microvm.github.io/
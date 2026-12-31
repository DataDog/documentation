---
description: Configurez l'injection automatique sur Kubernetes avec un opérateur OpenTelemetry
  et des collecteurs OpenTelemetry que vous installez et gérez vous-même, au lieu
  d'utiliser l'installateur OpenTelemetry Kube Stack.
further_reading:
- link: /opentelemetry/instrument/automatic_injection/
  tag: Documentation
  text: Injection automatique avec l'opérateur OpenTelemetry
- link: /opentelemetry/setup/ddot_collector/kubernetes/
  tag: Documentation
  text: Installer le collecteur DDOT sur Kubernetes
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: Site externe
  text: Instrumentation automatique par l'opérateur OpenTelemetry
title: Utiliser votre propre opérateur OpenTelemetry
---
## Présentation {#overview}

Utilisez cette page si vous exécutez déjà un opérateur OpenTelemetry et des collecteurs OpenTelemetry dans votre cluster, ou si vous les installez vous-même au lieu d'utiliser l'[installateur OpenTelemetry Kube Stack][1]. Vous configurez :

1. L'opérateur OpenTelemetry.
2. Un collecteur OpenTelemetry exécuté en tant que DaemonSet.
3. Avec les SDK DDOT, un Datadog Agent déployé aux côtés de la configuration OpenTelemetry, uniquement pour les modules complémentaires des SDK DDOT.
4. Une ressource personnalisée `Instrumentation`, un type de ressource Kubernetes défini par l'opérateur OpenTelemetry. Elle fournit les images du SDK OpenTelemetry et leur configuration.

Ignorez les étapes pour les composants déjà installés. Ensuite, [annotez vos charges de travail][2].

## Installer l'opérateur OpenTelemetry {#install-the-opentelemetry-operator}

Installez l'[opérateur OpenTelemetry][3] et cert-manager. Le webhook d'admission de l'opérateur OpenTelemetry nécessite cert-manager. Pour les commandes, consultez [Installer l'opérateur OpenTelemetry][4].

## Déployer le collecteur OpenTelemetry en tant que DaemonSet {#deploy-the-opentelemetry-collector-as-a-daemonset}

Datadog recommande d'exécuter le collecteur OpenTelemetry en tant que DaemonSet. Le collecteur OpenTelemetry de chaque nœud reçoit ensuite la télémétrie des pods sur ce nœud. Son processeur `k8s_attributes` enrichit la télémétrie avec les métadonnées Kubernetes et du host relatives aux pods, telles que le pod, la charge de travail et le nom du host.

{{< tabs >}}
{{% tab "Collecteur DDOT (recommandé)" %}}

Déployez le [collecteur DDOT][11], qui est en Preview, en tant que DaemonSet avec l'opérateur OpenTelemetry. Consultez [Installer le collecteur DDOT sur Kubernetes][12].

[11]: /fr/opentelemetry/setup/ddot_collector/
[12]: /fr/opentelemetry/setup/ddot_collector/kubernetes/

{{% /tab %}}
{{% tab "Collecteur OpenTelemetry amont" %}}

Déployez le collecteur OpenTelemetry amont en tant que DaemonSet, avec les composants Datadog du collecteur OpenTelemetry Contrib. Consultez [Déployer le collecteur OpenTelemetry][13].

[13]: /fr/opentelemetry/setup/collector_exporter/deploy/

{{% /tab %}}
{{< /tabs >}}

Notez l'endpoint que les pods utilisent pour atteindre le collecteur OpenTelemetry. Vous l'utilisez en tant que `<OTEL_COLLECTOR_HOST>` dans la ressource `Instrumentation`.

## Déployer le Datadog Agent pour les modules complémentaires du SDK DDOT {#deploy-the-datadog-agent-for-the-ddot-sdk-add-ons}

Cette section s'applique uniquement aux SDK DDOT. Datadog recommande un [Datadog Agent pour les modules complémentaires du SDK DDOT][6], tels que Live Debugger, Dynamic Instrumentation et Continuous Profiler.

1. Déployez le Datadog Agent. Consultez [Ajouter le Datadog Agent][5].
2. Notez le host du Datadog Agent. Vous l'utilisez en tant que `<DATADOG_AGENT_HOST>` dans la ressource `Instrumentation`.

## Créer la ressource Instrumentation {#create-the-instrumentation-resource}

1. Choisissez l'onglet correspondant à votre SDK OpenTelemetry.
2. Remplacez `<OTEL_COLLECTOR_HOST>` et l'environnement de déploiement par vos valeurs. Avec les SDK DDOT, remplacez également `<DATADOG_AGENT_HOST>` pour les modules complémentaires qui nécessitent le Datadog Agent.
3. Exécutez la commande pour créer la ressource `Instrumentation` dans l'espace de noms de vos charges de travail.

{{< tabs >}}
{{% tab "SDK DDOT" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: ddot-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
    # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
    - name: OTEL_TRACES_EXPORTER
      value: otlp
    - name: DD_TRACE_OTEL_ENABLED
      value: "true"
    - name: DD_TRACE_OTEL_SEMANTICS_ENABLED
      value: "true"
    - name: DD_METRICS_OTEL_ENABLED
      value: "true"
    # OTLP logs export: on for Java, and for Go through inject-sdk. The dotnet, nodejs, and python sections turn it off
    - name: DD_LOGS_OTEL_ENABLED
      value: "true"
    # Let the OpenTelemetry Collector compute the RED metrics
    - name: OTEL_TRACES_SPAN_METRICS_ENABLED
      value: "false"
    # Recommended: add the trace and span IDs to application logs, for trace-log correlation
    - name: DD_LOGS_INJECTION
      value: "true"
    # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
    - name: DD_AGENT_HOST
      value: <DATADOG_AGENT_HOST>
  # DDOT SDK images. The env of a language section takes precedence over the env list above
  java:
    image: datadog/dd-otel-autoinstrumentation-java:1.69.1-preview
  dotnet:
    image: datadog/dd-otel-autoinstrumentation-dotnet:3.59.0-preview
    env:
      # Load the DDOT SDK for .NET instead of the upstream OpenTelemetry SDK
      - name: CORECLR_PROFILER
        value: "{846F5F1C-F9AE-4B07-969E-05C26BC060D8}"
      - name: CORECLR_PROFILER_PATH
        value: /otel-auto-instrumentation-dotnet/linux/Datadog.Trace.ClrProfiler.Native.so
      - name: DD_DOTNET_TRACER_HOME
        value: /otel-auto-instrumentation-dotnet
      # Logs are collected from the standard output: OTLP export of the ILogger logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  nodejs:
    image: datadog/dd-otel-autoinstrumentation-js:6.27-preview
    env:
      # Logs are collected from the standard output: OTLP logs export would turn off the log injection
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  python:
    image: datadog/dd-otel-autoinstrumentation-python:4.17.2-preview
    env:
      # Logs are collected from the standard output: OTLP export of the logging module's logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
EOF
```

Conservez les quatre variables qui activent les SDK DDOT.

La valeur de `DD_LOGS_OTEL_ENABLED` dépend du langage. Chaque [page consacrée à un langage][10] en donne les raisons :

- **`true`** : dans la liste partagée `env`, pour Java et pour les charges de travail Go annotées avec `inject-sdk`.
- **`false`** : dans les sections `dotnet`, `nodejs` et `python`, dont le `env` prévaut.

Les logs de .NET, Node.js et Python sont collectés à partir de la sortie standard. Ils incluent les identifiants de trace et de span que `DD_LOGS_INJECTION=true` ajoute.

Pour les applications .NET sur des images basées sur musl telles qu'Alpine, faites pointer `CORECLR_PROFILER_PATH` vers le répertoire `linux-musl` à la place.

Le Datadog Agent ne prend en charge que les fonctionnalités spécifiques à Datadog. Vos traces, métriques et logs sont envoyés au collecteur OpenTelemetry avec ou sans lui. Consultez [Le Datadog Agent pour les modules complémentaires](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

[10]: /fr/opentelemetry/instrument/manually_managed_sdks/

{{% /tab %}}
{{% tab "SDK OpenTelemetry en amont" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: upstream-otel-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
EOF
```

L'opérateur OpenTelemetry utilise par défaut les images des SDK OpenTelemetry en amont de sa version. Pour fixer leurs versions, définissez `image` dans les sections `java`, `dotnet`, `nodejs` et `python`.

{{% /tab %}}
{{< /tabs >}}

Pour basculer entre les deux, modifiez les images et les variables des SDK DDOT. La configuration principale reste la même.

## Étapes suivantes {#next-steps}

1. [Annotez vos charges de travail][2]. Dans les annotations, utilisez l'espace de noms et le nom de votre ressource `Instrumentation`, par exemple `my-namespace/ddot-instrumentation` ou `my-namespace/upstream-otel-instrumentation`. Vous pouvez également utiliser `"true"` lorsqu'il s'agit de la seule ressource `Instrumentation` dans l'espace de noms de la charge de travail.
2. [Vérifiez la configuration][7].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/instrument/automatic_injection/#install-with-the-opentelemetry-kube-stack-installer
[2]: /fr/opentelemetry/instrument/automatic_injection/#annotate-your-workloads
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[4]: /fr/opentelemetry/setup/ddot_collector/kubernetes/#install-the-opentelemetry-operator
[5]: /fr/opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[6]: /fr/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[7]: /fr/opentelemetry/instrument/automatic_injection/#verify
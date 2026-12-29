---
description: Passez d'un collecteur OpenTelemetry en amont sur Kubernetes au collecteur
  DDOT en modifiant son image de conteneur, et revenez en arrière de la même manière.
further_reading:
- link: /opentelemetry/setup/ddot_collector/
  tag: Documentation
  text: Collecteur DDOT
- link: /opentelemetry/setup/ddot_collector/kubernetes/
  tag: Documentation
  text: Installer le collecteur DDOT sur Kubernetes
title: Migrer vers le collecteur DDOT
---
{{< callout header="faux" btn_hidden="true" >}}
Le collecteur DDOT est en préversion.
{{< /callout >}}

## Présentation {#overview}

Passez d'un collecteur OpenTelemetry en amont sur Kubernetes au [collecteur DDOT][1] en modifiant son image de conteneur. Vous conservez la configuration de votre pipeline. Pour revenir en arrière, restaurez l'image d'origine.

Votre exportateur reste le même. Les pipelines qui utilisent l'exportateur OTLP HTTP continuent de fonctionner après le changement, et le passage à l'exportateur Datadog, recommandé par Datadog pour le collecteur DDOT, est facultatif.

Pour configurer un nouveau collecteur à la place, consultez [Installer le collecteur DDOT sur Kubernetes][2]. Pour exécuter votre pipeline parallèlement au Datadog Agent, consultez [Migrer vers le collecteur de l'Agent][3].

## Avant de basculer {#before-you-switch}

1. Vérifiez que le collecteur DDOT inclut tous les composants utilisés par votre configuration. Comparez les récepteurs, processeurs, exportateurs, connecteurs et extensions de votre configuration avec les [composants inclus][4]. Si votre configuration utilise un composant que le collecteur DDOT n'inclut pas, le collecteur ne démarre pas.
1. Stockez votre clé d'API Datadog dans un secret Kubernetes, comme décrit dans [Stocker votre clé d'API Datadog][5]. Le collecteur DDOT envoie des données sur lui-même et sur son host à Datadog ; il a donc besoin de la clé d'API même si vos pipelines n'utilisent pas l'exportateur Datadog.
1. Ajoutez ces variables à l'environnement du collecteur : `spec.env` pour l'opérateur, `extraEnvs` pour le chart Helm du collecteur, ou `collectors.<COLLECTOR_NAME>.env` pour kube-stack. Vous n'avez pas besoin de modifier la configuration de votre pipeline :

   ```yaml
   - name: DD_API_KEY
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: api-key
   - name: DD_SITE
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: site
   - name: K8S_NODE_NAME
     valueFrom:
       fieldRef:
         fieldPath: spec.nodeName
   - name: DD_HOSTNAME
     value: $(K8S_NODE_NAME)-<CLUSTER_NAME>
   ```

   `DD_HOSTNAME` donne à chaque nœud un nom de host cohérent. Sans cela, le collecteur se ferme s'il ne peut pas détecter de nom de host, par exemple sur un nœud sans métadonnées de fournisseur cloud. Gardez `K8S_NODE_NAME` au-dessus de `DD_HOSTNAME`, car Kubernetes développe `$(K8S_NODE_NAME)` uniquement à partir des variables définies plus tôt dans la liste. Remplacez `<CLUSTER_NAME>` par le nom de votre cluster.

   Avec l'un ou l'autre chart Helm (Collector ou kube-stack), omettez `K8S_NODE_NAME` et définissez `DD_HOSTNAME` sur `$(OTEL_K8S_NODE_NAME)-<CLUSTER_NAME>`. Les deux charts définissent `OTEL_K8S_NODE_NAME` avant vos entrées.

1. Choisissez un tag d'image, puis remplacez `<DDOT_VERSION>` par celui-ci dans les étapes suivantes. Pour connaître les tags disponibles, consultez [datadog/ddot-collector][6] sur Docker Hub.

   La dernière version est `{{% version key="ddot_version" %}}`, which is based on OpenTelemetry Collector `v{{% version key="collector_version" %}}`. Pour conserver la version du collecteur OpenTelemetry que vous utilisez déjà, choisissez la version DDOT correspondante dans [OpenTelemetry Collector versions][8].

   Utilisez la version 7.84.0 ou ultérieure. Les versions antérieures peuvent échouer au démarrage lorsque votre configuration n'utilise pas l'exportateur Datadog.

## Modifiez l'image {#change-the-image}

{{< tabs >}}
{{% tab "Opérateur" %}}
Dans votre ressource `OpenTelemetryCollector`, définissez `spec.image`. Ceci modifie uniquement ce collecteur :

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: <COLLECTOR_NAME>
spec:
  image: datadog/ddot-collector:<DDOT_VERSION>
```

Appliquez la modification :

```shell
kubectl apply -f <COLLECTOR_FILE>
```
{{% /tab %}}
{{% tab "Helm" %}}
1. Dans le fichier de valeurs de votre chart Collector, définissez `image.repository` et `image.tag` :

   ```yaml
   image:
     repository: datadog/ddot-collector
     tag: <DDOT_VERSION>
   ```

1. Si votre fichier de valeurs définit `command.name`, supprimez-le. L'image du collecteur DDOT n'inclut pas les binaires en amont, tels que `otelcol-contrib`.
1. Trouvez le nom de votre release et la version du chart. La colonne `CHART` indique la version, telle que `opentelemetry-collector-{{% version key="otel_collector_chart_version" %}}` :

   ```shell
   helm list
   ```

1. Mettez à niveau la release. Définissez `--version` sur la version du chart que vous utilisez déjà, afin que la mise à niveau ne modifie que l'image :

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-collector \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```
{{% /tab %}}
{{% tab "Kube-stack" %}}
1. Dans votre fichier de valeurs `opentelemetry-kube-stack`, définissez l'image du collecteur par défaut de l'opérateur :

   ```yaml
   opentelemetry-operator:
     manager:
       collectorImage:
         repository: datadog/ddot-collector
         tag: <DDOT_VERSION>
   ```

   Cette image s'applique à chaque collecteur de la release qui ne définit pas son propre `image`.

1. Trouvez le nom de votre release et la version du chart. La colonne `CHART` indique la version :

   ```shell
   helm list
   ```

1. Mettez à niveau la release. Définissez `--version` sur la version du chart que vous utilisez déjà, afin que la mise à niveau ne modifie que l'image :

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-kube-stack \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```

L'opérateur redémarre, puis met à jour chaque collecteur. Cela peut prendre une minute.
{{% /tab %}}
{{< /tabs >}}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">Pour FED, utilisez le tag <code>&lt;DDOT_VERSION&gt;-fips</code> pour l'image DDOT conforme à la norme FIPS. Consultez <a href="/agent/configuration/fips-compliance/">la conformité FIPS</a>.</div>
{{% /site-region %}}

## Vérifiez le changement {#check-the-switch}

1. Attendez que les nouveaux pods soient opérationnels. Remplacez `<DAEMONSET_NAME>` par le nom du DaemonSet de votre collecteur :
   - Opérateur : `<COLLECTOR_NAME>-collector`
   - Chart Helm Collector : `<RELEASE_NAME>-opentelemetry-collector-agent`
   - Kube-stack : `<RELEASE_NAME>-<COLLECTOR_NAME>-collector`

   ```shell
   kubectl rollout status daemonset/<DAEMONSET_NAME> --timeout=5m
   ```

1. Vérifiez que les pods exécutent l'image du collecteur DDOT :

   ```shell
   kubectl get daemonset <DAEMONSET_NAME> -o jsonpath='{.spec.template.spec.containers[0].image}'
   ```

1. Vérifiez que vos données atteignent Datadog, comme décrit dans [Vérifier la configuration][7]. Si les pods ne démarrent pas, consultez [Dépannage](#troubleshooting).

## Revenir en arrière {#switch-back}

Restaurez l'image que vous utilisiez auparavant et appliquez le changement de la même manière: avec `kubectl apply` pour l'opérateur ou `helm upgrade` pour un chart Helm. Pour l'opérateur, vous pouvez également supprimer `spec.image` pour utiliser l'image par défaut de l'opérateur. Si vous avez supprimé `command.name` des valeurs du chart Collector, restaurez-le.

Les variables que vous avez ajoutées pour le collecteur DDOT, telles que `DD_HOSTNAME`, peuvent rester. Le collecteur en amont les ignore.

## Dépannage {#troubleshooting}

Vérifiez les logs du collecteur pour ces erreurs :

```shell
kubectl logs daemonset/<DAEMONSET_NAME>
```

`'receivers' unknown type: "<NAME>"`
: Votre configuration utilise un composant que le collecteur DDOT n'inclut pas. L'erreur indique le type de composant, tel que `receivers` ou `exporters`. Supprimez le composant ou revenez en arrière.

`panic: config was not properly validated`
: Le collecteur ne trouve pas sa clé d'API. Vérifiez que `DD_API_KEY` est défini à partir de votre secret et que le secret se trouve dans l'espace de noms du collecteur.

`unable to reliably determine the host name`
: Définissez `DD_HOSTNAME`, comme décrit dans [Avant de basculer](#before-you-switch). Si `DD_HOSTNAME` est défini mais que l'erreur persiste, vérifiez que sa valeur ne contient pas de `$(K8S_NODE_NAME)` ou `$(OTEL_K8S_NODE_NAME)` non développé.

`exec: "/otelcol-contrib": stat /otelcol-contrib: no such file or directory`
: Les valeurs de votre chart Collector définissent `command.name`. Supprimez-le.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/setup/ddot_collector/
[2]: /fr/opentelemetry/setup/ddot_collector/kubernetes/
[3]: /fr/opentelemetry/migrate/ddot_collector/
[4]: /fr/opentelemetry/setup/ddot_collector/#opentelemetry-collector-components
[5]: /fr/opentelemetry/setup/ddot_collector/kubernetes/#store-your-datadog-api-key
[6]: https://hub.docker.com/r/datadog/ddot-collector/tags
[7]: /fr/opentelemetry/setup/ddot_collector/kubernetes/#verify-the-setup
[8]: /fr/opentelemetry/setup/ddot_collector/#opentelemetry-collector-versions
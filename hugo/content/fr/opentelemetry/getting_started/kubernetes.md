---
description: Installez OpenTelemetry sur un cluster Kubernetes et envoyez des traces,
  des métriques et des logs à Datadog.
further_reading:
- link: /opentelemetry/correlate/
  tag: Documentation
  text: Corréler les données OpenTelemetry
- link: /opentelemetry/config/hostname_tagging/
  tag: Documentation
  text: Nom de host et tagging
- link: /opentelemetry/compatibility/
  tag: Documentation
  text: Compatibilité entre Datadog et OpenTelemetry
title: 'Guide de démarrage rapide : OpenTelemetry sur Kubernetes'
---
## Présentation {#overview}

Surveillez vos applications et votre infrastructure Kubernetes dans Datadog avec OpenTelemetry. Ce guide de démarrage rapide installe un collecteur, ajoute une instrumentation à votre application et vous montre où trouver vos services, traces et logs dans Datadog.

<div class="alert alert-info">Pour une configuration guidée dans Datadog, utilisez <a href="https://app.datadoghq.com/signup/setup/plan/opentelemetry">OpenTelemetry onboarding</a> dans l'application.</div>

Utilisez les composants DDOT, recommandés par Datadog et en version Preview, ou les composants OpenTelemetry en amont. Les étapes d'installation sont les mêmes. Sélectionnez votre configuration dans l'onglet **DDOT** ou **Upstream** à l'étape 1. Pour comparer les deux, consultez [Choisir une configuration][25].

Ce guide de démarrage rapide s'exécute sur Kubernetes, tout comme le collecteur DDOT. Sur d'autres plateformes, utilisez un collecteur OpenTelemetry en amont ou le Datadog Agent. Consultez [Envoyer des données OpenTelemetry à Datadog][17].

## Prérequis {#prerequisites}

- Un cluster Kubernetes avec un accès cluster-admin via `kubectl`.
- [Helm][4] v4 ou version ultérieure, et `curl`.
- Une [clé d'API Datadog][5].
- Une application qui s'exécute dans le cluster sous forme de Deployment, écrite en Java, Python, Node.js ou .NET.

## 1. Définissez votre configuration {#1-set-your-configuration}

Définissez ces variables d'environnement dans le terminal que vous utilisez pour le reste de ce guide de démarrage rapide :

{{< tabs >}}
{{% tab "DDOT" %}}

**Remarque** : Les SDK DDOT et le collecteur DDOT sont en version Preview.

```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
export DD_INSTALL_FLOW=ddot
export K8S_CLUSTER_TYPE="<CLUSTER_TYPE>"
export K8S_CLUSTER_NAME="<CLUSTER_NAME>"
export DEPLOYMENT_ENVIRONMENT_NAME="<ENVIRONMENT>"
```

Le programme d'installation installe également le Datadog Operator et le Datadog Agent dans l'espace de noms `datadog`. Datadog recommande d'exécuter le Datadog Agent parallèlement à DDOT pour les fonctionnalités spécifiques à Datadog des SDK DDOT, telles que Live Debugger, Dynamic Instrumentation, l'échantillonnage configuré à distance et Continuous Profiler. Vos traces, métriques et logs transitent toujours via OTLP vers le collecteur. Voir [Compatibilité des fonctionnalités](/opentelemetry/compatibility/#feature-compatibility). Pour ignorer le Datadog Agent, définissez également `DD_AGENT_ENABLED=false`. Sans cela, ces fonctionnalités ne sont pas disponibles.

Pour installer également le [Full-Host Profiler](/profiler/enabling/full_host/) (Limited Availability), définissez `DD_HOST_PROFILER_ENABLED=true`. Cela nécessite des nœuds Linux avec un noyau 5.10 ou ultérieur et Kubernetes 1.30 ou ultérieur.

{{% /tab %}}
{{% tab "Upstream" %}}

```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
export DD_INSTALL_FLOW=upstream
export K8S_CLUSTER_TYPE="<CLUSTER_TYPE>"
export K8S_CLUSTER_NAME="<CLUSTER_NAME>"
export DEPLOYMENT_ENVIRONMENT_NAME="<ENVIRONMENT>"
```

{{% /tab %}}
{{< /tabs >}}

Remplacez les espaces réservés :

| Variable | Valeur |
|---|---|
| `DD_API_KEY` | Votre clé d'API Datadog. |
| `DD_SITE` | Le domaine de votre [site Datadog][6]. Pour {{< region-param key=dd_datacenter code="true" >}}, c'est {{< region-param key="dd_site" code="true" >}}. |
| `K8S_CLUSTER_TYPE` | `eks`, `gcp`, `aks` ou `other`. Pour `eks`, `gcp` et `aks`, les collecteurs détectent le nom du cluster, vous pouvez donc omettre `K8S_CLUSTER_NAME`. |
| `K8S_CLUSTER_NAME` | À définir lorsque `K8S_CLUSTER_TYPE` est `other`. Un nom pour votre cluster Kubernetes, composé de lettres minuscules, de chiffres et de traits d'union. Datadog l'affiche dans Kubernetes Explorer. |
| `DEPLOYMENT_ENVIRONMENT_NAME` | Le tag `env` pour toutes vos données, telles que `staging`, composé de lettres minuscules, de chiffres et de traits d'union. Si vous l'omettez, le programme d'installation utilise `production`. |

## 2. Exécutez le programme d'installation {#2-run-the-installer}

1. Exécutez le programme d'installation :

   ```shell
   DD_INSTALL_SOURCE=docs bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install)"
   ```

2. Attendez que l'opérateur OpenTelemetry soit prêt, puis listez les pods. L'opérateur OpenTelemetry n'instrumente que les pods qui démarrent une fois qu'il est prêt.

   ```shell
   kubectl rollout status deployment/opentelemetry-kube-stack-opentelemetry-operator -n opentelemetry-operator-system --timeout=5m
   kubectl get pods -n opentelemetry-operator-system
   ```

   En une minute ou deux, ces pods sont `Running` : l'opérateur OpenTelemetry, kube-state-metrics, le collecteur `cluster` et un collecteur `daemon` pour chaque nœud.

## 3. Instrumentez votre application {#3-instrument-your-application}

Dans le cadre du parcours DDOT, si votre application inclut déjà un SDK, consultez [Adapter un déploiement existant][28] avant d'ajouter l'annotation.

1. Ajoutez l'annotation de langage au modèle de pod de votre Deployment. Remplacez `<DEPLOYMENT_NAME>` et `<NAMESPACE>` par le nom et l'espace de noms de votre Deployment, et `<LANGUAGE>` par `java`, `python`, `nodejs` ou `dotnet` :

   ```shell
   kubectl patch deployment <DEPLOYMENT_NAME> -n <NAMESPACE> --type merge -p '{"spec":{"template":{"metadata":{"annotations":{"instrumentation.opentelemetry.io/inject-<LANGUAGE>":"opentelemetry-operator-system/opentelemetry-kube-stack"}}}}}'
   kubectl rollout status deployment/<DEPLOYMENT_NAME> -n <NAMESPACE> --timeout=5m
   ```

   Le correctif redémarre les pods avec l'instrumentation : le SDK DDOT pour le parcours DDOT, ou le SDK OpenTelemetry en amont pour le parcours Upstream. La deuxième commande attend la fin du redémarrage. Le SDK envoie des données au collecteur `daemon`, vous n'avez donc pas besoin de définir d'endpoint.

2. Envoyez quelques requêtes à votre application afin qu'elle produise des traces.

## 4. Vérifiez vos données dans Datadog {#4-verify-your-data-in-datadog}

Les données apparaissent en quelques minutes. `<SERVICE_NAME>` est le nom de votre Deployment, sauf si vous avez défini un autre nom de service. `<ENVIRONMENT>` est la valeur que vous avez définie à l'étape 1.

| Vérifiez | Où regarder | Ce que vous voyez |
|---|---|---|
| Services | [Catalog][9] : définissez l'environnement sur `<ENVIRONMENT>` et recherchez `<SERVICE_NAME>`. | La page de service, avec les requêtes, les erreurs et la latence. |
| Traces | [Trace Explorer][10] : recherchez `service:<SERVICE_NAME> env:<ENVIRONMENT>`. | Traces que vous pouvez ouvrir pour voir leurs spans. |
| Logs | [Log Explorer][15] : recherchez `service:<SERVICE_NAME> env:<ENVIRONMENT>`. | Les logs de votre application. |

## Dépannage {#troubleshooting}

### Aucune donnée dans Datadog {#no-data-in-datadog}

Vérifiez que `DD_SITE` correspond à votre site Datadog et que votre clé d'API est valide. Recherchez les erreurs d'exportation dans les logs du collecteur `daemon` :

```shell
kubectl logs -n opentelemetry-operator-system daemonset/opentelemetry-kube-stack-daemon-collector | grep -iE "403|401|forbidden|exporting failed"
```

Un code `403` ou `401` indique généralement que la clé d'API ou le site est incorrect.

### Votre service n'apparaît pas {#your-service-doesnt-appear}

Vérifiez que l'annotation nomme le langage de votre application. Si c'est le cas, les pods ont probablement démarré avant que l'opérateur OpenTelemetry ne soit prêt. Redémarrez le Deployment pour que ses pods démarrent avec l'instrumentation :

```shell
kubectl rollout restart deployment <DEPLOYMENT_NAME> -n <NAMESPACE>
```

Pour plus d'aide, consultez [Dépannage d'OpenTelemetry][16].

## Modifiez votre configuration {#change-your-configuration}

Le programme d'installation installe le chart Helm [OpenTelemetry Kube Stack][7] avec ses propres fichiers de valeurs. Pour modifier la configuration, placez vos modifications dans un fichier de valeurs. Ensuite, une fois les variables de l'étape 1 définies, exécutez à nouveau le programme d'installation depuis le dossier contenant votre fichier :

```shell
DD_INSTALL_SOURCE=docs bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install)" install my-values.yaml
```

Le programme d'installation applique votre fichier par-dessus ses propres fichiers de valeurs. Pour savoir ce que vous pouvez définir, consultez le [README du programme d'installation][24].

## Étapes suivantes {#next-steps}

- **Instrumenter davantage de services** : annotez leurs Deployments comme à l'[étape 3](#3-instrument-your-application). Pour ajouter des spans et des métriques personnalisés, consultez [Instrumenter vos applications][8].
- **Taguer vos données** : découvrez comment Datadog utilise `service.name`, `deployment.environment.name` et `service.version` dans [Unified service tagging][18].
- **Gérer le Collector vous-même (facultatif)** : pour installer et gérer le Collector avec vos propres charts Helm ou la configuration de l'OpenTelemetry Operator au lieu du programme d'installation, consultez [Installer le Collector DDOT sur Kubernetes][19] ou [Configurer le Collector OpenTelemetry en amont][20].

## Désinstallez {#uninstall}

<div class="alert alert-warning">Le script de désinstallation supprime les <code>opentelemetry-operator-system</code>, <code>cert-manager</code>, et <code>datadog</code> espaces de noms. Il supprime également les définitions de ressources personnalisées pour cert-manager, l'OpenTelemetry Operator et le Datadog Operator. Cela supprime toutes les ressources correspondantes dans le cluster, y compris les ressources créées par d'autres outils, comme un Datadog Agent que vous avez installé séparément.</div>

1. Supprimez l'annotation de votre Deployment. Ses pods redémarrent sans instrumentation :

   ```shell
   kubectl patch deployment <DEPLOYMENT_NAME> -n <NAMESPACE> --type json -p '[{"op":"remove","path":"/spec/template/metadata/annotations/instrumentation.opentelemetry.io~1inject-<LANGUAGE>"}]'
   ```

2. Exécutez le script de désinstallation et saisissez `yes` lorsqu'il vous le demande :

   ```shell
   bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/uninstall)"
   ```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: https://helm.sh/docs/intro/install/
[5]: /fr/account_management/api-app-keys/#api-keys
[6]: /fr/getting_started/site/
[7]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[8]: /fr/opentelemetry/instrument/
[9]: https://app.datadoghq.com/software
[10]: https://app.datadoghq.com/apm/traces
[15]: https://app.datadoghq.com/logs
[16]: /fr/opentelemetry/troubleshooting/
[17]: /fr/opentelemetry/setup/
[18]: /fr/opentelemetry/correlate/#prerequisite-unified-service-tagging
[19]: /fr/opentelemetry/setup/ddot_collector/kubernetes/
[20]: /fr/opentelemetry/setup/collector_exporter/?tab=kubernetes
[24]: https://github.com/DataDog/opentelemetry-examples/tree/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[25]: /fr/opentelemetry/#choose-a-setup
[28]: https://github.com/DataDog/opentelemetry-examples/blob/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md
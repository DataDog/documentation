---
further_reading:
- link: profiler/enabling/full_host
  tag: Documentation
  text: Activation du Full-Host Profiler
- link: https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy
  tag: Code source
  text: Instructions de déploiement du Full-Host Profiler
private: true
title: Dépannage du Full-Host Profiler
---
Utilisez cette page pour diagnostiquer les problèmes courants du Full-Host Profiler, tels que les pods qui ne démarrent pas, les profils qui n'apparaissent pas dans Datadog et les noms de fonction manquants. Les étapes couvrent à la fois les chemins de déploiement du Datadog Agent et d'OpenTelemetry.

## Rechercher les logs du Full-Host Profiler {#find-the-full-host-profiler-logs}

Confirmez que les pods du Full-Host Profiler s'exécutent sur les nœuds attendus :

```shell
kubectl get pods -n <NAMESPACE> -o wide
```

Si vous utilisez un chemin de déploiement du Datadog Agent, le Full-Host Profiler s'exécute en tant que sidecar dans l'Agent DaemonSet. Si vous utilisez un chemin de déploiement OpenTelemetry, il s'exécute dans son propre DaemonSet de l'OpenTelemetry Collector.

Vérifiez les logs du chemin de déploiement que vous avez utilisé.

Pour les chemins de déploiement du Datadog Agent, utilisez le conteneur sidecar du Full-Host Profiler :

```shell
kubectl logs -n <NAMESPACE> <DATADOG_AGENT_POD_NAME> -c host-profiler
```

Pour les chemins de déploiement OpenTelemetry, le pod possède un seul conteneur :

```shell
kubectl logs -n <NAMESPACE> <POD_NAME>
```

Recherchez les erreurs de clé d'API, les erreurs d'endpoint, les erreurs réseau, les erreurs de permission ou les échecs de validation de configuration du Collector.

## Échec du démarrage du pod {#pod-does-not-start}

Inspectez les événements du pod :

```shell
kubectl describe pod -n <NAMESPACE> <POD_NAME>
```

Causes courantes :

- **Erreurs de récupération d'image** : vérifiez que le tag de l'image de prévisualisation dans vos valeurs ou manifestes est correct et que le cluster peut récupérer l'image depuis `registry.datadoghq.com`.
- **Secret contenant la clé d'API manquant** : pour les exemples de chemins de déploiement OpenTelemetry, assurez-vous que le Secret `datadog-secret` existe dans le même espace de noms que le Full-Host Profiler et contient la clé `api-key`. Pour vérifier que la clé existe sans afficher sa valeur :

  ```shell
  kubectl get secret -n <NAMESPACE> datadog-secret \
    -o jsonpath='{.data.api-key}' | wc -c
  ```

  Une valeur supérieure à `0` signifie que la clé encodée est présente.

- **Politique de sécurité du cluster** : le profilage eBPF à l'échelle du host nécessite un accès au niveau du host, y compris `hostPID: true`, des montages du noyau du host et des capacités Linux liées à eBPF. Si votre cluster utilise Pod Security Admission, OPA Gatekeeper, Kyverno ou un autre contrôleur d'admission, assurez-vous qu'il autorise les paramètres du chemin de déploiement que vous utilisez. Le Full-Host Profiler ne s'exécute pas en tant que conteneur privilégié.
- **Erreurs de profil SELinux** : les exemples de déploiement utilisent le type SELinux `spc_t`. Si ce type n'est pas disponible dans votre environnement, remplacez-le par un type équivalent pris en charge par votre distribution et votre politique de sécurité. Consultez les [instructions de déploiement du Full-Host Profiler][1] pour le paramètre `seLinuxOptions` correspondant à votre chemin de déploiement. Le remplacement doit autoriser l'accès au host et aux processus dont le Full-Host Profiler a besoin.
- **Erreurs de profil Seccomp ou AppArmor** : dans les chemins de déploiement OpenTelemetry, un conteneur d'initialisation installe automatiquement le profil seccomp. Si le pod est bloqué lors de l'initialisation, inspectez les logs du conteneur d'initialisation. Dans le chemin de prévisualisation de Datadog Operator, seccomp est facultatif et doit être configuré manuellement si vous l'activez. AppArmor est facultatif ; si vous l'activez, assurez-vous que le profil est chargé sur chaque nœud où le Full-Host Profiler peut s'exécuter.
- **Environnement non pris en charge** : cette prévisualisation nécessite des nœuds Kubernetes qui prennent en charge les DaemonSets au niveau du host. Les environnements Serverless, à nœuds virtuels et à nœuds restreints ne sont pas pris en charge. Consultez [Environnements pris en charge][2].

## Profils absents de Datadog {#profiles-do-not-appear-in-datadog}

Les profils apparaissent généralement sur la page [Datadog Profiler][3] quelques minutes après la fin du déploiement.

Si aucun profil n'apparaît :

1. Confirmez que les pods du Full-Host Profiler s'exécutent sur les nœuds attendus.
2. Vérifiez les logs du Full-Host Profiler pour détecter des erreurs d'exportation ou de configuration.
3. Vérifiez que `DD_SITE` correspond à votre site Datadog. Par exemple, utilisez `datadoghq.com`, `datadoghq.eu` ou un autre [site Datadog][4] pris en charge.
4. Vérifiez que la clé d'API Datadog est accessible au Full-Host Profiler. Les chemins de déploiement OpenTelemetry la lisent à partir du secret configuré. Les chemins de déploiement du Datadog Agent utilisent la configuration de l'Agent par défaut.
5. Assurez-vous que le cluster autorise la sortie vers `https://otlp.<DD_SITE>`. Si vous avez activé NetworkPolicy ou CiliumNetworkPolicy, vérifiez que la politique activée autorise le trafic OTLP sortant vers Datadog.
6. Dans l'interface utilisateur du Datadog Profiler, vérifiez les filtres de plage horaire, d'environnement, de service et de host sélectionnés.

## Profils manquants ou regroupés sous le mauvais service {#profiles-are-missing-or-grouped-under-the-wrong-service}

Si des profils apparaissent pour certaines charges de travail mais pas pour un processus spécifique :

- Assurez-vous que la charge de travail s'exécute sur un nœud où le DaemonSet du Full-Host Profiler est planifié.
- Assurez-vous que le processus s'exécute assez longtemps pour être échantillonné et exporté. Les processus de courte durée peuvent ne pas apparaître immédiatement.
- Définissez `OTEL_SERVICE_NAME` ou `DD_SERVICE` sur la charge de travail afin que les profils apparaissent sous le service attendu. Si aucune variable d'environnement n'est définie, le Full-Host Profiler déduit le nom du service à partir du nom du binaire, tel que `java` ou `python` pour les charges de travail interprétées.
- Définissez `DD_ENV` et `DD_VERSION` pour un filtrage plus riche dans l'interface utilisateur du Datadog Profiler.

## Noms de fonction manquants ou difficiles à lire {#function-names-are-missing-or-hard-to-read}

Pour les langages compilés tels que C, C++, Rust et Go, les symboles de débogage sont requis pour obtenir des noms de fonction lisibles.

Le Full-Host Profiler envoie les symboles de débogage à Datadog lorsqu'ils sont disponibles localement. Si les symboles de débogage ont été supprimés de vos binaires de production, envoyez séparément ceux de vos artefacts de compilation à Datadog. Consultez [Symboles de débogage][5].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy
[2]: /fr/profiler/enabling/full_host/#supported-environments
[3]: https://app.datadoghq.com/profiling
[4]: /fr/getting_started/site/
[5]: /fr/profiler/enabling/full_host/#debug-symbols
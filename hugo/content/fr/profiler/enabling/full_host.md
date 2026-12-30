---
algolia:
  tags:
  - ebpf
  - ebpf profiler
  - full-host profiler
  - full host profiler
  - host profiler
  - opentelemetry ebpf profiler
  - otel profiler
  - otel ebpf
aliases:
- /fr/profiler/enabling/ebpf/
- /fr/profiler/ebpf/
description: Activez le Full-Host Profiler de Datadog, basé sur l'eBPF Profiler d'OpenTelemetry
  (OTel), pour collecter des profils CPU sur tous les processus des nœuds Kubernetes.
further_reading:
- link: getting_started/profiler
  tag: Documentation
  text: Prise en main du profileur
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: Blog
  text: Passez à OpenTelemetry à votre rythme avec Datadog OpenTelemetry (DDOT)
title: Activation du Full-Host Profiler
---
{{< callout url="#" btn_hidden="true" header="Disponibilité limitée" >}}
Le Full-Host Profiler est en disponibilité limitée. Essayez-le gratuitement pendant 14 jours, à compter du moment où le profileur envoie des données pour la première fois. Pour continuer à l'utiliser après la fin de l'essai, contactez l'équipe Datadog chargée de votre compte.
{{< /callout >}}

Le Full-Host Profiler collecte des profils CPU sur tous les processus d'un nœud Kubernetes sans modifier ni redémarrer vos applications. Il s'exécute en tant que DaemonSet et est basé sur l'[eBPF Profiler d'OpenTelemetry][1].

## Cas d'utilisation {#use-cases}

Utilisez le Full-Host Profiler pour :

- **Obtenez une visibilité CPU sur l'ensemble du parc** : profilez chaque processus d'un cluster sans instrumenter chaque service.
- **Profilez les charges de travail natives et tierces** : profilez les services C, C++ et Rust, ainsi que les composants tiers ou open source tels que les proxys et les bases de données.
- **Déboguez au-delà des limites d'exécution** : suivez l'utilisation du CPU depuis Python, Java ou Node.js jusqu'aux bibliothèques natives et au noyau.
- **Utilisez le profilage basé sur OpenTelemetry** : exportez les profils via OTLP avec le Datadog Agent ou de manière autonome avec OpenTelemetry Helm ou Operator.

## Environnements pris en charge {#supported-environments}

| Exigence | Pris en charge |
|---|---|
| Système d'exploitation | Linux |
| Noyau | 5.10 ou version ultérieure |
| Architecture de processeur | `amd64` ou `arm64` |
| Charge de travail Kubernetes | DaemonSet au niveau du host avec `hostPID: true` (Kubernetes autogéré, EKS sur EC2, GKE Standard, pools de nœuds de VM AKS) |
| Version de Kubernetes | 1.30 ou version ultérieure pour les exemples OpenTelemetry autonomes |

**Non pris en charge** : installations directes sur un host ou une VM, Docker sans Kubernetes, environnements d'exécution serverless et modes Kubernetes sans DaemonSets au niveau du host (tels qu'EKS sur Fargate, GKE Autopilot et les nœuds virtuels AKS).

### Langages et environnements d'exécution pris en charge {#supported-languages-and-runtimes}

Le Full-Host Profiler établit le profil des binaires compilés et des environnements d'exécution gérés ou interprétés sans modification du code ni indicateurs de compilation :

- **Compilés et natifs** : C, C++, Rust, Go et Zig, ainsi que le noyau Linux et les bibliothèques système (voir [Symboles de débogage](#debug-symbols)).
- **Gérés et interprétés** : JVM (HotSpot), Python, Ruby, PHP, Node.js (V8), .NET, Perl et Erlang.

## Déploiement {#deployment}

Choisissez le chemin de déploiement qui correspond à votre cluster Kubernetes :

{{< tabs >}}
{{< tab "Datadog Agent" >}}

<p>Utilisez ce chemin si votre cluster exécute déjà le Datadog Agent (y compris avec le Collector de l'Agent). Le Full-Host Profiler s'exécute en tant que sidecar dans l'Agent DaemonSet afin que l'Agent enrichisse les profils avec des métadonnées d'infrastructure.</p>

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/helm.md" tag="GitHub" >}}Guide du chart Helm de Datadog{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/operator.md" tag="GitHub" >}}Guide du Datadog Operator{{< /nextlink >}}
{{< /whatsnext >}}

{{< /tab >}}
{{< tab "OpenTelemetry" >}}

<p>Utilisez ce chemin pour déployer avec les outils OpenTelemetry, sans nécessiter de Datadog Agent. Le Full-Host Profiler s'exécute dans son propre DaemonSet OpenTelemetry Collector et peut fonctionner parallèlement à d'autres distributions de Collector. Les exemples nécessitent Kubernetes 1.30 ou une version ultérieure.</p>

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/helm.md" tag="GitHub" >}}Guide du chart Helm d'OpenTelemetry{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/operator.md" tag="GitHub" >}}Guide de l'OpenTelemetry Operator{{< /nextlink >}}
{{< /whatsnext >}}

{{< /tab >}}
{{< /tabs >}}

### Consommation des ressources {#resource-usage}

Lors des tests Datadog sur des clusters Kubernetes denses, le Full-Host Profiler consomme en moyenne environ 15m de CPU et 350 MB de mémoire par nœud (l'utilisation réelle dépend de la densité des nœuds, du renouvellement des processus et du traitement des symboles de débogage). Les exemples de déploiement définissent des limites de conteneur par défaut de `500m` de CPU et `1Gi` de mémoire ; consultez [Quelle surcharge dois-je prévoir ?][2] pour obtenir des conseils sur le réglage.

## Après le déploiement {#after-deploying}

Les profils apparaissent sur la page [Datadog Profiler][3] en quelques minutes. Pour commencer à étudier les performances avec Continuous Profiler, consultez [Getting Started with Profiler][4].

### Nommage du service {#service-naming}

<div class="alert alert-info">Définissez <b>OTEL_SERVICE_NAME</b> ou <b>DD_SERVICE</b> sur chaque charge de travail que vous souhaitez identifier séparément. Si les deux sont définis, Datadog utilise <b>DD_SERVICE</b>.</div>

Si vous ne définissez pas de nom de service, le profileur utilise par défaut le nom du binaire. Pour les langages interprétés, il s'agit du nom de l'interpréteur (tel que `java` ou `python`), de sorte que plusieurs services utilisant le même runtime sont regroupés.

Vous pouvez également définir `DD_ENV` et `DD_VERSION`, ou `deployment.environment.name` et `service.version` dans `OTEL_RESOURCE_ATTRIBUTES` pour filtrer les profils par environnement et par version. Pour connaître l'ordre de priorité détaillé, consultez [Comment le Full-Host Profiler nomme-t-il les services ?][5].

### Symboles de débogage {#debug-symbols}

Pour les langages compilés tels que C, C++, Rust et Go, les symboles de débogage sont requis pour que les noms de fonction apparaissent dans les profils.

Le Full-Host Profiler téléverse les symboles de débogage vers Datadog lorsqu'ils sont disponibles localement. Si les symboles de débogage ont été retirés de vos binaires de production, consultez [Téléverser des symboles de débogage][6].

## Security {#security}

Pour profiler chaque processus sur un nœud, le Full-Host Profiler a besoin d'une visibilité sur les processus au niveau du host, mais il ne s'exécute pas en tant que conteneur privilégié. Les guides de déploiement limitent son accès avec :

- **Privilèges minimaux** : s'exécute avec `hostPID: true`, supprime les capacités Linux par défaut et ajoute uniquement ce qui est nécessaire pour le profilage eBPF (pas de `CAP_SYS_ADMIN`).
- **Conteneur durci** : utilise un système de fichiers racine en lecture seule, applique un profil seccomp qui refuse tout par défaut et s'exécute en tant qu'utilisateur non root dans les exemples de déploiement.
- **AppArmor optionnel** : fournit un profil pour restreindre l'exécution des fichiers binaires.

Pour obtenir la liste complète des capacités Linux, des notes sur SELinux et des politiques réseau, consultez [De quels privilèges de sécurité le Full-Host Profiler a-t-il besoin ?][7].

## Relation avec OpenTelemetry {#relationship-to-opentelemetry}

Le Full-Host Profiler est une distribution d'OpenTelemetry Collector basée sur [OpenTelemetry eBPF Profiler][1] qui exporte les profils via le protocole OpenTelemetry (OTLP).

Le signal OTLP Profiles est en [Alpha][8], et le signal ainsi que l'eBPF Profiler amont restent en développement actif ; les versions amont peuvent donc introduire des changements incompatibles ou affectant les performances. Datadog contribue activement en amont au signal OTLP Profiles, à l'OpenTelemetry eBPF Profiler, ainsi qu'aux spécifications de partage de contexte [process][9] et [thread][10] qui posent les bases de la corrélation entre traces et profils.

S'appuyant sur ces composants amont, la distribution Datadog est prise en charge par Datadog pour une utilisation en production et ajoute :

- **Valeurs par défaut testées à grande échelle** : configuration dont l'impact sur les performances et la stabilité a été testé sur des milliers de hosts.
- **Téléversement automatique des symboles de débogage** : téléverse les symboles de débogage locaux des binaires C, C++, Go et Rust sans étape CI distincte (voir [Symboles de débogage](#debug-symbols)).
- **Configuration de conteneur renforcée** : prise en charge de l'exécution sans privilèges root, profil seccomp et profil AppArmor facultatif (voir [Security](#security)).

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-ebpf-profiler
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-overhead-should-i-expect
[3]: https://app.datadoghq.com/profiling
[4]: /fr/getting_started/profiler/
[5]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#how-does-the-host-profiler-name-services
[6]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#do-i-need-debug-symbols
[7]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-security-privileges-does-the-host-profiler-require
[8]: https://opentelemetry.io/blog/2026/profiles-alpha/
[9]: https://github.com/open-telemetry/opentelemetry-specification/pull/4719
[10]: https://github.com/open-telemetry/opentelemetry-specification/pull/4947
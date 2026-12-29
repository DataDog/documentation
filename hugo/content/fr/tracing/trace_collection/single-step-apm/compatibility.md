---
aliases:
- /fr/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/
further_reading:
- link: /tracing/trace_collection/automatic_instrumentation/single-step-apm/
  tag: Documentation
  text: Instrumentation APM en une étape
title: Compatibilité
---
## Présentation {#overview}

L'instrumentation en une seule étape (SSI) a des exigences de compatibilité qui varient selon le système d'exploitation, l'environnement et l'environnement d'exécution du langage. Cette page présente les plateformes prises en charge, les prérequis et les limitations connues susceptibles d'affecter SSI pour votre configuration spécifique.

## Compatibilité par environnement d'application {#compatibility-by-application-environment}

Sélectionnez votre environnement pour voir les prérequis de compatibilité et les limitations :

{{< tabs >}}
{{% tab "Host Linux" %}}

### Compatibilité {#compatibility}

- **Statut** : GA
- **Systèmes d'exploitation pris en charge** : consultez la [référence des distributions Linux](#linux-distributions-reference)
- **Architectures prises en charge** : x86_64, arm64

### Prérequis {#requirements}

- Datadog Agent avec instrumentation APM activée
- Une [distribution Linux prise en charge](#linux-distributions-reference)

### Limitations {#limitations}

- **SELinux** : Les environnements SELinux renforcés ne sont pas pris en charge.
- **Petites instances de VM** : les très petites instances (par exemple, `t2.micro`) peuvent dépasser les délais d'attente. Utilisez un type d'instance plus grand tel que `t2.small` ou supérieur.

{{% /tab %}}

{{% tab "Docker" %}}

### Compatibilité {#compatibility-1}

- **Statut** : GA
- **Systèmes d'exploitation pris en charge** : consultez la [référence des distributions Linux](#linux-distributions-reference)
- **Architectures prises en charge** : x86_64, arm64

### Prérequis {#requirements-1}

- Datadog Agent avec instrumentation APM activée
- Docker fonctionnant sur une [distribution Linux prise en charge](#linux-distributions-reference)

### Limitations {#limitations-1}

- **Mode Docker sans privilèges root** : lorsque Docker fonctionne sans privilèges root, mettez à jour le chemin du socket dans `/etc/datadog-agent/inject/docker_config.yaml` afin que SSI puisse se connecter à Docker. Le chemin par défaut est `/run/user/$UID/docker.sock`, mais il peut varier selon votre environnement.
- **Shims `runc` personnalisés** : Si votre environnement utilise des shims `runc` personnalisés (par exemple, pour des charges de travail GPU), mettez à jour l'entrée `runtimes` dans `/etc/datadog-agent/inject/docker_config.yaml` pour inclure à la fois votre environnement d'exécution personnalisé et l'environnement d'exécution Datadog requis pour SSI.

{{% /tab %}}

{{% tab "Kubernetes" %}}

<div class="alert alert-info">La prise en charge d'EKS Fargate est en préversion.</div>

### Compatibilité {#compatibility-2}

- **Statut** : GA
- **Pools de nœuds pris en charge** : nœuds Linux uniquement (voir [référence des distributions Linux](#linux-distributions-reference))
- **Architectures prises en charge** : x86_64, arm64

### Prérequis {#requirements-2}

- [Datadog Admission Controller][1] activé
- Nœuds Kubernetes exécutant une [distribution Linux prise en charge](#linux-distributions-reference)

### Limitations {#limitations-2}

- **Pools de nœuds Linux uniquement** : seuls les pools de nœuds Linux sont pris en charge.
- **Pods Windows** : pour les clusters Kubernetes avec des pods Windows, utilisez l'inclusion/exclusion d'espaces de noms ou spécifiez une annotation dans l'application pour les exclure de l'injection de bibliothèque.

[1]: /fr/containers/cluster_agent/admission_controller/

{{% /tab %}}

{{% tab "Windows IIS" %}}

### Compatibilité {#compatibility-3}

- **Statut** : GA
- **Runtimes pris en charge** : .NET uniquement

### Prérequis {#requirements-3}

- Datadog Agent v7.67.1 ou version ultérieure
- Datadog .NET SDK v3.19.0 ou version ultérieure
- Applications s'exécutant dans IIS

### Limitations {#limitations-3}

- **IIS uniquement** : seules les applications .NET s'exécutant dans IIS sont prises en charge.

{{% /tab %}}

{{% tab "Serverless" %}}

### Compatibilité {#compatibility-4}

- **Statut** : Preview
- **Plateformes prises en charge** :
  - **Amazon ECS Fargate** : tâches Linux (`x86_64`, `arm64`)
  - **Google Cloud Run** : services de conteneurs et fonctions de 2e génération (`x86_64`)
  - **Azure Container Apps** : applications de conteneur (`x86_64`)
  - **Azure App Service** : applications Web Linux basées sur le code (`x86_64`)

### Prérequis {#requirements-4}

- L'un des outils d'instrumentation Datadog pris en charge suivants :
  - Datadog CLI (`@datadog/datadog-ci`) v5.25.0 ou version ultérieure
  - Module Terraform Amazon ECS Fargate v1.3.0 ou version ultérieure
  - Module Terraform Google Cloud Run v2.3.0 ou version ultérieure
  - Module Terraform Azure Container Apps v1.3.0 ou version ultérieure
  - `datadog-cdk-constructs-v2` v5.3.0 ou version ultérieure (Amazon ECS Fargate uniquement)
- **Azure App Service (Linux Code)** : accès au [site SCM (Kudu)][1] de l'application

### Limitations {#limitations-4}

- **Workloads non pris en charge** : les tâches et applications Windows, les fonctions Cloud Run (1re gén.), les jobs Cloud Run, les Azure Web Apps conteneurisées et les Azure Function Apps ne sont pas pris en charge.
- **Contraintes de runtime de plateforme** : .NET n'est pas pris en charge sur ECS Fargate `arm64`. Ruby n'est pas pris en charge sur Azure App Service (Linux Code).
- **Go** : Go n'est pas pris en charge. Installez plutôt `dd-trace-go` dans l'image de votre application.

[1]: https://learn.microsoft.com/en-us/azure/app-service/resources-kudu

{{% /tab %}}
{{< /tabs >}}

## Runtimes de langage pris en charge {#supported-language-runtimes}

SSI instrumente automatiquement les applications écrites dans les langages suivants en [chargeant un SDK de langage Datadog compatible][2] au moment de l'exécution. Sélectionnez votre langage pour voir les versions minimales du SDK, les versions de runtime prises en charge et les éventuelles limitations.

<div class="alert alert-info">

La compatibilité SSI dépend de deux facteurs :

1. **Version du SDK** : SSI doit prendre en charge la version du SDK de langage Datadog.
2. **Version du runtime** : Le SDK de langage Datadog doit prendre en charge la version du runtime de langage de votre application.

Si l'une ou l'autre de ces exigences n'est pas remplie, SSI se replie sans erreur et votre application s'exécute sans instrumentation.

</div>

{{< programming-lang-wrapper langs="java,python,ruby,nodejs,dotnet,php" >}}

{{< programming-lang lang="java" >}}

### Version minimale du SDK {#minimum-sdk-version}

**SDK Java** : 1.44.0 ou version ultérieure

### Versions de runtime prises en charge {#supported-runtime-versions}

Pour une liste complète des versions Java prises en charge, consultez la [documentation de compatibilité du SDK Java][1].

<div class="alert alert-info">SSI utilise le <code>--enable-native-access=ALL-UNNAMED</code> paramètre sous Java 24 et les versions ultérieures pour autoriser l'accès natif à l'ensemble du code du classpath. Ceci est nécessaire pour des produits tels que Profiling, qui nécessite un accès natif. Consultez <a href="https://openjdk.org/jeps/472">JEP 472</a> pour plus d'informations.</div>

### Limitations {#limitations-5}

Par défaut, SSI n'instrumente pas certaines applications et bibliothèques Java afin d'éviter une baisse des performances ou des traces non exploitables. Ces exclusions sont définies dans la [liste de refus du SDK Java][2]. Si votre charge de travail figure sur cette liste, SSI ne charge pas le SDK Java.

### Problèmes connus {#known-issues}

**Longueur des variables d'environnement** : si votre application utilise de nombreuses options de ligne de commande ou variables d'environnement, vous pourriez rencontrer des échecs d'initialisation. Cela se produit généralement lorsque vous avez de nombreux arguments JVM ou d'autres configurations de démarrage. Pour résoudre ce problème :
- Réduisez les arguments JVM non essentiels
- Envisagez de déplacer certaines configurations vers un fichier `.properties`
- Vérifiez les logs de l'application pour repérer d'éventuelles erreurs d'initialisation spécifiques

[1]: /fr/tracing/trace_collection/compatibility/java/
[2]: https://github.com/DataDog/dd-trace-java/blob/master/metadata/requirements.json

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

### Version minimale du SDK {#minimum-sdk-version-1}

**SDK Python** : 2.20.1 ou version ultérieure

### Versions d'exécution prises en charge {#supported-runtime-versions-1}

**Version minimale de Python** : 3.7 ou version ultérieure

Pour une liste complète des versions de Python prises en charge, consultez la [documentation de compatibilité du SDK Python][1].

### Considérations sur le système d'exploitation {#operating-system-considerations}

Python 3.7+ est disponible par défaut uniquement sur :
- CentOS Stream 8+
- Red Hat Enterprise Linux 8+

Pour les autres distributions, vous devrez peut-être installer Python 3.7+ séparément.

### Problèmes connus {#known-issues-1}

**Serveurs WSGI avec pré-fork** : les applications Python s'exécutant sous des serveurs WSGI avec pré-fork peuvent subir des plantages des processus de travail (SIGSEGV) au démarrage lorsque SSI est activé. Cela affecte uWSGI en mode pré-fork, gunicorn avec `--preload` et Apache `mod_wsgi` en mode démon avec préchargement.

Les versions récentes du SDK Python incluent des correctifs partiels. Consultez la [page des versions de dd-trace-py][2] pour connaître l'état actuel.

Pour atténuer le problème :
- Désactivez SSI pour le service concerné. Consultez la [page de configuration SSI de votre plateforme][3] pour connaître les étapes de suppression.
- Passez à un modèle de déploiement à chargement différé (par exemple, gunicorn sans `--preload`, ou uWSGI avec le mode lazy-apps).
- Installez le [SDK Python][4] manuellement (`pip install ddtrace` + `ddtrace-run`) au lieu d'utiliser SSI.

[1]: /fr/tracing/trace_collection/compatibility/python
[2]: https://github.com/DataDog/dd-trace-py/releases
[3]: /fr/tracing/trace_collection/automatic_instrumentation/single-step-apm/#instrument-sdks-across-applications
[4]: /fr/tracing/trace_collection/dd_libraries/python/

{{< /programming-lang >}}

{{< programming-lang lang="ruby" >}}

### Version minimale du SDK {#minimum-sdk-version-2}

**SDK Ruby** : 2.6.0 ou version ultérieure


### Versions d'exécution prises en charge {#supported-runtime-versions-2}

Pour obtenir la liste complète des versions de Ruby prises en charge, consultez la [documentation de compatibilité du SDK Ruby][1].

### Exigences relatives au système d'exploitation {#operating-system-requirements}

- Nécessite des distributions Linux utilisant glibc 2.17 ou une version ultérieure
- Non compatible avec Alpine Linux ou d'autres distributions basées sur musl
- Nécessite Bundler >= 2.4, < 4.0 et RubyGems >= 3.4, < 4.0

### Problèmes connus {#known-issues-2}

**Désinstallation de SSI** : lors de la désinstallation de l'instrumentation en une étape d'une application Ruby, suivez ces étapes pour éviter les erreurs :

1. **Avant la désinstallation** : effectuez une sauvegarde de vos `Gemfile` et `Gemfile.lock`.
2. **Après la désinstallation**, effectuez l'une des opérations suivantes :
   - Restaurez vos `Gemfile` et `Gemfile.lock` d'origine.
   - Exécutez `bundle install` pour reconstruire vos dépendances.

[1]: /fr/tracing/trace_collection/compatibility/ruby

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

### Version minimale du SDK {#minimum-sdk-version-3}

**SDK Node.js** : 4.0 ou version ultérieure

### Versions d'exécution prises en charge {#supported-runtime-versions-3}

Pour obtenir la liste complète des versions de Node.js prises en charge, consultez la [documentation de compatibilité du SDK Node.js][1].

### Considérations relatives au système d'exploitation {#operating-system-considerations-1}

Les versions de Node.js prises en charge sont disponibles par défaut uniquement sur :
- CentOS Stream 9+
- Red Hat Enterprise Linux 9+

Pour les autres distributions, vous devrez peut-être installer Node.js séparément.

### Limitations {#limitations-6}

- **Modules ESM** : l'instrumentation des modules ESM (ECMAScript modules) n'est pas prise en charge.

[1]: /fr/tracing/trace_collection/compatibility/nodejs

{{< /programming-lang >}}

{{< programming-lang lang="dotnet" >}}

### Version minimale du SDK {#minimum-sdk-version-4}

**SDK .NET** : 3.7.0 ou version ultérieure

### Versions d'exécution prises en charge {#supported-runtime-versions-4}

SSI prend en charge les environnements d'exécution .NET Core et .NET Framework. Pour obtenir une liste complète des versions prises en charge, consultez :

- [Compatibilité du SDK .NET Core][1]
- [Compatibilité du SDK .NET Framework][2]

### Problèmes connus {#known-issues-3}

**Profileurs .NET préexistants** : l'API de profilage du CLR .NET ne charge qu'un seul profileur par processus. Si votre application possède déjà un profileur .NET (Datadog ou un autre fournisseur APM), SSI s'installe correctement, mais le profileur préexistant est prioritaire lors de l'exécution. Par conséquent, aucune trace Datadog n'atteint l'Agent.

Pour résoudre ce problème, supprimez les variables d'environnement `CORECLR_*` conflictuelles et toutes les entrées `LD_PRELOAD` qui font référence au profileur préexistant avant d'activer SSI :

- **Hôtes Linux et Docker** : supprimez les variables de l'environnement de démarrage de votre application, puis redémarrez l'application.
- **Kubernetes** : le webhook d'admission SSI ne remplace pas les variables `CORECLR_*` injectées par l'opérateur, le conteneur d'initialisation ou le modèle de pod d'un autre fournisseur. Supprimez les variables de leur source (l'opérateur qui les a injectées, un conteneur d'initialisation, le modèle de pod ou les valeurs Helm), puis redémarrez les pods concernés.

Pour plus de détails sur la contrainte d'un seul profileur du CLR .NET, consultez [Installation de .NET Core][3].

[1]: /fr/tracing/trace_collection/compatibility/dotnet-core
[2]: /fr/tracing/trace_collection/compatibility/dotnet-framework
[3]: /fr/tracing/trace_collection/dd_libraries/dotnet-core/#installation-and-getting-started

{{< /programming-lang >}}

{{< programming-lang lang="php" >}}

### Version minimale du SDK {#minimum-sdk-version-5}

**SDK PHP** : 1.6.0 ou version ultérieure

### Versions d'exécution prises en charge {#supported-runtime-versions-5}

Pour une liste complète des versions de PHP prises en charge, consultez la [documentation de compatibilité du SDK PHP][1].

### Limitations {#limitations-7}

SSI se désactive automatiquement lorsqu'il détecte :
- Compilation Just-In-Time (JIT) de PHP
- L'une des extensions suivantes :
  - Xdebug
  - ionCube Loader
  - NewRelic
  - Blackfire
  - pcov

<div class="alert alert-info">Si vous devez exécuter SSI parallèlement à ces outils, vous pouvez forcer son activation en définissant <code>DD_INJECT_FORCE=true</code>.</div>

[1]: /fr/tracing/trace_collection/compatibility/php

{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Référence des distributions Linux {#linux-distributions-reference}

Les distributions Linux et architectures suivantes sont prises en charge pour SSI sur toutes les plateformes de déploiement (hôtes Linux, Docker, Kubernetes) :

| Système d'exploitation                           | Version                                          | Architecture                        |
|------------------------------|--------------------------------------------------|-------------------------------------|
| Amazon Linux                 | 2, 2022, 2023                                    | x86_64, arm64                       |
| CentOS                       | 7, 8                                             | x86_64, arm64                       |
| Debian                       | 8, 9, 10, 11, 12, 13                             | x86_64, arm64 (9 et versions ultérieures)         |
| Red Hat                      | 7, 8, 9, 10                                      | x86_64, arm64                       |
| Ubuntu                       | 14.04, 16.04, 18.04, 20.04, 22.04, 24.04, 26.04 (LTS) | x86_64, arm64 (16.04 et versions ultérieures) |
| Fedora                       | 26 et versions ultérieures                                     | x86_64, arm64 (27 et versions ultérieures)        |
| AlmaLinux                    | 8, 9, 10                                         | x86_64, arm64                       |
| Oracle Linux                 | 8, 9, 10                                         | x86_64, arm64                       |
| Rocky Linux                  | 8, 9, 10                                         | x86_64, arm64                       |
| SUSE Linux Enterprise Server | 12, 15, 16                                       | x86_64                              |
| openSUSE Leap                | 15, 16                                           | x86_64                              |

<div class="alert alert-info">Pour connaître les exigences supplémentaires du système d'exploitation spécifiques à votre langage de programmation, consultez <a href="#supported-language-runtimes">Environnements d'exécution des langages pris en charge</a>.</div>

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/containers/cluster_agent/admission_controller/
[2]: /fr/tracing/guide/injectors/
---
description: Comprenez comment les SDK côté serveur de Feature Flags de Datadog reçoivent
  la configuration des flags.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Configurer les Feature Flags côté serveur
- link: /feature_flags/implementation_patterns/serverless/
  tag: Documentation
  text: Utiliser les Feature Flags dans des environnements serverless
- link: /remote_configuration/
  tag: Documentation
  text: En savoir plus sur Remote Configuration
title: Sources de configuration des SDK côté serveur
---
Les [SDK serveur][3] des Feature Flags de Datadog évaluent les indicateurs de fonctionnalité localement. La source de configuration détermine comment les SDK reçoivent la configuration des indicateurs de fonctionnalité. Les SDK serveur prennent en charge deux modèles de livraison :

- **Livraison Agentless** : Le SDK interroge le réseau de diffusion de contenu (CDN) géré par Datadog via HTTPS. La livraison Agentless utilise toujours le CDN et n'utilise pas de Datadog Agent.
- **Livraison par l'Agent** : Un Datadog Agent reçoit la configuration des indicateurs de fonctionnalité via [Remote Configuration][1] et la transmet au SDK.

## Choisir une source de configuration {#choose-a-configuration-source}

| Source | Modèle de livraison | Prérequis |
|---|---|---|
| `agentless` | Livraison Agentless depuis le CDN géré par Datadog. C'est la valeur par défaut pour les nouvelles configurations. | Une clé d'API dans l'application et un accès HTTPS sortant. PHP nécessite un paramètre de source explicite. |
| `remote_config` | Livraison par l'Agent via Remote Configuration. | Un Agent accessible avec Remote Configuration activé et une clé d'API. Java nécessite également `-javaagent`. |

Utilisez les [guides de démarrage propres à chaque langage][3] pour la configuration minimale. Redémarrez l'application après avoir modifié la source de configuration.

## Utiliser la livraison sans agent {#use-agentless-delivery}

Utilisez ces versions ou des versions ultérieures :

| SDK | Version minimale pour ce guide |
|---|---|
| Java `dd-openfeature` | 1.69.0 |
| Node.js `dd-trace` | 6.24.0 |
| Python `ddtrace` | 4.17.0 |
| Traceur .NET et `Datadog.FeatureFlags.OpenFeature` | 3.57.0 et 2.3.2 |
| Ruby `datadog` | 2.49.0 |
| Go `dd-trace-go` | 2.12.0 |
| PHP `datadog/dd-trace` | 1.28.0 |

Configurez l'application avant le démarrage :

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Si votre organisation utilise un site autre que `datadoghq.com`, définissez `DD_SITE`. Pour le site sélectionné, utilisez {{< region-param key="dd_site" code="true" >}}. `DD_ENV` doit sélectionner l'environnement des indicateurs de fonctionnalité souhaité. `DD_SERVICE` et `DD_VERSION` sont des paramètres d'attribution facultatifs.

Initialisez le fournisseur Datadog comme indiqué sur la page du langage. Aucun paramètre de source ou d'activation n'est requis pour une nouvelle configuration, à l'exception de PHP. Pour PHP, définissez ceci avant le démarrage du processus :

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
```

La livraison Agentless pour Java utilise le SDK `dd-openfeature` autonome. .NET nécessite une instrumentation automatique, et PHP nécessite son extension native.

La configuration des indicateurs de fonctionnalité et la livraison des événements utilisent des connexions distinctes. Consultez [Envoyer la télémétrie des indicateurs de fonctionnalité][6] pour les expositions et les événements d'évaluation agrégés.

### Configurer la livraison agentless {#configure-agentless-delivery}

La livraison Agentless prend également en charge ces paramètres opérationnels :

| Variable d'environnement | Par défaut | Description |
|---|---|---|
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL` | Endpoint géré par Datadog | Remplace l'endpoint de configuration des indicateurs sans agent ou l'URL de base. Consultez [Utiliser un endpoint sans agent personnalisé](#use-a-custom-agentless-endpoint). |
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_POLL_INTERVAL_SECONDS` | `30` | Entier positif qui définit le temps entre les tentatives d'interrogation terminées. Java et Ruby n'imposent pas de limite supérieure à cet intervalle. Node.js, Python et .NET plafonnent les valeurs à 3 600 secondes. Go accepte des valeurs allant jusqu'à 3 600 secondes et revient à 30 secondes pour les valeurs non valides ou hors plage. |
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_REQUEST_TIMEOUT_SECONDS` | `5` | Entier positif qui définit le délai d'attente pour une demande de configuration individuelle. Go accepte des valeurs allant jusqu'à 300 secondes et revient à 5 secondes pour les valeurs non valides ou hors plage. |

Le SDK récupère la configuration en arrière-plan et évalue les flags localement. Les évaluations de flags individuels n'effectuent pas de requêtes réseau. Avec la livraison Agentless, le SDK effectue les opérations suivantes :

- Interroge toutes les 30 secondes par défaut
- Utilise un délai d'expiration de requête de 5 secondes par défaut
- Utilise des ETags pour éviter de télécharger une configuration inchangée
- Préserve la dernière configuration acceptée lors d'erreurs temporaires de réseau ou de charge utile
- Empêche les interrogations qui se chevauchent

Le CDN géré par Datadog utilise des points de présence distribués mondialement, le peering réseau et un routage redondant. Les emplacements de service sont donc susceptibles d'être géographiquement proches de la plupart des charges de travail des applications.

Conservez `DD_API_KEY` dans un gestionnaire de secrets et ne l'exposez qu'au processus d'application qui charge la configuration des flags. La livraison Agentless envoie la clé d'API directement depuis l'application vers Datadog via HTTPS.

### Utilisez un endpoint sans agent personnalisé {#use-a-custom-agentless-endpoint}

L'endpoint géré par Datadog est recommandé pour les déploiements standard. Pour les tests avancés, le développement local ou un proxy géré par l'opérateur, remplacez-le par `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL` :

{{< code-block lang="bash" >}}
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL=http://localhost:8080
{{< /code-block >}}

L'URL personnalisée doit utiliser HTTP ou HTTPS. S'il ne contient qu'une origine ou un chemin racine, le SDK ajoute le chemin de configuration des indicateurs standard. S'il contient un chemin non racine, le SDK utilise ce chemin comme endpoint complet.

Le SDK envoie `DD_API_KEY` uniquement via HTTPS vers l'endpoint par défaut géré par Datadog. Il ne transmet jamais la clé d'API Datadog à un endpoint personnalisé. Les endpoints personnalisés peuvent utiliser HTTP pour un développement local contrôlé ; utilisez HTTPS pour tout endpoint en dehors de l'environnement de développement local.

Si le paramètre d'endpoint personnalisé est invalide, le SDK maintient le fournisseur désactivé, enregistre l'erreur de configuration et les évaluations renvoient les valeurs par défaut fournies par l'appelant.

La livraison Agentless n'est pas disponible pour Datadog for Government dans les versions de SDK prises en charge. Les applications sur ce site continuent d'utiliser les valeurs par défaut fournies par l'appelant à moins qu'elles n'utilisent la livraison par l'Agent.

### Migrer une configuration Remote Configuration existante{#migrate-an-existing-remote-configuration-setup}

La mise à niveau d'un SDK ne modifie pas nécessairement la source de configuration d'une application existante. Le paramètre obsolète `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` peut conserver Remote Configuration lorsqu'aucune source n'est explicitement sélectionnée.

#### Passer à la livraison Agentless {#switch-to-agentless-delivery}

1. Installez la version du SDK indiquée dans le [tableau des versions Agentless](#use-agentless-delivery) ou une version ultérieure. Utilisez le code d'initialisation du guide consacré à ce langage.
2. Ajoutez `DD_API_KEY` au processus de l'application. Une clé d'API configurée uniquement sur l'Agent n'est pas disponible pour le SDK.
3. Conservez le même `DD_ENV` pour sélectionner l'environnement des indicateurs de fonctionnalité souhaité. Si votre organisation utilise un site autre que `datadoghq.com`, définissez `DD_SITE`.
4. Définissez `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` explicitement pendant la migration.
5. Supprimez `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` de la configuration de déploiement. Supprimez les paramètres Ruby `config.open_feature.enabled` et Node.js `experimental.flaggingProvider.enabled` du code de l'application.
6. Redémarrez l'application et ses processus de travail. Initialisez le fournisseur et attendez la configuration initiale lorsque le SDK le prend en charge. PHP attend pendant la première évaluation.
7. Évaluez un indicateur connu avec une valeur configurée différente de la valeur par défaut fournie par l'appelant. Inspectez les détails de l'évaluation pour détecter les erreurs. Modifiez l'indicateur à distance et confirmez que l'application reçoit la mise à jour.
8. Si l'application utilise des expositions aux expériences ou des événements d'évaluation, vérifiez-les séparément. Une évaluation réussie de l'indicateur ne prouve pas la transmission des événements.

Après la migration, la source explicite est facultative, sauf en PHP. Conservez-la lorsque le déploiement doit sélectionner explicitement la livraison Agentless.

Pour Java, utilisez `com.datadog.openfeature.Provider` à partir de `dd-openfeature` 1.69.0 ou version ultérieure. Le SDK autonome ne nécessite pas `-javaagent`. Conservez l'agent Java si l'application utilise l'APM ou une autre fonctionnalité d'agent.

Ne désactivez pas Remote Configuration globalement et ne supprimez pas le Datadog Agent si d'autres produits les utilisent. La modification de la source des Feature Flags ne modifie pas ces produits.

#### Restez sur la livraison par l'Agent ou effectuez un retour en arrière {#remain-on-agent-delivery-or-roll-back}

Définissez la source explicitement avant de supprimer les paramètres d'activation hérités :

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Conservez la clé d'API de l'Agent, l'accès réseau et la configuration de Remote Configuration. Java nécessite également `dd-java-agent` chargé avec `-javaagent`. Redémarrez l'application et vérifiez les mises à jour des indicateurs. Le SDK ne bascule pas automatiquement entre la livraison Agentless et la livraison par l'Agent après un échec de livraison.

Si l'ancien paramètre était `false`, remplacez-le par `DD_FEATURE_FLAGS_ENABLED=false` pour garder les Feature Flags désactivés.

<a id="use-agent-remote-configuration"></a>

## Utiliser la livraison par l'Agent {#use-agent-delivery}

Utilisez Datadog Agent 7.55 ou version ultérieure. Activez Remote Configuration pour l'organisation et l'Agent, et configurez la clé d'API sur l'Agent. Consultez [Remote Configuration][1] pour la configuration et les exigences réseau.

Définissez ceci dans l'application avant le démarrage :

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Pour Java, utilisez `dd-openfeature` et `dd-java-agent` 1.69.0 ou version ultérieure. Chargez l'agent Java dans la JVM :

```bash
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

Consultez la [configuration Java][4] pour l'enregistrement du fournisseur. L'agent Java intégré au processus et le Datadog Agent distinct sont tous deux nécessaires pour Remote Configuration en Java.

### Disponibilité de l'Agent {#agent-availability}

Avec la livraison par l'Agent, le SDK reçoit la configuration des indicateurs de fonctionnalité depuis le Datadog Agent. Le SDK envoie également les événements d'exposition aux expériences via l'Agent. La disponibilité de l'Agent a les effets suivants :

- **Démarrez l'Agent avant l'application.** Si l'application démarre avant que l'Agent ne soit disponible, redémarrez l'application une fois que l'Agent est disponible. Certains SDK peuvent ne pas réussir à charger la configuration des flags ou à envoyer des événements d'exposition aux expériences après que l'Agent est devenu disponible.
- **Avant l'arrivée de la première configuration, les évaluations de flag renvoient les valeurs par défaut.**
- **Si l'Agent s'arrête après que le SDK a reçu la configuration, le SDK conserve la dernière configuration.** Les évaluations de flag continuent d'utiliser cette configuration.
- **Le SDK peut perdre des événements d'exposition lorsque l'Agent n'est pas disponible.** Ne supposez pas que le SDK envoie ces événements après que l'Agent est devenu disponible.

## Configuration avancée {#advanced-configuration}

### Activez ou désactivez les indicateurs de fonctionnalité {#enable-or-disable-feature-flags}

Définissez `DD_FEATURE_FLAGS_ENABLED=false` pour désactiver le fournisseur et les deux modes de livraison. Une nouvelle configuration n'a pas besoin d'une valeur `true` explicite. En PHP, `true` seul n'active pas la livraison ; sélectionnez explicitement la source.

### Activation et facturation {#activation-and-billing}

Les demandes de configuration via la livraison sans agent ou la livraison par Agent contribuent à la facturation des Feature Flags côté serveur.

- En Java, Go, Python, Ruby, Node.js et .NET, l'interrogation sans agent démarre lorsque le code de l'application initialise ou accède au fournisseur.
- En PHP, le paramètre de source explicite active la livraison au démarrage du processus. L'enregistrement du fournisseur seul ne l'active pas.
- La sélection de `remote_config` active l'abonnement à Feature Flags Remote Configuration. Elle peut démarrer avant l'initialisation du fournisseur.

### Priorité de configuration {#configuration-precedence}

Utilisez une source explicite lors de la migration pour éviter les différences dans la façon dont les SDK de langage interprètent les paramètres hérités.

| Paramètre | Résultat |
|---|---|
| `DD_FEATURE_FLAGS_ENABLED=false` | Désactive les Feature Flags, quelle que soit la source. |
| Explicite `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` | Sélectionne la livraison sans agent. PHP l'utilise également pour activer la livraison. |
| Explicite `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` | Sélectionne la livraison par Agent. |
| Activation héritée sans source explicite | Peut préserver la livraison par Agent ou le comportement désactivé. Supprimez cette activation lors de la migration. |
| Aucune source ni aucun paramètre hérité | La livraison sans agent est utilisée lors de l'initialisation du fournisseur, sauf avec PHP, qui nécessite une sélection explicite de la source. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/remote_configuration/
[3]: /fr/feature_flags/server/
[4]: /fr/feature_flags/server/java/#use-agent-delivery
[6]: /fr/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
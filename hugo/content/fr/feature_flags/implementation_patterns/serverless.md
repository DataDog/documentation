---
description: Utilisez les SDK côté serveur de Datadog Feature Flags dans des environnements
  serverless, avec ou sans Datadog Agent.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Feature Flags côté serveur
- link: /feature_flags/concepts/configuration_sources/
  tag: Concept
  text: Sources de configuration des SDK côté serveur
- link: /remote_configuration/
  tag: Documentation
  text: Remote Configuration
- link: /serverless/
  tag: Documentation
  text: Serverless Monitoring
title: Environnements Serverless
---
## Présentation {#overview}

Tous les SDK serveur Datadog prennent en charge la livraison Agentless. Le SDK charge la configuration depuis le CDN géré par Datadog via HTTPS et évalue les flags localement. Un Datadog Agent n'est pas requis.

Utilisez les [guides de démarrage des SDK serveur][1] pour les versions canoniques et la configuration minimale. Ce guide couvre le déploiement sans serveur et la livraison d'événements.

## Configurer la livraison Agentless {#set-up-agentless-delivery}

1. Installez le SDK et le fournisseur pour le langage. Java utilise `dd-openfeature` autonome. .NET nécessite une instrumentation automatique. PHP nécessite l'extension native et un sidecar de sous-processus.
2. Configurez `DD_API_KEY` et `DD_ENV` dans l'application avant le démarrage. Si votre organisation utilise un site autre que `datadoghq.com`, définissez `DD_SITE`.
3. Pour PHP, définissez `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` avant le démarrage. Les autres nouvelles configurations ne nécessitent pas de paramètres de source ou d'activation.
4. Initialisez le fournisseur et attendez la configuration initiale lorsque cela est pris en charge. PHP attend lors de sa première évaluation.

Stockez les clés d'API dans le gestionnaire de secrets de la plateforme. Autorisez le trafic HTTPS sortant vers le service de configuration des flags Datadog. Chaque évaluation utilise la configuration locale ; elle n'envoie pas de demande de configuration.

Le SDK interroge toutes les 30 secondes par défaut. Il conserve la dernière configuration acceptée lors d'erreurs de distribution temporaires. Avant l'arrivée de la première configuration, les évaluations renvoient les valeurs par défaut fournies par l'appelant.

Consultez [Sources de configuration][2] pour les paramètres d'endpoint, d'interrogation et de délai d'expiration. Consultez [Migrer une configuration Remote Configuration existante][3] si l'application utilise des paramètres d'activation hérités.

## Envoyer la télémétrie des indicateurs de fonctionnalité{#send-feature-flag-telemetry}

La configuration des flags, les expositions aux expériences, les événements d'évaluation agrégés et les métriques OTLP utilisent des chemins de livraison distincts.

| SDK | Expositions aux expériences | Événements agrégés d'évaluation des flags | Chemin de livraison des événements avec livraison Agentless |
|---|---|---|---|
| Java | Pris en charge | Pris en charge | HTTPS direct ; un relais local compatible peut être utilisé avec l'agent Java |
| Node.js | Pris en charge | Pris en charge | Privilégiez un relais compatible ; à défaut, utilisez HTTPS directement |
| Python | Pris en charge | Pris en charge | Privilégiez un relais compatible ; à défaut, utilisez HTTPS directement |
| .NET | Pris en charge | Non pris en charge par les versions du fournisseur jusqu'à 2.3.2 | Privilégiez un relais compatible ; à défaut, utilisez HTTPS directement pour les expositions |
| Ruby | Pris en charge | Pris en charge | Privilégiez un relais compatible ; à défaut, utilisez HTTPS directement |
| Go | Pris en charge | Pris en charge | Privilégiez un relais compatible ; à défaut, utilisez HTTPS directement |
| PHP | Pris en charge | Pris en charge | Privilégiez un relais compatible ; à défaut, utilisez HTTPS directement |

Ces fonctionnalités s'appliquent aux [versions documentées des SDK][1]. La livraison directe des événements utilise la clé d'API de l'application et le site Datadog. Avec la livraison par l'Agent, les événements transitent par l'Agent. Consultez [Événements d'évaluation côté serveur et confidentialité][8] pour les contrôles de collecte, le hachage des clés de ciblage, `DD_FLAGGING_EVALUATION_COUNTS_ENABLED` et les limites de livraison directe.

Les expositions aux expériences ne sont générées que pour les flags associés à une expérience. Les événements d'évaluation agrégés et la métrique OTLP `feature_flag.evaluations` distincte sont des signaux différents. Configurez la métrique via [Server-Side Flag Evaluation Metrics][4]. La livraison Agentless ne configure pas d'exportateur OTLP.

### Utiliser un relais de télémétrie local {#use-a-local-telemetry-relay}

`serverless-init` est un relais local optionnel pour les chemins d'événements pris en charge. Ce n'est pas une source de configuration de Feature Flags. Gardez la source définie sur `agentless` pour continuer à utiliser la livraison Agentless.

Suivez [Serverless Monitoring][5] pour configurer un relais pris en charge pour la plateforme. Utilisez `serverless-init` 1.9.13 ou une version ultérieure pour la livraison d'événements EVP. Configurez sa clé d'API et son site séparément des identifiants de l'application.

### Vérifier la livraison des événements {#verify-event-delivery}

1. Vérifiez qu'un flag connu est évalué à partir de la configuration reçue.
2. Évaluez un flag associé à une expérience et confirmez que l'expérience reçoit une exposition.
3. Si le langage prend en charge les événements d'évaluation agrégés, confirmez que les données d'évaluation apparaissent dans Datadog.
4. Si vous utilisez un relais local, vérifiez sa connexion et ses logs de transfert.
5. Vérifiez le chemin OTLP séparément si l'application utilise `feature_flag.evaluations`.

## Livraison par l'Agent {#agent-delivery}

Utilisez ce chemin lorsque l'application doit recevoir la configuration d'un Datadog Agent existant. `serverless-init` ne remplace pas l'Agent pour Remote Configuration.

Configurez l'application :

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
export DD_AGENT_HOST='<PRIVATE_AGENT_HOSTNAME_OR_IP>'
export DD_TRACE_AGENT_PORT=8126
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Configurez l'Agent avec sa clé d'API, son site et Remote Configuration. L'application doit atteindre l'Agent via un réseau privé. L'Agent doit atteindre Datadog via HTTPS.

Pour Java, chargez `dd-java-agent` 1.69.0 ou une version ultérieure avec `-javaagent`, parallèlement à `dd-openfeature` 1.69.0 ou une version ultérieure. Utilisez la commande Java ou `JAVA_TOOL_OPTIONS` pour définir l'option JVM. Consultez [Java Remote Configuration][6].

## Considérations relatives à l'environnement d'exécution {#runtime-considerations}

- **Démarrages à froid :** L'initialisation bloquante ajoute le temps nécessaire pour recevoir la configuration initiale. Utilisez l'initialisation en arrière-plan si l'application peut fournir des valeurs par défaut au démarrage.
- **Java :** Le `dd-openfeature` autonome ne nécessite pas d'agent Java ni de couche de traçage pour une livraison Agentless.
- **.NET :** L'environnement d'exécution doit prendre en charge le profileur natif Datadog. Le package du fournisseur seul est insuffisant.
- **Ruby :** Utilisez un environnement d'exécution et une extension native pris en charge. Consultez [Ruby requirements][7].
- **PHP :** L'environnement d'exécution doit prendre en charge l'extension et le sidecar de sous-processus. Transmettez les variables de déploiement aux workers PHP avant le démarrage.
- **Environnements d'exécution Edge :** Vérifiez que la plateforme prend en charge le SDK sélectionné et ses dépendances natives. Les environnements d'exécution réservés aux navigateurs ne peuvent pas utiliser le fournisseur de traceur Node.js.

La livraison Agentless n'est pas disponible pour Datadog for Government. Utilisez une source de configuration prise en charge pour le site sélectionné.

## API publique et évaluation locale {#public-api-and-local-evaluation}

L'API publique Feature Flags gère les flags et les environnements. Utilisez le SDK serveur pour évaluer les flags localement au lieu d'interroger l'API de gestion pour chaque requête d'application.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/server/#getting-started
[2]: /fr/feature_flags/concepts/configuration_sources/
[3]: /fr/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[4]: /fr/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /fr/serverless/
[6]: /fr/feature_flags/server/java/#use-agent-delivery
[7]: /fr/feature_flags/server/ruby/#getting-started
[8]: /fr/feature_flags/guide/server_evaluation_events/
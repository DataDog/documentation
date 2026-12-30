---
description: Configurez les Datadog Feature Flags pour les applications côté serveur.
further_reading:
- link: /feature_flags/#how-feature-flags-sdks-work
  tag: Documentation
  text: Fonctionnement des SDK de Feature Flags
- link: /feature_flags/client/
  tag: Documentation
  text: Feature Flags côté client
- link: /remote_configuration/
  tag: Documentation
  text: Remote Configuration
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guide
  text: Configurer les métriques d'évaluation des Feature Flags côté serveur
- link: /feature_flags/concepts/flag_graphs/
  tag: Concept
  text: Graphiques des Feature Flags
- link: /feature_flags/implementation_patterns/serverless/
  tag: Documentation
  text: Environnements serverless et Feature Flags
- link: /feature_flags/concepts/configuration_sources/
  tag: Concept
  text: Sources de configuration des SDK côté serveur
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: Guide
  text: Configurer l'enrichissement des traces APM pour les Feature Flags
title: Feature Flags côté serveur
---
## Présentation {#overview}

Les SDK serveur de Feature Flags de Datadog utilisent la livraison Agentless : ils reçoivent la configuration des flags directement depuis le CDN géré par Datadog et évaluent les flags localement. La livraison Agentless ne nécessite pas de Datadog Agent.

Les SDK implémentent le [standard OpenFeature](https://openfeature.dev/docs/reference/intro/). Enregistrez le fournisseur Datadog auprès d'OpenFeature pour utiliser son API d'évaluation.

Pour comparer les SDK client et serveur, ou pour en savoir plus sur les concepts partagés tels que le contexte d'évaluation et le bucketing, consultez la section [Fonctionnement des SDK de Feature Flags][21] de la présentation des Feature Flags.

## Mise en route {#getting-started}

Choisissez un langage pour l'exemple minimal d'installation, de configuration et d'évaluation :

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/server/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/feature_flags/server/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/feature_flags/server/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/feature_flags/server/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/feature_flags/server/php/" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/feature_flags/server/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/feature_flags/server/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
{{< /card-grid >}}

Utilisez les versions de SDK suivantes ou ultérieures. Il s'agit des versions de référence pour les guides par langage et les instructions communes.

| SDK | Version minimale pour ce guide |
|---|---|
| Java `dd-openfeature` | 1.69.0 |
| Node.js `dd-trace` | 6.24.0 |
| Python `ddtrace` | 4.17.0 |
| Traceur .NET et `Datadog.FeatureFlags.OpenFeature` | 3.57.0 et 2.3.2 |
| Ruby `datadog` | 2.49.0 |
| Go `dd-trace-go` | 2.12.0 |
| PHP `datadog/dd-trace` | 1.28.0 |

Créez un flag avec le canal de distribution **Server** activé. Configurez une [clé d'API][2] Datadog et l'environnement du flag dans le processus de l'application :

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Si votre organisation utilise un site autre que `datadoghq.com`, définissez `DD_SITE`. Pour le site sélectionné, utilisez {{< region-param key="dd_site" code="true" >}}.

Ensuite, initialisez le fournisseur et évaluez le flag comme indiqué sur la page du langage. Aucune activation des Feature Flags ni aucun paramètre de source n'est requis pour les nouvelles configurations, sauf pour PHP :

```bash
# PHP requires explicit source selection before startup.
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
```

Java utilise la dépendance autonome `dd-openfeature`. .NET nécessite toujours que le traceur soit chargé avec l'instrumentation automatique. PHP nécessite toujours l'extension native. Consultez chaque guide de langage pour connaître les exigences d'exécution.

`DD_SERVICE` et `DD_VERSION` sont des paramètres d'attribution facultatifs. Les paramètres de métriques, de traçage et d'interrogation personnalisée ne sont pas requis pour recevoir des flags.

## Comment les SDK serveur reçoivent la configuration {#how-server-sdks-receive-configuration}

Les SDK serveur téléchargent les règles de ciblage pour l'environnement sélectionné par `DD_ENV` et les conservent en mémoire. La [source de configuration][8] détermine comment les règles arrivent :

Livraison Agentless
: La valeur par défaut pour les nouvelles configurations. Le SDK interroge le réseau de diffusion de contenu (CDN) géré par Datadog via HTTPS environ toutes les 30 secondes par défaut, en utilisant la clé d'API configurée dans l'application. En PHP, le processus sidecar Datadog interroge la configuration et la partage avec les processus worker PHP sur le même host.

Livraison par Agent
: Définissez `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`. Le Datadog Agent reçoit la configuration des flags via [Remote Configuration][1], et le client Remote Configuration du SDK interroge l'Agent toutes les 5 secondes par défaut.

Pour modifier les paramètres d'interrogation, de délai d'expiration ou d'endpoint, consultez la section [Configurer la livraison Agentless][22] de la page Sources de configuration des SDK serveur.

Chaque évaluation exécute les règles de ciblage en mémoire par rapport au contexte d'évaluation transmis à cette évaluation. Un seul processus peut évaluer des flags pour de nombreux utilisateurs, sessions ou requêtes sans télécharger de configuration supplémentaire.

## Mise en cache des SDK serveur {#server-sdk-caching}

Les SDK serveur stockent la configuration des flags et gèrent les configurations manquantes ou obsolètes de la manière suivante :

- Les SDK serveur conservent la configuration des flags en mémoire et ne l'écrivent pas sur le disque.
- Si une interrogation échoue en raison d'une erreur réseau, d'une réponse d'erreur ou d'une charge utile non valide, le SDK continue d'évaluer avec la dernière configuration acceptée.
- Avant que le SDK ne reçoive sa première configuration, les évaluations renvoient la valeur par défaut transmise dans votre code avec le code d'erreur `PROVIDER_NOT_READY`. Cela s'applique également après un redémarrage du processus alors que Datadog est inaccessible.
- L'initialisation du fournisseur peut attendre la première configuration. Le temps d'attente et la manière dont un délai d'expiration est signalé diffèrent selon le langage. Consultez le guide de configuration pour votre langage dans la section [Premiers pas](#getting-started).

Pour la livraison par l'Agent, consultez la section [Disponibilité de l'Agent][23] de la page Sources de configuration des SDK serveur.

## Collecter des traces avec les évaluations de flags {#collect-traces-with-flag-evaluations}

Utilisez cette configuration facultative pour examiner les erreurs de requête et la latence par variante de flag. Configurez le traçage APM, puis activez [l'enrichissement des traces APM][13] pour un SDK pris en charge. Le SDK attache les données d'évaluation des flags à la trace de requête active.

Pour Java, chargez `dd-java-agent` 1.69.0 ou une version ultérieure pour collecter des traces et y attacher les évaluations de flags. Consultez [Collecter des traces avec les évaluations de flags en Java][16]. Conservez la source de configuration des flags déjà utilisée par l'application lors de l'ajout du traçage.

Pour ajouter uniquement des Feature Flags à une configuration OpenTelemetry existante, utilisez [Option B : exécuter le SDK Datadog aux côtés d'OpenTelemetry][17]. Cela conserve le fournisseur de traçage et l'exportateur existants.

## Télémétrie facultative {#optional-telemetry}

La livraison de la configuration, la livraison des événements, les métriques et le traçage APM utilisent des chemins distincts :

- [Envoyer la télémétrie des indicateurs de fonctionnalité][15] : expositions aux expériences et événements agrégés d'évaluation des flags, avec prise en charge de la livraison directe ou d'un relais local.
- [Événements d'évaluation côté serveur et confidentialité][19] : contrôles de collecte des événements d'évaluation, hachage des clés de ciblage et limites de livraison directe.
- [Métriques d'évaluation des flags côté serveur][6] : la métrique OTLP `feature_flag.evaluations` distincte.
- [Enrichissement des traces APM][13] : données d'évaluation des flags jointes aux traces APM.

Définissez `DD_FEATURE_FLAGS_ENABLED=false` pour désactiver les Feature Flags. Consultez [Activation et facturation][14] pour savoir quand la livraison commence.

## Migrer depuis la livraison par l'Agent {#migrate-from-agent-delivery}

Un déploiement existant peut rester sur la livraison par l'Agent en raison de paramètres d'activation hérités. Suivez [Migrer une configuration Remote Configuration existante][7] pour déplacer les identifiants dans l'application, sélectionner la livraison Agentless et vérifier les mises à jour.

## Utiliser la livraison par l'Agent {#use-agent-delivery}

Pour conserver la livraison par l'Agent, configurez Datadog Agent 7.55 ou une version ultérieure avec [Remote Configuration][1] activée et une clé d'API. Définissez cette variable dans l'application :

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Pour Java, chargez également `dd-java-agent` 1.69.0 ou une version ultérieure avec `-javaagent`. Utilisez `dd-openfeature` 1.69.0 ou une version ultérieure. Consultez [la configuration de Remote Configuration pour Java][12].

Consultez [Sources de configuration des SDK serveur][8] pour connaître les exigences relatives à l'Agent, la priorité des sources et les paramètres de livraison.

## Tests avec des fournisseurs en mémoire {#testing-with-in-memory-providers}

Datadog prend en charge ces approches de test :

- **Tests d'intégration** : pointez `DatadogProvider` vers un environnement de test dédié et contrôlez les valeurs des Feature Flags depuis l'interface utilisateur de Datadog. Cela permet d'exercer le fournisseur réel et la source de configuration sélectionnée de bout en bout.
- **Tests unitaires** : remplacez `DatadogProvider` par le `InMemoryProvider` standard d'OpenFeature (ou un stub de test équivalent, lorsqu'aucun fournisseur en mémoire n'est disponible dans le langage) et définissez les valeurs des Feature Flags directement dans le code de test. Cela permet de garder les tests hermétiques et hors ligne.

Cette section couvre l'approche en mémoire. Comme l'API OpenFeature est conçue pour rendre les fournisseurs interchangeables au moment de l'exécution, votre code d'application ne change pas — seul le fournisseur enregistré lors de la configuration du test change.

Un test typique suit ce modèle :

1. Créez une map des clés de Feature Flags vers les variantes dans votre configuration de test.
2. Enregistrez un `InMemoryProvider` avec cette map via l'API OpenFeature.
3. Appelez le client OpenFeature dans les unités testées. Le `InMemoryProvider` renvoie les attributions de Feature Flags configurées lors de la configuration du test.
4. Réinitialisez le fournisseur lors du nettoyage du test pour éviter toute fuite d'état entre les tests.

Consultez la page du SDK de votre langage (sélectionnez-la en haut de cette page) pour obtenir un exemple de test concret.

## Exigences relatives aux attributs de contexte {#context-attribute-requirements}

<div class="alert alert-warning">
Les attributs du contexte d'évaluation doivent être des valeurs primitives plates (chaînes, nombres, booléens). Les objets et tableaux imbriqués <strong>ne sont pas pris en charge</strong> et entraînent l'abandon silencieux des événements d'exposition.
</div>

Datadog limite également le nombre d'attributs, la longueur des valeurs de chaîne et la taille des événements. Consultez [Limites des attributs][20].

Utilisez des attributs plats dans votre contexte d'évaluation :

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: req.session?.userID,
  companyId: req.session?.companyID,
  tier: 'enterprise'
};

const value = client.getBooleanValue('my-flag', false, evaluationContext);
{{< /code-block >}}

Évitez les objets et les tableaux imbriqués :

{{< code-block lang="javascript" >}}
// These attributes will cause exposure events to be dropped
const evaluationContext = {
  targetingKey: req.session?.userID,
  company: { id: req.session?.companyID },  // nested object - NOT SUPPORTED
  roles: ['admin', 'user']                   // array - NOT SUPPORTED
};
{{< /code-block >}}

## Exclure des sujets individuels {#opt-out-individual-subjects}

Configurez la télémétrie d'évaluation et la participation aux expériences indépendamment pour chaque sujet. Les exigences en matière de support et de version diffèrent selon le SDK. Consultez [Exclusion de l'évaluation des feature flags et de l'Experimentation][18] pour obtenir la matrice de support, le comportement des modes et des exemples propres à chaque langage.

Indiquez les préférences dans le contexte de chaque évaluation. Ne modifiez pas un contexte global partagé pour des requêtes serveur individuelles.

## Pour aller plus loin {#further-reading}

Pour les déploiements basés sur des pourcentages et le partitionnement déterministe, consultez [Répartition et randomisation du trafic](/feature_flags/concepts/traffic_splitting/).

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/remote_configuration
[2]: /fr/account_management/api-app-keys/#api-keys
[3]: https://app.datadoghq.com/organization-settings/remote-config
[4]: /fr/tracing/guide/#tutorials-enabling-tracing
[5]: /fr/feature_flags/implementation_patterns/serverless/
[7]: /fr/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[8]: /fr/feature_flags/concepts/configuration_sources/
[9]: /fr/feature_flags/server/nodejs/
[10]: /fr/feature_flags/server/java/
[11]: /fr/feature_flags/server/python/

[6]: /fr/feature_flags/guide/server_flag_evaluation_metrics/
[12]: /fr/feature_flags/server/java/#use-agent-delivery
[13]: /fr/feature_flags/guide/apm_trace_enrichment/
[14]: /fr/feature_flags/concepts/configuration_sources/#activation-and-billing

[15]: /fr/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[16]: /fr/feature_flags/server/java/#collect-traces-with-flag-evaluations
[17]: /fr/feature_flags/implementation_patterns/opentelemetry/#option-b-run-the-datadog-sdk-alongside-opentelemetry
[18]: /fr/feature_flags/concepts/opt_out/
[19]: /fr/feature_flags/guide/server_evaluation_events/
[20]: /fr/feature_flags/concepts/evaluation_context/#attribute-limits
[21]: /fr/feature_flags/#how-feature-flags-sdks-work
[22]: /fr/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[23]: /fr/feature_flags/concepts/configuration_sources/#agent-availability
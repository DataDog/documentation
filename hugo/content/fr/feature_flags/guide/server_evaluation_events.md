---
description: Comprenez les événements d'évaluation des indicateurs de fonctionnalité,
  leurs contrôles de confidentialité et la transmission des événements avec les SDK
  serveur Datadog Feature Flags.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Feature Flags côté serveur
- link: /feature_flags/concepts/configuration_sources/
  tag: Concept
  text: Sources de configuration des SDK côté serveur
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guide
  text: Configurer les métriques d'évaluation des Feature Flags côté serveur
title: Événements d'évaluation côté serveur et confidentialité
---
## Présentation {#overview}

Les SDK serveur Datadog Feature Flags peuvent envoyer des événements agrégés d'évaluation des indicateurs de fonctionnalité à Datadog via l'Event Platform Proxy (EVP) ou par ingestion directe. Ces événements comptabilisent les évaluations, y compris celles qui renvoient la valeur par défaut fournie par l'appelant. Le SDK regroupe et envoie les événements par lots en arrière-plan ; l'évaluation des indicateurs de fonctionnalité utilise une configuration locale.

Utilisez ces versions de SDK ou une version ultérieure pour le comportement de confidentialité des événements d'évaluation décrit dans ce guide. Pour Node.js, utilisez la version indiquée ou une version ultérieure au sein de la même ligne de version majeure :

| SDK | Version minimale | Transmission des événements |
|---|---|---|
| Node.js `dd-trace` | 6.20.0 (6.x) ou 5.131.0 (5.x) | Relais local avec repli direct |
| Java `dd-openfeature` et `dd-java-agent` | 1.68.0 | Relais local avec repli direct |
| Python `ddtrace` | 4.16.0 | Relais local avec repli direct |
| Go `dd-trace-go/v2` | 2.11.0 | Relais local avec repli direct |
| Ruby `datadog` | 2.46.0 | Relais local requis ; aucun repli direct |
| PHP `dd-trace-php` | 1.27.0 | Agent requis ; aucun repli direct |

Le repli direct nécessite la source de configuration `agentless`. PHP utilise Agent Remote Configuration et prend en charge les événements d'évaluation via le client PHP natif et OpenFeature.

Les versions du fournisseur .NET jusqu'à `Datadog.FeatureFlags.OpenFeature` 2.3.2 n'émettent pas d'événements EVP d'évaluation des indicateurs de fonctionnalité. Consultez la [configuration .NET][7] pour la distribution de la configuration, les expositions aux expériences et les métriques d'évaluation OTLP.

Ce guide ne décrit pas la télémétrie des SDK côté client.

## Choisissez la télémétrie dont vous avez besoin {#choose-the-telemetry-you-need}

| Signal | Finalité | Configuration |
|---|---|---|
| Événements EVP d'évaluation des indicateurs de fonctionnalité | Compter les évaluations des indicateurs de fonctionnalité et signaler leurs résultats | Activés par défaut dans les versions indiquées ci-dessus. Définissez `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` pour désactiver la collecte. |
| Événements d'exposition aux expériences | Associer un sujet à une variante d'expérience | Distincts du comptage des évaluations ; émis pour les indicateurs de fonctionnalité associés à des expériences. |
| `feature_flag.evaluations` Métrique OTLP | Représenter graphiquement les évaluations sous forme de métrique OpenTelemetry | Configurez séparément le [chemin d'exportation des métriques][1]. |
| Enrichissement des traces APM | Associer les indicateurs de fonctionnalité évalués aux traces | Configurez séparément l'[enrichissement des traces APM][2]. |

Pour désactiver uniquement les événements EVP d'évaluation des indicateurs de fonctionnalité, définissez cette variable dans l'environnement de l'application, puis démarrez ou redémarrez l'application :

{{< code-block lang="bash" >}}
DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false
{{< /code-block >}}

Ce paramètre laisse inchangés l'évaluation locale des indicateurs de fonctionnalité, les expositions aux expériences, l'enrichissement des traces et les métriques d'évaluation OTLP. Il n'arrête pas l'interrogation de la configuration ni les [requêtes de configuration][3] associées. Pour désactiver également le fournisseur et la distribution de la configuration, définissez `DD_FEATURE_FLAGS_ENABLED=false`. Pour PHP 1.27.0, utilisez `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=false`.

## Confidentialité des événements d'évaluation {#evaluation-event-privacy}

Pour inclure les clés de ciblage d'origine et le contexte d'évaluation dans les événements EVP d'évaluation des indicateurs de fonctionnalité, définissez `observe_full_evaluation_data` sur `true` pour l'environnement à l'aide de l'[API Feature Flags][8]. Le SDK reçoit ce paramètre via les mises à jour de configuration des indicateurs de fonctionnalité. Le définir dans le contexte d'évaluation de votre application n'a aucun effet.

| `observe_full_evaluation_data` (API Feature Flags) | Clé de ciblage dans les événements EVP d'évaluation des indicateurs de fonctionnalité | Contexte d'évaluation dans les événements EVP d'évaluation des indicateurs de fonctionnalité |
|---|---|---|
| `false`, absent ou non booléen `true` | Empreinte SHA-256 non salée avec un préfixe `sha256_`. | Omis. |
| `true` | Les événements peuvent inclure la clé de ciblage d'origine. | Les événements peuvent inclure un instantané limité des attributs d'évaluation. |

Le SDK utilise la valeur `observe_full_evaluation_data` capturée au moment de l'évaluation. Un changement de configuration ultérieur ne réécrit pas les événements déjà mis en file d'attente pour transmission. Lorsque les limites d'agrégation sont atteintes, le SDK peut omettre les clés de ciblage et le contexte pour limiter l'utilisation de la mémoire. Il conserve les comptes agrégés, même lorsque la collecte complète des données est activée.

Le hachage pseudonymise les clés de ciblage. Des clés identiques produisent des hachages identiques, vous permettant de corréler les évaluations pour le même sujet.

Ces contrôles s'appliquent aux événements EVP d'évaluation des indicateurs de fonctionnalité. Ils ne masquent pas les logs de l'application, les charges utiles d'exposition aux expériences ni les autres données de télémétrie. Examinez les attributs que vous insérez dans les contextes d'évaluation avant d'activer la collecte complète des données. N'incluez pas de mots de passe, de clés d'API ou d'autres secrets.

## Avantages des données d'évaluation complètes {#benefits-of-full-evaluation-data}

Définissez `observe_full_evaluation_data` sur `true` pour chaque environnement afin d'inclure les clés de ciblage d'origine et les attributs d'évaluation dans les événements EVP d'évaluation des indicateurs de fonctionnalité. Cela vous donne plus de détails sur la façon dont votre application utilise les indicateurs de fonctionnalité.

Utilisez ces données dans Datadog pour :

- Identifier quels sujets ont évalué un indicateur et quelles variantes ils ont reçues.
- Étudier les résultats d'évaluation inattendus en utilisant les attributs fournis avec l'évaluation.
- Comparer les modèles d'évaluation entre les groupes définis par les attributs que vous avez fournis, tels que le plan d'abonnement, la région ou la version de l'application.

## Transmission des événements et repli direct {#event-delivery-and-direct-fallback}

La distribution de la configuration et la transmission des événements utilisent des connexions distinctes. Le chargement réussi des indicateurs de fonctionnalité depuis le CDN ne confirme pas que la télémétrie peut atteindre Datadog.

Avec `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`, les SDK qui prennent en charge le repli direct privilégient un relais EVP local compatible. Si aucun itinéraire compatible n'est disponible, ils peuvent envoyer des événements directement à `https://event-platform-intake.<DD_SITE>` en utilisant la `DD_API_KEY` de l'application.

Pour la transmission directe :

1. Utilisez un SDK qui prend en charge le repli direct, dans une version indiquée dans le tableau [Overview](#overview).
2. Configurez `DD_API_KEY`, `DD_SITE` et `DD_ENV` dans le processus de l'application, comme décrit dans [configuration sans agent][5]. Stockez la clé d'API dans un gestionnaire de secrets.
3. Autorisez le trafic HTTPS sortant vers le point de réception d'événements pour le site Datadog sélectionné, en plus de l'endpoint de configuration des indicateurs de fonctionnalité.
4. Initialisez le fournisseur en suivant les [instructions de configuration spécifiques au langage][9].

Le paramètre personnalisé `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL` modifie uniquement l'endpoint de configuration. Il ne redirige pas la transmission des événements. Sans clé d'API d'application, un endpoint de configuration personnalisé peut fournir des indicateurs de fonctionnalité, mais la transmission directe des événements est indisponible.

Avec `remote_config`, la transmission des événements continue de passer par l'Agent. La fourniture d'une clé d'API d'application n'active pas le repli direct dans ce mode. Ruby 2.46.0 nécessite un relais local compatible pour les événements avec l'une ou l'autre source de configuration. PHP 1.27.0 nécessite que l'Agent assure la distribution de la configuration et la transmission des événements. Consultez la [configuration de la télémétrie sans serveur][6] pour connaître les exigences relatives au relais.

### Limites de distribution {#delivery-limits}

La distribution des événements est effectuée au mieux. Les événements en attente peuvent être perdus lorsqu'un processus se termine brutalement, qu'un environnement d'exécution se fige, qu'une mémoire tampon se remplit ou que le réseau est indisponible.

Python 4.16.0 et Go 2.11.0 peuvent réessayer un lot directement après une erreur HTTP locale `404` ou `405`. Un échec de connexion confirmé avant l'envoi peut également déclencher cette nouvelle tentative. Un délai d'attente ou une réinitialisation de connexion peut rendre la distribution incertaine. Le SDK ne rejoue pas ce lot via l'ingestion directe lorsque le récepteur local pourrait déjà l'avoir accepté. Les lots ultérieurs peuvent utiliser l'ingestion directe. Ne considérez pas le repli direct comme une file d'attente d'événements durable ou comme une garantie que chaque évaluation est distribuée.

Pour Node.js, gardez `dd-trace` externe à un bundle d'application à fichier unique et rendez son paquet installé disponible au moment de l'exécution. Le processus de travail chargé des événements d'évaluation a besoin de son fichier JavaScript et de ses dépendances. S'il ne peut pas se charger, les événements d'évaluation sont désactivés pour ce fournisseur tandis que l'évaluation locale des indicateurs et les expositions aux expériences se poursuivent.

## Vérifiez la configuration {#verify-the-setup}

1. Confirmez la version du SDK et la source de configuration sélectionnée.
2. Initialisez le fournisseur et évaluez un indicateur hors production activé avec une clé de ciblage non sensible.
3. Ouvrez la page des détails de l'indicateur dans Datadog et sélectionnez l'environnement et la plage horaire utilisés pour votre test. Dans le graphique **Evaluations**, sélectionnez **Total** et confirmez que les données apparaissent pour votre source SDK serveur.

   **Remarque** : Laissez au SDK le temps d'envoyer son lot et à Datadog de le traiter. Les données provenant d'un navigateur ou d'un autre SDK ne confirment pas la livraison des événements depuis l'application serveur que vous testez.

   Utilisez **Total** pour vérifier le volume des évaluations. Utilisez **Unique** pour afficher les décomptes agrégés par clé de ciblage, comme indiqué ci-dessous. Vérifiez les étiquettes `source.name` pour identifier les données provenant de votre SDK serveur.

   {{< img src="feature_flags/guide/server_evaluation_events/evaluations_graph.png" alt="Graphique Evaluations en mode Unique affichant les données du SDK serveur regroupées par variante et par source SDK" style="width:100%;" >}}

4. Vérifiez les logs de l'application pour détecter les erreurs de transport d'événements. Un fournisseur prêt confirme la livraison de la configuration, pas la livraison des événements.
5. Confirmez que `DD_FLAGGING_EVALUATION_COUNTS_ENABLED` n'est pas `false` lorsque vous avez besoin d'événements d'évaluation d'indicateur EVP.
6. Vérifiez la valeur `observe_full_evaluation_data` de l'environnement dans la [réponse de l'API d'environnement][4] lors du dépannage d'attributs de ciblage manquants. Laissez le temps à la configuration de s'actualiser correctement. L'interrogation Agentless utilise par défaut un intervalle de 30 secondes ; la livraison via l'Agent utilise l'intervalle d'actualisation de la Remote Configuration de l'Agent. Consultez les [paramètres de configuration][5] pour connaître les options d'interrogation.
7. Validez séparément les expositions aux expériences et la métrique OTLP si votre application les utilise.

Le nombre d'événements d'évaluation d'indicateur EVP est disponible pour chacune des deux valeurs de `observe_full_evaluation_data`. Définissez ce paramètre sur `true` pour activer les données supplémentaires de clé de ciblage et de contexte d'évaluation décrites ci-dessus.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/guide/server_flag_evaluation_metrics/
[2]: /fr/feature_flags/guide/apm_trace_enrichment/
[3]: /fr/feature_flags/concepts/configuration_sources/#activation-and-billing
[4]: /fr/api/latest/feature-flags/#get-an-environment
[5]: /fr/feature_flags/concepts/configuration_sources/#use-agentless-delivery
[6]: /fr/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[7]: /fr/feature_flags/server/dotnet/
[8]: /fr/api/latest/feature-flags/#update-an-environment
[9]: /fr/feature_flags/server/
<!--
This partial contains advanced configuration instructions for the Electron SDK.
-->

Si vous n'avez pas encore configuré le SDK Electron, suivez les [instructions de configuration d'Electron][ac-intro-1].

[ac-intro-1]: /real_user_monitoring/setup/install/?platform=electron

## Paramètres d'initialisation {% #initialization-parameters %}

Transmettez ces paramètres à `init` dans le processus principal.

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `clientToken` | `string` | Oui | | Jeton client Datadog. |
| `applicationId` | `string` | Oui | | ID d'application RUM. |
| `site` | `string` | Oui | | Site Datadog, par exemple `datadoghq.com`, `datadoghq.eu`, `us3.datadoghq.com`, `us5.datadoghq.com`, `ap1.datadoghq.com`, `ap2.datadoghq.com`, `ddog-gov.com` ou `us2.ddog-gov.com`. |
| `service` | `string` | Oui | | Nom du service. |
| `allowedRendererHosts` | `string[]` | Oui | | Noms de host des processus de rendu autorisés à envoyer des données via le processus principal. Consultez [Hôtes de rendu autorisés][ac-init-1]. |
| `env` | `string` | Non | | Environnement de l'application. |
| `version` | `string` | Non | | Version de l'application. |
| `sessionSampleRate` | `number` | Non | `100` | Pourcentage de sessions à collecter, de `0` à `100`. `0` ne collecte aucune session, et `100` collecte toutes les sessions. |
| `trackingConsent` | `'granted' \| 'pending' \| 'not-granted'` | Non | `'granted'` | Consentement initial de suivi de l'utilisateur final. Consultez [Consentement de suivi][ac-init-2]. |
| `logsSampleRate` | `number` | Non | `100` | Pourcentage de logs à conserver, de `0` à `100`, échantillonnés indépendamment pour chaque log. S'applique aux logs du processus principal et aux logs des processus de rendu qui transitent par le processus principal. Consultez [Collecte de logs Electron][ac-init-3]. |
| `traceSampleRate` | `number` | Non | `100` | Pourcentage de traces du processus principal à conserver lorsqu'aucune règle `traceSamplingRules` ne correspond, de `0` à `100`. |
| `traceSamplingRules` | `TraceSamplingRule[]` | Non | `[]` | Règles d'échantillonnage ordonnées pour les traces du processus principal. Voir [Règles d'échantillonnage des traces][ac-init-4]. |
| `sessionReplaySampleRate` | `number` | Non | `0` | Pourcentage de sessions échantillonnées qui enregistrent Session Replay, de `0` à `100`. `0` désactive Session Replay. Voir [Session Replay][ac-init-5]. |
| `profilingSampleRate` | `number` | Non | `0` | Pourcentage de sessions échantillonnées qui sont profilées, de `0` à `100`. `0` désactive le profilage du moteur de rendu. Voir [Profilage][ac-init-6]. |
| `defaultPrivacyLevel` | `'mask' \| 'allow' \| 'mask-user-input'` | Non | `'mask'` | Niveau de confidentialité par défaut pour Session Replay dans les moteurs de rendu. Voir [Options de confidentialité de Session Replay][ac-init-7]. |
| `batchSize` | `'SMALL' \| 'MEDIUM' \| 'LARGE'` | Non | `'MEDIUM'` | Seuil de taille entraînant la fermeture anticipée d'un fichier de lot : `SMALL` correspond à 16 KiB, `MEDIUM` à 512 KiB et `LARGE` à 4 MiB. |
| `uploadFrequency` | `'RARE' \| 'NORMAL' \| 'FREQUENT'` | Non | `'NORMAL'` | Fréquence à laquelle le SDK téléverse les lots en attente, et fenêtre sur laquelle les événements s'accumulent : `RARE` correspond à 30 secondes, `NORMAL` à 10 secondes et `FREQUENT` à 5 secondes. |
| `beforeSendRum` | `RumBeforeSend` | Non | | Modifier ou supprimer les événements RUM avant leur envoi. Voir [Modifier ou supprimer des événements RUM][ac-init-8]. |
| `beforeSendLog` | `LogBeforeSend` | Non | | Modifier ou supprimer les logs du processus principal et les logs du moteur de rendu qui passent par le processus principal. Voir [Filtrer et nettoyer les logs][ac-init-9]. |

{% alert level="info" %}
`sessionReplaySampleRate` et `profilingSampleRate` s'appliquent uniquement aux sessions échantillonnées. Avec `sessionSampleRate: 0`, aucune session ne fait l'objet d'un enregistrement Session Replay ni d'un profilage.
{% /alert %}

[ac-init-1]: #allowed-renderer-hosts
[ac-init-2]: /real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
[ac-init-3]: /logs/log_collection/electron/
[ac-init-4]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron#trace-sampling-rules
[ac-init-5]: /session_replay/setup_and_configuration/?platform=electron
[ac-init-6]: /real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=electron
[ac-init-7]: /session_replay/privacy_options/?platform=electron
[ac-init-8]: /real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[ac-init-9]: /logs/log_collection/electron/#filter-and-scrub-logs

## Hôtes de rendu autorisés {% #allowed-renderer-hosts %}

`allowedRendererHosts` répertorie les moteurs de rendu autorisés à transmettre des données via le processus principal. Un moteur de rendu non autorisé exécute le Browser SDK de son côté, et ses événements ne passent pas par le processus principal.

| Valeur | Autorise |
|-------|--------|
| `['example.com']` | Moteurs de rendu sur `example.com` et tout sous-domaine. |
| `['*.example.com']` | Uniquement les sous-domaines de `example.com`. |
| `['myapp']` | Moteurs de rendu utilisant un protocole personnalisé avec le nom de host `myapp`, par exemple `app://myapp/index.html`. |
| `['file://']` | Tous les moteurs de rendu `file://`. Le filtrage au niveau du chemin n'est pas possible pour `file://`. |
| `['*']` | Tous les moteurs de rendu, y compris `file://`. |
| `[]` | Aucun moteur de rendu. |

Pour un protocole personnalisé tel que `app://`, utilisez le nom de host, qui est la partie située entre `://` et le premier `/`.

{% alert level="warning" %}
Utilisez `['*']` uniquement pour le développement. En production, listez les noms de host spécifiques que votre application charge.
{% /alert %}

## Suivre les opérations {% #track-operations %}

Pour suivre, depuis le processus principal, les étapes des parcours critiques destinés aux utilisateurs, comme la connexion ou la validation d'une commande, utilisez `startOperation`, `succeedOperation` et `failOperation`. Consultez [Suivi des opérations critiques][ac-ops-1].

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter un contexte personnalisé, des informations utilisateur et plus encore à vos événements RUM, consultez [Enrichir les données RUM][ac-ops-2].

[ac-ops-1]: /real_user_monitoring/track_critical_operations/
[ac-ops-2]: /real_user_monitoring/enrich_rum_data/

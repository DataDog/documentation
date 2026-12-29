<!--
This partial contains troubleshooting content for the Browser SDK.
It can be included in the browser SDK troubleshooting page or in the unified client_sdks view.
-->

## Vue d'ensemble {% #overview %}

Si vous rencontrez un comportement inattendu avec Datadog Browser RUM, utilisez ce guide pour résoudre les problèmes. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][1] pour obtenir de l'aide. Mettez régulièrement à jour le [SDK RUM Browser][2] vers la dernière version, car chaque version contient des améliorations et des correctifs.

## Données manquantes {% #missing-data %}

Si vous ne voyez aucune donnée RUM ou si des données manquent pour certains utilisateurs :

| Causes courantes                                                                                               | Correctif recommandé                                                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Les bloqueurs de publicités empêchent le téléchargement du SDK RUM Browser ou l'envoi de données à Datadog.     | Certains bloqueurs de publicités étendent leurs restrictions aux outils de suivi des performances et du marketing. Consultez les documents [Installer le SDK RUM Browser avec npm][3] et [transférer les données collectées via un proxy][4]. |
| Les règles réseau, les VPN ou les logiciels antivirus peuvent empêcher le téléchargement du SDK RUM Browser ou l'envoi de données à Datadog. | Autorisez l'accès aux endpoints requis pour télécharger le SDK RUM Browser ou pour envoyer des données. La liste des endpoints est disponible dans la [documentation sur la politique de sécurité du contenu][5].                                        |
| Les scripts, paquets et clients initialisés avant le SDK RUM Browser peuvent empêcher l'enregistrement de certains logs, ressources et actions utilisateur. Par exemple, l'initialisation d'ApolloClient avant le SDK RUM Browser peut empêcher la journalisation des requêtes `graphql` en tant que ressources XHR dans RUM Explorer. | Vérifiez l'endroit où le SDK RUM Browser est initialisé et envisagez de déplacer cette étape plus tôt dans l'exécution du code de votre application.                                             |
| Si vous avez défini `trackViewsManually: true` et que vous remarquez qu'aucune session n'est présente, il est possible que l'application ait soudainement cessé d'envoyer des informations RUM, même en l'absence d'erreurs réseau. | Assurez-vous de démarrer une vue initiale après avoir initialisé RUM pour éviter toute perte de données. Consultez [Configuration avancée][6] pour plus d'informations.|

Lisez les [directives de politique de sécurité du contenu][5] et assurez-vous que votre site web autorise l'accès au CDN du SDK RUM Browser et à l'endpoint d'ingestion.

## Problèmes liés à l'exécution de plusieurs outils RUM dans la même application {% #issues-running-multiple-rum-tools-in-the-same-application %}

Datadog ne prend en charge qu'un seul SDK par application. Pour une collecte de données optimale et l'accès à toutes les fonctionnalités du SDK Datadog RUM, utilisez uniquement le SDK Datadog RUM.

### Le SDK RUM Browser est initialisé {% #the-rum-browser-sdk-is-initialized %}

Vérifiez que le SDK RUM Browser est initialisé en exécutant `window.DD_RUM.getInternalContext()` dans la console de votre navigateur et assurez-vous que les objets `application_id`, `session_id` et view sont renvoyés :

{% img src="real_user_monitoring/browser/troubleshooting/success_rum_internal_context.png" alt="Commande d'obtention du contexte interne réussie" /%}

Si le SDK RUM Browser n'est pas installé, ou s'il n'est pas initialisé avec succès, vous pourriez voir l'erreur `ReferenceError: DD_RUM is not defined` suivante :

{% img src="real_user_monitoring/browser/troubleshooting/error_rum_internal_context.png" alt="Erreur de commande d'obtention du contexte interne" /%}

Vous pouvez également vérifier la console ou l'onglet Network des outils de développement de votre navigateur si vous remarquez des erreurs liées au chargement du SDK RUM Browser.

**Remarque** : pour obtenir des résultats précis, réglez `sessionSampleRate` sur 100. Pour plus d'informations, consultez [Configurer votre installation pour le RUM navigateur et l'échantillonnage RUM navigateur & Session Replay][9].

### Données envoyées au service de collecte de Datadog {% #data-to-the-datadog-intake %}

Le SDK RUM envoie des lots de données d'événement au service de collecte de Datadog chaque fois que l'une de ces conditions est remplie :

- Toutes les 30 secondes
- Lorsque le nombre d'événements atteint 50
- Lorsque la charge utile est > 16 kB
- Lors de `visibility:hidden` ou `beforeUnload`

Si des données sont envoyées, vous devriez voir des requêtes réseau ciblant `api/v2/rum` (la partie origine de l'URL peut différer en raison de la configuration RUM) dans la section Network des outils de développement de votre navigateur :

{% img src="real_user_monitoring/browser/troubleshooting/network_intake-1.png" alt="Requêtes RUM envoyées au service de collecte de Datadog" /%}

Une fois que les données atteignent l'ingestion, la disponibilité dans l'interface utilisateur Datadog dépend de la configuration de votre filtre de rétention. Si la session est conservée, les événements apparaissent généralement dans RUM Explorer quelques secondes après que la [décision de rétention][17] a été prise. Sinon, cela peut prendre quelques minutes.

## Cookies RUM {% #rum-cookies %}

Le SDK RUM Browser s'appuie sur des cookies pour stocker les informations de session et suivre une [session utilisateur][7] à travers différentes pages. Les cookies sont des cookies internes (ils sont déposés sur votre domaine) et ne sont pas utilisés pour le suivi intersites. Voici les cookies définis par le SDK RUM Browser :

| Nom du cookie        | Détails                                                                                                                                                                                                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_dd_s_v2`          | Cookie utilisé pour regrouper tous les événements générés à partir d'une session utilisateur unique sur plusieurs pages. Il contient l'ID de session actuel, indique si la session est exclue en raison de l'échantillonnage et précise la date d'expiration de la session. Le cookie est prolongé de 15 minutes supplémentaires à chaque interaction de l'utilisateur avec le site web, jusqu'à la durée maximale de session utilisateur (4 heures).|
| `dd_site_test_*`   | Cookie temporaire utilisé pour tester la prise en charge des cookies. Expire instantanément.                                                                                                                                                                                                                                     |
| `dd_cookie_test_*` | Cookie temporaire utilisé pour tester la prise en charge des cookies. Expire instantanément.                                                                                                                                                                                                                                     |

**Remarque** : les cookies `_dd_l`, `_dd_r` et `_dd` ont été remplacés par `_dd_s` dans les versions antérieures du SDK RUM Browser. À partir de la v7, le SDK RUM Browser utilise `_dd_s_v2` au lieu de `_dd_s` afin que les sessions v7 n'entrent pas en conflit avec les sessions v6 actives sur le même domaine. Lors du premier chargement, le SDK migre automatiquement une session `_dd_s` existante vers `_dd_s_v2`.

## Identifiants de session, cookies et applications RUM {% #session-ids-cookies-and-rum-applications %}

Il existe une relation biunivoque entre une session RUM et l'application RUM à laquelle elle appartient. Le cookie de session est `_dd_s_v2` (ou `_dd_s` pour les versions du SDK RUM Browser antérieures à la v7). Le domaine défini pour ce cookie est entièrement dédié à l'application RUM qu'il surveille. Il ne peut surveiller aucune application supplémentaire.

## Limitations techniques {% #technical-limitations %}

Chaque événement envoyé par le SDK RUM Browser est construit avec les éléments suivants :

- Contexte global RUM
- Contexte de l'événement (le cas échéant)
- Attributs spécifiques à l'événement

Exemple :

```javascript
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('global', {'foo': 'bar'})
window.DD_RUM && window.DD_RUM.addAction('hello', {'action': 'qux'})
```

L'exemple de code crée l'événement d'action suivant :

```json
{
  "type": "action",
  "context": {
    "global": {
      "foo": "bar"
    },
    "action": "qux"
  },
  "action": {
    "id": "xxx",
    "target": {
      "name": "hello"
    },
    "type": "custom"
  },
  ...
}
```

Si un événement ou une requête dépasse l'une des [limitations techniques RUM énumérées][16], il est rejeté par l'ingestion Datadog.

## Avertissement « Les données client dépassent le seuil recommandé » {% #customer-data-exceeds-the-recommended-threshold-warning %}

Le SDK RUM Browser vous permet de définir un [contexte global][10], des [informations utilisateur][11] et des [indicateurs de fonctionnalité][12], qui sont ensuite inclus dans les événements collectés.

Pour réduire l'impact sur la bande passante de l'utilisateur, le SDK RUM Browser limite le débit des données envoyées au point de collecte de Datadog. Cependant, l'envoi de gros volumes de données peut tout de même nuire aux performances pour les utilisateurs dont la connexion Internet est lente.

Pour une expérience utilisateur optimale, Datadog recommande de maintenir la taille du contexte global, des informations utilisateur et des indicateurs de fonctionnalité en dessous de 3 KiB. Si les données dépassent cette limite, un avertissement s'affiche : `The data exceeds the recommended 3KiB threshold.`

Depuis la version 5.3.0, le SDK RUM Browser prend en charge la compression des données grâce au `compressIntakeRequest` [paramètre d'initialisation][13]. Lorsqu'elle est activée, cette limite recommandée passe de 3 KiB à 16 KiB.

## Avertissement de blocage de la lecture interorigines {% #cross-origin-read-blocking-warning %}

Sur les navigateurs basés sur Chromium, lorsque le SDK RUM Browser envoie des données au point de collecte de Datadog, un avertissement CORB s'affiche dans la console : `Cross-Origin Read Blocking (CORB) blocked cross-origin response`.

L'avertissement s'affiche car le point de collecte renvoie un objet JSON non vide. Ce comportement est un [problème Chromium][8] signalé. Cela n'a aucun impact sur le SDK RUM Browser et peut être ignoré en toute sécurité.

## Avertissement Deobfuscation failed {% #deobfuscation-failed-warning %}

Un avertissement apparaît lorsque la désobfuscation échoue pour une trace de pile. Si la trace de pile n'est pas obfusquée au départ, vous pouvez ignorer cet avertissement. Sinon, utilisez la [page RUM Debug Symbols][14] pour afficher toutes les source maps que vous avez importées. Consultez [Examiner les traces de pile obfusquées avec RUM Debug Symbols][15].

[1]: /fr/help
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md
[3]: /fr/real_user_monitoring/setup/install/?platform=browser
[4]: /fr/real_user_monitoring/guide/proxy-rum-data/
[5]: /fr/integrations/content_security_policy_logs/#use-csp-with-real-user-monitoring-and-session-replay
[6]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[7]: /fr/real_user_monitoring/setup/data_collected/?platform=browser&tab=session
[8]: https://bugs.chromium.org/p/chromium/issues/detail?id=1255707
[9]: /fr/real_user_monitoring/guide/sampling-browser-plans/
[10]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[11]: /fr/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[12]: /fr/real_user_monitoring/enrich_rum_data/track_feature_flags/
[13]: /fr/real_user_monitoring/setup/install/?platform=browser
[14]: https://app.datadoghq.com/source-code/setup/rum
[15]: /fr/real_user_monitoring/guide/debug-symbols
[16]: /fr/real_user_monitoring/rum_terms_and_concepts/#technical-limitations
[17]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
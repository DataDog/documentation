---
description: Configurez l'Error Tracking pour vos applications Electron afin d'obtenir
  des traces de pile lisibles pour les erreurs du processus principal et du processus
  de rendu.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentation
  text: Débuter avec Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentation
  text: Visualiser les données d'Error Tracking dans l'Explorer
- link: /real_user_monitoring/guide/upload-javascript-source-maps/
  tag: Documentation
  text: Téléverser des maps source JavaScript
- link: https://github.com/DataDog/datadog-ci
  tag: Code source
  text: datadog-ci
- link: https://github.com/DataDog/electron-sdk
  tag: Code source
  text: Code source pour electron-sdk
title: Signalement des incidents et Error Tracking pour Electron
---
## Présentation {#overview}

Activez l'Error Tracking pour votre application Electron afin de repérer, qualifier et déboguer les erreurs et les incidents dans [Error Tracking][1]. Les erreurs sont dédoublonnées et regroupées en problèmes pour vous aider à donner la priorité à ceux qui ont le plus d'impact.

Le SDK Electron collecte :

- Les erreurs non interceptées dans le processus principal.
- Les incidents natifs. Le SDK stocke un rapport d'incident localement et l'envoie lors du prochain lancement de l'application.
- Les erreurs que vous signalez manuellement avec `addError`.

Le SDK Browser collecte les erreurs des processus de rendu.

## Configuration {#setup}

Si vous n'avez pas encore configuré le SDK RUM Electron, suivez les [instructions de configuration][2]. La collecte des erreurs et des incidents est activée après l'initialisation du SDK dans le processus principal.

Pour signaler des erreurs gérées et téléverser des source maps afin d'obtenir des traces de pile lisibles, consultez [Suivi des erreurs et des incidents][3].

## Limitations {#limitations}

Les symboles des extensions natives (modules et addons Node.js natifs) ne sont pas pris en charge ; les entrées de pile provenant de ces modules ne sont donc pas associées à des symboles dans les rapports d'incidents natifs.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: /fr/real_user_monitoring/setup/install/?platform=electron
[3]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron
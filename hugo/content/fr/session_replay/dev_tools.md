---
aliases:
- /fr/session_replay/browser/dev_tools
- /fr/session_replay/mobile/dev_tools
- /fr/real_user_monitoring/session_replay/dev_tools
- /fr/real_user_monitoring/session_replay/mobile/dev_tools
- /fr/product_analytics/session_replay/mobile/dev_tools
description: Utilisez les Dev Tools de Session Replay pour déboguer et inspecter les
  enregistrements de session.
further_reading:
- link: /session_replay/
  tag: Documentation
  text: Session Replay
- link: https://www.datadoghq.com/blog/default-privacy-session-replay/
  tag: Blog
  text: Obfusquer les données utilisateur avec les paramètres de confidentialité par
    défaut de Session Replay
title: Dev Tools de Session Replay
---
## Présentation {#overview}

Dev Tools est un panneau de débogage intégré à Session Replay qui peut vous aider à résoudre les problèmes dans vos applications. Utilisez-le pour identifier des problèmes, tracer des requêtes et comprendre les goulots d'étranglement de performance, le tout sans avoir à reproduire le problème vous-même. Les Dev Tools ne sont disponibles que pour les sessions [RUM][1] qui ont été conservées. Vous n'avez rien à configurer pour utiliser les Dev Tools.

## Dev Tools {#dev-tools}

Pour accéder aux Dev Tools, cliquez sur le bouton {{< ui >}}Dev Tools{{< /ui >}} dans la vue Session Replay. Le bouton {{< ui >}}</> Dev Tools{{< /ui >}} apparaît à droite du bouton {{< ui >}}Share{{< /ui >}}. Vous pouvez afficher les données de performance, les logs de la console, les erreurs et les attributs concernant vos replays.

### Performance {#performance}

L'onglet {{< ui >}}Performance{{< /ui >}} affiche une cascade d'événements (tels que des actions, des erreurs, des ressources et des tâches longues) et des horodatages dans une session.

Sélectionnez et appliquez des filtres tels que {{< ui >}}Action Name{{< /ui >}} et {{< ui >}}Resource Type{{< /ui >}} pour modifier le périmètre des ressources et des types d'événements affichés. Vous pouvez également faire glisser les curseurs dans la cascade pour étendre la plage temporelle.

{{< img src="real_user_monitoring/session_replay/dev_tools/performance-filters-2.mp4" alt="Filtres de performance" video="true" style="width:60%;">}}

### Console {#console}

L'onglet {{< ui >}}Console{{< /ui >}} affiche tous les [logs collectés depuis le navigateur web][2] et les erreurs pour chaque vue.

Cliquez sur {{< ui >}}Error{{< /ui >}}, {{< ui >}}Warn{{< /ui >}}, {{< ui >}}Info{{< /ui >}} et {{< ui >}}Debug{{< /ui >}} pour filtrer vos logs en fonction de leur gravité. Pour rechercher ces logs dans le [Log Explorer][3], cliquez sur {{< ui >}}View in Log Explorer{{< /ui >}}.

{{< img src="real_user_monitoring/session_replay/dev_tools/dev-tools-console-1.png" alt="Bouton Console View in Log Explorer" style="width:50%;">}}

Le Log Explorer s'ouvre dans un onglet séparé avec une requête de recherche pré-remplie.

### Errors {#errors}

L'onglet {{< ui >}}Errors{{< /ui >}} affiche les [erreurs RUM][4] et les problèmes d'[Error Tracking][5] liés à la session.

{{< img src="real_user_monitoring/session_replay/dev_tools/dev-tools-errors.png" alt="Onglet Errors" style="width:100%;">}}

### Attributes {#attributes}

L'onglet {{< ui >}}Attributes{{< /ui >}} affiche tous les attributs liés à la session. Pour plus d'informations, consultez les [attributs par défaut][6].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /fr/logs/log_collection/javascript/
[3]: /fr/logs/explorer/
[4]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[5]: /fr/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[6]: /fr/real_user_monitoring/setup/data_collected/?platform=browser#default-attributes
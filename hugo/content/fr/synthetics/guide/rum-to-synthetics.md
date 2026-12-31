---
further_reading:
- link: synthetics/bits_testing
  tag: Documentation
  text: Bits Testing
- link: synthetics/browser_tests
  tag: Documentation
  text: Configurer un test de navigateur
- link: real_user_monitoring/application_monitoring/browser
  tag: Documentation
  text: Surveillance Browser avec RUM
title: Générez des tests Synthetic à partir de Session Replay
---
## Présentation {#overview}

[Real User Monitoring (RUM)][1] vous offre une visibilité de bout en bout sur l'activité et l'expérience en temps réel des utilisateurs individuels. Les [tests de navigateur Synthetic][2] vous permettent d'observer les performances de vos systèmes et applications à l'aide de requêtes et d'actions simulées provenant du monde entier.

{{< img src="synthetics/guide/rum_to_synthetics/bits_testing_from_replay.png" alt="Le bouton Generate a Test With Bits Testing dans le panneau de détails d'une relecture de session." style="width:70%" >}}

Vous pouvez déclencher un job [Bits Testing][7] pour générer des tests à partir du résumé d'une relecture de session.

## Générez un test à partir d'une Session Replay {#generate-a-test-from-a-session-replay}

Dans [RUM Explorer][3], filtrez les sessions pour lesquelles [Session Replay][4] est disponible, puis ouvrez-en une dont le panneau de détails contient un Session Summary. Cliquez sur {{< ui >}}Generate a Test With Bits Testing{{< /ui >}}.

Bits Testing préremplit l'URL de départ et l'objectif du job à partir de la session.

{{< img src="synthetics/guide/rum_to_synthetics/bits_testing_start_discovery.png" alt="La carte Bits Testing Start Discovery, préremplie avec un objectif et une URL de départ générés à partir du résumé d'une relecture de session." style="width:100%" >}}

Examinez le job prérempli, ajustez son [emplacement, profil et mode de révision][8], puis cliquez sur {{< ui >}}Start Discovery{{< /ui >}}.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/
[2]: /fr/synthetics/browser_tests
[3]: https://app.datadoghq.com/rum/sessions
[4]: /fr/session_replay/
[7]: /fr/synthetics/bits_testing/
[8]: /fr/synthetics/bits_testing/#trigger-a-bits-testing-job
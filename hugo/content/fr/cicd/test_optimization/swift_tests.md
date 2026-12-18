---
aliases:
- /fr/continuous_integration/guides/rum_swift_integration
- /fr/continuous_integration/integrate_tests/swift_tests
- /fr/continuous_integration/tests/swift_tests
- /fr/tests/swift_tests/
description: Découvrez comment utiliser Test Optimization et RUM pour connecter vos
  résultats de tests Swift aux sessions d'application et aux relectures de sessions.
further_reading:
- link: /tests
  tag: Documentation
  text: En savoir plus sur Test Optimization
- link: /real_user_monitoring/ios
  tag: Documentation
  text: En savoir plus sur la surveillance RUM pour iOS et tvOS
title: Instrumentation de vos tests Swift avec RUM
---
## Présentation {#overview}

Assurez-vous que [Test Optimization][3] est déjà configuré pour Swift.

### Compatibilité {#compatibility}

L'intégration Test Optimization - RUM est disponible pour ces versions de `dd-sdk-swift-testing` et `dd-sdk-ios` :

* `dd-sdk-swift-testing` >= 2.0.0
* `dd-sdk-ios` >= 1.10.0

## Connecter les tests Swift et RUM {#connect-swift-tests-and-rum}

Si vous liez `dd-sdk-swift-testing` pour votre bundle de tests d'interface utilisateur et que l'application testée est instrumentée à l'aide de [Real User Monitoring][1], vos résultats de test ainsi que les sessions d'application RUM et les relectures de sessions générées sont automatiquement liés.

Un onglet {{< ui >}}RUM Sessions{{< /ui >}} apparaît dans le panneau latéral des détails d'un test dans Test Optimization.

{{< img src="ci/ci-swift-rum-session-tab.png" alt="Onglet Browser Session dans les détails du test" style="width:100%;">}}

La session RUM contient toutes les [données que RUM recueille habituellement][2], ce qui vous permet de déboguer les problèmes potentiels dans vos tests iOS, comme un nom d'utilisateur ou des erreurs inattendues.

{{< img src="ci/ci-swift-rum-session-tab-errors.png" alt="Erreurs de l'onglet Browser Session dans les détails du test" style="width:100%;">}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/setup/install/?platform=ios
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /fr/tests/setup/swift/
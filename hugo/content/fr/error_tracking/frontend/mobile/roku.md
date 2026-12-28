---
code_lang: roku
code_lang_weight: 70
description: Configurez Error Tracking pour vos chaînes Roku.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentation
  text: Débuter avec Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer
  tag: Documentation
  text: Visualiser les données d'Error Tracking dans l'Explorer
site_support_id: roku_error_tracking
title: Rapports de plantage et Error Tracking pour Roku
type: multi-code-lang
---
## Présentation {#overview}

Error Tracking traite les erreurs collectées à partir du SDK Roku.

Activez les rapports de plantage et Error Tracking pour Roku afin d'obtenir des rapports détaillés sur les plantages et les tendances des erreurs avec Real User Monitoring. Avec cette fonctionnalité, vous pouvez accéder à :

- Dashboards et attributs agrégés des plantages Roku
- Analyse des tendances avec Error Tracking Roku

Vos rapports de plantage apparaissent dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuration {#setup}

Si vous n'avez pas encore configuré le SDK Roku, suivez les [instructions de configuration dans l'application][2] ou consultez la [documentation de configuration de Roku][3].

1. Ajoutez la dernière version du [SDK Roku][4] à vos dépendances ROPM (ou téléchargez l'archive zip).
2. Configurez le `env` de votre application lors de l'[initialisation du SDK][5].

Pour toute erreur donnée, vous pouvez accéder au chemin du fichier, au numéro de ligne et à un extrait de code pour chaque entrée de la trace de pile associée.

## Limitations {#limitations}

Le SDK prend en charge la trace de pile dans les rapports de plantage sous Roku OS 13 et versions ultérieures, tandis que sous les versions antérieures à Roku OS 13, la trace de pile est vide.

## Testez votre implémentation {#test-your-implementation}

Pour vérifier votre configuration des rapports de plantage et d'Error Tracking pour Roku, vous devez provoquer un plantage dans votre application et confirmer que l'erreur apparaît dans Datadog.

Pour tester votre implémentation :

1. Exécutez votre application sur un appareil Roku.
2. Exécutez du code qui provoque un plantage. Par exemple :

   ```brightscript
   sub explodingMethod()
       x = 1
       print x.foo
   ```

3. Une fois le plantage survenu, redémarrez votre application et attendez que le SDK Roku téléverse le rapport de plantage dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

### Transférer les erreurs à Datadog {#forward-errors-to-datadog}

Chaque fois que vous effectuez une opération susceptible de lever une exception, vous pouvez transférer l'erreur à Datadog en ajoutant l'extrait de code suivant :

```brightscript
    try
        doSomethingThatMightThrowAnException()
    catch error
        m.global.datadogRumAgent.callfunc("addError", error)
    end try
```

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: https://docs.datadoghq.com/fr/real_user_monitoring/setup/install/?platform=roku
[4]: https://github.com/DataDog/dd-sdk-roku
[5]: https://docs.datadoghq.com/fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
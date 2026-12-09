---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - udp
  - udp test
  - udp tests
description: Simuler des connexions UDP sur vos hosts
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Présentation de Datadog Synthetic Monitoring
- link: https://www.datadoghq.com/blog/udp-websocket-api-tests/
  tag: Blog
  text: Exécutez des tests UDP et WebSocket pour surveiller les applications critiques
    en termes de latence
- link: /getting_started/synthetics/api_test/
  tag: Documentation
  text: Débuter avec les tests API
- link: /synthetics/guide/synthetic-test-monitors
  tag: Documentation
  text: En savoir plus sur les monitors de test Synthetic
title: Tests UDP
---
## Présentation {#overview}

Les tests UDP vous permettent de vérifier si des connexions UDP de bas niveau peuvent être établies sur les ports de hosts donnés, afin de garantir la disponibilité des services utilisant ces ports. Grâce aux données de temps de réponse intégrées, suivez les performances de vos applications réseau et recevez des alertes en cas de ralentissement inattendu.

Dans un trafic UDP normal, vous transmettez des informations d'une source vers une destination sans demander d'accusé de réception. Afin de surveiller vos services UDP, Datadog recommande d'avoir un processus sur le host de réception qui écoute sur le port UDP et répond. Après avoir configuré ce processus, vous pouvez créer un test UDP et définir une assertion sur la réponse attendue.

Les tests UDP peuvent être exécutés à partir d'emplacements [gérés](#select-locations) et d'[emplacements privés][1] selon que vous préférez exécuter le test depuis l'extérieur ou l'intérieur de votre réseau. Les tests UDP peuvent être exécutés selon un planning, à la demande ou directement au sein de vos [pipelines CI/CD][2].

## Configuration {#configuration}

Vous pouvez créer un test en utilisant l'une des options suivantes :

   - **Créer un test à partir d'un modèle** :

     1. Survolez l'un des modèles pré-remplis et cliquez sur {{< ui >}}View Template{{< /ui >}}. Cela ouvre un panneau latéral affichant des informations de configuration pré-remplies, notamment : {{< ui >}}Test Details{{< /ui >}}, {{< ui >}}Request Details{{< /ui >}}, {{< ui >}}Assertions{{< /ui >}}, {{< ui >}}Alert Conditions{{< /ui >}} et {{< ui >}}Monitor Settings{{< /ui >}}.
     2. Cliquez sur {{< ui >}}\+ Create Test{{< /ui >}} pour ouvrir la page {{< ui >}}Define Request{{< /ui >}}, où vous pouvez examiner et modifier les options de configuration pré-remplies. Les champs présentés sont identiques à ceux disponibles lors de la création d'un test à partir de zéro.
     3. Cliquez sur {{< ui >}}Save Details{{< /ui >}} pour soumettre votre test d'API.<br /><br>
        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="Vidéo de la page d'accueil des tests d'API Synthetics avec des modèles" video="true" >}}

  - **Créer un test à partir de zéro** :

    1. Pour créer un test à partir de zéro, cliquez sur le modèle {{< ui >}}\+ Start from scratch{{< /ui >}}, puis sélectionnez le type de requête `UDP`.
    1. Indiquez le {{< ui >}}Host{{< /ui >}} et le {{< ui >}}Port{{< /ui >}} sur lesquels exécuter votre test.
    1. Saisissez la chaîne que vous souhaitez envoyer dans votre test. 
    1. Indiquez le délai d'attente en secondes avant que le test n'expire (facultatif).
    1. {{< ui >}}Name{{< /ui >}} votre test UDP.
    1. Ajoutez le tag Environment {{< ui >}}Tags{{< /ui >}} ainsi que tout autre tag à votre test UDP. Vous pouvez ensuite utiliser ces tags pour filtrer vos tests Synthetic sur la [{{< ui >}}Synthetic Monitoring & Continuous Testing{{< /ui >}} page][3].
    1. Cliquez sur {{< ui >}}Test Host{{< /ui >}} pour tester la configuration de la requête. Un aperçu de la réponse s'affiche sur le côté droit de votre écran. <br /><br>

       {{< img src="synthetics/api_tests/udp_test_config_2.png" alt="Définir la requête UDP" style="width:90%;" >}}

    8. Click {{< ui >}}Save Test{{< /ui >}} to submit your API test.

### Extraits {#snippets}

{{% synthetics-api-tests-snippets %}}

### Définissez des assertions {#define-assertions}

Les assertions définissent ce qu'est un résultat de test attendu. Lorsque vous cliquez sur {{< ui >}}Test URL{{< /ui >}}, une assertion de base sur `response time` est ajoutée. Vous devez définir au moins une assertion pour que votre test puisse effectuer une surveillance.

| Type            | Opérateur                                                                        | Type de valeur                        |
|-----------------|---------------------------------------------------------------------------------|-----------------------------------|
| temps de réponse   | `is less than`                                                                  | *Entier (ms)*                    |
| réponse sous forme de chaîne | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`| *Chaîne* <br> *[Regex][4]*        |

Sélectionnez directement l'aperçu de la réponse ou cliquez sur {{< ui >}}New Assertion{{< /ui >}} pour créer une assertion. Vous pouvez créer jusqu'à 20 assertions par test UDP.

{{< img src="synthetics/api_tests/udp_assertions.png" alt="Définissez les assertions sur lesquelles reposera la réussite ou l'échec de votre test UDP" style="width:90%;" >}}

Pour effectuer une logique `OR` dans une assertion, utilisez les comparateurs `matches regex` ou `does not match regex` afin de définir une regex avec plusieurs valeurs attendues pour le même type d'assertion, comme `(0|100)`. Le résultat du test est positif si la valeur de l'assertion de réponse sous forme de chaîne est 0 ou 100.

Si un test ne contient pas d'assertion sur le corps de la réponse, la charge utile du corps est abandonnée et le temps de réponse associé à la requête est renvoyé, dans la limite du délai d'expiration défini par le Synthetics Worker.

Si un test contient une assertion sur le corps de la réponse et que la limite de délai d'attente est atteinte, une erreur `Assertions on the body/response cannot be run beyond this limit` apparaît.

### Sélectionnez des emplacements {#select-locations}

Sélectionnez le {{< ui >}}Locations{{< /ui >}} à partir duquel exécuter votre test UDP. Les tests UDP peuvent être exécutés à partir d'emplacements gérés et d'[emplacements privés][1] selon que vous préférez exécuter le test depuis l'extérieur ou l'intérieur de votre réseau.

{{% managed-locations %}}

### Spécifiez la fréquence du test {#specify-test-frequency}

Les tests UDP peuvent être exécutés :

- {{< ui >}}On a schedule{{< /ui >}} pour garantir que vos services les plus importants sont toujours accessibles à vos utilisateurs. Sélectionnez la fréquence à laquelle vous souhaitez que Datadog exécute votre test UDP.
- [**Au sein de vos pipelines CI/CD**][2].
- **À la demande** pour exécuter vos tests au moment le plus opportun pour votre équipe.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### Utilisez des variables {#use-variables}

Vous pouvez utiliser les [variables globales définies sur la page {{< ui >}}Settings{{< /ui >}}][7] dans l'URL et les assertions de vos tests UDP.

Pour afficher votre liste de variables, tapez `{{` dans le champ souhaité.

## Échec du test {#test-failure}

Un test est considéré comme `FAILED` s'il ne satisfait pas une ou plusieurs assertions ou si la requête a échoué prématurément. Dans certains cas, le test peut échouer sans tester les assertions par rapport à l'endpoint.

Pour obtenir une liste complète des codes d'erreur, consultez [Erreurs de test d'API][11].

## Autorisations {#permissions}

Par défaut, seuls les utilisateurs disposant des rôles Datadog Admin et Datadog Standard peuvent créer, modifier et supprimer des tests UDP Synthetic. Pour obtenir les droits de création, de modification et de suppression des tests UDP Synthetic, attribuez à votre utilisateur l'un de ces deux [rôles par défaut][9].

Si vous utilisez la [fonctionnalité de rôle personnalisé][10], ajoutez votre utilisateur à tout rôle personnalisé incluant les autorisations `synthetics_read` et `synthetics_write`.

### Restreindre l'accès {#restrict-access}

{{% synthetics_grace_permissions %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/synthetics/private_locations/
[2]: /fr/synthetics/cicd_integrations
[3]: /fr/synthetics/search/#search
[4]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[5]: /fr/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /fr/synthetics/settings/#global-variables
[8]: /fr/synthetics/guide/synthetic-test-monitors
[9]: /fr/account_management/rbac/
[10]: /fr/account_management/rbac#custom-roles
[11]: /fr/synthetics/api_tests/errors/#udp-errors
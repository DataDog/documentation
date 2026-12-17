---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - icmp
  - icmp test
  - icmp tests
aliases:
- /fr/synthetics/icmp_test
- /fr/synthetics/icmp_check
description: Surveillez la disponibilité de vos hosts et diagnostiquez les problèmes
  réseau.
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Présentation de Datadog Synthetic Monitoring
- link: /getting_started/synthetics/api_test
  tag: Documentation
  text: Débuter avec les tests API
- link: /synthetics/private_locations
  tag: Documentation
  text: Exécutez des pings ICMP sur des endpoints internes
- link: /synthetics/guide/synthetic-test-monitors
  tag: Documentation
  text: En savoir plus sur les monitors de test Synthetic
title: Test ICMP
---
## Présentation {#overview}

Les tests ICMP vous permettent de surveiller la disponibilité de vos hosts et de diagnostiquer les problèmes de communication réseau. En effectuant des assertions sur les valeurs reçues à partir d'un ou plusieurs pings ICMP vers votre endpoint, Datadog peut aider à détecter les problèmes de connectivité, une latence supérieure au quota pour les temps d'aller-retour et des changements inattendus dans la configuration du pare-feu de sécurité. Les tests peuvent également suivre le nombre de sauts réseau (TTL) requis pour se connecter à votre host et afficher les résultats de traceroute pour découvrir des détails sur chaque saut réseau le long du chemin.

Les tests ICMP peuvent s'exécuter à partir d'emplacements [gérés](#select-locations) et d'[emplacements privés][1], selon que vous souhaitez déclencher des pings ICMP vers vos endpoints depuis l'extérieur ou l'intérieur de votre réseau. Vous pouvez exécuter des tests ICMP selon un planning défini, à la demande ou depuis vos [pipelines CI/CD][2].

## Configuration {#configuration}

Vous pouvez créer un test en utilisant l'une des options suivantes :

   - **Créer un test à partir d'un modèle** :

       1. Survolez l'un des modèles pré-remplis et cliquez sur {{< ui >}}View Template{{< /ui >}}. Cela ouvre un panneau latéral affichant des informations de configuration pré-remplies, notamment : {{< ui >}}Test Details{{< /ui >}}, {{< ui >}}Request Details{{< /ui >}}, {{< ui >}}Assertions{{< /ui >}}, {{< ui >}}Alert Conditions{{< /ui >}} et {{< ui >}}Monitor Settings{{< /ui >}}.
       2. Cliquez sur {{< ui >}}\+ Create Test{{< /ui >}} pour ouvrir la page {{< ui >}}Define Request{{< /ui >}}, où vous pouvez examiner et modifier les options de configuration pré-remplies. Les champs présentés sont identiques à ceux disponibles lors de la création d'un test à partir de zéro.
       3. Cliquez sur {{< ui >}}Save Details{{< /ui >}} pour soumettre votre test d'API.<br /><br>
          {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="Vidéo de la page d'accueil des tests d'API Synthetics avec des modèles" video="true" >}}

   - **Créer un test à partir de zéro** :

      1. Pour créer un test à partir de zéro, cliquez sur le modèle {{< ui >}}\+ Start from scratch{{< /ui >}}, puis sélectionnez le type de requête `ICMP`.
      1. Spécifiez le {{< ui >}}Domain Name{{< /ui >}} ou {{< ui >}}IP address{{< /ui >}} sur lequel exécuter votre test.
      1. Sélectionnez ou désélectionnez {{< ui >}}Track number of network hops (TTL){{< /ui >}}. Lorsqu'elle est sélectionnée, cette option active une sonde « traceroute » pour découvrir toutes les passerelles sur le chemin menant au host de destination.
      1. Sélectionnez le {{< ui >}}Number of Pings{{< /ui >}} à déclencher par session de test. Par défaut, le nombre de pings est défini sur quatre. Vous pouvez choisir de diminuer ce nombre ou de l'augmenter jusqu'à dix.
      1. {{< ui >}}Name{{< /ui >}} votre test ICMP.
      1. Ajoutez le tag Environment {{< ui >}}Tags{{< /ui >}} ainsi que tout autre tag à votre test ICMP. Vous pouvez ensuite utiliser ces tags pour filtrer vos tests Synthetic sur la [page Synthetic Monitoring & Continuous Testing][3].
      1. Cliquez sur {{< ui >}}Test Host{{< /ui >}} pour tester la configuration de la requête. Un aperçu de la réponse s'affiche sur le côté droit de votre écran.<br /><br>

        {{< img src="synthetics/api_tests/icmp_test_config_2.png" alt="Définir la requête ICMP" style="width:90%;" >}}
      8. Click {{< ui >}}Save Test{{< /ui >}} to submit your API test.


      

### Extraits {#snippets}

{{% synthetics-api-tests-snippets %}}

### Définissez des assertions {#define-assertions}

Les assertions définissent ce qu'est un résultat de test attendu. Après avoir cliqué sur {{< ui >}}Test URL{{< /ui >}}, des assertions de base sur `latency`, `packet loss` et `packet received` sont ajoutées. Vous devez définir au moins une assertion pour que votre test puisse effectuer une surveillance.

| Type          | Aggregation    |Operator                                                                               | Value Type       |
|-----------------|----------------|------------------------------------------------------------------------|------------------|
| latency         | `avg`, `max`, `min` ou `stddev` (alias `jitter`) |`is less than`, `is less than or equal`, <br> `is`, `is more than`, `is more than or equal` | _integer (ms)_    |
| packet loss     | - |`is less than`, `is less than or equal`, `is`, `is more than`, `is more than or equal` | _percentage (%)_ |
| packet received | - |`is less than`, `is less than or equal`, `is`, `is more than`, `is more than or equal` | _integer_        |
| network hops    | - |`is less than`, `is less than or equal`, `is`, `is more than`, `is more than or equal` | _integer_        |

Vous pouvez créer jusqu'à 20 assertions par test d'API en sélectionnant {{< ui >}}New Assertion{{< /ui >}} ou en sélectionnant directement l'aperçu de la réponse :

{{< img src="synthetics/api_tests/icmp_assertion.png" alt="Définir les assertions qui déterminent la réussite ou l'échec de votre test ICMP" style="width:90%;" >}}

Si un test ne contient pas d'assertion sur le corps de la réponse, la charge utile du corps est abandonnée et le temps de réponse associé à la requête est renvoyé, dans la limite du délai d'expiration défini par le Synthetics Worker.

Si un test contient une assertion sur le corps de la réponse et que la limite de délai d'attente est atteinte, une erreur `Assertions on the body/response cannot be run beyond this limit` apparaît.

### Sélectionnez des emplacements {#select-locations}

Sélectionnez le {{< ui >}}Locations{{< /ui >}} à partir duquel exécuter votre test ICMP. Les tests ICMP peuvent être exécutés depuis des emplacements gérés ou des [emplacements privés][1], selon que vous préférez envoyer les requêtes ping ICMP depuis l'extérieur ou l'intérieur de votre réseau.

{{% managed-locations %}}

### Spécifiez la fréquence du test {#specify-test-frequency}

Les tests ICMP peuvent être exécutés :

* **Selon un calendrier** pour garantir que vos services les plus importants sont toujours accessibles à vos utilisateurs. Sélectionnez la fréquence à laquelle vous souhaitez que Datadog exécute votre test ICMP.
* [**Au sein de vos pipelines CI/CD**][2].
* **À la demande** pour exécuter vos tests au moment le plus opportun pour votre équipe.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### Utilisez des variables {#use-variables}

Vous pouvez utiliser les [variables globales définies sur la page {{< ui >}}Settings{{< /ui >}}][8] dans l'URL et les assertions de vos tests ICMP.

Pour afficher votre liste de variables, tapez `{{` dans le champ souhaité.

## Échec du test {#test-failure}

Un test est considéré comme `FAILED` s'il ne satisfait pas une ou plusieurs assertions ou si la requête a échoué prématurément. Dans certains cas, le test peut échouer sans tester les assertions par rapport à l'endpoint.

Pour obtenir une liste complète des codes d'erreur, consultez [Erreurs de test d'API][11].

## Autorisations {#permissions}

Par défaut, seuls les utilisateurs disposant des [rôles Datadog Admin et Datadog Standard][9] peuvent créer, modifier et supprimer des tests ICMP Synthetic. Pour obtenir les droits de création, de modification et de suppression des tests ICMP Synthetic, attribuez à votre compte utilisateur l'un de ces deux [rôles par défaut][9].

Si vous utilisez la [fonctionnalité de rôle personnalisé][10], ajoutez votre utilisateur à tout rôle personnalisé incluant les autorisations `synthetics_read` et `synthetics_write`.

### Restreindre l'accès {#restrict-access}

{{% synthetics_grace_permissions %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/synthetics/private_locations
[2]: /fr/synthetics/cicd_integrations
[3]: /fr/synthetics/search/#search
[4]: /fr/monitors/notify/#configure-notifications-and-automations
[5]: https://www.markdownguide.org/basic-syntax/
[6]: /fr/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[7]: /fr/synthetics/guide/synthetic-test-monitors
[8]: /fr/synthetics/settings/#global-variables
[9]: /fr/account_management/rbac/
[10]: /fr/account_management/rbac#custom-roles
[11]: /fr/synthetics/api_tests/errors/#icmp-errors
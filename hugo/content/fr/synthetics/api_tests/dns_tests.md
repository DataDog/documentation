---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - dns
  - dns test
  - dns tests
aliases:
- /fr/synthetics/dns_test
- /fr/synthetics/dns_check
description: Surveiller la résolvabilité et les temps de recherche de vos enregistrements
  DNS
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Présentation de Datadog Synthetic Monitoring
- link: https://www.datadoghq.com/blog/monitor-dns-with-datadog/
  tag: Blog
  text: Surveillance DNS avec Datadog
- link: /getting_started/synthetics/api_test
  tag: Documentation
  text: Débuter avec les tests API
- link: /synthetics/private_locations
  tag: Documentation
  text: Testez la résolution DNS de vos points de terminaison internes
- link: /synthetics/guide/synthetic-test-monitors
  tag: Documentation
  text: En savoir plus sur les monitors de test Synthetic
title: Tests DNS
---
## Présentation {#overview}

Les tests DNS vous permettent de surveiller de manière proactive la résolvabilité et les temps de recherche de vos enregistrements DNS en utilisant n'importe quel serveur de noms. Si la résolution est anormalement lente ou si un serveur DNS répond avec des entrées A, AAAA, CNAME, TXT ou MX inattendues, Datadog vous envoie une alerte avec des détails sur l'échec, vous permettant d'identifier rapidement la cause profonde du problème et de le résoudre.

Les tests DNS peuvent être exécutés à partir d'emplacements [gérés](#select-locations) et d'[emplacements privés][1] selon que vous préférez exécuter le test depuis l'extérieur ou l'intérieur de votre réseau. Les tests DNS peuvent être exécutés selon un planning, à la demande ou directement au sein de vos [pipelines CI/CD][2].

## Configuration {#configuration}

Vous pouvez créer un test en utilisant l'une des options suivantes :

- **Créer un test à partir d'un modèle** :
   
     1. Survolez l'un des modèles pré-remplis et cliquez sur {{< ui >}}View Template{{< /ui >}}. Cela ouvre un panneau latéral affichant des informations de configuration pré-remplies, notamment : {{< ui >}}Test Details{{< /ui >}}, {{< ui >}}Request Details{{< /ui >}}, {{< ui >}}Assertions{{< /ui >}}, {{< ui >}}Alert Conditions{{< /ui >}} et {{< ui >}}Monitor Settings{{< /ui >}}.
     2. Cliquez sur {{< ui >}}\+ Create Test{{< /ui >}} pour ouvrir la page {{< ui >}}Define Request{{< /ui >}}, où vous pouvez examiner et modifier les options de configuration pré-remplies. Les champs présentés sont identiques à ceux disponibles lors de la création d'un test à partir de zéro.
     3. Cliquez sur {{< ui >}}Save Details{{< /ui >}} pour soumettre votre test d'API.<br /><br>

        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="Vidéo de la page d'accueil des tests d'API Synthetics avec des modèles" video="true" >}}

- **Créer un test à partir de zéro** :

   1. Pour créer un test à partir de zéro, cliquez sur le modèle {{< ui >}}\+ Start from scratch{{< /ui >}}, puis sélectionnez le type de requête DNS.
   1. Spécifiez le {{< ui >}}Domain{{< /ui >}} que vous souhaitez interroger avec votre test. Par exemple, `www.example.com`.
   1. Spécifiez le {{< ui >}}DNS Server{{< /ui >}} à utiliser (facultatif) : il peut s'agir d'un nom de domaine ou d'une adresse IP. Si rien n'est spécifié, votre test DNS effectue la résolution en utilisant `8.8.8.8`, avec une solution de secours sur `1.1.1.1` et un serveur DNS AWS interne.
   1. Spécifiez le {{< ui >}}Port{{< /ui >}} de votre serveur DNS (facultatif). Si rien n'est spécifié, le port du serveur DNS est défini par défaut sur 53.
   1. Indiquez le délai d'attente en secondes avant que le test n'expire (facultatif).
   1. {{< ui >}}Name{{< /ui >}} votre test DNS.
   1. Ajoutez l'environnement {{< ui >}}Tags{{< /ui >}} ainsi que tout autre tag à votre test DNS. Vous pouvez ensuite utiliser ces tags pour filtrer vos tests Synthetic sur la [page Synthetic Monitoring & Continuous Testing][3].
   1. Cliquez sur {{< ui >}}Test Domain{{< /ui >}} pour tester la configuration de la requête. Un aperçu de la réponse s'affiche sur le côté droit de votre écran.<br /><br>

   {{< img src="synthetics/api_tests/synthetics_dns_test_domain.png" alt="Définir la requête DNS" style="width:90%;" >}}
   
   1. Cliquez sur {{< ui >}}Save Test{{< /ui >}} pour soumettre votre test d'API.

### Extraits {#snippets}

{{% synthetics-api-tests-snippets %}}

### Définissez des assertions {#define-assertions}

Les assertions définissent ce qu'est un résultat de test attendu. Une fois que vous avez cliqué sur {{< ui >}}Test URL{{< /ui >}}, des assertions de base sur `response time` et les enregistrements disponibles sont ajoutées. Vous devez définir au moins une assertion pour que votre test puisse effectuer une surveillance.

| Type                | Type d'enregistrement                                                     | Opérateur                                           | Type de valeur                 |
|---------------------|-----------------------------------------------------------------|----------------------------------------------------|----------------------------|
| temps de réponse       |                                                                 | `is less than`                                     | _Entier (ms)_             |
| chaque enregistrement disponible        | de type A, de type AAAA, de type CNAME, de type MX, de type NS, de type TXT | `is`, `contains`, <br> `matches`, `does not match` | _Chaîne_ <br> _[Regex][4]_ |
| au moins un enregistrement | de type A, de type AAAA, de type CNAME, de type MX, de type NS, de type TXT | `is`, `contains`, <br> `matches`, `does not match` | _Chaîne_ <br> _[Regex][4]_ |

**Remarque** : les enregistrements SOA ne sont pas disponibles pour les tests effectués à l'aide de tests Synthetic.

Vous pouvez créer jusqu'à 20 assertions par test d'API en cliquant sur {{< ui >}}New Assertion{{< /ui >}} ou en cliquant directement sur l'aperçu de la réponse :

{{< img src="synthetics/api_tests/assertions_dns.png" alt="Définir les assertions qui déterminent la réussite ou l'échec de votre test DNS" style="width:90%;" >}}

Pour effectuer une logique `OR` dans une assertion, utilisez le comparateur `matches regex` pour définir une expression régulière avec plusieurs valeurs attendues pour le même type d'assertion comme `(0|100)`. Le résultat du test est considéré comme réussi si la valeur des assertions every available record ou at least one record est égale à 0 ou à 100.

Si un test ne contient pas d'assertion sur le corps de la réponse, la charge utile du corps est abandonnée et le temps de réponse associé à la requête est renvoyé, dans la limite du délai d'expiration défini par le Synthetics Worker.

Si un test contient une assertion sur le corps de la réponse et que la limite de délai d'attente est atteinte, une erreur `Assertions on the body/response cannot be run beyond this limit` apparaît.

### Sélectionnez des emplacements {#select-locations}

Sélectionnez le {{< ui >}}Locations{{< /ui >}} à partir duquel exécuter votre test DNS. Les tests DNS peuvent être exécutés depuis des emplacements gérés et des [emplacements privés][1], selon que vous préférez surveiller un domaine public ou privé.

{{% managed-locations %}}

### Spécifiez la fréquence du test {#specify-test-frequency}

Les tests DNS peuvent être exécutés :

* **Selon un calendrier** pour garantir que vos services les plus importants sont toujours accessibles à vos utilisateurs. Sélectionnez la fréquence à laquelle vous souhaitez que Datadog exécute votre test DNS.
* [**Au sein de vos pipelines CI/CD**][2].
* **À la demande** pour exécuter vos tests au moment le plus opportun pour votre équipe.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### Utilisez des variables {#use-variables}

Vous pouvez utiliser les [variables globales définies sur la page {{< ui >}}Settings{{< /ui >}}][9] dans l'URL, les options avancées et les assertions de vos tests DNS.

Pour afficher votre liste de variables, tapez `{{` dans le champ souhaité.

## Échec du test {#test-failure}

Un test est considéré comme `FAILED` s'il ne satisfait pas une ou plusieurs assertions ou si la requête a échoué prématurément. Dans certains cas, le test peut échouer sans tester les assertions par rapport à l'endpoint.

Pour obtenir une liste complète des codes d'erreur DNS, consultez [Erreurs des tests d'API][12].

## Autorisations {#permissions}

Par défaut, seuls les utilisateurs disposant des [rôles Datadog Admin et Datadog Standard][10] peuvent créer, modifier et supprimer des tests DNS Synthetic. Pour obtenir les droits de création, de modification et de suppression des tests DNS Synthetic, attribuez à votre utilisateur l'un de ces deux [rôles par défaut][10].

Si vous utilisez la [fonctionnalité de rôle personnalisé][11], ajoutez votre utilisateur à tout rôle personnalisé incluant les autorisations `synthetics_read` et `synthetics_write`.

### Restreindre l'accès {#restrict-access}

{{% synthetics_grace_permissions %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/synthetics/private_locations
[2]: /fr/synthetics/cicd_integrations
[3]: /fr/synthetics/search/#search
[4]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[5]: /fr/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /fr/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /fr/synthetics/guide/synthetic-test-monitors
[9]: /fr/synthetics/settings/#global-variables
[10]: /fr/account_management/rbac/
[11]: /fr/account_management/rbac#custom-roles
[12]: /fr/synthetics/api_tests/errors/
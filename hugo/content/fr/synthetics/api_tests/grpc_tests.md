---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - grpc
  - grpc test
  - grpc tests
description: Simulez des requêtes gRPC pour surveiller les endpoints d'API publics
  et internes.
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Présentation de Datadog Synthetic Monitoring
- link: https://www.datadoghq.com/blog/grpc-health-check-datadog-synthetic-monitoring/
  tag: Blog
  text: Surveillez vos API gRPC avec Datadog
- link: https://learn.datadoghq.com/courses/intro-to-synthetic-tests
  tag: Centre d'apprentissage
  text: Présentation des tests Synthetic
- link: /synthetics/multistep
  tag: Documentation
  text: Enchaînez les requêtes gRPC avec des tests d'API en plusieurs étapes
- link: /synthetics/private_locations
  tag: Documentation
  text: Exécutez des tests gRPC sur des endpoints internes
- link: /synthetics/guide/synthetic-test-monitors
  tag: Documentation
  text: En savoir plus sur les monitors de test Synthetic
title: Tests gRPC
---
## Présentation {#overview}

Les tests gRPC vous permettent de surveiller de manière proactive vos services et serveurs gRPC. Vous pouvez choisir parmi deux types :

Vérifications du comportement
: Envoyez des requêtes gRPC aux endpoints d'API de vos applications pour vérifier les réponses et les conditions définies, telles que le temps de réponse global, l'en-tête ou le contenu du corps.

Contrôles de l'état
: Les contrôles de l'état gRPC constituent une norme permettant de signaler l'état des services gRPC. Déterminez si vos serveurs et services gRPC sont réactifs, en cours d'exécution et capables de gérer des appels de procédure distante (RPC).<br><br>En mettant en place des contrôles de l'état gRPC, vous pouvez exécuter des tests de contrôle de l'état gRPC sans avoir à fournir de fichier `.proto` à Datadog. Pour plus d'informations, consultez le [fichier `.proto` d'exemple de contrôle de l'état][1] partagé par la communauté gRPC.

Les tests gRPC peuvent être exécutés à partir d'emplacements [gérés](#select-locations) et d'[emplacements privés][2] selon que vous préférez exécuter le test depuis l'extérieur ou l'intérieur de votre réseau. Les tests gRPC peuvent être exécutés selon un planning, à la demande ou directement au sein de vos [pipelines CI/CD][3].

## Configuration {#configuration}

Vous pouvez créer un test en utilisant l'une des options suivantes :

   - **Créer un test à partir d'un modèle** :

       1. Survolez l'un des modèles pré-remplis et cliquez sur {{< ui >}}View Template{{< /ui >}}. Cela ouvre un panneau latéral affichant des informations de configuration pré-remplies, notamment : Détails du test, Détails de la requête, Assertions, Conditions d'alerte et Paramètres du monitor.
       2. Cliquez sur {{< ui >}}\+ Create Test{{< /ui >}} pour ouvrir la page {{< ui >}}Define Request{{< /ui >}}, où vous pouvez examiner et modifier les options de configuration pré-remplies. Les champs présentés sont identiques à ceux disponibles lors de la création d'un test à partir de zéro.
       3. Cliquez sur {{< ui >}}Save Details{{< /ui >}} pour soumettre votre test d'API.<br /><br>
          {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="Vidéo de la page d'accueil des tests d'API Synthetics avec des modèles" video="true" >}}

   - **Créer un test à partir de zéro** :

       1. Pour créer un test à partir de zéro, cliquez sur le modèle {{< ui >}}\+ Start from scratch{{< /ui >}}, puis sélectionnez le type de requête `gRPC`.
       2. Indiquez le {{< ui >}}Host{{< /ui >}} et le {{< ui >}}Port{{< /ui >}} sur lesquels exécuter votre test. Le port gRPC par défaut est `50051`.
       3. Sélectionnez {{< ui >}}Behavior Check{{< /ui >}} pour effectuer un appel unaire ou {{< ui >}}Health Check{{< /ui >}} pour effectuer un contrôle de l'état.<br /><br>

      {{< tabs >}}
      {{% tab "Vérification du comportement" %}}

Pour une vérification du comportement, spécifiez le {{< ui >}}Server Reflection{{< /ui >}} ou [importez un {{< ui >}}Proto File{{< /ui >}}][101] qui définit votre serveur gRPC. Sélectionnez une méthode et incluez un message de requête. Datadog ne prend pas en charge les méthodes de streaming.<br /><br>

{{< img src="synthetics/api_tests/grpc_behavior_check_test_2.png" alt="Définir la requête gRPC" style="width:90%;" >}}

[101]: https://grpc.io/docs/what-is-grpc/introduction/#working-with-protocol-buffers

      {{% /tab %}}
      {{% tab "Contrôle de l'état" %}}

Pour un contrôle de l'état, saisissez le nom du service. Laissez ce champ vide si vous souhaitez effectuer un contrôle de l'état du serveur gRPC.<br /><br>

{{< img src="synthetics/api_tests/grpc_health_check_test_2.png" alt="Définir la requête gRPC" style="width:90%;" >}}

      {{% /tab %}}
      {{< /tabs >}}

   4. Ajoutez {{< ui >}}Advanced Options{{< /ui >}} (facultatif) à votre test :

      {{< tabs >}}
      {{% tab "Options de requête" %}}

- {{< ui >}}Time out{{< /ui >}} : Spécifiez la durée en secondes avant l'expiration du test.
- {{< ui >}}Ignore server certificate error{{< /ui >}} : Sélectionnez cette option pour que votre test gRPC poursuive la connexion malgré les erreurs de validation du certificat SSL.
- {{< ui >}}gRPC metadata{{< /ui >}} : Ajoutez des métadonnées à votre requête gRPC et définissez-les pour les transmettre entre les services.

      {{% /tab %}}
      {{% tab "Authentification" %}}

- {{< ui >}}Client certificate{{< /ui >}} : Authentifiez-vous via mTLS en important votre certificat client (`.crt`) et la clé privée associée (`.key`) au format `PEM`.

<br/>

Vous pouvez utiliser la bibliothèque `openssl` pour convertir vos certificats. Par exemple, convertissez un certificat `PKCS12` en clés privées et certificats au format `PEM`.

```bash
   openssl pkcs12 -in <CERT>.p12 -out <CERT_KEY>.key -nodes -nocerts
   openssl pkcs12 -in <CERT>.p12 -out <CERT>.cert -nokeys
```

      {{% /tab %}}
      {{< /tabs >}}

   5. {{< ui >}}Name{{< /ui >}} votre test gRPC.

   6. Ajoutez l'environnement {{< ui >}}Tags{{< /ui >}} ainsi que tout autre tag à votre test gRPC. Vous pouvez ensuite utiliser ces tags pour filtrer vos tests Synthetic sur la [page Synthetic Monitoring & Continuous Testing][4].

   7. Cliquez sur {{< ui >}}Invoke{{< /ui >}} pour tester la configuration de la requête. Un aperçu de la réponse s'affiche sur le côté droit de votre écran.

   8. Cliquez sur {{< ui >}}Save Test{{< /ui >}} pour soumettre votre test d'API.

### Extraits {#snippets}

{{% synthetics-api-tests-snippets %}}

### Définissez des assertions {#define-assertions}

Les assertions définissent ce qu'est un résultat de test attendu. Après avoir cliqué sur {{< ui >}}Send{{< /ui >}}, une assertion sur le `response time` est ajoutée en fonction de la réponse obtenue. Vous devez définir au moins une assertion pour que votre test puisse effectuer une surveillance.

{{< tabs >}}
{{% tab "Vérification du comportement" %}}

| Type | Opérateur | Type de valeur |
|---|---|---|
| response time | `is less than` | _Integer (ms)_ |
| gRPC response | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`, <br> [`jsonpath`][1], [`xpath`][2] | _String_ <br> _[Regex][3]_ |
| gRPC metadata | `is`, `is not`, `contains`, `does not contain`, `matches regex`, `does not match regex`, `does not exist` | _Integer (ms)_ <br> _[Regex][3]_ |

Vous pouvez créer jusqu'à 20 assertions par test d'API en cliquant sur {{< ui >}}New Assertion{{< /ui >}} ou en cliquant directement sur l'aperçu de la réponse :

{{< img src="synthetics/api_tests/assertions_grpc_behavior_check_blur.png" alt="Définir les assertions qui déterminent la réussite ou l'échec de votre test gRPC" style="width:90%;" >}}

[1]: https://restfulapi.net/json-jsonpath/
[2]: https://www.w3schools.com/xml/xpath_syntax.asp
[3]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions

{{% /tab %}}
{{% tab "Contrôle de l'état" %}}

| Type | Opérateur | Type de valeur |
|---|---|---|
| response time | `is less than` | _Integer (ms)_ |
| healthcheck status | `is`, `is not` | _Integer (ms)_ |
| gRPC metadata | `is`, `is not`, `contains`, `does not contain`, `matches regex`, `does not match regex`, `does not exist` | _Integer (ms)_ |

Vous pouvez créer jusqu'à 20 assertions par test d'API en cliquant sur {{< ui >}}New Assertion{{< /ui >}} ou en cliquant directement sur l'aperçu de la réponse :

{{< img src="synthetics/api_tests/assertions_grpc_health_check.png" alt="Définir les assertions qui déterminent la réussite ou l'échec de votre test gRPC" style="width:90%;" >}}

{{% /tab %}}
{{< /tabs >}}

Si un test ne contient pas d'assertion sur le corps de la réponse, la charge utile du corps est abandonnée et le temps de réponse associé à la requête est renvoyé, dans la limite du délai d'expiration défini par le Synthetics Worker.

Si un test contient une assertion sur le corps de la réponse et que la limite de délai d'attente est atteinte, une erreur `Assertions on the body/response cannot be run beyond this limit` apparaît.

### Sélectionnez des emplacements {#select-locations}

Sélectionnez le {{< ui >}}Locations{{< /ui >}} à partir duquel exécuter votre test gRPC. Les tests gRPC peuvent être exécutés à partir d'emplacements gérés et d'[emplacements privés][2] selon que vous préférez exécuter le test depuis l'extérieur ou l'intérieur de votre réseau.

{{% managed-locations %}}

### Spécifiez la fréquence du test {#specify-test-frequency}

Les tests gRPC peuvent être exécutés :

* **Selon un calendrier** pour garantir que vos services les plus importants sont toujours accessibles à vos utilisateurs. Sélectionnez la fréquence à laquelle vous souhaitez que Datadog exécute votre test gRPC.
* [**Au sein de vos pipelines CI/CD**][3] pour commencer à livrer sans craindre qu'un code défectueux n'affecte l'expérience de vos clients.
* **À la demande** pour exécuter vos tests au moment le plus opportun pour votre équipe.

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### Utilisez des variables {#use-variables}

Vous pouvez utiliser les [variables globales définies sur la page {{< ui >}}Settings{{< /ui >}}][9] dans l'URL, les options avancées et les assertions de vos tests gRPC.

Pour afficher votre liste de variables, tapez `{{` dans le champ souhaité.

## Échec du test {#test-failure}

Un test est considéré comme `FAILED` s'il ne satisfait pas une ou plusieurs assertions ou si la requête a échoué prématurément. Dans certains cas, le test peut échouer sans tester les assertions par rapport à l'endpoint.

Pour obtenir une liste complète des codes d'erreur gRPC, consultez [API Testing Errors][10].

## Autorisations {#permissions}

Par défaut, seuls les utilisateurs disposant des [rôles Datadog Admin et Datadog Standard][11] peuvent créer, modifier et supprimer des tests gRPC Synthetic. Pour obtenir les droits de création, de modification et de suppression des tests gRPC Synthetic, attribuez à votre utilisateur l'un de ces deux [rôles par défaut][11].

Si vous utilisez la [fonctionnalité de rôle personnalisé][12], ajoutez votre utilisateur à tout rôle personnalisé incluant les autorisations `synthetics_read` et `synthetics_write`.

### Restreindre l'accès {#restrict-access}

{{% synthetics_grace_permissions %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/grpc/grpc/blob/master/doc/health-checking.md
[2]: /fr/synthetics/private_locations
[3]: /fr/synthetics/cicd_testing
[4]: /fr/synthetics/search/#search
[5]: /fr/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /fr/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /fr/synthetics/guide/synthetic-test-monitors
[9]: /fr/synthetics/settings/#global-variables
[10]: /fr/synthetics/api_tests/errors/#grpc-errors
[11]: /fr/account_management/rbac/
[12]: /fr/account_management/rbac#custom-roles
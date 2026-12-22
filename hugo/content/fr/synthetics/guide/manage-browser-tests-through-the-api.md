---
further_reading:
- link: /api/latest/synthetics
  tag: API
  text: API Synthetics
- link: https://www.datadoghq.com/blog/private-synthetic-monitoring/
  tag: Blog
  text: Tester des applications sur site avec les emplacements privés Datadog Synthetic
- link: /synthetics/browser_tests
  tag: Documentation
  text: En savoir plus sur les tests de navigateur
title: Gérer vos tests de navigateur par programmation
---
## Présentation {#overview}

{{< partial name="synthetics/access-token-enforcement.html" >}}

La surveillance de bout en bout de votre application est cruciale pour comprendre l'expérience de vos utilisateurs. L'[enregistreur de tests Datadog][1] vous permet de simplifier la configuration de ces workflows de test complexes. Cependant, vous souhaiterez peut-être gérer vos ressources Synthetics par programmation et définir des tests de navigateur avec l'API ou via [Terraform][14].

## Gérer vos tests de navigateur avec l'API {#manage-your-browser-tests-with-the-api}

Datadog recommande de créer d'abord vos tests de navigateur dans l'interface Datadog et de récupérer les configurations de vos tests avec l'API.

1. [Créez un test de navigateur][2] et [enregistrez un enregistrement][3].
2. Utilisez l'[endpoint Get the list of all tests][4] pour récupérer la liste de tous les tests Synthetic Monitoring.
3. Filtrez sur `type: browser` et récupérez le `public_ids` des tests de navigateur que vous souhaitez gérer avec l'API. 
4. Utilisez l'[endpoint Get a browser test][5] pour récupérer les fichiers de configuration de chaque test de navigateur.

Vous pouvez stocker les fichiers de configuration des tests de navigateur pour une utilisation ultérieure ou les utiliser pour dupliquer, mettre à jour et supprimer vos tests de navigateur par programmation.

## Gérer vos tests de navigateur avec Terraform {#manage-your-browser-tests-with-terraform}

Vous pouvez utiliser le [fournisseur Terraform Datadog][6] pour créer et gérer des tests de navigateur et les ressources Synthetic Monitoring associées par programmation via une configuration Terraform. Vous pouvez également [importer][7] vos ressources existantes dans votre configuration Terraform, ou référencer des ressources existantes en tant que [sources de données][9] externes.

### Tests de navigateur {#browser-tests}

La [ressource de test Synthetic][8], avec `type` défini sur `browser`, peut être utilisée pour créer et gérer vos tests de navigateur via Terraform. 

### Emplacements privés {#private-locations}

Si vous devez exécuter vos tests Synthetic depuis des emplacements personnalisés ou sécurisés, vous pouvez utiliser la [ressource d'emplacement privé][10] pour créer et gérer des emplacements privés à partir desquels exécuter vos tests. En savoir plus sur la page des [emplacements privés][11].

### Variables globales et locales {#global-and-local-variables}

Utilisez la [ressource de variable globale Synthetic Monitoring][12] pour créer et gérer des variables globales Synthetic Monitoring, qui peuvent être partagées de manière sécurisée entre les tests. Vous pouvez également créer des [variables locales avec des fonctions intégrées][15] propres à chaque test en définissant le schéma imbriqué [config_variable][16] avec `type = "text"` dans vos ressources de test Synthetic.

### Limite de concurrence {#concurrency-cap}

La [ressource de limitation de la concurrence des tests Synthetic][13] vous permet de limiter le nombre de tests Synthetic exécutés en parallèle.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://chrome.google.com/webstore/detail/datadog-test-recorder/kkbncfpddhdmkfmalecgnphegacgejoa
[2]: /fr/getting_started/synthetics/browser_test#create-a-browser-test
[3]: /fr/getting_started/synthetics/browser_test#create-recording
[4]: /fr/api/latest/synthetics/#get-the-list-of-all-tests
[5]: /fr/api/latest/synthetics/#get-a-browser-test
[6]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[7]: https://developer.hashicorp.com/terraform/cli/import
[8]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test
[9]: https://developer.hashicorp.com/terraform/language/data-sources
[10]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_private_location
[11]: /fr/synthetics/private_locations
[12]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_global_variable
[13]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_concurrency_cap
[14]: https://www.terraform.io/
[15]: https://docs.datadoghq.com/fr/synthetics/api_tests/http_tests/?tab=requestoptions#create-local-variables
[16]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test#nested-schema-for-config_variable
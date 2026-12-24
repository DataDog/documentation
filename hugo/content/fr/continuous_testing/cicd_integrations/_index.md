---
aliases:
- /fr/synthetics/ci
- /fr/synthetics/cicd_testing
- /fr/synthetics/cicd_integrations
description: Exécutez des tests de Continuous Testing à la demande ou à des intervalles
  prédéfinis dans vos pipelines CI/CD.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-synthetic-ci-cd-testing/
  tag: Blog
  text: Intégrez des tests Synthetic Datadog dans votre pipeline CI/CD
- link: https://www.datadoghq.com/blog/shift-left-testing-best-practices/
  tag: Blog
  text: Bonnes pratiques pour les tests en amont
- link: https://learn.datadoghq.com/courses/synthetic-tests-ci-cd-pipeline
  tag: Centre d'apprentissage
  text: Découvrez comment exécuter des tests Synthetic dans un pipeline CI/CD
- link: /synthetics/api_tests/
  tag: Documentation
  text: Découvrez comment configurer un test API
- link: /synthetics/multistep
  tag: Documentation
  text: Découvrez comment configurer un test API à plusieurs étapes
- link: /synthetics/browser_tests/
  tag: Documentation
  text: Découvrez comment configurer un test de navigateur
title: Continuous Testing et CI/CD
---
<div class="alert alert-info">Cette page explique comment exécuter des tests de Continuous Testing dans vos pipelines d'intégration continue (CI) et de livraison continue (CD). Si vous souhaitez intégrer vos métriques et données CI/CD dans les dashboards Datadog, consultez la section <a href="/continuous_integration/" target="_blank">CI Visibility</a>.</div>

{{< partial name="synthetics/access-token-enforcement.html" >}}

## Présentation {#overview}

En plus d'exécuter des tests à des intervalles prédéfinis, vous pouvez réutiliser vos tests Synthetic Datadog et les exécuter à la demande en utilisant le package `@datadog/datadog-ci` ou l'API. Exécutez des tests de Datadog Continuous Testing dans vos pipelines d'intégration continue (CI) pour empêcher le déploiement de branches susceptibles de casser votre application en production.

Utilisez le Continuous Testing et la CI/CD pour exécuter également des tests dans le cadre de votre processus de livraison continue (CD) et évaluer l'état de vos applications et services en production immédiatement après la fin d'un déploiement ou la création d'une nouvelle version. Vous pouvez détecter les régressions potentielles susceptibles d'avoir un impact sur vos utilisateurs et déclencher automatiquement un rollback lorsqu'un test critique échoue.

Cette fonctionnalité réduit le temps passé à corriger les problèmes en production en détectant de manière proactive les bugs et les régressions plus tôt dans le processus, permettant ainsi à vos équipes d'ingénierie de se concentrer sur des tâches non urgentes. 

Pour commencer, consultez [Integrations](#integrations) et [utilisez l'API](#use-the-api) ou le [package CLI open source](#use-the-cli). 

## Intégrations {#integrations}

Avec le Continuous Testing et la CI/CD, vous pouvez exécuter des tests de Continuous Testing sur la plateforme CI de votre choix. Pour plus d'informations sur les intégrations suivantes :

{{< partial name="continuous_testing/ct-cicd-integrations.html" >}}

<br>

Ou lisez-en plus sur la [configuration du package NPM Datadog CI][3].

## Utiliser la CLI {#use-the-cli}

Le [package `@datadog/datadog-ci`][1] vous permet d'exécuter des tests de Continuous Testing directement au sein de votre pipeline CI/CD. Pour utiliser le [`@datadog/datadog-ci` package NPM][2], consultez [Configuration][3].

Vous pouvez déclencher des tests en effectuant une recherche par tags. Par exemple, utilisez `"ci": "datadog-ci synthetics run-tests --config fileconfig.json -s 'tag:staging'"`. Cette commande fonctionne comme un argument. N'utilisez pas ceci dans vos fichiers de configuration.

## Utiliser l'API {#use-the-api}

Les endpoints de l'API Synthetics vous permettent de lancer des tests à n'importe quelle phase de votre cycle de préproduction et de déploiement. Par exemple, après un déploiement canary avec une restauration automatique.

Utilisez les endpoints de l'API pour vérifier rapidement qu'un nouveau déploiement n'introduit aucune régression. Consultez les endpoints [Déclencher des tests depuis des pipelines CI/CD][4] et [Obtenir les détails d'un lot][5] pour les utiliser dans votre CI via cURL ou un client pris en charge.

### Déclencher des tests depuis des pipelines CI/CD {#trigger-tests-from-cicd-pipelines}

L'endpoint de déclenchement des tests prend en charge jusqu'à 100 tests par requête.

* **Endpoint** : `https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci`
* **Méthode** : `POST`
* **Argument** : un objet JSON contenant la liste de tous les tests à déclencher et les paramètres de configuration à substituer pour chacun.

#### Structure des données de requête {#request-data-structure}

```json
{
    "tests": [TEST_TO_TRIGGER, TEST_TO_TRIGGER, ...]
}
```

Les objets `TEST_TO_TRIGGER` se composent des `public_id` requis pour le test que vous souhaitez déclencher et des substitutions facultatives de paramètres de configuration. Pour obtenir des descriptions de chaque champ, consultez [Configurer des tests][6].

L'identifiant public d'un test est soit l'identifiant du test trouvé dans l'URL de la page de détails d'un test (par exemple : l'identifiant pour `https://app.datadoghq.com/synthetics/details/abc-def-ghi` est `abc-def-ghi`), soit l'URL complète de la page de détails d'un test (par exemple : `https://app.datadoghq.com/synthetics/details/abc-def-ghi`).

Pour plus d'informations, consultez la [documentation de l'endpoint de l'API Synthetics][4].

### Obtenir les détails d'un lot {#get-details-of-batch}

L'endpoint permettant d'obtenir les détails d'un lot récupère les résultats du groupe de tests déclenchés dans votre pipeline CI/CD, également appelé lot. Vous devez fournir le `batch_id` pour l'exécution CI concernée.

* **Endpoint** : `https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/ci/batch/{batch_id}`
* **Méthode** : `GET`
* **Paramètres** : le `batch_id` du lot de résultats de test que vous souhaitez examiner.

Pour plus d'informations, consultez la [documentation de l'endpoint de l'API Synthetics][5].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-ci
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: /fr/continuous_testing/cicd_integrations/configuration
[4]: /fr/api/latest/synthetics/#trigger-tests-from-cicd-pipelines
[5]: /fr/api/latest/synthetics/#get-details-of-batch
[6]: /fr/continuous_testing/cicd_integrations/configuration#configure-tests
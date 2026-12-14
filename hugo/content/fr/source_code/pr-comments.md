---
description: Découvrez comment Datadog publie des commentaires automatisés sur vos
  pull requests via des intégrations de gestion du code source.
further_reading:
- link: /source_code/source-code-management/
  tag: Documentation
  text: En savoir plus sur les intégrations des fournisseurs de gestion du code source
- link: /pr_gates/
  tag: Documentation
  text: Découvrez les PR Gates
title: Commentaires de PR
---
Les commentaires de PR sont des commentaires automatisés ajoutés par les [intégrations de gestion du code source][10] de Datadog pour informer les développeurs des problèmes détectés dans leurs modifications de code et, dans certains cas, suggérer une remédiation.

<div class="alert alert-warning">
  Les commentaires de pull request ne sont pas pris en charge pour les pull requests dans les dépôts publics, ni pour celles visant une branche de destination dans un dépôt différent de la branche source (c'est-à-dire les dépôts dérivés cherchant à fusionner dans le dépôt principal).
</div>

Le nombre de commentaires distincts par PR est limité à 31 à tout moment afin de réduire le bruit et l'encombrement. Ces commentaires incluent :
* Un commentaire récapitulatif est toujours publié pour donner une vue d'ensemble de tous les problèmes détectés par Datadog dans la PR. Ce commentaire est modifié par Datadog à mesure que les nouveaux commits poussés vers la PR changent les résultats.
* Pour les produits qui publient des commentaires intégrés, tels que Code Security, jusqu'à 30 commentaires intégrés sont publiés. Chacun apparaît sur la ligne de code qui a déclenché une violation. Si plus de 30 violations sont introduites dans le diff de la PR, les 30 violations les plus graves sont publiées.
* Datadog ajoute une réaction 👀 à la description de la PR lorsqu'un produit pour lequel les commentaires de PR (ou les [PR Gates][11]) sont activés attend encore des résultats. Une fois que tous les résultats sont arrivés :
  * Si tous les résultats sont positifs, la réaction est remplacée par 👍.
  * Si au moins une anomalie est détectée, la réaction 👀 est supprimée car le commentaire récapitulatif inclut des détails sur les anomalies à la place.

## Commentaires de PR pour CI Visibility {#pr-comments-for-ci-visibility}

Les commentaires de PR sont activés par défaut lors de la configuration initiale de [CI Visibility][7], si une [intégration de gestion du code source][10] est correctement installée. Datadog publie un commentaire résumant les jobs ayant échoué détectés dans votre pull request.

{{< img src="source_code_integration/ci-visibility-pr-comment.png" alt="Commentaire de PR résumant les jobs ayant échoué détectés par CI Visibility" style="width:100%;">}}

Pour désactiver les commentaires de PR pour CI Visibility :

1. Ouvrez [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][12].
1. Choisissez où appliquer le paramètre :
   - Sélectionnez l'onglet {{< ui >}}Organization{{< /ui >}} pour désactiver par défaut les commentaires de PR pour tous les dépôts.
   - Sélectionnez l'onglet {{< ui >}}Repository-specific{{< /ui >}} pour désactiver les commentaires de PR pour un seul dépôt.
1. Sous {{< ui >}}General{{< /ui >}}, désactivez {{< ui >}}PR Comments{{< /ui >}}.

Le paramètre {{< ui >}}PR Comments{{< /ui >}} contrôle les commentaires de PR pour CI Visibility et Test Optimization.

## Commentaires de PR pour Code Security {#pr-comments-for-code-security}

Les commentaires de PR sont activés par défaut lors de la configuration initiale de [Code Security][8], si une [intégration de gestion du code source][10] est correctement installée. Datadog publie deux types de commentaires sur vos pull requests :

1. Un commentaire unique résumant les nouvelles violations détectées dans votre pull request.

{{< img src="source_code_integration/code-security-summary-pr-comment.png" alt="Commentaire de PR résumant les nouvelles violations détectées par Code Security" style="width:100%;">}}

2. Commentaires intégrés pour chaque violation détectée dans votre pull request, placés directement sur les lignes de code ayant déclenché la violation dans le diff de la pull request.

{{< img src="source_code_integration/code-security-inline-pr-comment.png" alt="Commentaire intégré pour une violation précise détectée par Code Security" style="width:100%;">}}

Pour désactiver les commentaires de PR pour Code Security, accédez aux [Code Security Repository Settings][13].

## Commentaires de PR pour Test Optimization {#pr-comments-for-test-optimization}

Les commentaires de PR sont activés par défaut lors de la configuration initiale de [Test Optimization][9], si une [intégration de gestion du code source][10] est correctement installée. Datadog publie un commentaire résumant les tests échoués et instables détectés dans votre pull request.

{{< img src="source_code_integration/test-optimization-pr-comment.png" alt="Commentaire de PR résumant les tests échoués et instables détectés par Test Optimization" style="width:100%;">}}

Pour désactiver les commentaires de PR pour Test Optimization, désactivez {{< ui >}}PR Comments{{< /ui >}} dans [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][12], comme décrit dans la section [Commentaires de PR pour CI Visibility](#pr-comments-for-ci-visibility). Ce paramètre désactive également les commentaires de PR pour CI Visibility.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[7]: /fr/continuous_integration/
[8]: /fr/security/code_security/
[9]: /fr/tests/
[10]: /fr/source_code/source-code-management/
[11]: /fr/pr_gates
[12]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[13]: https://app.datadoghq.com/security/configuration/code-security/settings
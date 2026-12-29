---
further_reading:
- link: /synthetics/browser_tests/advanced_options
  tag: Documentation
  text: Configurer les options avancées pour les étapes de test de navigateur
- link: /synthetics/browser_tests/test_steps#subtests
  tag: Documentation
  text: Étapes de test de navigateur
- link: /synthetics/multistep
  tag: Documentation
  text: Tests API Multistep
products:
- icon: browser
  name: Test Browser
  url: /synthetics/browser_tests/
- icon: synthetics
  name: Tests API Multistep
  url: /synthetics/multistep/
- icon: mobile
  name: Mobile App Testing
  url: /synthetics/mobile_app_testing/
title: Implémenter une logique conditionnelle dans les tests Synthetic
---
{{< product-availability >}}

## Présentation {#overview}

Le branchement conditionnel permet à vos tests Synthetic Monitoring de s'adapter aux différents états de l'application et d'exécuter différents chemins en fonction des conditions d'exécution. Au lieu de suivre une séquence linéaire unique, un test peut décider quelles étapes exécuter ou ignorer, et s'il doit poursuivre après un échec.

Ce guide couvre trois cas d'utilisation pour le branchement conditionnel. Chaque cas d'utilisation applique une ou plusieurs de ces options d'exécution des étapes :
- {{< ui >}}If this step fails, continue to next step{{< /ui >}}
- {{< ui >}}If this step fails, mark test as failed{{< /ui >}}
- {{< ui >}}If this step succeeds, stop this test and mark it as passed{{< /ui >}}
- {{< ui >}}Always run this step{{< /ui >}}

## Exécuter différents chemins de test en fonction de l'état de l'application {#run-different-test-paths-based-on-application-state}

Utilisez ce modèle lorsque votre application peut afficher différents états d'interface utilisateur, comme dans les tests A/B, et que vous souhaitez un test unique qui exécute différentes étapes selon l'état rencontré.

**Exemple de logique :**
- Si l'en-tête du parcours A est trouvé, exécutez les étapes du parcours A.
- Sinon, si l'en-tête du parcours B est trouvé, exécutez les étapes du parcours B.

Pour configurer ce modèle :

1. Créez un sous-test qui représente le parcours A :
   1. Ajoutez une étape qui vérifie l'élément du parcours A (par exemple, une étape qui vérifie la présence d'un en-tête de parcours A ou clique dessus). 
   1. Ajoutez les étapes restantes du parcours A à l'intérieur de ce sous-test.
2. Dans les options avancées du sous-test, configurez les éléments suivants :
   - {{< ui >}}If this step fails, continue to next step{{< /ui >}} : Empêche un échec d'arrêter l'ensemble du test.
   - {{< ui >}}If this step fails, mark test as failed{{< /ui >}} : Sélectionné par défaut. Désélectionnez cette option pour que le test n'échoue pas lorsque le parcours A n'est pas trouvé.
   - {{< ui >}}If this step succeeds, stop this test and mark it as passed{{< /ui >}} : Termine le test et n'exécute pas l'autre parcours lorsque le parcours A est trouvé.
3. Ajoutez un second sous-test pour le parcours B : une étape qui vérifie l'élément du parcours B, suivie des étapes du parcours B.
4. Sélectionnez {{< ui >}}If this step fails, continue to next step{{< /ui >}} pour le sous-test du parcours B. Gardez {{< ui >}}If this step fails, mark test as failed{{< /ui >}} sélectionné pour que le test échoue lorsqu'aucun des deux parcours n'est trouvé.
5. Ordonnez les sous-tests afin que le test exécute le parcours A en premier, puis le parcours B. Si le parcours A est détecté, le test s'arrête et réussit. Sinon, le parcours A échoue sans faire échouer le test, et le parcours B s'exécute.

{{< img src="synthetics/guide/conditional_logic/subtests.png" alt="Configuration du sous-test montrant les options d'exécution des étapes if/else" style="width:60%;" >}}

Pour plus d'informations sur les options de configuration des sous-tests, consultez [Sous-tests][1].

## Interagir avec le premier élément disponible {#interact-with-the-first-available-element}

Utilisez ce modèle lorsque vous devez interagir avec la première option disponible, par exemple pour sélectionner une taille de produit en stock ou le premier élément disponible dans une liste.

**Exemple de logique :**
- Si le produit A est disponible, procédez à l'achat.
- Sinon, si le produit B est disponible, poursuivez avec le produit B.
- Sinon, passez au produit disponible suivant.

Pour configurer ce modèle :

1. Ajoutez une étape qui interagit avec l'élément cible (par exemple, en cliquant sur un bouton {{< ui >}}Add to Cart{{< /ui >}} ou en sélectionnant une taille dans une liste déroulante {{< ui >}}Select a Size{{< /ui >}}).
2. Dans les options avancées de l'étape, définissez un {{< ui >}}User Specified Locator{{< /ui >}} en utilisant XPath ou CSS qui cible uniquement les éléments disponibles (par exemple, `.size.available` ou une classe indiquant que le produit est en stock).
3. Sélectionnez {{< ui >}}If this step fails, continue to next step{{< /ui >}} pour que le test se poursuive si aucun élément correspondant n'est trouvé. Ensuite, décochez {{< ui >}}If this step fails, mark test as failed{{< /ui >}} (sélectionné par défaut) pour que le test n'échoue pas.
4. Ajoutez une étape de suivi ou un sous-test qui tente l'option suivante (par exemple, une taille ou un produit différent).
5. Si l'interface utilisateur dispose de filtres ou d'une recherche, ajoutez d'abord des étapes qui restreignent la page aux éléments disponibles afin que le localisateur ne cible que les éléments corrects.

{{< img src="synthetics/guide/conditional_logic/if_this_step_fails.png" alt="Options avancées de l'étape avec l'option continue to next step sélectionnée et l'option mark test as failed désélectionnée." style="width:60%;" >}}

## Toujours exécuter des étapes spécifiques {#always-run-specific-steps}

Utilisez ce modèle lorsque certaines étapes doivent toujours s'exécuter indépendamment des résultats précédents, comme la déconnexion, la libération de ressources ou la capture de l'état d'erreur.
**Remarque** : S'applique uniquement aux tests de navigateur et d'application mobile.

Pour configurer ce modèle :

1. Ajoutez à la fin de votre test un sous-test qui ne contient que les étapes de nettoyage ou de clôture.
2. Dans les options avancées du sous-test, activez {{< ui >}}Always run this step{{< /ui >}}.
3. Enregistrez le test. Le sous-test de nettoyage s'exécute même lorsque les étapes précédentes ont échoué.

{{< img src="synthetics/guide/conditional_logic/always_run_step.png" alt="Options avancées du sous-test avec l'option Always run this step activée" style="width:60%;" >}}

Pour plus d'informations, consultez [Définir le comportement d'exécution][2].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/synthetics/browser_tests/advanced_options#subtests
[2]: /fr/synthetics/browser_tests/advanced_options#set-execution-behavior
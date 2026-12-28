---
aliases:
- /fr/developers/ide_integrations/idea/
- /fr/developers/ide_plugins/idea/
- /fr/developers/ide_plugins/idea/continuous_profiler/
- /fr/developers/ide_plugins/idea/logs/
- /fr/ide_plugins/idea/logs/
disable_toc: false
further_reading:
- link: /security/code_security/
  tag: Documentation
  text: En savoir plus sur Code Security
- link: /integrations/guide/source-code-integration/
  tag: Documentation
  text: En savoir plus sur Source Code Integration
is_beta: true
title: Plugin Datadog pour les IDE JetBrains
---
## Présentation {#overview}

Le plugin Datadog pour les IDE JetBrains aide à améliorer les performances logicielles en fournissant dans l'IDE des informations sur le code fondées sur des données d'observabilité en temps réel. Le plugin est destiné aux développeurs qui utilisent les produits Datadog, tels que [Code Security][24], pour surveiller leurs services. Il est disponible pour IntelliJ IDEA, GoLand, PyCharm, RubyMine, WebStorm et PhpStorm.

{{< img src="/ide_plugins/idea/overview1.png" alt="La fenêtre d'outil Datadog ouverte dans IDEA" style="width:100%;" >}}

## Prérequis {#requirements}

- **Un compte Datadog** : le plugin nécessite un compte Datadog. Si vous débutez avec Datadog, rendez-vous sur le [site Web de Datadog][3] pour en savoir plus sur les outils d'observabilité de Datadog. Vous pouvez vous y inscrire pour un essai gratuit.

## Configuration {#setup}

### Installez le plugin Datadog {#install-the-datadog-plugin}

1. Dans **Settings** dans l'IDE, sélectionnez **Plugins** et recherchez `Datadog` dans l'onglet **Marketplace**.
1. Cliquez sur **Install** pour télécharger et installer le plugin dans votre IDE.
1. Cliquez sur **Restart IDE**.

Vous pouvez également installer le plugin depuis le [JetBrains Marketplace][4].

<span id="datadog_plugin_install_button"></span>

### Se connecter à Datadog {#log-in-to-datadog}

Après avoir installé le plugin Datadog et redémarré l'IDE, connectez-vous à Datadog :
1. Avec un fichier ou un projet ouvert dans l'IDE, cliquez sur la fenêtre d'outil **Datadog**.
1. Cliquez sur **Log in...**.
1. Dans la fenêtre de navigateur qui s'ouvre, sélectionnez votre site et votre organisation, puis autorisez l'accès à la plateforme.

**Remarque** : pour la plupart des utilisateurs, une seule connexion est nécessaire. Si vous utilisez une configuration multi-organisation, vérifiez que le compte correct est actif. Pour savoir quelle connexion votre IDE utilise, cliquez sur **Settings** -> **Tools** -> **Datadog** et vérifiez quel compte est actif.

### Lier un service {#link-a-service}

Pour fournir des données pertinentes depuis la plateforme Datadog, ajoutez des services associés à votre projet :
1. Avec votre projet ouvert dans l'IDE, ouvrez la fenêtre d'outil **Datadog** et sélectionnez **Manage Linked Services...** depuis le menu **Options**.
1. Une boîte de dialogue de paramètres s'ouvre. Cliquez sur l'icône plus (**+**).
1. Recherchez et sélectionnez les services que vous souhaitez ajouter au projet actuel.

Pour supprimer un service, sélectionnez-le dans le tableau **Services** et cliquez sur l'icône moins (**-**).

<div class="alert alert-info">Les noms des services liés sont conservés avec le projet lorsque vous le fermez.</div>

## Fonctionnalités principales {#core-features}

### Code Security {#code-security}
L'intégration [**Code Security**][24] favorise une meilleure sécurité en signalant les vulnérabilités des bibliothèques et les vulnérabilités du code à l'exécution. L'analyseur de code local vérifie vos modifications de code au fur et à mesure que vous les éditez afin de détecter les problèmes de qualité et de sécurité avant la validation.

{{< img src="/ide_plugins/idea/code_security/library-vulnerability.png" alt="Une vulnérabilité de bibliothèque mise en évidence dans l'éditeur de code source." style="width:80%;" >}}

Pour en savoir plus, consultez la sous-section [Code Security][24].

### Afficher dans l'IDE {#view-in-ide}

La fonctionnalité **View in IDE** fournit un lien depuis la plateforme Datadog directement vers les fichiers sources dans votre IDE. Recherchez le bouton à côté des cadres de pile dans les traces de pile affichées sur la plateforme (par exemple, dans [Error Tracking][6]) :

{{< img src="/ide_plugins/idea/view-in-idea.png" alt="Une trace de pile sur la plateforme Datadog affichant le bouton View in IntelliJ." style="width:100%;" >}}

<div class="alert alert-info">Pour tirer le meilleur parti de cette fonctionnalité, configurez Source Code Integration pour votre service.</div>

## Autres fonctionnalités {#other-features}

### Code Origin pour les spans {#code-origin-for-spans}

<div class="alert alert-info">Cette fonctionnalité bénéficie d'une prise en charge limitée.</div>

L'intégration [**Code Origin pour les spans**][22] vous montre des métriques pour les spans d'entrée à l'emplacement correspondant dans votre code source.

{{< img src="/ide_plugins/idea/apm-span.png" alt="Spans APM dans l'éditeur de code source" style="width:80%;" >}}

Cliquez sur l'incrustation pour ouvrir la fenêtre d'outil Datadog et inspecter les détails du span.

### Tests instables {#flaky-tests}

<div class="alert alert-info">Cette fonctionnalité bénéficie d'une prise en charge limitée.</div>

L'intégration [**Flaky Tests**][7] vous montre les tests instables détectés par [Test Optimization][2].

{{< img src="/ide_plugins/idea/flaky-test-in-editor.png" alt="Spans APM dans l'éditeur de code source" style="width:80%;" >}}

Cliquez sur l'incrustation pour ouvrir la fenêtre d'outil Datadog et inspecter les détails du test.

### Exécutions de test CI {#ci-test-runs}

<div class="alert alert-info">Cette fonctionnalité bénéficie d'une prise en charge limitée.</div>

Vous pouvez afficher les exécutions de test récentes dans [CI Visibility Explorer][12] en naviguant directement depuis vos fichiers sources. Recherchez les incrustations **CI Test Run** au-dessus des déclarations de méthodes de test dans votre code source :

{{< img src="/ide_plugins/idea/ci-test-in-editor.png" alt="Un fichier source affichant une incrustation d'exécution de test CI." style="width:80%;" >}}

Cliquer sur le lien ouvre l'onglet **Test Runs** affichant l'historique récent d'un cas de test.

## Données et télémétrie {#data-and-telemetry}
Datadog collecte des informations sur votre utilisation de cet IDE. Cela inclut la manière dont vous interagissez avec celui-ci, si des erreurs se sont produites et ce qui a causé ces erreurs. La collecte respecte la [politique de confidentialité de Datadog][16] et l'[EULA de Datadog][17].

Si vous ne souhaitez pas envoyer ces données à Datadog, désactivez la collecte dans les paramètres. Allez dans `Settings > Tools > Datadog > Data Sharing` et désactivez `Send usage statistics`.

## Retours {#feedback}

Vous pouvez envoyer vos commentaires sur le [forum de discussion][1] ou par e-mail à [team-ide-integration@datadoghq.com][11].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<script src="https://plugins.jetbrains.com/assets/scripts/mp-widget.js"></script>
<script>
  // Please, replace #yourelement with a real element id on your webpage
  MarketplaceWidget.setupMarketplaceWidget('install', 19495, "#datadog_plugin_install_button");
</script>

[1]: https://github.com/DataDog/datadog-for-intellij/discussions
[2]: /fr/tests/
[3]: https://www.datadoghq.com/
[4]: https://plugins.jetbrains.com/plugin/19495-datadog
[6]: /fr/tracing/error_tracking/
[7]: /fr/tests/flaky_tests
[8]: /fr/security/code_security/software_composition_analysis/
[9]: /fr/continuous_integration/explorer/
[11]: mailto:team-ide-integration@datadoghq.com
[12]: /fr/continuous_integration/explorer/?tab=testruns
[13]: /fr/static_analysis/?tab=githubactions
[14]: /fr/static_analysis/rules/#python-rules
[16]: https://www.datadoghq.com/legal/privacy/
[17]: https://www.datadoghq.com/legal/eula/
[18]: /fr/tests/
[19]: /fr/continuous_integration/
[22]: /fr/tracing/code_origin?tab=java
[24]: /fr/ide_plugins/idea/code_security/
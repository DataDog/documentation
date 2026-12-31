---
description: Utilisez Bits Testing, un agent IA qui explore votre application pour
  cartographier les parcours utilisateur critiques et générer des tests Synthetic.
further_reading:
- link: https://www.datadoghq.com/blog/bits-testing-test-coverage/
  tag: Blog
  text: Automatiser la couverture des tests Synthetic avec Bits Testing
- link: /synthetics/test_suites/
  tag: Documentation
  text: Collections de tests
- link: /synthetics/browser_tests/
  tag: Documentation
  text: Tests de navigateurs
- link: /synthetics/api_tests/http_tests
  tag: Documentation
  text: Test HTTP
- link: /synthetics/network_path_tests/
  tag: Documentation
  text: Tests Network Path
- link: /synthetics/guide/rum-to-synthetics/
  tag: Documentation
  text: Générez des tests Synthetic à partir de Session Replay
- link: /account_management/billing/ai_credits/
  tag: Documentation
  text: Crédits IA
- link: https://www.datadoghq.com/pricing/?product=synthetic-monitoring#products
  tag: Tarification
  text: Tarification du Synthetic Monitoring
title: Bits Testing
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Bits Testing n'est pas pris en charge pour le <a href="/getting_started/site">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Présentation {#overview}

Bits Testing est un agent IA qui explore votre application pour cartographier ses parcours utilisateur les plus critiques. Il recommande des moyens d'augmenter la couverture de test et peut générer les tests Synthetic nécessaires pour combler les lacunes de couverture.

Découvrez comment votre utilisation de Bits Testing est facturée sur [AI Credits][14].

## Accéder à Bits Testing {#access-bits-testing}

Ouvrez Bits Testing depuis Synthetic Monitoring & Testing en utilisant l'une des méthodes suivantes :

- **Bits Testing** dans la navigation supérieure de Synthetic Monitoring & Testing.
- `Cmd+K` sur macOS ou `Ctrl+K` sur Windows, puis recherchez Bits Testing.
- **Bits Testing** dans le menu de navigation latéral, sous **Digital Experience > Synthetic Monitoring & Testing**.
- {{< ui >}}Generate a Test With Bits Testing{{< /ui >}} dans le panneau de détails d'un replay de session. Consultez [Générer un test à partir d'un replay de session][10].

## Déclencher un job Bits Testing {#trigger-a-bits-testing-job}

Pour déclencher un job Bits Testing, votre rôle doit inclure les [autorisations][13] `synthetics_read` et `synthetics_write`.

1. Sur la page Bits Testing, décrivez la couverture souhaitée en langage clair ou sélectionnez une invite suggérée. Par exemple, demandez à Bits Testing d'augmenter la couverture de manière générale ou de se concentrer sur des fonctionnalités spécifiques.
1. Confirmez l'URL de départ. Laissez {{< ui >}}Restrict Discovery to the start URL domain{{< /ui >}} activé pour empêcher Bits Testing de suivre les liens vers un domaine différent. Désactivez-le si le flux de connexion de votre application redirige vers un site externe puis revient.
1. Sélectionnez un emplacement à partir duquel exécuter le job Bits Testing :
   - Un emplacement géré. Consultez la section [Emplacements pris en charge](#supported-locations).
   - Un [emplacement privé][5] sur lequel l'exécution à distance est activée. Consultez [Exécuter Bits Testing depuis un emplacement privé](#run-bits-testing-from-a-private-location).
1. Vous pouvez également sélectionner un [profil](#profiles).
1. Sélectionnez un mode de révision :
   - {{< ui >}}Ask about every action{{< /ui >}} : Effectue une pause avant une action sensible qui modifie des données réelles, jusqu'à ce que vous l'approuviez ou la refusiez. Voir [Approuver ou refuser des actions sensibles](#approve-or-deny-sensitive-actions).
   - {{< ui >}}Auto-approve actions{{< /ui >}} : Ne fait jamais de pause. À utiliser uniquement dans les environnements de test.
1. Cliquez sur {{< ui >}}Start Discovery{{< /ui >}}, ou sur {{< ui >}}Start Discovery Without a Profile{{< /ui >}} si vous n'avez pas sélectionné de profil.

{{< img src="synthetics/bits_testing/start_discovery.png" alt="Le panneau de configuration du job Bits Testing avec les sélecteurs d'URL de départ, d'emplacement, de profil et de mode de révision." style="width:80%;" >}}

<div class="alert alert-info">Si votre application est protégée contre les bots ou par un WAF, consultez <a href="#troubleshooting">Dépannage</a>.</div>

### Exécuter Bits Testing depuis un emplacement privé {#run-bits-testing-from-a-private-location}

Sélectionnez un emplacement privé pour exécuter Discovery sur une application interne accessible uniquement par votre réseau privé. Bits Testing accède à l'application via une exécution à distance. Votre emplacement privé ouvre un tunnel éphémère vers l'application. Le job Bits Testing lui-même s'exécute sur une infrastructure gérée par Datadog, et non au sein de votre environnement. Les résultats du job indiquent l'emplacement privé que vous avez sélectionné comme emplacement du job.

#### Prérequis {#prerequisites}

- **Version du worker** : Worker d'emplacement privé `v1.74.0` ou version ultérieure. Récupérez la dernière image depuis la [page du worker d'emplacement privé sur Docker Hub][9]. Les workers utilisant des versions antérieures continuent de fonctionner mais ne peuvent pas être sélectionnés pour Bits Testing.
- **Exécution à distance activée** : Définissez `disableRemoteExecution` sur `false` dans le [fichier de configuration][12] de l'emplacement privé, puis déployez les workers. Pour un emplacement privé existant, mettez d'abord à niveau l'image du worker, puis redéployez.

## Profils {#profiles}

Un profil stocke le contexte que Bits Testing utilise lors de l'interaction avec votre application, tel que les identifiants de connexion.

Pour créer un profil :

1. Ouvrez le menu déroulant {{< ui >}}Profile{{< /ui >}} et sélectionnez {{< ui >}}\+ New Profile{{< /ui >}}.
1. Nommez le profil.
1. Ajoutez une ou plusieurs variables. Pour chaque variable, définissez :
   - **Utilisation** : L'objectif de la variable, par exemple `username` ou `password`.
   - **Valeur** : Soit une valeur typée, soit une [Variable globale][3] existante.
1. Cliquez sur {{< ui >}}Create Profile{{< /ui >}}.

Le nouveau profil est automatiquement sélectionné pour le job en cours. Les profils enregistrés peuvent être réutilisés lors de jobs Bits Testing ultérieurs sans avoir à redéfinir leurs variables.

{{< img src="synthetics/bits_testing/bits_testing_agent_profile_modal.png" alt="La fenêtre modale New Profile pour créer un profil, avec des champs pour le nom, l'utilisation des variables et la valeur." style="width:100%;" >}}

## Examiner les résultats{#review-results}

Examinez un job Bits Testing pendant qu'il est en cours, lorsqu'il est en pause pour approbation, ou une fois terminé.

### Afficher un job en cours {#view-a-job-in-progress}

Bits Testing explore votre application à partir de l'URL que vous fournissez. À chaque nouvelle page rencontrée, il détermine un ensemble d'actions à essayer et répète ce processus à mesure qu'il parcourt votre application. Cliquez sur un job sous {{< ui >}}My Jobs{{< /ui >}} pour l'afficher pendant qu'il est en cours ou une fois terminé.

{{< img src="synthetics/bits_testing/bits_testing_in_progress.png" alt="Un job Bits Testing en cours, explorant une application à partir de son URL de départ." style="width:100%;" >}}

### Approuver ou refuser des actions sensibles {#approve-or-deny-sensitive-actions}

Lorsque le mode de révision est défini sur {{< ui >}}Ask about every action{{< /ui >}}, Bits Testing se met en pause avant une action sensible. Il affiche sur la carte une fiche {{< ui >}}Approval needed{{< /ui >}} décrivant l'action et expliquant pourquoi elle doit être examinée.

- Cliquez sur {{< ui >}}Approve{{< /ui >}} pour laisser Bits Testing poursuivre sur ce chemin.
- Cliquez sur {{< ui >}}Deny{{< /ui >}} pour ignorer l'action. Bits Testing arrête d'explorer cette branche, la marque comme refusée sur la carte et continue d'explorer d'autres chemins.
- Si vous ne répondez pas avant l'expiration du délai d'approbation, Bits Testing considère cela comme un refus et arrête d'explorer cette branche.

{{< img src="synthetics/bits_testing/bits_testing_action_denied.png" alt="La carte d'exploration avec une action d'inscription refusée portant la mention Action denied, won't continue et une fiche Approval needed pour une modification de profil, avec les boutons Approve et Deny." style="width:100%;" >}}

### Inspecter une action explorée {#inspect-an-explored-action}

Cliquez sur n'importe quel nœud de la carte pour ouvrir un panneau de détails pour cette étape. Le panneau affiche :

- **Action** : L'action effectuée par Bits Testing.
- **Page** : L'URL où l'action a eu lieu.
- **Raisonnement** : Pourquoi Bits Testing a choisi cette action.
- **Étape** : L'interaction spécifique effectuée. Par exemple, l'action **Add product to cart** peut correspondre à l'étape **Click Add to cart button**.

Utilisez les commandes de navigation du panneau pour vous déplacer entre les captures d'écran prises pendant le job.

{{< img src="synthetics/bits_testing/bits_testing_step_detail.png" alt="Un panneau de détails d'étape montrant une capture d'écran, l'action effectuée, l'URL de la page, le raisonnement de l'agent et l'étape réalisée." style="width:90%;" >}}

### Afficher un job terminé {#view-a-completed-job}

Une fois le job terminé, Bits Testing met à jour la carte pour distinguer deux types de chemins :

- **Chemin d'exploration** : Chaque page visitée et chaque action tentée par Bits Testing lors de l'exploration de votre application.
- **Chemin vers le parcours généré** : La séquence précise d'actions qui a produit une collection de tests.

Si un job ne se termine pas correctement, la carte affiche l'erreur qui l'a interrompu.

{{< img src="synthetics/bits_testing/bits_testing_results_graph.png" alt="Une carte d'exploration Bits Testing terminée montrant les branches explorées et les parcours trouvés." style="width:100%;" >}}

## Collections de tests générées{#generated-test-suites}

Cliquez sur une carte de parcours verte pour ouvrir la collection de tests générée par l'IA pour ce parcours. Une collection de tests peut inclure :

- **[Tests de navigateur][6]** qui rejouent les interactions qu'un utilisateur effectue pour terminer le parcours, avec des assertions tout au long du processus.
- **[Tests HTTP][7]** qui valident les endpoints que le parcours appelle pour récupérer des données.
- **[Tests de Network Path][8]** qui vérifient que les hosts alimentant le parcours sont accessibles.

Chaque test de la collection inclut un exemple gratuit d'exécution de test. Examinez la collection et soit :

- Cliquez sur {{< ui >}}Ignore{{< /ui >}} si la collection n'est pas pertinente, et partagez éventuellement vos commentaires sur la raison.
- Cliquez sur {{< ui >}}Start Testing{{< /ui >}} pour ajouter les tests de la collection à votre compte. Cela nécessite l'`synthetics_write` [autorisation][13].

Une fois que vous commencez à tester une collection, chaque test devient un test Synthetic standard que vous pouvez modifier ou supprimer. Par défaut, les tests générés s'exécutent toutes les 5 minutes depuis l'emplacement que vous avez sélectionné pour le job Bits Testing.

{{< img src="synthetics/bits_testing/bits_testing_generated_suite.png" alt="Une collection de tests générée comprenant des tests Browser, HTTP et Network Path, avec les détails d'une exécution réussie." style="width:100%;" >}}

## Emplacements pris en charge {#supported-locations}

{{% managed-locations-bits-testing %}}

Les tests Browser et HTTP générés par Bits Testing prennent en charge les mêmes emplacements que tout autre test Synthetic, y compris les [emplacements privés][5]. Les tests de Network Path générés ne peuvent pas s'exécuter depuis des emplacements privés. Ils s'exécutent uniquement depuis des emplacements gérés (à l'exclusion d'Azure) ou depuis un Datadog Agent. Voir [Network Path Testing][8].

## Dépannage {#troubleshooting}

### La protection contre les bots ou un WAF bloque Bits Testing {#bot-protection-or-a-waf-blocks-bits-testing}

Si votre application se trouve derrière une protection contre les bots ou un Web Application Firewall (WAF), autorisez les adresses IP de Synthetic Monitoring auprès de votre fournisseur. Vous les trouverez sous `synthetics` dans les [plages d'adresses IP Datadog][2]. Pour exécuter Bits Testing depuis un emplacement unique, vous pouvez autoriser uniquement la plage IP de cet emplacement à la place. Pour connaître les emplacements depuis lesquels Bits Testing peut être exécuté, consultez la section [Emplacements pris en charge](#supported-locations).

Vous pouvez également exécuter Bits Testing depuis un [emplacement privé](#run-bits-testing-from-a-private-location) au lieu d'un emplacement géré. Le trafic atteint alors votre application depuis l'intérieur de votre propre réseau. La protection contre les bots ou un WAF qui bloque le trafic cloud public ne le bloque pas.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /fr/api/latest/ip-ranges/list-ip-ranges/
[3]: /fr/synthetics/platform/settings/#global-variables
[5]: /fr/synthetics/platform/private_locations/
[6]: /fr/synthetics/browser_tests/
[7]: /fr/synthetics/api_tests/http_tests
[8]: /fr/synthetics/network_path_tests/
[9]: https://hub.docker.com/r/datadog/synthetics-private-location-worker
[10]: /fr/synthetics/guide/rum-to-synthetics/#generate-a-test-from-a-session-replay
[12]: /fr/synthetics/platform/private_locations/configuration/
[13]: /fr/account_management/rbac/permissions/#synthetic-monitoring
[14]: /fr/account_management/billing/ai_credits/
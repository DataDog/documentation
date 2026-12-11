---
description: Conseils de débogage pour utiliser les outils de développement du navigateur
  avec le SDK navigateur de Datadog afin de résoudre les problèmes d'instrumentation
  RUM et de logs.
further_reading:
- link: /real_user_monitoring/application_monitoring/browser
  tag: Documentation
  text: Surveillance Browser avec RUM
- link: /logs/log_collection/javascript
  tag: Documentation
  text: Log Collection à partir des navigateurs
title: Conseils pour l'utilisation des outils de développement du navigateur
---
## Présentations {#overviews}

Ce guide fournit quelques conseils pour utiliser les outils de développement du navigateur (DevTools) inclus dans les navigateurs modernes afin de déboguer une application instrumentée avec un SDK navigateur de Datadog.

## Vérifier que les noms de fichiers et les numéros de ligne correspondent dans la console DevTools {#ensure-file-and-line-numbers-match-in-the-devtools-console}

Le SDK navigateur instrumente les fonctions de la console (`console.error`, mais aussi `.log`, `.info` et `.warn`) pour collecter des données sur le comportement de l'application.
Cela peut amener la console DevTools à afficher un nom de fichier et un numéro de ligne incorrects, comme illustré ci-dessous :
{{< img src="real_user_monitoring/guide/devtools-tips/issue_console.png" alt="Console DevTools affichant des noms de fichiers et des numéros de ligne incorrects pour une instruction console.error.">}}

Dans l'image ci-dessus, la fonction `console.error` est instrumentée. Remarquez qu'au lieu d'afficher le nom du fichier et le numéro de ligne où cette instruction a été appelée, `VM505:1`, la console affiche `datadog-rum.js:1`.

### Ajouter des scripts à la liste d'exclusion de votre navigateur pour afficher le bon nom de fichier et le bon numéro de ligne {#adding-scripts-to-your-browser-ignore-list-to-display-the-correct-file-and-line-number}

La plupart des navigateurs permettent aux développeurs de sélectionner des scripts et de les ajouter à une liste d'exclusion. Pour afficher le bon nom de fichier et le bon numéro de ligne, vous pouvez ajouter les scripts suivants à la liste d'exclusion de votre navigateur : `datadog-rum*.js` et `datadog-logs*.js`.

Vous trouverez ci-dessous un exemple de l'endroit où trouver cette fonctionnalité dans Google Chrome.
{{< img src="real_user_monitoring/guide/devtools-tips/script_ignore_list.png" alt="Comment ajouter un script à la liste d'exclusion dans Google Chrome.">}}

Dans l'onglet {{< ui >}}Console{{< /ui >}}, développez le résultat de l'instruction de console. Faites un clic droit sur chaque script que vous souhaitez ignorer et sélectionnez l'option {{< ui >}}add script to ignore list{{< /ui >}}.\
**Remarque** : la liste d'exclusion peut être gérée dans {{< ui >}}Developer Tools{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ignore List{{< /ui >}}

Cette méthode fonctionne bien lors de l'utilisation des [méthodes d'installation CDN (sync/async)][3]. Si vous utilisez la méthode d'installation du paquet NPM, assurez-vous que `sourcemaps` est activé. Sinon, le code du SDK risque d'être regroupé avec le code de votre application, empêchant DevTools d'ignorer le SDK.

Un autre avantage de l'utilisation de la liste d'exclusion est visible dans le panneau réseau :
{{< img src="real_user_monitoring/guide/devtools-tips/network_initiator.png" alt="L'initiateur réseau s'affiche correctement après l'ajout de scripts à la liste d'exclusion.">}}

Au lieu d'afficher le SDK navigateur comme initiateur de la requête, le fichier et le numéro de ligne corrects sont indiqués pour l'application.

## Supprimer le bruit dans l'onglet réseau {#remove-noise-in-the-network-tab}

Les SDK navigateurs envoient plusieurs requêtes réseau pour enregistrer le comportement d'une application. Cela peut générer un nombre important de lignes dans l'onglet réseau, ce qui rend difficile l'identification des requêtes initiées par votre application. La plupart des navigateurs vous permettent de filtrer les requêtes provenant des SDK navigateurs.

Ci-dessous, un exemple de cette fonctionnalité dans Google Chrome :
{{< img src="real_user_monitoring/guide/devtools-tips/network_ignore_intake.png" alt="Filtrage des requêtes des SDK navigateurs dans le panneau Réseau.">}}

Dans l'onglet {{< ui >}}Network{{< /ui >}}, ajoutez un filtre sous la forme `-url:intake-datadoghq.com` (mettez à jour le modèle pour qu'il corresponde à l'URL de l'[intake de votre centre de données][1], ou à celle de votre [proxy][2]).

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/getting_started/site
[2]: /fr/real_user_monitoring/guide/proxy-rum-data
[3]: /fr/real_user_monitoring/setup/install/?platform=browser
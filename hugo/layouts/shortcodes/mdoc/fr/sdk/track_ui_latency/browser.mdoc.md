
## Core Web Vitals {% #event-timings-and-core-web-vitals %}

{% alert level="danger" %}
La télémétrie des Core Web Vitals de Datadog est disponible à partir du package [@datadog/browser-rum](https://github.com/DataDog/browser-sdk) v2.2.0+.
{% /alert %}

Le SDK Browser collecte automatiquement les [Core Web Vitals](https://web.dev/vitals/) (Largest Contentful Paint, Interaction to Next Paint et Cumulative Layout Shift) pour chaque vue. Aucune configuration n'est requise. Il s'agit de trois indicateurs clés de performance conçus pour suivre l'expérience utilisateur d'un site, en mettant l'accent sur la performance de chargement, l'interactivité et la stabilité visuelle. Chaque indicateur clé de performance s'accompagne de recommandations sur la plage de valeurs correspondant à une bonne expérience utilisateur. Datadog recommande de suivre le 75e percentile pour ces indicateurs clés de performance.

- Les métriques LCP et FCP ne sont pas collectées pour les pages initialement masquées (par exemple, celles ouvertes dans un onglet en arrière-plan). Pour en savoir plus sur le moment où chaque métrique est rapportée et comment résoudre un problème de valeur manquante, consultez [Quand chaque Core Web Vital est collecté](#when-each-core-web-vital-is-collected).
- La télémétrie collectée à partir des pages vues de vos utilisateurs réels peut différer de celle calculée pour des pages chargées dans un environnement fixe et contrôlé, tel qu'un [test de navigateur Synthetic](/synthetics/browser_tests/). Synthetic Monitoring affiche le Largest Contentful Paint et le Cumulative Layout Shift en tant que télémétrie de laboratoire, et non en tant que télémétrie réelle.

| Point de données | Aspect | Description | Valeur cible |
|---|---|---|---|
| [Largest Contentful Paint](https://web.dev/lcp/) | Performance de chargement | Moment de la chronologie de chargement de la page où le plus grand objet DOM dans la fenêtre d'affichage (c'est-à-dire visible à l'écran) est rendu. | <2,5 s |
| [Interaction to Next Paint](https://web.dev/inp/) | Interactivité | Durée la plus longue entre l'interaction d'un utilisateur avec la page et le rendu suivant. Nécessite le SDK RUM v5.1.0. | <200 ms |
| [Cumulative Layout Shift](https://web.dev/cls/) | Stabilité visuelle | Quantifie les mouvements inattendus de la page dus à du contenu chargé dynamiquement (par exemple, des publicités tierces), où 0 signifie qu'aucun décalage ne se produit. | <0,1 |

### Éléments cibles des Core Web Vitals {% #core-web-vitals-target-elements %}

Identifier quel élément a déclenché un KPI Core Web Vitals élevé est la première étape pour comprendre la cause profonde et être en mesure d'améliorer les performances. RUM rapporte l'élément associé à chaque instance de Core Web Vital :

- Pour le Largest Contentful Paint, RUM rapporte le sélecteur CSS de l'élément correspondant au rendu du plus grand élément de contenu.
- Pour l'Interaction to Next Paint, RUM rapporte le sélecteur CSS de l'élément associé à l'interaction la plus longue jusqu'au rendu suivant.
- Pour le First Input Delay, RUM rapporte le sélecteur CSS du premier élément avec lequel l'utilisateur a interagi.
- Pour le Cumulative Layout Shift, RUM rapporte le sélecteur CSS de l'élément ayant subi le plus grand décalage et contribuant au CLS.

### Moment de collecte de chaque Core Web Vital {% #when-each-core-web-vital-is-collected %}

Le SDK Browser de RUM rapporte chaque Core Web Vital dans différentes conditions. Si une métrique est absente d'un événement de vue, il est fort probable que le SDK n'en ait pas capturé la valeur.

- **Largest Contentful Paint** : rapporté uniquement lors de la vue initiale. Capturé lorsque l'entrée `largest-contentful-paint` PerformanceObserver est déclenchée avant que la page ne soit masquée et avant la première interaction de l'utilisateur. Non rapporté si la page est masquée dès le départ, si l'utilisateur interagit avant l'arrivée d'une entrée LCP ou une fois le plafond de 10 minutes atteint. Consultez [LCP : différences entre la métrique et l'API](https://web.dev/articles/lcp#differences-metric-api) pour la définition en amont.
- **Interaction to Next Paint** : rapporté sur chaque vue, y compris les changements de route SPA. Nécessite au moins une interaction utilisateur pendant la durée de vie de la vue (voir [INP sur web.dev](https://web.dev/articles/inp)). Si l'utilisateur n'interagit jamais, aucune valeur INP n'est émise. Nécessite la prise en charge par le navigateur du type d'entrée `event` PerformanceObserver et `PerformanceEventTiming.interactionId`. Si non pris en charge, aucune valeur INP n'est émise.
- **Cumulative Layout Shift** : rapporté sur chaque vue, y compris les changements de route SPA. Nécessite la prise en charge par le navigateur du [`layout-shift`type d'entrée  PerformanceObserver](https://web.dev/articles/cls). Le SDK s'appuie également sur `WeakRef` en interne ; si l'un ou l'autre est manquant, aucune valeur CLS n'est émise.
- **First Contentful Paint** : rapporté uniquement sur la vue initiale (voir [FCP sur web.dev](https://web.dev/articles/fcp)). Capturé lorsque l'entrée se déclenche avant que la page ne soit masquée. Le SDK applique un plafond de 10 minutes par vue.

**Remarque** : Le choix de rapporter le CLS et l'INP pour chaque vue, y compris lors des changements de route SPA, est délibéré. Cette approche suit l'[expérience Soft Navigations API](https://developer.chrome.com/docs/web-platform/soft-navigations) de Chrome, qui étend ces métriques au-delà du chargement initial de la page. Le LCP et le FCP utilisent la définition standard de chargement de page et ne sont rapportés que sur la vue initiale.

Les valeurs sont capturées jusqu'au moment de la mise en arrière-plan ; elles ne sont pas supprimées si une page est masquée ultérieurement. Une page masquée au début de la vue (par exemple, ouverte dans un onglet en arrière-plan) n'émet ni LCP ni FCP.

### Dépannage des Core Web Vitals manquants {% #troubleshooting-missing-core-web-vitals %}

Si un Core Web Vital est manquant pour une vue dans [RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/), vérifiez les points suivants :

| Symptôme | Cause probable |
|---|---|
| INP manquant sur une vue | L'utilisateur n'a pas interagi avec la page pendant cette vue ; le navigateur ne prend pas en charge l'INP ; ou la vue s'est terminée avant toute interaction. |
| LCP ou FCP manquant sur une vue | La page a été ouverte dans un onglet en arrière-plan ou une fenêtre masquée ; l'entrée a mis plus de 10 minutes à se déclencher ; ou il s'agit d'une vue de changement de route SPA (le LCP et le FCP ne sont rapportés que sur la vue initiale). |
| CLS manquant sur une vue | Le navigateur ne prend pas en charge le type d'entrée `layout-shift` PerformanceObserver ou ne dispose pas de `WeakRef`. |
| Tout indicateur en dessous du seuil attendu | Vérifiez que la version chargée de `@datadog/browser-rum` répond aux exigences des [Core Web Vitals](#event-timings-and-core-web-vitals). |

Pour vérifier que le SDK collecte bien les indicateurs :

1. Ouvrez les outils de développement de votre navigateur et exécutez `window.DD_RUM.getInternalContext()` pour confirmer que le SDK est chargé.
2. Dans l'onglet {% ui %}Network{% /ui %}, recherchez les événements de vue envoyés au point de collecte de Datadog.
3. Dans [RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/), ouvrez l'événement de vue en question et confirmez qu'il possède les attributs `@view.*` attendus.

### Diagnostiquer les Core Web Vitals à l'aide des sous-parties {% #diagnose-core-web-vitals-with-subparts %}

Le Largest Contentful Paint et l'Interaction to Next Paint se décomposent en sous-parties, chacune isolant une phase spécifique de la métrique. Utilisez les données des sous-parties pour identifier quelle phase contribue le plus à un LCP ou un INP lent.

#### Sous-parties du Largest Contentful Paint {% #largest-contentful-paint-subparts %}

{% alert level="info" %}
Ces attributs nécessitent le SDK Browser v6.32.0 ou une version ultérieure.
{% /alert %}

Le LCP se décompose en quatre phases. Le Time to First Byte est collecté séparément en tant que `view.first_byte`. Les trois sous-parties restantes sont collectées sous `view.performance.lcp.sub_parts` :

| Phase | Attribut | Description |
|---|---|---|
| Time to First Byte | `view.first_byte` | Temps écoulé jusqu'à ce que le navigateur reçoive le premier octet de la réponse HTML, incluant le temps de réponse du serveur, la latence du CDN et le temps de redirection. |
| Délai de chargement de la ressource | `view.performance.lcp.sub_parts.load_delay` | Temps entre le TTFB et le début du chargement de la ressource LCP. Reflète les indications de priorité, les préchargements et les ressources bloquant le rendu. `0` lorsque l'élément LCP ne nécessite pas de ressource. |
| Temps de chargement de la ressource | `view.performance.lcp.sub_parts.load_time` | Temps de chargement de la ressource LCP, affecté par le format de l'image, la compression et les conditions réseau. `0` lorsque l'élément LCP ne nécessite pas de ressource. |
| Délai de rendu | `view.performance.lcp.sub_parts.render_delay` | Temps écoulé entre la fin du chargement de la ressource LCP et l'affichage de l'élément LCP. Des valeurs élevées indiquent des tâches longues ou du code JavaScript ou CSS qui bloque le rendu. |

#### Sous-parties de l'Interaction to Next Paint {% #interaction-to-next-paint-subparts %}

{% alert level="info" %}
Ces attributs nécessitent le SDK Browser v6.33.0 ou une version ultérieure.
{% /alert %}

L'INP se décompose en trois phases, regroupées sous `view.performance.inp.sub_parts` :

| Phase | Attribut | Description |
|---|---|---|
| Délai d'entrée | `view.performance.inp.sub_parts.input_delay` | Temps écoulé entre l'entrée utilisateur et le début de l'exécution du gestionnaire d'événements. Des valeurs élevées indiquent une contention du thread principal et des tâches longues. |
| Durée de traitement | `view.performance.inp.sub_parts.processing_duration` | Durée de l'exécution du gestionnaire d'événements. Des valeurs élevées indiquent un travail complexe ou synchrone du gestionnaire. |
| Délai de présentation | `view.performance.inp.sub_parts.presentation_delay` | Temps mis par le navigateur pour afficher la trame suivante. Des valeurs élevées indiquent des opérations coûteuses de style, de mise en page, de peinture ou de composite. |

## Temps de chargement de la vue {% #view-loading-time %}

Le SDK calcule automatiquement `view.loading_time` en surveillant les requêtes réseau et les mutations du DOM.

### Comment le temps de chargement est calculé {% #how-loading-time-is-calculated %}

Pour les applications monopages (SPA), le SDK RUM Browser différencie la navigation `initial_load` de la navigation `route_change` avec l'attribut `loading_type`. Si une interaction sur votre page web mène à une URL différente sans rafraîchissement complet de la page, le SDK RUM démarre un nouvel événement de vue avec `loading_type:route_change`. RUM suit les changements d'URL à l'aide de l'[API History](https://developer.mozilla.org/en-US/docs/Web/API/History). Le KPI `loading_time` fonctionne pour la navigation `initial_load` et `route_change` :

- **Chargement initial** : le temps de chargement est égal à _la durée la plus longue_ :
  - La différence entre `navigationStart` et `loadEventEnd`, ou
  - La différence entre `navigationStart` et le premier moment où la page n'a aucune activité. Voir [Comment l'activité de la page est calculée](#how-page-activity-is-calculated) pour plus de détails.
- **Changement de route SPA** : le temps de chargement est égal à la différence entre le changement d'URL et le premier moment où la page n'a aucune activité. Voir [Comment l'activité de la page est calculée](#how-page-activity-is-calculated) pour plus de détails.

### Définir manuellement le temps de chargement {% #manually-set-the-loading-time %}

Si le calcul automatique ne reflète pas précisément le moment où votre vue a fini de charger, définissez le temps de chargement manuellement avec `setViewLoadingTime`. Appelez cette fonction lorsque votre vue est entièrement chargée et affichée à l'utilisateur. Le temps de chargement est calculé comme le temps écoulé depuis le début de la vue actuelle :

```javascript
window.DD_RUM.setViewLoadingTime()
```

Chaque appel remplace toute valeur précédemment définie (le dernier appel prévaut) et arrête la détection automatique pour cette vue. Une fois le temps de chargement envoyé, il est accessible en tant que `@view.loading_time` et est visible dans l'interface utilisateur RUM.

### Comment l'activité de la page est calculée {% #how-page-activity-is-calculated %}

Le SDK RUM Browser suit l'activité de la page pour estimer le temps jusqu'à ce que l'interface soit à nouveau stable. La page est considérée comme ayant une activité lorsque :

Des requêtes - `xhr` ou `fetch` sont en cours.
- Le navigateur émet des entrées de mesure des performances des ressources (fin du chargement des fichiers JS, CSS, etc.).
- Le navigateur émet des mutations DOM.

L'activité de la page est considérée comme terminée lorsqu'elle n'a enregistré aucune activité pendant 100 ms. **Remarque** : Seule l'activité survenant après l'initialisation du SDK est prise en compte.

**Mises en garde** : Le critère de 100 ms depuis la dernière requête ou mutation DOM pourrait ne pas constituer une détermination précise de l'activité dans les scénarios suivants :

- L'application collecte des données analytiques en envoyant périodiquement des requêtes à une API ou après chaque clic.
- L'application utilise des techniques « [comet](https://en.wikipedia.org/wiki/Comet_(programming)) » (c'est-à-dire le streaming ou le long polling) et la requête reste en attente pendant une durée indéterminée.

Pour améliorer la précision de la détermination de l'activité dans ces cas, configurez `excludedActivityUrls` lors de l'initialisation du SDK afin de définir la liste des ressources que le SDK RUM Browser doit exclure du calcul de l'activité de la page :

```javascript
window.DD_RUM.init({
    ...
    excludedActivityUrls: [
        // Exclude exact URLs
        'https://third-party-analytics-provider.com/endpoint',

        // Exclude any URL ending with /comet
        /\/comet$/,

        // Exclude any URLs for which the function return true
        (url) => url === 'https://third-party-analytics-provider.com/endpoint',
    ]
})
```

Vous pouvez également ignorer des mutations DOM spécifiques en marquant un élément (ou l'un de ses ancêtres) avec l'attribut `data-dd-excluded-activity-mutations`. Ceci est utile pour les éléments qui se mettent constamment à jour mais n'indiquent pas une réelle instabilité de l'interface utilisateur, comme les indicateurs de chargement, les barres de progression ou les horloges en direct.

```html
<div id="loading-spinner" data-dd-excluded-activity-mutations>
  <svg> ... </svg>
</div>
```

### Navigation SPA par fragment d'URL {% #hash-spa-navigation %}

Le SDK RUM surveille automatiquement les frameworks qui reposent sur la navigation par fragment d'URL (`#`). Le SDK surveille les `HashChangeEvent` et émet une nouvelle vue. Les événements provenant d'une balise d'ancrage HTML qui n'affectent pas le contexte de la vue actuelle sont ignorés.

## Indicateurs de performance et mesures de temps personnalisés {% #custom-vitals-and-timings %}

### Mesurer les performances des composants avec des indicateurs de performance personnalisés {% #measure-component-level-performance-with-custom-vitals %}

Utilisez l'API `customVital` pour mesurer les performances de votre application au niveau des composants. Par exemple, vous pouvez mesurer le temps nécessaire au rendu d'une partie de votre page ou à la réponse d'un composant à une interaction utilisateur. **Remarque** : Les noms des indicateurs de performance personnalisés ne doivent contenir que des lettres, des chiffres ou les caractères `- _ . @ $`.

Démarrez une mesure de durée en appelant `startDurationVital` et arrêtez une mesure avec `stopDurationVital` :

```javascript
window.DD_RUM.startDurationVital("dropdownRendering")
window.DD_RUM.stopDurationVital("dropdownRendering")
```

Après avoir appelé la méthode `stopDurationVital`, la durée de l'indicateur de performance personnalisé est envoyée à Datadog et peut être interrogée à l'aide de `@vital.name:dropdownRendering`. Vous pouvez également filtrer par durée, par exemple avec `@vital.duration:>10`.

Utilisez la référence renvoyée par `startDurationVital` et spécifiez une chaîne `description` pour différencier les instances du même indicateur de performance personnalisé sur plusieurs pages. Par exemple, pour suivre la durée de `dropdownRendering` dans la page `login` :

```javascript
const reference = window.DD_RUM.startDurationVital("dropdownRendering", { description: "login" })
window.DD_RUM.stopDurationVital(reference)
```

Ce code effectue un regroupement par `@vital.description` afin que vous puissiez suivre le comportement de rendu du même composant sur différentes pages. Vous pouvez également ajouter du contexte à votre indicateur de performance personnalisé en utilisant la propriété `context` :

```javascript
window.DD_RUM.startDurationVital("dropdownRendering", {context: { clientId: "xxx" }})
window.DD_RUM.stopDurationVital("dropdownRendering")
```

Pour signaler une durée en un seul appel, utilisez `addDurationVital` :

```javascript
window.DD_RUM.addDurationVital("dropdownRendering", {startTime: 1707755888000, duration: 10000})
```

**Remarque** : Le paramètre `startTime` attend un horodatage UNIX en millisecondes (le nombre de millisecondes écoulées depuis le 1er janvier 1970).

### Suivre des mesures de performance supplémentaires {% #track-additional-performance-timings %}

En plus des mesures de performance par défaut de RUM, vous pouvez mesurer avec une plus grande flexibilité le temps que votre application consacre à différentes tâches. L'API `addTiming` offre un moyen d'ajouter une mesure de performance supplémentaire. Pour ajouter un horodatage relatif au début de la vue actuelle (par exemple, lorsqu'une image principale apparaît), utilisez `addTiming` :

```javascript
window.DD_RUM.addTiming('hero_image')
```

Par exemple, en utilisant un gestionnaire `onload` HTML :

```html
<html>
  <body>
    <img onload="window.DD_RUM.addTiming('hero_image')" src="/path/to/img.png" />
  </body>
</html>
```

Ou lorsque les utilisateurs font défiler la page pour la première fois :

```javascript
document.addEventListener("scroll", function handler() {
    // Remove the event listener so that it only triggers once
    document.removeEventListener("scroll", handler);
    window.DD_RUM.addTiming('first_scroll');
});
```

Une fois la mesure envoyée, elle est accessible en nanosecondes sous la forme `@view.custom_timings.<timing_name>`, par exemple : `@view.custom_timings.first_scroll`. Vous devez [créer une mesure](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures) avant de créer une visualisation dans l'explorateur RUM ou dans vos dashboards.

Pour les applications monopages, l'API `addTiming` émet une mesure relative au début de la vue RUM actuelle. Par exemple, si un utilisateur arrive sur votre application (chargement initial), puis accède à une page différente après 5 secondes (changement de route) et déclenche finalement `addTiming` après 8 secondes, la mesure est égale à `8-5 = 3` secondes.

Si vous utilisez une configuration asynchrone, vous pouvez fournir votre propre valeur temporelle (sous forme d'horodatage UNIX) comme second paramètre :

```javascript
document.addEventListener("scroll", function handler() {
    // Remove the event listener so that it only triggers once
    document.removeEventListener("scroll", handler);

    const timing = Date.now()
    window.DD_RUM.onReady(function() {
      window.DD_RUM.addTiming('first_scroll', timing);
    });
});
```

## Toute la télémétrie de performance {% #all-performance-telemetry %}

| Attribut | Type | Description |
|---|---|---|
| `view.time_spent` | nombre (ns) | Temps passé sur la vue actuelle. |
| `view.first_byte` | nombre (ns) | Temps écoulé jusqu'à la réception du premier octet de la vue. |
| `view.largest_contentful_paint` | nombre (ns) | Moment dans la chronologie de chargement de la page où le plus grand objet DOM dans la fenêtre d'affichage est rendu et visible à l'écran. |
| `view.largest_contentful_paint_target_selector` | chaîne (sélecteur CSS) | Sélecteur CSS de l'élément correspondant au rendu du plus grand élément de contenu. |
| `view.first_input_delay` | nombre (ns) | Temps écoulé entre la première interaction d'un utilisateur avec la page et la réponse du navigateur. |
| `view.first_input_delay_target_selector` | chaîne (sélecteur CSS) | Sélecteur CSS du premier élément avec lequel l'utilisateur a interagi. |
| `view.interaction_to_next_paint` | nombre (ns) | Durée la plus longue entre l'interaction d'un utilisateur avec la page et le rendu suivant. |
| `view.interaction_to_next_paint_target_selector` | chaîne (sélecteur CSS) | Sélecteur CSS de l'élément associé à l'interaction la plus longue jusqu'au rendu suivant. |
| `view.cumulative_layout_shift` | nombre | Quantifie le mouvement inattendu de la page dû à du contenu chargé dynamiquement (par exemple, des publicités tierces), où 0 signifie qu'aucun décalage ne se produit. |
| `view.cumulative_layout_shift_target_selector` | chaîne (sélecteur CSS) | Sélecteur CSS de l'élément le plus décalé contribuant au CLS de la page. |
| `view.loading_time` | nombre (ns) | Temps nécessaire pour que la page soit prête, sans requête réseau ni mutation du DOM en cours. Pour plus d'informations, consultez [Temps de chargement de la vue](#view-loading-time). |
| `view.first_contentful_paint` | nombre (ns) | Moment où le navigateur affiche pour la première fois du texte, une image (y compris les images d'arrière-plan), un canevas non blanc ou un SVG. Pour plus d'informations sur le rendu du navigateur, consultez la [définition du W3C](https://www.w3.org/TR/paint-timing/#sec-terminology). |
| `view.dom_interactive` | nombre (ns) | Moment où l'analyseur termine son travail sur le document principal. Pour plus d'informations, consultez la [documentation MDN](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceTiming/domInteractive). |
| `view.dom_content_loaded` | nombre (ns) | Événement déclenché lorsque le document HTML initial est complètement chargé et analysé, sans attendre la fin du chargement des feuilles de style qui ne bloquent pas le rendu, des images et des sous-cadres. Pour plus d'informations, consultez la [documentation MDN](https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event). |
| `view.dom_complete` | nombre (ns) | La page et toutes les sous-ressources sont prêtes. Pour l'utilisateur, l'indicateur de chargement a cessé de tourner. Pour plus d'informations, consultez la [documentation MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/DOMContentLoaded_event). |
| `view.load_event` | nombre (ns) | Événement déclenché lorsque la page est entièrement chargée. Déclenche généralement une logique applicative supplémentaire. Pour plus d'informations, consultez la [documentation MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/load_event). |
| `view.error.count` | nombre | Nombre total d'erreurs collectées pour cette vue. |
| `view.long_task.count` | nombre | Nombre total de tâches longues collectées pour cette vue. |
| `view.resource.count` | nombre | Nombre total de ressources collectées pour cette vue. |
| `view.action.count` | nombre | Nombre total d'actions collectées pour cette vue. |

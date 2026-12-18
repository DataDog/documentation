<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: platform
    option_group_id: rum_session_replay_sdk_options
    label: "SDK"
-->

<!-- Browser -->
{% if equals($platform, "browser") %}
## Présentation {% #overview %}

Si vous rencontrez un comportement inattendu avec Datadog Session Replay, utilisez cette page pour vous aider à résoudre les problèmes. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][1] pour obtenir de l'aide. Mettez régulièrement à jour le [RUM Browser SDK][2] vers la dernière version, car chaque version contient des améliorations et des correctifs.

## Enregistreur Session Replay {% #session-replay-recorder %}

### Certains éléments HTML ne sont pas visibles lors de la relecture {% #some-html-elements-are-not-visible-at-replay %}

Session Replay ne prend pas en charge :

- Les éléments HTML suivants : `iframe`, `video`, `audio` ou `canvas`
  - Pour afficher les iframes dans Session Replay, vous pouvez instrumenter séparément le code de l'iframe. Pour les iframes qui s'étendent sur plusieurs sous-domaines, utilisez `trackSessionAcrossSubdomains: true`. Après une instrumentation correcte, les iframes et leurs fenêtres parentes apparaissent comme des pages distinctes au sein de la même session. L'intégration directe des relectures des iframes dans leurs fenêtres parentes n'est pas prise en charge.
- L'[API Web Animations][7]

Session Replay nécessite l'utilisation d'une connexion HTTPS. Si vous n'utilisez pas de connexion sécurisée, les ressources expirent et vous ne pouvez pas voir les images ni certains éléments de page.

### Les polices ou les images ne s'affichent pas correctement {% #fonts-or-images-do-not-render-properly %}

Une relecture Session Replay n'est pas une vidéo, mais une véritable iframe reconstruite à partir d'instantanés du DOM. La relecture dépend donc des différentes ressources de la page : polices et images.

Les ressources peuvent ne pas être disponibles au moment de la relecture pour les raisons suivantes :

- La ressource n'existe plus. Par exemple, elle faisait partie d'un déploiement précédent.
- La ressource est inaccessible. Par exemple, une authentification peut être requise, ou la ressource peut n'être accessible qu'à partir d'un réseau interne.
- La ressource est bloquée par le navigateur en raison de CORS (généralement les polices web).
   - La relecture s'affiche sur le domaine isolé `session-replay-datadoghq.com`, et les requêtes de ressources sont soumises aux contrôles de sécurité interorigines de votre navigateur. Si la ressource donnée n'est pas autorisée pour le domaine, votre navigateur bloque la demande.
   - Autorisez `session-replay-datadoghq.com` via l'en-tête [`Access-Control-Allow-Origin`][3] pour toutes les ressources de police ou d'image dont dépend votre site web afin de contribuer à garantir leur accessibilité lors de la relecture. Pour plus d'informations, consultez [Cross Origin Resource Sharing][4].

### Règles CSS non appliquées correctement/survol de la souris non rejoué {% #css-rules-not-properly-appliedmouse-hover-not-replayed %}

Contrairement aux polices et aux images, l'enregistreur tente d'intégrer les différentes règles CSS appliquées aux données d'enregistrement, à l'aide de l'interface [CSSStyleSheet][5]. Si cela n'est pas possible, il se rabat sur l'enregistrement des liens vers les fichiers CSS.

Pour une prise en charge correcte du survol de la souris, les règles CSS doivent être accessibles via l'interface CSSStyleSheet.

Si les feuilles de style sont hébergées sur un domaine différent de celui de la page web, l'accès aux règles CSS est soumis à des contrôles de sécurité inter-origines par le navigateur, et le navigateur doit être invité à charger la feuille de style en utilisant CORS avec l'attribut [crossorigin][6].

Par exemple, si votre application se trouve sur le domaine `example.com` et dépend d'un fichier CSS sur `assets.example.com` via un élément de lien, l'attribut `crossorigin` doit être défini sur `anonymous`, sauf si des informations d'identification sont requises :

```html
<link rel="stylesheet" crossorigin="anonymous"
      href="https://assets.example.com/style.css">
```

De plus, autorisez le domaine `example.com` dans le `assets.example.com`. Cela permet au fichier de ressources de charger la ressource en définissant l'en-tête [`Access-Control-Allow-Origin`][3].
{% /if %}
<!-- end Browser -->

<!-- Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->
{% if includes($platform, ["android", "ios", "kotlin_multiplatform", "react_native", "flutter", "maui"]) %}
## Présentation {% #overview-1 %}

Si vous rencontrez un comportement inattendu avec Datadog Mobile Session Replay, utilisez cette page pour vous aider à résoudre les problèmes. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][1] pour obtenir de l'aide. Mettez régulièrement à jour le RUM Mobile SDK vers sa dernière version, car chaque version contient des améliorations et des correctifs.

<!-- Flutter -->
{% if equals($platform, "flutter") %}
{% alert level="info" %}
Datadog Session Replay pour Flutter est en Preview.
{% /alert %}
{% /if %}
<!-- end Flutter -->

## Enregistreur Session Replay {% #session-replay-recorder-1 %}

### Certaines parties de l'application sont vides ou non visibles dans le lecteur {% #some-parts-of-the-application-are-blank-or-not-visible-in-the-player %}

<!-- Android -->
{% if equals($platform, "android") %}
Mobile Session Replay ne prend en charge que les frameworks natifs. Au sein de ces frameworks, certains composants ou écrans peuvent être manquants, tels que :

- Certains éléments système, tels que `actionBar`, les barres de progression et les indicateurs de chargement
- Contenus système enrichis, tels que les lecteurs vidéo, les lecteurs de musique et les widgets de carte
- Vues utilisant le dessin direct sur canevas
- Styles de texte avancés
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
Mobile Session Replay ne prend en charge que les frameworks natifs. Au sein de ces frameworks, certains composants ou écrans peuvent être manquants, tels que :

- SwiftUI est pris en charge via une fonctionnalité **expérimentale**. Si cette prise en charge expérimentale **n'est pas activée**, les écrans SwiftUI peuvent apparaître vides ou incomplets.
- Certains éléments système, tels que les barres de progression et les indicateurs de chargement
- Contenus système enrichis, tels que les lecteurs vidéo, les lecteurs de musique et les widgets de carte
- Vues utilisant le dessin direct sur canevas
- Styles de texte avancés
{% /if %}
<!-- end iOS -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
Mobile Session Replay ne prend en charge que les frameworks natifs. Au sein de ces frameworks, certains composants ou écrans peuvent être manquants, tels que :

- SwiftUI est pris en charge via une fonctionnalité **expérimentale**. Si cette prise en charge expérimentale **n'est pas activée**, les écrans SwiftUI peuvent apparaître vides ou incomplets.
- Certains éléments système, tels que `actionBar` sur Android, les barres de progression et les indicateurs de chargement
- Contenus système enrichis, tels que les lecteurs vidéo, les lecteurs de musique et les widgets de carte
- Vues utilisant le dessin direct sur canevas
- Styles de texte avancés
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
Mobile Session Replay enregistre la hiérarchie des vues natives rendue par React Native. Au sein de ces frameworks, certains composants ou écrans peuvent être manquants, tels que :

- Certains éléments système, tels que `actionBar` sur Android, les barres de progression et les indicateurs de chargement
- Contenus système enrichis, tels que les lecteurs vidéo, les lecteurs de musique et les widgets de carte
- Vues utilisant le dessin direct sur canevas
- Styles de texte avancés
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
Session Replay pour Flutter enregistre l'arborescence des widgets de votre application. Certains contenus peuvent être manquants dans la relecture, tels que :

- Widgets qui ne sont pas montés, ou qui ont une largeur ou une hauteur de zéro
- Vues utilisant le dessin direct sur canevas
- Styles de texte avancés

Session Replay pour Flutter nécessite un widget `SessionReplayCapture` à la racine de votre arborescence de widgets. Si certaines parties de votre application sont manquantes dans la relecture, vérifiez qu'elles sont rendues sous `SessionReplayCapture`. Pour plus d'informations, consultez [Configuration et paramétrage][8].
{% /if %}
<!-- end Flutter -->

### Les images ne s'affichent pas correctement {% #images-do-not-render-properly %}

Selon la configuration du SDK de Mobile Session Replay, les images peuvent ne pas toujours être affichées.

<!-- Android -->
{% if equals($platform, "android") %}
La visibilité des images dépend de votre configuration de confidentialité du SDK. Si `mask_large_only` est utilisé, seules les images jusqu'à 100 × 100 dp sont capturées. Toutes les autres images sont remplacées par un espace réservé « Image de contenu » dans l'interface utilisateur.

Pour en savoir plus, consultez les [paramètres de confidentialité des images][9].
{% /if %}
<!-- end Android -->

<!-- iOS -->
{% if equals($platform, "ios") %}
La visibilité des images dépend de votre configuration de confidentialité du SDK. Si `maskNonBundledOnly` est activé, seules les images intégrées à l'application avec UIKit et les images jusqu'à 100 × 100 pts sur SwiftUI sont capturées. Toutes les autres images sont remplacées par un espace réservé « Image de contenu » dans l'interface utilisateur.

En savoir plus sur les [paramètres de confidentialité des images][9].
{% /if %}
<!-- end iOS -->

<!-- Kotlin Multiplatform -->
{% if equals($platform, "kotlin_multiplatform") %}
La visibilité des images dépend de la configuration de confidentialité de votre SDK. Si `MASK_LARGE_ONLY` est utilisé, les images suivantes sont capturées :
- Sur Android, les images jusqu'à 100 × 100 dp
- Sur iOS, les images intégrées à l'application avec UIKit et les images jusqu'à 100 × 100 pts sur SwiftUI

Toutes les autres images sont remplacées par un espace réservé Content Image dans l'interface utilisateur.

En savoir plus sur les [paramètres de confidentialité des images][9].
{% /if %}
<!-- end Kotlin Multiplatform -->

<!-- React Native -->
{% if equals($platform, "react_native") %}
La visibilité des images dépend de la configuration de confidentialité de votre SDK :
- Sur Android, si `MASK_LARGE_ONLY` est utilisé, seules les images jusqu'à 100 × 100 dp sont capturées.
- Sur iOS, si `MASK_NON_BUNDLED_ONLY` est activé, seules les images intégrées à l'application avec UIKit et les images jusqu'à 100 × 100 pts sur SwiftUI sont capturées.

Toutes les autres images sont remplacées par un espace réservé Content Image dans l'interface utilisateur.

En savoir plus sur les [paramètres de confidentialité des images][9].
{% /if %}
<!-- end React Native -->

<!-- Flutter -->
{% if equals($platform, "flutter") %}
La visibilité des images dépend de la configuration de confidentialité de votre SDK. Si `maskNonAssetsOnly` est utilisé, seules les images qui utilisent `AssetImage` comme fournisseur d'images sont capturées. Toutes les autres images sont remplacées par un espace réservé Content Image dans l'interface utilisateur.

Pour des raisons de performance, les grandes images (celles dépassant 1 000 × 1 000 pixels au total) sont masquées et affichent Large Image dans le lecteur de Session Replay.

En savoir plus sur les [paramètres de confidentialité des images][9].
{% /if %}
<!-- end Flutter -->

Les images suivent un pipeline de traitement distinct, ce qui peut entraîner un léger délai entre le téléversement d'une relecture et la disponibilité de l'image pour le rendu dans le lecteur web.
Dans ce cas, attendez quelques minutes, puis rechargez la relecture.

<!-- iOS, Kotlin Multiplatform, or React Native -->
{% if includes($platform, ["ios", "kotlin_multiplatform", "react_native"]) %}
Sur iOS, les images vectorielles ne sont pas prises en charge dans Session Replay et apparaissent sous forme d'espaces réservés Unsupported image type dans la relecture. Pour contourner ce problème, désactivez l'option Preserve Vector Data dans votre catalogue de ressources afin qu'Xcode rastérise les images, ce qui permettra de les capturer correctement. Les SF Symbols ne sont pas non plus pris en charge.
{% /if %}
<!-- end iOS, Kotlin Multiplatform, or React Native -->

### Le rendu de la relecture de session ne reflète pas exactement mon application {% #the-session-replay-rendering-does-not-exactly-mirror-my-application %}

L'approche de Mobile Session Replay allie performance et facilité d'utilisation. Pour y parvenir, le rendu ne reproduit pas votre application pixel par pixel : il adopte plutôt une approche visuelle hybride et affiche une structure de l'écran qui peut ensuite être enrichie d'éléments de style et d'images contextuelles.

### Pour les sessions très courtes, je vois une relecture jointe, mais je ne peux pas la visualiser {% #for-sessions-that-are-very-short-i-see-a-replay-attached-but-im-unable-to-view-the-replay %}

Lorsque les sessions durent 1 nanoseconde, Datadog ne peut pas traiter l'enregistrement ; aucune relecture n'est donc jointe.

## Sécurité des données {% #data-security %}

### Je dois tenir compte du consentement des utilisateurs de l'application mobile lors de la collecte des relectures de session mobile {% #i-need-to-account-for-mobile-app-consent-when-collecting-mobile-session-replays %}

Avant que les données ne soient téléversées vers Datadog, elles sont stockées en texte clair dans le répertoire de cache de votre application. Au démarrage du SDK, une valeur de consentement de suivi doit être définie sur l'une des options suivantes :

- Si la valeur est **not granted**, aucune donnée n'est jamais écrite sur le disque.
- Si la valeur est **pending**, les données sont écrites dans un dossier temporaire à partir duquel elles ne peuvent pas être téléversées vers Datadog.
- Si la valeur est **granted**, les données sont écrites dans un dossier « upload », traité en arrière-plan, puis téléversées vers Datadog.

À tout moment pendant la durée de vie de l'application host, il est possible de modifier le consentement de suivi. Lorsque le consentement passe de pending à granted, les données du dossier temporaire sont déplacées vers le dossier « upload ».
{% /if %}
<!-- end Android, iOS, Kotlin Multiplatform, React Native, or Flutter -->

<!-- Electron -->
{% if equals($platform, "electron") %}
## Présentation {% #overview-2 %}

Les moteurs de rendu Electron sont enregistrés par le SDK du navigateur, donc le [guide de dépannage de Session Replay pour le navigateur][10] s'applique à eux. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][1] pour obtenir de l'aide.

Pour les problèmes de configuration d'Electron, tels qu'un host de rendu manquant dans `allowedRendererHosts` ou des fenêtres ouvertes avant `init`, consultez le [dépannage d'Electron][11].
{% /if %}
<!-- end Electron -->

[1]: /fr/help
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md
[3]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin
[4]: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
[5]: https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet
[6]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API
[8]: /fr/session_replay/setup_and_configuration/
[9]: /fr/session_replay/privacy_options/#image-masking
[10]: /fr/session_replay/troubleshooting/?platform=browser
[11]: /fr/real_user_monitoring/reference/troubleshooting/?platform=electron

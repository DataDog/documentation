Le SDK RUM Browser détecte automatiquement les interactions utilisateur effectuées au cours d'une session utilisateur et fournit des informations sur le comportement de vos utilisateurs sans que vous ayez à instrumenter manuellement chaque clic dans votre application. Utilisez les données d'interaction utilisateur pour :

* Comprendre les performances des interactions clés (par exemple, un clic sur le bouton {% ui %}Add to cart{% /ui %})
* Quantifier l'adoption des fonctionnalités
* Identifier les étapes ayant conduit à une erreur de navigateur spécifique

## Suivre automatiquement les interactions utilisateur {% #automatically-track-user-interactions %}

Pour activer le suivi automatique des clics, définissez `trackUserInteractions: true` dans l'initialisation de votre SDK :

```javascript
window.DD_RUM.init({
    ...
    trackUserInteractions: true,
});
```

Le SDK RUM Browser suit automatiquement les clics pour générer des actions de clic. Une action de clic représente généralement un clic utilisateur, sauf lorsque le même élément est cliqué plusieurs fois de suite, ce qui est considéré comme une action unique (voir [rage clicks][1]).

Le SDK calcule le temps de chargement de l'action en surveillant l'activité de la page après chaque clic. Une action est considérée comme terminée lorsque la page n'a plus d'activité. Consultez [Comment l'activité de la page est calculée][2] pour plus de détails.

### Déclarer un nom pour les actions de clic {% #declare-a-name-for-click-actions %}

Le SDK Datadog Browser pour RUM utilise diverses stratégies pour obtenir un nom pour les actions de clic. Pour plus de contrôle, définissez sur les éléments cliquables (ou sur l'un de leurs parents) un attribut `data-dd-action-name` utilisé pour nommer l'action.

Par exemple :

```html
<a class="btn btn-default" href="#" role="button" data-dd-action-name="Login button">Try it out!</a>

<div class="alert alert-warning" role="alert" data-dd-action-name="Dismiss alert">
    <span class="glyphicon glyphicon-exclamation-sign" aria-hidden="true"></span>
    <span class="visually-hidden">Error:</span>
    Enter a valid email address
</div>
```

À partir de la [version 2.16.0][3], avec le paramètre d'initialisation `actionNameAttribute`, vous pouvez spécifier un attribut personnalisé utilisé pour nommer l'action.

Par exemple :

```html
<script>
  window.DD_RUM.init({
    ...
    trackUserInteractions: true,
    actionNameAttribute: 'data-custom-name',
  ...
  })
</script>

<a class="btn btn-default" href="#" role="button" data-custom-name="Login button">Try it out!</a>
```

`data-dd-action-name` est privilégié lorsque les deux attributs sont présents sur un élément.

#### Calcul des noms d'action {% #how-action-names-are-computed %}

Le SDK Datadog Browser utilise les stratégies suivantes pour calculer les noms des actions de clic :

1. Si l'attribut `data-dd-action-name` ou un attribut personnalisé (comme expliqué ci-dessus) est explicitement défini par l'utilisateur sur l'élément cliqué (ou l'un de ses parents), sa valeur est utilisée comme nom d'action.
2. Si aucun attribut de nom d'action explicite n'est défini et que `enablePrivacyForActionName` est activé, le nom de l'action est défini sur `Masked Element`.
3. Sinon, selon le type d'élément, le SDK utilise d'autres attributs tels que `label`, `placeholder` ou `aria-label` provenant de l'élément ou de ses parents pour construire le nom de l'action. Si aucun de ces attributs n'est trouvé, le SDK utilise le texte interne comme nom d'action.

### Empêcher les fuites de données sensibles (PII / PHI / CHD) {% #prevent-sensitive-data-leaks-pii-phi-chd %}

Lorsque le suivi des interactions utilisateur est activé, des données sensibles et privées contenues dans vos pages peuvent être incluses pour identifier les éléments avec lesquels un utilisateur a interagi.

Pour contrôler les informations envoyées à Datadog, [masquez les noms d'action avec des options de confidentialité][4], [définissez manuellement un nom d'action](#declare-a-name-for-click-actions) ou [implémentez une règle de nettoyage globale][5] dans le SDK Datadog Browser pour RUM.

#### Masquer tous les noms d'action {% #mask-all-action-names %}

Pour masquer tous les noms d'action par défaut, définissez `defaultPrivacyLevel` sur `mask` :

```javascript
window.DD_RUM.init({
    ...
    trackUserInteractions: true,
    defaultPrivacyLevel: 'mask',
});
```

Avec ces paramètres, tous les noms d'action sont remplacés par `Masked Element`. Les noms d'action explicitement définis avec l'attribut `data-dd-action-name` sont toujours affichés, ce qui vous permet d'exposer sélectivement des noms d'action spécifiques tout en gardant les autres masqués.

Dans les versions 5 et 6 du SDK RUM Browser, la confidentialité n'était pas activée par défaut pour les noms d'action. Définissez `enablePrivacyForActionName` sur `true` pour activer la confidentialité des noms d'action sur les anciens SDK. Consultez le [guide de mise à niveau du SDK Browser][6].

{% alert level="info" %}
Si votre application utilise un bundler JavaScript, le [plugin de confidentialité][7] génère une liste autorisée de chaînes sécurisées au moment de la compilation afin que le SDK RUM Browser puisse conserver les noms d'action utiles tout en masquant les données sensibles.
{% /alert %}

## Suivre manuellement les actions et envoyer des événements personnalisés {% #manually-track-actions-and-send-custom-events %}

Pour étendre la collecte des interactions utilisateur, envoyez vos actions personnalisées à l'aide de l'API `addAction`. Ces actions personnalisées envoient des informations relatives à un événement qui se produit au cours d'une session utilisateur.

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.addAction('checkout', {
    cart: {
        amount: 42,
        currency: 'USD',
    },
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.addAction('checkout', {
        cart: {
            amount: 42,
            currency: 'USD',
        },
    });
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.addAction('checkout', {
    cart: {
        amount: 42,
        currency: 'USD',
    },
});
```

{% /tab %}
{% /tabs %}

Pour plus d'informations, consultez [Envoyer des actions personnalisées][8].

## Limites du nombre d'actions et échantillonnage {% #action-limits-and-sampling %}

Il n'existe pas de limite stricte quant au nombre d'actions utilisateur, telles que les clics ou les actions personnalisées, que le SDK Browser de Datadog RUM peut suivre par session ou par page. Cependant, il existe des limitations techniques concernant la taille des événements individuels et la charge utile envoyée. Pour plus de détails, consultez [Dépannage][9]. Considérez également les points suivants :

* **Échantillonnage** - Le SDK n'échantillonne pas les actions individuelles. Pour contrôler le volume de données envoyées à Datadog, définissez `sessionSampleRate` pour collecter un pourcentage de sessions, ou définissez `trackUserInteractions` sur `false` pour désactiver le suivi automatique des clics. Pour plus d'informations, consultez [Gérer les sessions][10].
* **Performances** - Le SDK regroupe et envoie les événements périodiquement. En cas d'actions à haute fréquence, telles que des clics répétés, le SDK peut dédupliquer ou regrouper les actions, par exemple grâce à la détection des clics de rage, afin d'éviter un afflux excessif de données.

Si vous prévoyez un volume élevé d'actions utilisateur, il est recommandé d'ajuster votre taux d'échantillonnage des sessions et de surveiller votre utilisation des événements Datadog.

Pour en savoir plus sur les attributs et la télémétrie relative aux durées collectés pour les actions, consultez [Données collectées][11].

[1]: /fr/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser
[2]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#how-page-activity-is-calculated
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2160
[4]: /fr/data_security/real_user_monitoring/#mask-action-names
[5]: /fr/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
[6]: /fr/real_user_monitoring/guide/browser-sdk-upgrade/#new-default-for-defaultprivacylevel
[7]: /fr/real_user_monitoring/setup/additional_plugins/?platform=browser#privacy-plugin
[8]: /fr/real_user_monitoring/guide/send-rum-custom-actions
[9]: /fr/real_user_monitoring/reference/troubleshooting/?platform=browser
[10]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser#configure-the-session-sample-rate
[11]: /fr/real_user_monitoring/setup/data_collected/?platform=browser#action-attributes

En plus des [attributs RUM par défaut][1] capturés par le SDK .NET MAUI, vous pouvez joindre des informations contextuelles, telles que des indicateurs de fonctionnalité, des ID d'expérience, le niveau de plan ou d'autres attributs métier, aux événements envoyés par le SDK.

{% alert level="info" %}
Les attributs personnalisés sont destinés à de petites informations ciblées telles que des ID, des indicateurs ou des étiquettes courtes. Évitez de joindre des objets volumineux tels que des charges utiles de réponse HTTP complètes, ce qui peut augmenter considérablement la taille des événements et nuire aux performances.
{% /alert %}

## Ajouter des attributs globaux {% #add-global-attributes %}

Les attributs globaux sont joints à chaque événement RUM, Log et Trace émis par le SDK.

```csharp
// Add one attribute
DdSdk.AddAttribute("plan", "premium");

// Add several at once
DdSdk.AddAttributes(new Dictionary<string, object>
{
    { "plan", "premium" },
    { "experiment", "new-checkout-flow" }
});

// Remove one
DdSdk.RemoveAttribute("experiment");

// Remove several
DdSdk.RemoveAttributes(new List<string> { "plan", "experiment" });
```

**Remarque** : évitez les espaces ou les caractères spéciaux dans les noms des clés d'attribut. Par exemple, utilisez `"account_tier"` au lieu de `"Account Tier"`. Les clés contenant des espaces ou des caractères spéciaux ne peuvent pas être utilisées comme facettes dans l'interface utilisateur Datadog.

## Ajouter des attributs de vue {% #add-view-attributes %}

`AddViewAttribute` et `RemoveViewAttribute` joignent des paires clé-valeur à l'événement de vue actif. Appelez `AddViewAttribute` **après** que la vue a été démarrée par le SDK. Avec le suivi automatique des vues activé, remplacez `OnNavigatedTo` sur votre page (pas le constructeur ou `OnAppearing`). Au moment où `OnNavigatedTo` s'exécute, le SDK a déjà appelé `StartView` pour la destination ; l'attribut est donc joint à la bonne vue.

```csharp
protected override void OnNavigatedTo(NavigatedToEventArgs args)
{
    base.OnNavigatedTo(args);
    DdRum.AddViewAttribute("screen_variant", "A");
}

// Later, to remove it:
DdRum.RemoveViewAttribute("screen_variant");
```

## Ajouter des attributs à des événements individuels {% #add-attributes-to-individual-events %}

Pour suivre les vues, actions, ressources, erreurs et minutages personnalisés, consultez [Suivi de la navigation][2], [Suivi des interactions utilisateur][3], [Suivi des requêtes réseau][4], [Suivi des erreurs][5] et [Suivi de la latence de l'interface utilisateur][6].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=maui
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui
[3]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui
[4]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=maui
[5]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=maui
[6]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=maui

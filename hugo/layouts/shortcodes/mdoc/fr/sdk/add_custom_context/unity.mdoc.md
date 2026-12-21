En plus des [attributs RUM par défaut][1] capturés automatiquement par le SDK Unity de Datadog, vous pouvez ajouter des informations contextuelles (telles que des attributs personnalisés) à vos événements RUM pour enrichir votre observabilité au sein de Datadog.

Les attributs personnalisés vous permettent de filtrer et de regrouper des informations sur le comportement observé des utilisateurs (telles que la valeur du panier, le niveau du marchand ou la campagne publicitaire) avec des informations au niveau du code (telles que les services backend, la chronologie de la session, les logs d'erreurs et l'état du réseau).

{% alert level="info" %}
Les attributs personnalisés sont destinés à de petites informations ciblées telles que des identifiants, des indicateurs ou des étiquettes courtes. Évitez d'attacher des objets volumineux tels que des charges utiles de réponse HTTP complètes, ce qui peut augmenter considérablement la taille des événements et affecter les performances.
{% /alert %}

## Ajouter des attributs globaux {% #add-global-attributes %}

Pour ajouter ou mettre à jour un attribut global, utilisez `AddAttribute`. Pour le supprimer, utilisez `RemoveAttribute` :

```csharp
// Add or update a global attribute
DatadogSdk.Instance.Rum.AddAttribute("cart_value", 42.5);

// Remove a global attribute
DatadogSdk.Instance.Rum.RemoveAttribute("cart_value");
```

**Remarque** : évitez les espaces ou les caractères spéciaux dans les noms de clés d'attribut. Par exemple, utilisez `"account_tier"` au lieu de `"Account Tier"`. Les clés contenant des espaces ou des caractères spéciaux ne peuvent pas être utilisées comme facettes dans l'interface utilisateur de Datadog.

## Ajouter des attributs à des événements individuels {% #add-attributes-to-individual-events %}

Pour associer des attributs à une seule vue, action, ressource ou erreur, transmettez-les à l'appel de suivi correspondant. Consultez [Suivi de la navigation][2], [Suivi des interactions utilisateur][3], [Suivi des erreurs][4] et [Suivi des requêtes réseau][5].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=unity
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=unity
[3]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=unity
[4]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=unity
[5]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=unity

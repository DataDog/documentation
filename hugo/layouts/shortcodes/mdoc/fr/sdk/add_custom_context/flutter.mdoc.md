En plus des [attributs RUM par défaut][1] capturés automatiquement par le SDK Datadog Flutter, vous pouvez ajouter des informations contextuelles (telles que des attributs personnalisés) à vos événements RUM pour enrichir votre observabilité au sein de Datadog.

Les attributs personnalisés vous permettent de filtrer et de regrouper des informations sur le comportement observé des utilisateurs (telles que la valeur du panier, le niveau du marchand ou la campagne publicitaire) avec des informations au niveau du code (telles que les services backend, la chronologie de la session, les logs d'erreurs et l'état du réseau).

{% alert level="info" %}
Les attributs personnalisés sont destinés à de petits éléments d'information ciblés, tels que des identifiants, des indicateurs ou des étiquettes courtes. Évitez de joindre des objets volumineux tels que des charges utiles de réponse HTTP complètes, ce qui peut augmenter considérablement la taille des événements et affecter les performances.
{% /alert %}

## Ajouter des attributs globaux {% #add-global-attributes %}

Les attributs globaux sont joints à tous les événements RUM envoyés après que vous les avez définis.

* Pour ajouter ou mettre à jour un attribut, utilisez `addAttribute`.
* Pour supprimer un attribut, utilisez `removeAttribute`.

```dart
// Add or update a global attribute
DatadogSdk.instance.rum?.addAttribute('cart_value', 42.5);

// Remove a global attribute
DatadogSdk.instance.rum?.removeAttribute('cart_value');
```

**Remarque** : évitez les espaces ou les caractères spéciaux dans les noms de clés d'attribut. Par exemple, utilisez `"account_tier"` au lieu de `"Account Tier"`. Les clés contenant des espaces ou des caractères spéciaux ne peuvent pas être utilisées comme facettes dans l'interface utilisateur de Datadog.

## Ajouter des attributs à des événements individuels {% #add-attributes-to-individual-events %}

Pour ajouter des attributs à une vue, une action, une erreur ou une ressource unique, transmettez-les lorsque vous effectuez le suivi de cet événement. Pour plus de détails, consultez :

- [Suivre la navigation][2]
- [Suivre les interactions des utilisateurs][3]
- [Suivre les erreurs][4]
- [Suivre les requêtes réseau][5]

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=flutter
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=flutter
[3]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=flutter
[4]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter
[5]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter

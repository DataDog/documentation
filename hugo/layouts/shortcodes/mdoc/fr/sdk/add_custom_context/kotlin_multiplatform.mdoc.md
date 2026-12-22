En plus des [attributs RUM par défaut][1] capturés automatiquement par le SDK Kotlin Multiplatform, vous pouvez ajouter des informations contextuelles, telles que des attributs personnalisés, à vos événements RUM. Les attributs personnalisés vous permettent de filtrer et de regrouper des informations sur le comportement observé des utilisateurs (telles que la valeur du panier, le niveau du marchand ou la campagne publicitaire) avec des informations au niveau du code (telles que les services backend, la chronologie de la session, les logs d'erreurs et l'état du réseau).

{% alert level="info" %}
Les attributs personnalisés sont destinés à de petites informations ciblées telles que des identifiants, des indicateurs ou des étiquettes courtes. Évitez de joindre des objets volumineux tels que des charges utiles de réponse HTTP complètes, ce qui peut augmenter considérablement la taille des événements et affecter les performances.
{% /alert %}

## Ajouter des attributs globaux {% #add-global-attributes %}

Pour ajouter un attribut à tous les futurs événements RUM, ou pour le supprimer, utilisez `addAttribute` et `removeAttribute` :

```kotlin
// Adds an attribute to all future RUM events
GlobalRumMonitor.get().addAttribute(key, value)

// Removes an attribute from all future RUM events
GlobalRumMonitor.get().removeAttribute(key)
```

**Remarque** : évitez les espaces ou les caractères spéciaux dans les noms de clés d'attribut. Par exemple, utilisez `"account_tier"` au lieu de `"Account Tier"`. Les clés contenant des espaces ou des caractères spéciaux ne peuvent pas être utilisées comme facettes dans l'interface utilisateur Datadog.

## Ajouter des attributs à des événements individuels {% #add-attributes-to-individual-events %}

Pour ajouter des attributs à une vue, une action, une ressource ou une erreur unique, transmettez-les lorsque vous effectuez le suivi de cet événement. Voir :

- [Suivre la navigation][2]
- [Suivre les interactions des utilisateurs][3]
- [Suivre les requêtes réseau][4]
- [Suivre les erreurs][5]

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform
[3]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=kotlin_multiplatform
[4]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=kotlin_multiplatform
[5]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=kotlin_multiplatform

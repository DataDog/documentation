iOS RUM suit automatiquement des attributs tels que l'activité utilisateur, les écrans, les erreurs et les requêtes réseau. Consultez la [documentation sur la collecte de données RUM][1] pour en savoir plus sur les événements RUM et les attributs par défaut. Vous pouvez enrichir davantage les informations sur les sessions utilisateur et obtenir un contrôle plus précis sur les attributs collectés en ajoutant des attributs personnalisés.

Les attributs personnalisés vous permettent de filtrer et de regrouper des informations sur le comportement observé des utilisateurs (telles que la valeur du panier, le niveau du marchand ou la campagne publicitaire) avec des informations au niveau du code (telles que les services backend, la chronologie de la session, les logs d'erreurs et l'état du réseau).

{% alert level="info" %}
Les attributs personnalisés sont destinés à de petites informations ciblées (par exemple, des ID, des indicateurs ou des étiquettes courtes). Évitez d'associer des objets volumineux, tels que des charges utiles complètes de réponses HTTP. Cela peut augmenter considérablement la taille des événements et nuire aux performances.
{% /alert %}

**Remarque** : Vous ne pouvez pas créer de facettes sur des attributs personnalisés si vous utilisez des espaces ou des caractères spéciaux dans vos noms de clé. Par exemple, utilisez `forKey: "store_id"` au lieu de `forKey: "Store ID"`.

## Ajouter des attributs globaux {% #add-global-attributes %}

Les attributs globaux sont associés à tous les événements RUM collectés après leur définition.

* Pour ajouter un attribut, utilisez `RUMMonitor.shared().addAttribute(forKey: "<KEY>", value: "<VALUE>")`.
* Pour mettre à jour la valeur, utilisez `RUMMonitor.shared().addAttribute(forKey: "<KEY>", value: "<UPDATED_VALUE>")`.
* Pour supprimer la clé, utilisez `RUMMonitor.shared().removeAttribute(forKey: "<KEY_TO_REMOVE>")`.

Pour de meilleures performances lors d'opérations en masse (modification de plusieurs attributs à la fois), utilisez `.addAttributes(_:)` et `.removeAttributes(forKeys:)`.

## Ajouter des attributs de vue {% #add-view-attributes %}

Les attributs de vue sont associés à la vue active et automatiquement propagés à tous ses événements enfants, y compris les ressources, les actions utilisateur, les erreurs et les tâches longues.

* Pour ajouter ou mettre à jour un attribut, utilisez `RUMMonitor.shared().addViewAttribute(forKey: "<KEY>", value: "<VALUE>")`.
* Pour supprimer la clé, utilisez `RUMMonitor.shared().removeViewAttribute(forKey: "<KEY_TO_REMOVE>")`.

Pour les opérations en masse, utilisez `.addViewAttributes(_:)` et `.removeViewAttributes(forKeys:)`.

## Ajouter des attributs à des événements individuels {% #add-attributes-to-individual-events %}

Pour associer des attributs à un seul événement, transmettez-les lorsque vous effectuez le suivi de cet événement. Pour plus de détails, consultez [Suivre la navigation][2], [Suivre les interactions utilisateur][3], [Suivre les erreurs][4] et [Suivre les requêtes réseau][5].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=ios
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios
[3]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios
[4]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios
[5]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios

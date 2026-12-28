Les attributs personnalisés sont des paires clé-valeur que vous attachez aux événements RUM pour les enrichir avec un contexte spécifique à l'application. Ils peuvent être définis globalement ou par vue, et peuvent également être appliqués à des actions, des ressources, des erreurs ou des opérations individuelles.

## Ajouter des attributs globaux {% #add-global-attributes %}

{% alert level="info" %}
Les attributs personnalisés sont destinés à de petites informations ciblées telles que des ID, des indicateurs ou des étiquettes courtes. Évitez d'attacher des objets volumineux tels que des charges utiles de réponse HTTP complètes, ce qui peut augmenter considérablement la taille des événements et nuire aux performances.
{% /alert %}

Pour appliquer des attributs personnalisés à tous les événements RUM envoyés à partir de ce point, utilisez `AddAttribute`. Pour en supprimer un, utilisez `RemoveAttribute` :

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddAttribute("account.tier", datadog::Attribute::String("premium"));
rum->AddAttribute("feature.new_ui", datadog::Attribute::Bool(true));

// Remove a global attribute
rum->RemoveAttribute("feature.new_ui");
```
{% /tab %}
{% tab label="C" %}

```c
dd_attribute_t tier_attr = dd_attribute_string("premium");
dd_rum_add_attribute(rum, "account.tier", &tier_attr);
dd_attribute_free(&tier_attr);

/* Remove a global attribute */
dd_rum_remove_attribute(rum, "feature.new_ui");
```
{% /tab %}
{% /tabs %}

**Remarque** : évitez les espaces ou les caractères spéciaux dans les noms des clés d'attribut. Par exemple, utilisez `"account_tier"` au lieu de `"Account Tier"`. Les clés contenant des espaces ou des caractères spéciaux ne peuvent pas être utilisées comme facettes dans l'interface utilisateur Datadog.

## Ajouter des attributs de vue {% #add-view-attributes %}

Les attributs de vue s'appliquent uniquement à la vue actuelle et ne sont pas conservés pour les vues suivantes. Lorsqu'un attribut de vue et un attribut global partagent la même clé, l'attribut de vue est prioritaire.

{% tabs %}
{% tab label="C++" %}

```cpp
rum->AddViewAttribute("ui.variant", datadog::Attribute::String("A"));

// Remove a view attribute
rum->RemoveViewAttribute("ui.variant");
```

{% /tab %}
{% tab label="C" %}

```c
dd_attribute_t variant_attr = dd_attribute_string("A");
dd_rum_add_view_attribute(rum, "ui.variant", &variant_attr);
dd_attribute_free(&variant_attr);

/* Remove a view attribute */
dd_rum_remove_view_attribute(rum, "ui.variant");
```

{% /tab %}
{% /tabs %}

## Ajouter des attributs à des événements individuels {% #add-attributes-to-individual-events %}

Pour joindre des attributs à une vue, une action, une ressource ou une erreur unique, transmettez-les à l'appel de suivi correspondant. Voir [Suivi de la navigation][1], [Suivi des interactions utilisateur][2], [Suivi des erreurs][3] et [Suivi des requêtes réseau][4].

[1]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=cpp
[2]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=cpp
[3]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=cpp
[4]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=cpp

## Suivre automatiquement les interactions utilisateur {% #automatically-track-user-interactions %}

Le SDK C++ ne suit pas automatiquement les interactions utilisateur. Suivez les actions manuellement comme décrit dans la section suivante.

## Suivre manuellement les actions et envoyer des événements personnalisés {% #manually-track-actions-and-send-custom-events %}

Les actions enregistrent les interactions utilisateur dans le contexte de la vue actuelle. Le SDK prend en charge deux types :

- **Actions discrètes** (`AddAction`) : événements momentanés tels qu'une pression sur un bouton. Aucun arrêt explicite n'est requis.
- **Actions continues** (`StartAction` / `StopAction`) : événements qui s'étendent sur une durée allant jusqu'à 10 secondes, tels qu'un glissement ou un défilement.

Les types d'action disponibles sont `Tap`, `Click`, `Scroll`, `Swipe` et `Custom`. Une seule action non-`Custom` peut être active à la fois ; `AddAction` avec le type `Custom` est toujours acceptée, indépendamment des autres actions actives.

{% tabs %}
{% tab label="C++" %}

```cpp
// Record a discrete button tap
rum->AddAction(datadog::RumActionType::Tap, "confirm_button");

// Record the start and end of a scroll
rum->StartAction(datadog::RumActionType::Scroll, "item_list");
// ... user scrolls ...
rum->StopAction(datadog::RumActionType::Scroll);
```

{% /tab %}
{% tab label="C" %}

```c
/* Record a discrete button tap */
dd_rum_add_action(rum, DD_RUM_ACTION_TYPE_TAP, "confirm_button", NULL);

/* Record the start and end of a scroll */
dd_rum_start_action(rum, DD_RUM_ACTION_TYPE_SCROLL, "item_list", NULL);
/* ... user scrolls ... */
dd_rum_stop_action(rum, DD_RUM_ACTION_TYPE_SCROLL, NULL, NULL);
```

{% /tab %}
{% /tabs %}

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=cpp#action

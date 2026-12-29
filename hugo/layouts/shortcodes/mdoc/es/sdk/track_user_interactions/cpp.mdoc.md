## Rastree automáticamente las interacciones del usuario {% #automatically-track-user-interactions %}

El SDK de C++ no rastrea las interacciones del usuario automáticamente. Rastree las acciones manualmente como se describe en la siguiente sección.

## Rastree acciones manualmente y envíe eventos personalizados {% #manually-track-actions-and-send-custom-events %}

Las acciones registran las interacciones del usuario en el contexto de la vista actual. El SDK admite dos tipos:

- **Acciones discretas** (`AddAction`): eventos momentáneos como presionar un botón. No se requiere una detención explícita.
- **Acciones continuas** (`StartAction` / `StopAction`): eventos que abarcan una duración de hasta 10 segundos, como arrastrar o desplazarse.

Los tipos de acción disponibles son `Tap`, `Click`, `Scroll`, `Swipe` y `Custom`. Solo una acción que no sea `Custom` puede estar activa a la vez; `AddAction` con el tipo `Custom` siempre se acepta independientemente de otras acciones activas.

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

Para conocer los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=cpp#action

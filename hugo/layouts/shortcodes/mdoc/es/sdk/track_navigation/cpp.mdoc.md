## Rastree vistas automáticamente {% #automatically-track-views %}

El SDK de C++ no rastrea las vistas automáticamente. Rastree las vistas manualmente como se describe en la siguiente sección.

## Rastree vistas manualmente {% #manually-track-views %}

Una sesión de RUM se organiza en vistas, cada una de las cuales representa una pantalla, escena o estado diferente que ve el usuario en su aplicación. Todas las acciones, recursos y errores están asociados con la vista actual.

Cada vista tiene una cadena `key` que la identifica de forma única dentro de su aplicación. Un `name` opcional proporciona una etiqueta legible para las personas en la interfaz de usuario de Datadog; si se omite, `name` usa el valor de `key` de forma predeterminada. Solo una vista está activa a la vez: `StartView` detiene implícitamente la vista anterior.

{% tabs %}
{% tab label="C++" %}

```cpp
// Begin tracking the main menu
rum->StartView("main_menu", "Main Menu");

// Transition to a gameplay view — implicitly stops "main_menu"
rum->StartView("gameplay_level1", "Level 1");

// Explicitly stop a view
rum->StopView("gameplay_level1");
```

{% /tab %}
{% tab label="C" %}

```c
/* Begin tracking the main menu */
dd_rum_start_view(rum, "main_menu", "Main Menu", NULL);

/* Transition to a gameplay view — implicitly stops "main_menu" */
dd_rum_start_view(rum, "gameplay_level1", "Level 1", NULL);

/* Explicitly stop a view */
dd_rum_stop_view(rum, "gameplay_level1", NULL);
```

{% /tab %}
{% /tabs %}

Para conocer los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=cpp#view
